/**
 * The two Workers a page passes through: near/worker.ts beside the visitor,
 * and the site's, which here is `servePage` with a counted render. Each has
 * its own cache, as they do in two data centres.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { unstable_readConfig } from 'wrangler';
import near from '../../near/worker.ts';
import { CURRENCY_HEADER } from './currency.ts';
import { FRESH_SECONDS, NOT_KEPT, STALE_SECONDS } from './page-cache.ts';
import { servePage } from './serve-page.ts';

const HOUR = 60 * 60;

function cache() {
  const kept = new Map<string, Response>();
  return {
    kept,
    async match(request: Request) {
      return kept.get(request.url)?.clone();
    },
    async put(request: Request, response: Response) {
      kept.set(request.url, response);
    },
  };
}

function world(t: { mock: typeof import('node:test').mock }) {
  t.mock.timers.enable({ apis: ['Date'], now: 1_800_000_000_000 });
  const beside = cache();
  const central = cache();
  Object.assign(globalThis, { caches: { default: beside } });
  let waiting: Promise<unknown>[] = [];
  const ctx = {
    waitUntil: (work: Promise<unknown>) => void waiting.push(work),
  };
  const site = {
    renders: 0,
    asked: [] as Request[],
    /** What the site draws; a test changes it. */
    draw: () =>
      new Response(`<html>page ${site.renders}</html>`, {
        headers: {
          'content-type': 'text/html; charset=utf-8',
          'cache-control': 'private, no-store',
          vary: 'Accept',
        },
      }),
    async fetch(request: Request) {
      site.asked.push(request);
      return servePage(request, {
        cache: central as unknown as Cache,
        version: 'site-1',
        ask: async () => {
          site.renders += 1;
          return site.draw();
        },
        states: { fresh: 'HIT', stale: 'STALE', fallback: 'FALLBACK' },
        asked: 'MISS',
        ctx,
      });
    },
  };
  let version = 'near-1';
  return {
    beside,
    central,
    site,
    deploy: (id: string) => (version = id),
    later: (seconds: number) => t.mock.timers.tick(seconds * 1000),
    /** A visit, with the background work done before the next one. */
    async visit(
      path: string,
      headers: Record<string, string> = {},
      from: { country?: string; test?: boolean } = {}
    ) {
      const request = new Request(`https://levuche.com${path}`, {
        headers: { accept: 'text/html', ...headers },
        redirect: 'manual',
      });
      if (from.country)
        Object.defineProperty(request, 'cf', {
          value: { country: from.country },
        });
      const response = await near.fetch(
        request,
        {
          SITE: site,
          CF_VERSION_METADATA: { id: version },
          TEST_COUNTRY: from.test ? 'on' : undefined,
        } as never,
        ctx
      );
      const text = await response.text();
      while (waiting.length > 0) {
        const now = waiting;
        waiting = [];
        await Promise.all(now);
      }
      return {
        text,
        status: response.status,
        state: response.headers.get('x-page-cache'),
        age: Number(response.headers.get('age')),
        headers: response.headers,
      };
    },
  };
}

test('the second visit is answered near the visitor, without the site', async (t) => {
  const { site, visit, later } = world(t);
  assert.equal((await visit('/pricing')).state, 'MISS');
  later(60);
  const second = await visit('/pricing?utm_source=x&fbclid=1');
  assert.equal(second.state, 'NEAR-HIT');
  assert.equal(second.text, '<html>page 1</html>');
  assert.equal(second.age, 60);
  assert.equal(second.headers.get('cache-control'), 'private, no-store');
  assert.equal(second.headers.get('vary'), 'Accept');
  assert.equal(site.asked.length, 1);
});

test('a data centre with no copy gets the site’s, not a new render', async (t) => {
  const { beside, site, visit, later } = world(t);
  await visit('/pricing');
  beside.kept.clear();
  later(200);
  const elsewhere = await visit('/pricing');
  assert.equal(elsewhere.state, 'HIT');
  assert.equal(elsewhere.age, 200);
  assert.equal(site.renders, 1);
  // Its age counts from the render, so the two copies don't add up.
  later(FRESH_SECONDS - 100);
  const next = await visit('/pricing');
  assert.equal(next.state, 'NEAR-STALE');
  assert.equal(next.age, FRESH_SECONDS + 100);
});

