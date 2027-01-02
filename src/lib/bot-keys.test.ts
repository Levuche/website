import assert from 'node:assert/strict';
import { generateKeyPairSync, webcrypto } from 'node:crypto';
import { describe, mock, test } from 'node:test';
import { webBotAuthKeyId } from '@buildbase/sdk';
import { botKeyFile } from './bot-keys.ts';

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
