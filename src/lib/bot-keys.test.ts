import assert from 'node:assert/strict';
import { generateKeyPairSync, webcrypto } from 'node:crypto';
import { describe, mock, test } from 'node:test';
import { webBotAuthKeyId } from '@buildbase/sdk';
import { botKeyFile, signedFetch } from './bot-keys.ts';
import { readPage } from './tools/read-page.ts';

const siteUrl = 'https://levuche.com';

/** A key made for this run only. */
const newKey = () =>
  generateKeyPairSync('ed25519').privateKey.export({ format: 'jwk' }) as {
    kty: 'OKP';
    crv: 'Ed25519';
    x: string;
    d: string;
  };

/** Checks one signature the way a site that gets the file does (RFC 9421). */
async function holds(
  response: Response,
  label: string,
  x: string,
  host: string
) {
  const part = (name: string) =>
    response.headers
      .get(name)!
      .split(', ')
      .find((value) => value.startsWith(`${label}=`))!
      .slice(label.length + 1);
  const params = part('signature-input');
  const signature = Buffer.from(part('signature').slice(1, -1), 'base64');
  const key = await webcrypto.subtle.importKey(
    'jwk',
    { kty: 'OKP', crv: 'Ed25519', x },
    { name: 'Ed25519' },
    false,
    ['verify']
  );
  const signed = `"@authority";req: ${host}\n"@signature-params": ${params}`;
  return webcrypto.subtle.verify(
    { name: 'Ed25519' },
    key,
    signature,
    Buffer.from(signed)
  );
}

describe('the bot key file', () => {
  test('lists the public half only, signed for levuche.com', async () => {
    const key = newKey();
    const response = await botKeyFile({ siteUrl, secret: JSON.stringify(key) });
    assert.equal(response.status, 200);
    assert.equal(
      response.headers.get('content-type'),
      'application/http-message-signatures-directory+json'
    );
    const body = await response.text();
    assert.deepEqual(JSON.parse(body), {
      keys: [{ kty: 'OKP', crv: 'Ed25519', x: key.x }],
    });
    assert.ok(!body.includes(key.d));

    const input = response.headers.get('signature-input')!;
    assert.match(input, /^sig1=\("@authority";req\);created=\d+;/);
    assert.ok(input.includes(`;keyid="${webBotAuthKeyId(key)}"`));
    assert.ok(input.includes(';tag="http-message-signatures-directory"'));
    assert.equal(await holds(response, 'sig1', key.x, 'levuche.com'), true);
    assert.equal(await holds(response, 'sig1', key.x, 'example.com'), false);
  });

  test('a kept copy never outlives its signature', async () => {
    const response = await botKeyFile({
      siteUrl,
      secret: JSON.stringify(newKey()),
    });
    const input = response.headers.get('signature-input')!;
    const at = (name: string) =>
      Number(new RegExp(`;${name}=(\\d+)`).exec(input)![1]);
    const kept = /^public, max-age=(\d+)$/.exec(
      response.headers.get('cache-control')!
    );
    assert.ok(Number(kept![1]) < at('expires') - at('created'));
  });

  test('two keys are both listed and both sign, while one replaces the other', async () => {
    const keys = [newKey(), newKey()];
    const response = await botKeyFile({
      siteUrl,
      secret: JSON.stringify(keys),
    });
    const { keys: listed } = (await response.clone().json()) as {
      keys: { x: string }[];
    };
    assert.deepEqual(
      listed.map(({ x }) => x),
      keys.map(({ x }) => x)
    );
    assert.equal(await holds(response, 'sig1', keys[0].x, 'levuche.com'), true);
    assert.equal(await holds(response, 'sig2', keys[1].x, 'levuche.com'), true);
  });

  test('no key answers 404, and nothing keeps that answer', async () => {
    for (const secret of [undefined, '', ' \n']) {
      const response = await botKeyFile({ siteUrl, secret });
      assert.equal(response.status, 404);
      assert.equal(response.headers.get('cache-control'), 'no-store');
    }
  });

  test('a key it can’t use answers 500, and is never quoted', async () => {
    const good = newKey();
    const logged = mock.method(console, 'error', () => {});
    const broken = {
      'not JSON': `${good.d} pasted wrong`,
      'an empty list': '[]',
      'nothing in it': 'null',
      'the public half': JSON.stringify({ ...good, d: undefined }),
      'another kind of key': JSON.stringify({ ...good, crv: 'X25519' }),
    };
    for (const [what, secret] of Object.entries(broken)) {
      const response = await botKeyFile({ siteUrl, secret });
      assert.equal(response.status, 500, what);
      assert.ok(!(await response.text()).includes(good.d), what);
    }
    const lines = logged.mock.calls.map((call) => call.arguments.join(' '));
    logged.mock.restore();
    assert.equal(lines.length, Object.keys(broken).length);
    assert.ok(lines.every((line) => !line.includes(good.d)));
  });
});

