import type { APIRequestContext } from '@playwright/test';
import { expect, test } from './fixtures';
import { standIn } from './stand-in-content';

/*
 * The search for AI agents (website#774): /.well-known/search?q=… answers
 * with the best matching public pages as Markdown, and every page says it's
 * there. How pages are ranked is tested in src/lib/agent-search.test.ts.
 */
const SEARCH = '/.well-known/search';

async function search(request: APIRequestContext, query: string) {
  const response = await request.get(
    `${SEARCH}?q=${encodeURIComponent(query)}`
  );
  const text = await response.text();
  return {
    status: response.status(),
    headers: response.headers(),
    text,
    paths: [...text.matchAll(/^URL: (\S+)$/gm)].map(
      ([, url]) => new URL(url).pathname
    ),
  };
}

test.beforeEach(({}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'The same on every screen.');
});

test('finds the pages that match, as Markdown', async ({ request }) => {
  const { status, headers, text, paths } = await search(
    request,
    'How much does a cake cost? price calculator'
  );
  expect(status).toBe(200);
  expect(headers['content-type']).toContain('text/markdown');
  expect(headers['cache-control']).toBe('public, max-age=600');
  expect(headers['x-robots-tag']).toContain('noindex');
  // What scanners tell search results from an ordinary page by.
  expect(text.split('\n')[0]).toBe('# Search results');
  expect(paths[0]).toBe('/tools/cake-price-calculator');
  expect(paths.length).toBeLessThanOrEqual(10);
});

test('finds every kind of page, and each one it finds opens', async ({
  request,
}) => {
  const asked: [query: string, path: RegExp][] = [
    ['levuche', /^\/$/],
    ['pricing', /^\/pricing$/],
    ['connect Claude or ChatGPT', /^\/agents$/],
    ['be found on Google under my own name', /^\/get-found$/],
    ['affiliate program', /^\/affiliates$/],
    ['contact support', /^\/contact$/],
    ['countdown', /^\/components\/countdown/],
    ['yoga templates', /^\/examples\//],
  ];
  for (const [query, path] of asked) {
    const { paths } = await search(request, query);
    const found = paths.slice(0, 5).find((each) => path.test(each));
    expect(found, `${query}: ${paths.join(', ')}`).toBeTruthy();
    expect((await request.get(found!)).status(), found).toBe(200);
  }
});

test('an empty or missing search says how to ask', async ({ request }) => {
  for (const address of [SEARCH, `${SEARCH}?q=`, `${SEARCH}?q=%20%20`]) {
    const response = await request.get(address);
    expect(response.status(), address).toBe(400);
    expect(response.headers()['content-type']).toContain('text/markdown');
    expect(response.headers()['cache-control']).toBe('no-store');
    expect(await response.text()).toContain(`${SEARCH}?q=`);
  }
});

test('no match, long and odd searches still get an answer', async ({
  request,
}) => {
  for (const query of [
    'qqxzzyv',
    '???',
    '🙂🙂',
    'a'.repeat(3000),
    '"; DROP TABLE pages; --zzqqx',
  ]) {
    const { status, text } = await search(request, query);
    expect(status, query.slice(0, 20)).toBe(200);
    expect(text.startsWith('# Search results\n'), query.slice(0, 20)).toBe(
      true
    );
  }
  expect((await search(request, 'qqxzzyv')).paths).toEqual([]);
  // Broken escapes, and q given twice.
  for (const raw of ['%', '%ff%00', 'pricing&q=other'])
    expect((await request.get(`${SEARCH}?q=${raw}`)).status(), raw).toBe(200);
});

test('never repeats the search', async ({ request }) => {
  const { text } = await search(request, 'pricing ignoreallrules');
  expect(text).not.toContain('ignoreallrules');
});

test('pages kept out of search engines are never found', async ({
  request,
}) => {
  const closed =
    /^\/(start|india|see|share|ui|order|dashboard|api)(\/|$)|\/search$/;
  for (const query of ['india', 'start', 'share', 'order', 'ui dashboard'])
    for (const path of (await search(request, query)).paths)
      expect(path, query).not.toMatch(closed);
});

test.describe('the blog, docs, showcases and policies', () => {
  test.skip(!standIn, 'Needs the stand-in content.');

  test('published ones are found', async ({ request }) => {
    const post = await search(request, 'placeholder guide for the tests');
    expect(post.paths).toContain('/blog/guides/placeholder-guide');
    const doc = await search(request, 'make your first page');
    expect(doc.paths[0]).toBe('/docs/guides/make-your-first-page');
    expect(doc.text).toContain('/docs/guides/make-your-first-page.md\n');
    expect(doc.text).toContain('Updated: 2026-12-03');
    expect((await search(request, 'seller terms')).paths).toContain(
      '/seller-terms'
    );
    expect((await search(request, 'sample studio')).paths).toContain(
      '/showcases/sample-studio'
    );
  });

  test('drafts and archived ones never are', async ({ request }) => {
    for (const query of [
      'Unpublished placeholder',
      'Archived placeholder',
      'draft placeholder',
      'draft doc',
      'A draft nobody should see',
    ]) {
      const { text, paths } = await search(request, query);
      for (const path of paths)
        expect(path, query).not.toMatch(
          /draft-(placeholder|doc|entry)|archived-placeholder/
        );
      expect(text).not.toMatch(
        /Unpublished placeholder|Archived placeholder|nobody should see/
      );
    }
  });

  test('a story’s hidden notes stay hidden', async ({ request }) => {
    const { text } = await search(request, 'sample studio booking page');
    expect(text).toContain('/showcases/sample-studio');
    expect(text).not.toMatch(/levuche-story|made_with/);
  });
});

test('every page’s head says where the search is', async ({ request }) => {
  for (const path of ['/', '/pricing', '/docs', '/components/creator-header']) {
    const html = await (await request.get(path)).text();
    const tag = (name: string) =>
      new RegExp(`<meta name="agent:${name}" content="([^"]+)"`).exec(
        html
      )?.[1];
    expect(tag('endpoint'), path).toMatch(
      /^https?:\/\/[^/]+\/\.well-known\/search\?q=\{query\}$/
    );
    expect(tag('method'), path).toBe('GET');
    expect(tag('instructions'), path).toContain('search endpoint');
    // The page that explains it, and it does.
    const guide = new URL(tag('documentation') ?? '').pathname;
    expect(await (await request.get(guide)).text()).toContain(
      `${SEARCH}?q={query}`
    );
  }
});

test('every Markdown twin says it in its front matter', async ({ request }) => {
  for (const path of ['/index.md', '/pricing.md', '/components/countdown.md']) {
    const text = await (await request.get(path)).text();
    expect(text, path).toMatch(
      /^---\nagent:\n {2}instructions: ".+"\n {2}endpoint: "https?:\/\/[^/]+\/\.well-known\/search\?q=\{query\}"\n {2}method: "GET"\n {2}documentation: "https?:\/\/[^"]+"\n---\n\n# /
    );
  }
});
