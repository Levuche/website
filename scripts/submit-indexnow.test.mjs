import assert from 'node:assert/strict';
import { mkdtempSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  BATCH,
  ENDPOINT,
  changedSince,
  findKey,
  main,
  pagesForFiles,
  parseArgs,
  parseSitemap,
  payload,
  siteUrls,
  submit,
} from './submit-indexnow.mjs';

const KEY = '0123456789abcdef0123456789abcdef';

/** A folder like public/, holding the files given as name: content. */
function publicDir(files) {
  const dir = mkdtempSync(join(tmpdir(), 'indexnow-'));
  for (const [name, content] of Object.entries(files))
    writeFileSync(join(dir, name), content);
  return dir;
}

const SITEMAP = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
<url><loc>https://levuche.com</loc></url>
<url><loc>https://levuche.com/pricing</loc></url>
<url>
  <loc>https://levuche.com/blog/guides/old-post</loc>
  <lastmod>2026-12-06T09:00:00.000Z</lastmod>
</url>
<url>
  <loc>https://levuche.com/blog/guides/new-post?a=1&amp;b=2</loc>
  <lastmod>2026-12-20T10:30:00.000Z</lastmod>
</url>
<url><loc>https://levuche.com/docs/day</loc><lastmod>2026-12-21</lastmod></url>
</urlset>`;

/** A stand-in for fetch that records every request and answers from a table. */
function fakeFetch(answers) {
  const calls = [];
  const fetcher = async (url, init = {}) => {
    calls.push({ url, init });
    const { status = 200, body = '' } = answers[url] ?? { status: 404 };
    return {
      status,
      ok: status >= 200 && status < 300,
      text: async () => body,
    };
  };
  return { calls, fetcher };
}

describe('the key file', () => {
  test('is the .txt file in public/ whose content is its own name', () => {
    const dir = publicDir({
      'notes.txt': 'hello',
      [`${KEY}.txt`]: KEY,
      'ffffffffffffffffffffffffffffffff.txt': 'something else',
    });
    assert.equal(findKey(dir), KEY);
  });

  test('may end with a line break', () => {
    assert.equal(findKey(publicDir({ [`${KEY}.txt`]: `${KEY}\n` })), KEY);
  });

  test('is null when there is none, or no folder', () => {
    assert.equal(findKey(publicDir({ 'notes.txt': 'notes' })), null);
    assert.equal(findKey(join(tmpdir(), 'no-such-folder-indexnow')), null);
  });

  test('is in this repo, 32 lower-case hex characters and nothing else', () => {
    const dir = fileURLToPath(new URL('../public', import.meta.url));
    const key = findKey(dir);
    assert.match(key, /^[0-9a-f]{32}$/);
    // Exactly one file fits, so the blog routine and this script agree.
    const fits = readdirSync(dir).filter((name) =>
      /^[A-Za-z0-9-]{8,128}\.txt$/.test(name)
    );
    assert.deepEqual(fits, [`${key}.txt`]);
  });
});

describe('addresses', () => {
  test('only https://levuche.com addresses pass, each once', () => {
    const { urls, refused } = siteUrls([
      'https://levuche.com/pricing',
      'https://levuche.com/pricing',
      'https://levuche.com',
      'http://levuche.com/pricing',
      'https://www.levuche.com/pricing',
      'https://dev.levuche.com/pricing',
      'https://levuche.com.example.org/pricing',
      'https://levuche.com:8443/pricing',
      'https://someone@levuche.com/pricing',
      '/pricing',
      'not an address',
    ]);
    assert.deepEqual(urls, [
      'https://levuche.com/pricing',
      'https://levuche.com/',
    ]);
    assert.equal(refused.length, 8);
  });
});

describe('the sitemap', () => {
  test('gives each address with its date, if it has one', () => {
    const entries = parseSitemap(SITEMAP);
    assert.equal(entries.length, 5);
    assert.deepEqual(entries[0], { loc: 'https://levuche.com', lastmod: null });
    assert.deepEqual(entries[3], {
      loc: 'https://levuche.com/blog/guides/new-post?a=1&b=2',
      lastmod: '2026-12-20T10:30:00.000Z',
    });
  });

  test('--since picks entries dated on or after the date', () => {
    const entries = parseSitemap(SITEMAP);
    assert.deepEqual(changedSince(entries, new Date('2026-12-20')), [
      'https://levuche.com/blog/guides/new-post?a=1&b=2',
      'https://levuche.com/docs/day',
    ]);
    assert.deepEqual(changedSince(entries, new Date('2026-12-21')), [
      'https://levuche.com/docs/day',
    ]);
    assert.deepEqual(changedSince(entries, new Date('2027-01-01')), []);
  });
});

describe('changed files', () => {
  test('a fixed page maps to its address', () => {
    assert.deepEqual(
      pagesForFiles([
        'src/app/page.tsx',
        'src/app/pricing/page.tsx',
        'src/app/agents/tools/page.tsx',
        'src/app/pricing/page.tsx',
      ]),
      ['/', '/pricing', '/agents/tools']
    );
  });

  test('templates, route groups with one, shared code and other files map to nothing', () => {
    assert.deepEqual(
      pagesForFiles([
        'src/app/blog/[...path]/page.tsx',
        'src/app/(legal)/[slug]/page.tsx',
        'src/app/examples/[category]/[slug]/view/page.tsx',
        'src/app/layout.tsx',
        'src/app/globals.css',
        'src/app/blog/rss.xml/route.ts',
        'src/components/pricing-plans.tsx',
        'src/lib/gallery.ts',
        'docs/BLOG.md',
        'public/og.png',
      ]),
      []
    );
  });

  test('a route group is not part of the address', () => {
    assert.deepEqual(pagesForFiles(['src/app/(marketing)/about/page.tsx']), [
      '/about',
    ]);
  });
});

describe('the command line', () => {
  test('takes addresses, --since or --files, one at a time', () => {
    assert.deepEqual(parseArgs(['https://levuche.com/a', '--dry-run']), {
      addresses: ['https://levuche.com/a'],
      since: null,
      files: null,
      dryRun: true,
    });
    assert.equal(
      parseArgs(['--since', '2026-12-20']).since.toISOString(),
      '2026-12-20T00:00:00.000Z'
    );
    assert.equal(parseArgs(['--files', '-']).files, '-');
  });

  test('is refused when empty, mixed, unknown or with a bad date', () => {
    assert.equal(parseArgs([]), null);
    assert.equal(parseArgs(['--dry-run']), null);
    assert.equal(parseArgs(['--since']), null);
    assert.equal(parseArgs(['--since', 'last week']), null);
    assert.equal(parseArgs(['--all']), null);
    assert.equal(
      parseArgs(['--since', '2026-12-20', 'https://levuche.com/a']),
      null
    );
  });
});

describe('sending', () => {
  test('the request names the host, the key and where the key file is', () => {
    assert.deepEqual(payload(KEY, ['https://levuche.com/a']), {
      host: 'levuche.com',
      key: KEY,
      keyLocation: `https://levuche.com/${KEY}.txt`,
      urlList: ['https://levuche.com/a'],
    });
  });

  test('200 and 202 are accepted; the line gives the status code', async () => {
    for (const status of [200, 202]) {
      const { calls, fetcher } = fakeFetch({ [ENDPOINT]: { status } });
      const { ok, lines } = await submit({
        key: KEY,
        urls: ['https://levuche.com/a', 'https://levuche.com/b'],
        fetcher,
      });
      assert.equal(ok, true);
      assert.match(lines[0], new RegExp(`^IndexNow: ${status} accepted`));
      assert.match(lines[0], /\(2 addresses\)$/);
      assert.equal(calls[0].init.method, 'POST');
      assert.deepEqual(JSON.parse(calls[0].init.body).urlList, [
        'https://levuche.com/a',
        'https://levuche.com/b',
      ]);
    }
  });

  test('any other answer is reported, not thrown', async () => {
    const { fetcher } = fakeFetch({ [ENDPOINT]: { status: 403 } });
    const { ok, lines } = await submit({
      key: KEY,
      urls: ['https://levuche.com/a'],
      fetcher,
    });
    assert.equal(ok, false);
    assert.match(lines[0], /^IndexNow: 403 key not valid/);
  });

  test('more than 10,000 addresses go in several requests', async () => {
    const { calls, fetcher } = fakeFetch({ [ENDPOINT]: { status: 200 } });
    const urls = Array.from(
      { length: BATCH + 1 },
      (_, i) => `https://levuche.com/p/${i}`
    );
    const { lines } = await submit({ key: KEY, urls, fetcher });
    assert.equal(calls.length, 2);
    assert.equal(lines.length, 2);
  });
});