describe('signed requests', () => {
  /** Stands in for the web: keeps what was asked, answers in turn. */
  const web = (answers: Response[]) => {
    const asked: { url: string; headers: Headers }[] = [];
    const ask = (async (input, init) => {
      asked.push({ url: String(input), headers: new Headers(init?.headers) });
      return answers.shift()!;
    }) as typeof fetch;
    return { asked, ask };
  };
  const page = () =>
    new Response('Hi', { headers: { 'content-type': 'text/html' } });
  const moved = (to: string) =>
    new Response(null, { status: 302, headers: { location: to } });

  /** Checks a request the way the site that gets it does. */
  async function fromLevuche(headers: Headers, x: string, host: string) {
    const params = headers.get('signature-input')!.replace(/^sig1=/, '');
    assert.match(params, /^\("@authority" "signature-agent"\);created=\d+;/);
    assert.ok(params.includes(';tag="web-bot-auth"'));
    const key = await webcrypto.subtle.importKey(
      'jwk',
      { kty: 'OKP', crv: 'Ed25519', x },
      { name: 'Ed25519' },
      false,
      ['verify']
    );
    return webcrypto.subtle.verify(
      { name: 'Ed25519' },
      key,
      Buffer.from(headers.get('signature')!.slice(6, -1), 'base64'),
      Buffer.from(
        `"@authority": ${host}\n"signature-agent": "https://levuche.com"\n"@signature-params": ${params}`
      )
    );
  }

  test('each site on the way gets a signature of its own', async () => {
    const key = newKey();
    const { asked, ask } = web([moved('https://b.example/y'), page()]);
    const secret = JSON.stringify(key);
    const read = await readPage(
      'a.example.com/x',
      signedFetch({ siteUrl, secret }, ask)
    );
    assert.deepEqual(read, { html: 'Hi', url: 'https://b.example/y' });
    assert.equal(asked.length, 2);
    const [a, b] = asked.map(({ headers }) => headers);
    assert.equal(a.get('signature-agent'), '"https://levuche.com"');
    assert.match(a.get('user-agent')!, /^LevuchePageCheck/);
    assert.equal(await fromLevuche(a, key.x, 'a.example.com'), true);
    assert.equal(await fromLevuche(b, key.x, 'b.example'), true);
    assert.equal(await fromLevuche(a, key.x, 'b.example'), false);
    for (const { headers } of asked)
      assert.ok(!JSON.stringify([...headers]).includes(key.d));
  });

  test('the first of two keys signs', async () => {
    const keys = [newKey(), newKey()];
    const { asked, ask } = web([page()]);
    const secret = JSON.stringify(keys);
    await signedFetch({ siteUrl, secret }, ask)('https://example.com/');
    assert.equal(
      await fromLevuche(asked[0].headers, keys[0].x, 'example.com'),
      true
    );
  });

  test('with no key, or a broken one, the page is still read, unsigned', async () => {
    const logged = mock.method(console, 'error', () => {});
    for (const secret of [undefined, '', 'not a key', '[]', '{}']) {
      const { asked, ask } = web([page()]);
      const read = await readPage(
        'example.com',
        signedFetch({ siteUrl, secret }, ask)
      );
      assert.ok('html' in read, String(secret));
      assert.equal(asked[0].headers.has('signature'), false);
      assert.equal(asked[0].headers.has('signature-agent'), false);
    }
    const lines = logged.mock.calls.map((call) => call.arguments.join(' '));
    logged.mock.restore();
    assert.equal(lines.length, 3);
    assert.ok(lines.every((line) => !line.includes('not a key')));
  });
});