test('an old copy answers at once, and an edit follows in the background', async (t) => {
  const { visit, later } = world(t);
  await visit('/blog');
  later(HOUR);
  const old = await visit('/blog');
  assert.equal(old.state, 'NEAR-STALE');
  assert.equal(old.text, '<html>page 1</html>');
  // The site's copy was old too: it answered that ask and rendered anew.
  assert.equal((await visit('/blog')).text, '<html>page 1</html>');
  const edited = await visit('/blog');
  assert.equal(edited.state, 'NEAR-HIT');
  assert.equal(edited.text, '<html>page 2</html>');
});

test('nobody reads a page past its limit: a day, or an hour for legal pages', async (t) => {
  const { site, visit, later } = world(t);
  await visit('/pricing');
  await visit('/terms');
  later(HOUR + 60);
  assert.equal((await visit('/terms')).state, 'MISS');
  assert.equal(site.renders, 3);
  later(STALE_SECONDS);
  assert.equal((await visit('/pricing')).state, 'MISS');
});

test('a site that fails or can’t be reached is covered by the near copy', async (t) => {
  const { central, site, visit, later } = world(t);
  await visit('/pricing');
  central.kept.clear();
  later(2 * STALE_SECONDS);
  site.draw = () => new Response('down', { status: 503 });
  assert.equal((await visit('/pricing')).state, 'NEAR-FALLBACK');
  site.fetch = async () => {
    throw new Error('away');
  };
  const covered = await visit('/pricing');
  assert.equal(covered.state, 'NEAR-FALLBACK');
  assert.equal(covered.text, '<html>page 1</html>');
  await assert.rejects(visit('/docs'), /away/);
});

test('what differs per visitor goes to the site untouched and is never kept', async (t) => {
  const { beside, site, visit } = world(t);
  site.fetch = async (request) => {
    site.asked.push(request);
    return new Response('theirs', {
      headers: { 'content-type': 'text/html' },
    });
  };
  for (const [path, headers] of [
    ['/pricing', { cookie: 'bb-session-id=1' }],
    ['/pricing?_rsc=1', { rsc: '1' }],
    ['/pricing', { accept: 'text/markdown' }],
    ['/showcases/a?preview=1', {}],
    ['/blog/search?q=a&utm_source=x', {}],
    ['/api/auth/session', {}],
    ['/contact', {}],
  ] as [string, Record<string, string>][]) {
    const answer = await visit(path, headers);
    assert.equal(answer.text, 'theirs', path);
    assert.equal(answer.state, null, path);
    assert.equal(
      site.asked.at(-1)?.url,
      `https://levuche.com${path}`,
      'the address keeps every part'
    );
  }
  assert.equal(beside.kept.size, 0);
});

test('a page that sets a cookie or lacks its content is not kept', async (t) => {
  const { beside, central, site, visit } = world(t);
  const html = { 'content-type': 'text/html' };
  site.draw = () =>
    new Response('a', { headers: { ...html, 'set-cookie': 'a=1' } });
  await visit('/pricing');
  site.draw = () => new Response(`<p ${NOT_KEPT}></p>`, { headers: html });
  await visit('/terms');
  assert.equal(beside.kept.size + central.kept.size, 0);
});

test('a new deploy starts with no near copies', async (t) => {
  const { deploy, visit } = world(t);
  await visit('/pricing');
  assert.equal((await visit('/pricing')).state, 'NEAR-HIT');
  deploy('near-2');
  assert.equal((await visit('/pricing')).state, 'HIT');
});

test('capitals in an address are put right near the visitor', async (t) => {
  const { site, visit } = world(t);
  const answer = await visit('/PRICING');
  assert.equal(answer.status, 308);
  assert.equal(answer.headers.get('location'), '/pricing');
  assert.equal(site.asked.length, 0);
});