describe('a run', () => {
  const dir = publicDir({ [`${KEY}.txt`]: KEY });
  const keyUrl = `https://levuche.com/${KEY}.txt`;

  test('sends the addresses once the key file is live, and exits 0', async () => {
    const { calls, fetcher } = fakeFetch({
      [keyUrl]: { body: `${KEY}\n` },
      [ENDPOINT]: { status: 200 },
    });
    const code = await main(
      ['https://levuche.com/blog/guides/a', 'https://example.org/b'],
      { fetcher, publicDir: dir }
    );
    assert.equal(code, 0);
    const post = calls.find((call) => call.url === ENDPOINT);
    assert.deepEqual(JSON.parse(post.init.body).urlList, [
      'https://levuche.com/blog/guides/a',
    ]);
  });

  test('a refused answer still exits 0', async () => {
    const { fetcher } = fakeFetch({
      [keyUrl]: { body: KEY },
      [ENDPOINT]: { status: 422 },
    });
    assert.equal(
      await main(['https://levuche.com/a'], { fetcher, publicDir: dir }),
      0
    );
  });

  test('sends nothing while the key file is not live', async () => {
    const { calls, fetcher } = fakeFetch({});
    assert.equal(
      await main(['https://levuche.com/a'], { fetcher, publicDir: dir }),
      0
    );
    assert.equal(
      calls.some((call) => call.url === ENDPOINT),
      false
    );
  });

  test('--dry-run and addresses on other sites send nothing', async () => {
    const { calls, fetcher } = fakeFetch({ [keyUrl]: { body: KEY } });
    assert.equal(
      await main(['https://levuche.com/a', '--dry-run'], {
        fetcher,
        publicDir: dir,
      }),
      0
    );
    assert.equal(
      await main(['https://example.org/a'], { fetcher, publicDir: dir }),
      0
    );
    assert.equal(calls.length, 0);
  });

  test('--since sends the sitemap entries dated on or after it', async () => {
    const { calls, fetcher } = fakeFetch({
      'https://levuche.com/sitemap.xml': { body: SITEMAP },
      [keyUrl]: { body: KEY },
      [ENDPOINT]: { status: 202 },
    });
    assert.equal(
      await main(['--since', '2026-12-21'], { fetcher, publicDir: dir }),
      0
    );
    const post = calls.find((call) => call.url === ENDPOINT);
    assert.deepEqual(JSON.parse(post.init.body).urlList, [
      'https://levuche.com/docs/day',
    ]);
  });

  test('--files sends the changed fixed pages the sitemap lists', async () => {
    const list = join(dir, 'changed-files');
    writeFileSync(
      list,
      [
        'src/app/page.tsx',
        'src/app/pricing/page.tsx',
        'src/app/ui/page.tsx',
        'src/app/blog/[...path]/page.tsx',
        'src/lib/site.ts',
        '',
      ].join('\n')
    );
    const { calls, fetcher } = fakeFetch({
      'https://levuche.com/sitemap.xml': { body: SITEMAP },
      [keyUrl]: { body: KEY },
      [ENDPOINT]: { status: 200 },
    });
    assert.equal(await main(['--files', list], { fetcher, publicDir: dir }), 0);
    const post = calls.find((call) => call.url === ENDPOINT);
    assert.deepEqual(JSON.parse(post.init.body).urlList, [
      'https://levuche.com/',
      'https://levuche.com/pricing',
    ]);
  });

  test('a wrong command line exits 2', async () => {
    assert.equal(await main([], { publicDir: dir }), 2);
  });
});
