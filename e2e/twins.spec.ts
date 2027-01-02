import { expect, test } from './fixtures';
import { standIn } from './stand-in-content';
import { withoutSearchBlock } from './without-search-block';

/*
 * Docs and section pages as Markdown (#208): each answers an agent's
 * `Accept: text/markdown` with its twin, which is also at <page>.md, and
 * links the twin from its head. Browsers still get HTML.
 */
const DOC = '/docs/guides/make-your-first-page';

async function checkTwin(
  page: import('@playwright/test').Page,
  request: import('@playwright/test').APIRequestContext,
  path: string
) {
  const response = await page.goto(path);
  expect(response?.headers()['content-type']).toContain('text/html');
  expect(response?.headers()['vary']).toMatch(/\baccept\b/i);
  const title = (await page.locator('main h1').first().textContent())?.trim();
  await expect(
    page.locator('link[rel="alternate"][type="text/markdown"]')
  ).toHaveAttribute('href', new RegExp(`${path}\\.md$`));

  const asked = await request.get(path, {
    headers: { Accept: 'text/markdown' },
  });
  expect(asked.status()).toBe(200);
  expect(asked.headers()['content-type']).toContain('text/markdown');
  expect(asked.headers()['link']).toContain(`${path}>; rel="canonical"`);
  const text = await asked.text();
  expect(withoutSearchBlock(text).split('\n')[0]).toBe(`# ${title}`);

  const own = await request.get(`${path}.md`);
  expect(own.status()).toBe(200);
  expect(own.headers()['content-type']).toContain('text/markdown');
  expect(await own.text()).toBe(text);
  return text;
}

test('a section page has a Markdown twin', async ({ page, request }) => {
  const text = await checkTwin(page, request, '/components/creator-header');
  for (const heading of [
    'What it’s for',
    'Add it to your page',
    'Settings',
    'Add it with an AI agent',
  ])
    expect(text).toContain(`\n## ${heading}\n`);
  expect(text).toContain('"type": "creator-header"');
});

test('an unknown section has no twin', async ({ request }) => {
  const res = await request.get('/components/no-such-section.md');
  expect(res.status()).toBe(404);
});

test('the catalog gives each section its help', async ({ request }) => {
  const catalog = (await (await request.get('/components.json')).json()) as {
    sections: {
      type: string;
      help: { markdown: string; addIt: string[]; guide: string };
    }[];
  };
  for (const section of catalog.sections) {
    expect(section.help.markdown).toMatch(
      new RegExp(`/components/${section.type}\\.md$`)
    );
    expect(section.help.addIt.length).toBeGreaterThan(0);
    expect(section.help.guide).toMatch(/\/docs\//);
  }
});

test.describe('docs twins', () => {
  test.skip(!standIn, 'Needs the stand-in docs.');

  test('a doc has a Markdown twin', async ({ page, request }) => {
    const text = await checkTwin(page, request, DOC);
    expect(text).toContain('Page: ');
    expect(text).not.toContain('order:');
  });

  test('a folder lists its docs as twins', async ({ page, request }) => {
    const text = await checkTwin(page, request, '/docs/guides');
    expect(text).toContain(`${DOC}.md)`);
  });

  test('search keeps answering in HTML', async ({ request }) => {
    const res = await request.get('/docs/search?q=page', {
      headers: { Accept: 'text/markdown' },
    });
    expect(res.headers()['content-type']).toContain('text/html');
  });

  test('a missing doc has no twin', async ({ request }) => {
    const res = await request.get('/docs/guides/no-such-doc.md');
    expect(res.status()).toBe(404);
  });
});