// Two config files describe one site, so a change to one that forgets the
// other would send visitors to the wrong Worker, or bill every picture.
const root = new URL('../../', import.meta.url).pathname;
for (const env of [undefined, 'dev'])
  test(`${env ?? 'production'}: in front of the site's Worker, with its files, and no placement`, () => {
    const site = unstable_readConfig({ config: `${root}wrangler.jsonc`, env });
    const own = unstable_readConfig({
      config: `${root}near/wrangler.jsonc`,
      env,
    });
    assert.deepEqual(
      own.services?.map(({ binding, service }) => [binding, service]),
      [['SITE', site.name]]
    );
    const host = (site.routes![0] as { pattern: string }).pattern;
    assert.deepEqual(own.routes, [
      { pattern: `${host}/*`, zone_name: 'levuche.com' },
    ]);
    // Near the visitor: that is what it's for. The site stays where it is.
    assert.equal(own.placement, undefined);
    assert.equal(site.placement?.mode, 'smart');
    // The same static files, so Cloudflare serves them free of charge.
    const files = (config: typeof site) =>
      new URL(config.assets!.directory!, `file://${config.configPath}`).href;
    assert.equal(files(own), files(site));
    assert.equal(own.assets?.run_worker_first, undefined);
    assert.equal(own.assets?.html_handling, site.assets?.html_handling);
    assert.equal(own.version_metadata?.binding, 'CF_VERSION_METADATA');
  });

test('each deploy puts the site out first, then the Worker in front', () => {
  const steps = readFileSync(`${root}.github/workflows/deploy.yml`, 'utf8');
  for (const [site, front] of [
    ['opennextjs-cloudflare deploy --env dev\n', 'npm run near:deploy:dev\n'],
    ['opennextjs-cloudflare deploy\n', 'npm run near:deploy\n'],
  ]) {
    assert.ok(steps.includes(site) && steps.includes(front), front);
    assert.ok(steps.indexOf(site) < steps.indexOf(front), front);
  }
});

test('a visitor never gets the prices of another country', async (t) => {
  const { site, visit } = world(t);
  const asked = () => site.asked.at(-1)?.headers.get(CURRENCY_HEADER);
  const us = await visit('/pricing', {}, { country: 'US' });
  assert.equal(asked(), 'usd');
  const india = await visit('/pricing', {}, { country: 'IN' });
  assert.equal(asked(), 'inr');
  assert.notEqual(india.text, us.text);
  // Each then reads their own copy, and an unknown place reads dollars.
  for (const [country, page] of [
    ['IN', india],
    ['US', us],
    ['KE', us],
    ['XX', us],
    [undefined, us],
  ] as const) {
    const again = await visit('/pricing', {}, { country });
    assert.equal(again.state, 'NEAR-HIT', country);
    assert.equal(again.text, page.text, country);
  }
  // A page with no price has one copy for everyone.
  const post = await visit('/blog', {}, { country: 'US' });
  assert.equal((await visit('/blog', {}, { country: 'IN' })).text, post.text);
});

test('a visitor can’t name a currency, and a cookie counts on the test site alone', async (t) => {
  const { site, visit } = world(t);
  const asked = () => site.asked.at(-1)?.headers.get(CURRENCY_HEADER);
  await visit('/', { [CURRENCY_HEADER]: 'inr' }, { country: 'US' });
  assert.equal(asked(), 'usd');
  const cookie = 'a=1; lv-test-country=IN';
  await visit('/pricing', { cookie }, { country: 'US' });
  assert.equal(asked(), 'usd');
  await visit('/get-found', { cookie }, { country: 'US', test: true });
  assert.equal(asked(), 'inr');
  // A page that isn't kept, such as Next's own navigation, is told too.
  await visit('/pricing', { rsc: '1' }, { country: 'IN' });
  assert.equal(asked(), 'inr');
});

test('the test cookie is off in production', () => {
  for (const config of ['wrangler.jsonc', 'near/wrangler.jsonc']) {
    const live = unstable_readConfig({ config });
    assert.equal(live.vars?.TEST_COUNTRY, undefined, config);
  }
});
