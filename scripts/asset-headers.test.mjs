// The cache rules for files Cloudflare serves without the Worker.
// Run with `npm run test:unit`.
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { test } from 'node:test';
import { assetHeaders, PICTURES } from './asset-headers.mjs';

/** The rules as [path, headers], read back from the file's text. */
function rulesOf(text) {
  const rules = [];
  for (const line of text.split('\n')) {
    if (line.startsWith('/')) rules.push([line, []]);
    else if (line.startsWith('  ')) rules.at(-1)[1].push(line.trim());
  }
  return rules;
}

/** Whether Cloudflare would apply the rule: `*` stands for anything. */
const matches = (rule, path) =>
  new RegExp(
    `^${rule
      .split('*')
      .map((part) => part.replace(/[.+?^${}()|[\]\\]/g, '\\$&'))
      .join('.*')}$`
  ).test(path);

const files = readdirSync(new URL('../public', import.meta.url), {
  recursive: true,
}).map((file) => `/${file.replaceAll('\\', '/')}`);
const pictures = files.filter((file) =>
  /\.(png|jpe?g|webp|avif|gif|svg|ico)$/.test(file)
);

test('every picture in public/ is kept for a day, by one rule only', () => {
  assert.ok(pictures.length > 100);
  const rules = rulesOf(assetHeaders('https://levuche.com'));
  for (const picture of pictures) {
    // Two rules would send two Cache-Control values joined together.
    const cache = rules
      .filter(([rule]) => matches(rule, picture))
      .flatMap(([, headers]) => headers);
    assert.deepEqual(
      cache,
      ['Cache-Control: public,max-age=86400,stale-while-revalidate=604800'],
      picture
    );
  }
});

test('only build files, whose names change with them, are kept for good', () => {
  const forGood = rulesOf(assetHeaders('https://levuche.com')).filter(
    ([, headers]) => headers.some((header) => header.includes('immutable'))
  );
  assert.deepEqual(
    forGood.map(([rule]) => rule),
    ['/_next/static/*']
  );
  for (const rule of PICTURES) {
    assert.equal(matches(rule, '/_next/static/media/a.webp'), false, rule);
  }
});

test('only builds that are not levuche.com send noindex', () => {
  assert.doesNotMatch(assetHeaders('https://levuche.com'), /X-Robots-Tag/);
  assert.match(
    assetHeaders('https://dev.levuche.com'),
    /\/\*\n {2}X-Robots-Tag: noindex, nofollow/
  );
});
