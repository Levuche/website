/**
 * The order door by itself, then as the two Workers and the deploy use it:
 * the address in every receipt has to go on working for years.
 */
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { unstable_readConfig } from 'wrangler';
import near from '../../near/worker.ts';
import { httpsRedirect } from './https-redirect.ts';
import { lowercaseRedirect } from './lowercase-redirect.ts';
import { orderDoor, orderPage } from './order-door.ts';

const PAGE = 'https://levuche.page/order';
const DEV_PAGE = 'https://sites-dev.levuche.com/order';
const door = (path: string, init?: RequestInit, setting: unknown = PAGE) =>
  orderDoor(new Request(`https://levuche.com${path}`, init), setting);
const leadsTo = (path: string, setting: unknown = PAGE) =>
  door(path, undefined, setting)?.headers.get('location');

test('a link from a receipt leads to the same order on the order page', async () => {
  for (const method of ['GET', 'HEAD']) {
    const response = door('/order?order=o_1&token=a.B-c_9', { method });
    assert.ok(response);
    assert.equal(response.status, 302);
    assert.equal(
      response.headers.get('location'),
      `${PAGE}?order=o_1&token=a.B-c_9`
    );
    assert.equal(await response.text(), '');
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
    assert.equal(response.headers.get('x-robots-tag'), 'noindex, nofollow');
    assert.match(
      response.headers.get('strict-transport-security') ?? '',
      /^max-age=63072000/
    );
    assert.equal(response.headers.get('set-cookie'), null);
  }
});

test('the pages behind it that emails link to keep their path', () => {
  for (const word of [
    'late',
    'missed',
    'email',
    'undo-withdraw',
    'help',
    'messages',
  ])
    assert.equal(
      leadsTo(`/order/${word}?order=1&token=2`),
      `${PAGE}/${word}?order=1&token=2`
    );
});

test('the ten known parameters go on, and nothing else', () => {
  for (const name of [
    'order',
    'token',
    'gift',
    'do',
    'promised',
    'request',
    'confirm',
    'stop',
    'kind',
    'to',
  ])
    assert.equal(leadsTo(`/order?${name}=x1`), `${PAGE}?${name}=x1`, name);
  assert.equal(
    leadsTo(
      '/order/late?order=1&token=2&do=wait&next=https://evil.example&utm_source=a'
    ),
    `${PAGE}/late?order=1&token=2&do=wait`
  );
  assert.equal(leadsTo('/order'), PAGE, 'no order in it: sent on all the same');
});

test('a value with other letters or more than 200 of them is dropped', () => {
  const longest = 'a'.repeat(200);
  assert.equal(leadsTo(`/order?order=${longest}`), `${PAGE}?order=${longest}`);
  for (const value of [
    `${longest}a`,
    '//evil.example',
    '/%5Cevil.example',
    'a%0d%0ab',
    '%3Cb%3E',
    '',
  ])
    assert.equal(leadsTo(`/order?order=1&to=${value}`), `${PAGE}?order=1`);
});

test('any other method is refused, with nothing passed on', () => {
  for (const method of ['POST', 'PUT', 'DELETE', 'OPTIONS']) {
    const response = door('/order?order=1&token=2', { method });
    assert.equal(response?.status, 405, method);
    assert.equal(response?.headers.get('allow'), 'GET, HEAD');
    assert.equal(response?.headers.get('location'), null);
  }
});

test('an address that isn’t the door’s goes on to the website', () => {
  for (const path of [
    '/',
    '/orders',
    '/order/a/b',
    '/order.html',
    '/order//x',
    '/docs/order',
  ])
    assert.equal(door(path), null, path);
});

test('ORDER_PAGE says where it leads; missing or wrong, the page we know', () => {
  const moved = 'https://orders.example/order';
  assert.equal(orderPage(moved), moved);
  assert.equal(leadsTo('/order/late?order=1', moved), `${moved}/late?order=1`);
  for (const wrong of [
    undefined,
    null,
    '',
    'on',
    'http://levuche.page/order',
    'https://me@orders.example/order',
    'https://:pass@orders.example/order',
    'https://orders.example:8443/order',
    'https://orders.example/order?a=1',
    'https://orders.example/order#a',
    'https://orders.example/',
  ])
    assert.equal(orderPage(wrong), PAGE, String(wrong));
});

test('http goes to https first, and capitals to the lower-case address', () => {
  const plain = httpsRedirect(
    new Request('http://levuche.com/order?order=1&token=aB')
  );
  assert.equal(
    plain?.headers.get('location'),
    'https://levuche.com/order?order=1&token=aB'
  );
  assert.equal(door('/ORDER?order=1'), null);
  const lower = lowercaseRedirect(
    new Request('https://levuche.com/ORDER?order=1&token=aB')
  );
  assert.equal(lower?.headers.get('location'), '/order?order=1&token=aB');
});

test('the Worker near the visitor passes it to the site’s and keeps no copy', async () => {
  const asked: string[] = [];
  const response = await near.fetch(
    new Request('https://levuche.com/order?order=1&token=2'),
    {
      SITE: {
        async fetch(request: Request) {
          asked.push(request.url);
          return orderDoor(request, PAGE) as Response;
        },
      },
    } as never,
    { waitUntil: () => assert.fail('nothing to keep') } as never
  );
  assert.deepEqual(asked, ['https://levuche.com/order?order=1&token=2']);
  assert.equal(response.headers.get('location'), `${PAGE}?order=1&token=2`);
});

const root = new URL('../../', import.meta.url).pathname;
const read = (path: string) => readFileSync(`${root}${path}`, 'utf8');

test('the Worker asks it after https and before anything else', () => {
  const worker = read('worker.ts');
  const at = (call: string) => {
    const index = worker.indexOf(`${call}(request`);
    assert.ok(index > 0, call);
    return index;
  };
  assert.ok(at('httpsRedirect') < at('orderDoor'));
  assert.ok(at('orderDoor') < at('lowercaseRedirect'));
});

for (const [env, page] of [
  [undefined, PAGE],
  ['dev', DEV_PAGE],
] as const)
  test(`${env ?? 'production'}: leads to its order page, and logs hold no query strings`, () => {
    const site = unstable_readConfig({ config: `${root}wrangler.jsonc`, env });
    assert.equal(site.vars.ORDER_PAGE, page);
    assert.equal(orderPage(site.vars.ORDER_PAGE), page);
    assert.equal(site.observability?.issues?.enabled, true);
    const front = unstable_readConfig({
      config: `${root}near/wrangler.jsonc`,
      env,
    });
    // Every request passes through both.
    for (const { observability } of [site, front]) {
      assert.equal(observability?.redact_query_string, true);
      assert.equal(observability?.logs?.invocation_logs, false);
    }
    // The deploy checks the same address, or a move would turn it red.
    assert.ok(
      read('.github/workflows/deploy.yml').includes(
        `location: ${page}/late?order=check&token=check'`
      )
    );
  });

test('no page of the website is called order', () => {
  const pages = readdirSync(`${root}src/app`, { recursive: true })
    .map((path) =>
      String(path)
        .split(/[\\/]/)
        .filter((part) => !part.startsWith('('))
    )
    .filter(([first]) => first === 'order');
  assert.deepEqual(pages, []);
});
