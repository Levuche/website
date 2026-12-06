import type { APIRequestContext } from '@playwright/test';
import { test, expect } from './fixtures';
import { standIn } from './stand-in-content';

/**
 * One search for the docs, the sections and the blog (#207): /docs/search
 * finds every section the way /components does, before the docs and posts.
 */

type Section = { type: string; name: string; keywords: string[] };

/** Whether a docs search for `query` lists section `id`, on any page. */
async function lists(request: APIRequestContext, query: string, id: string) {
  for (let page = 1; page <= 20; page++) {
    const response = await request.get(
      `/docs/search?q=${encodeURIComponent(query)}${page > 1 ? `&page=${page}` : ''}`
    );
    if (response.status() !== 200) return false;
    const html = await response.text();
    if (html.includes(`href="/components/${id}"`)) return true;
    // No link to the next page: the results end here.
    if (!html.includes(`page=${page + 1}"`)) return false;
  }
  return false;
}

test('every section is found by its name and by each of its keywords', async ({
  request,
}, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'The same on every screen.');
  test.setTimeout(240_000);
  const catalog = await (await request.get('/components.json')).json();
  const sections: Section[] = catalog.sections;
  expect(sections.length).toBeGreaterThanOrEqual(30);
  const missed: string[] = [];
  for (const section of sections) {
    for (const query of [section.name, ...section.keywords]) {
      if (!(await lists(request, query, section.type)))
        missed.push(`${section.type}: "${query}"`);
    }
  }
  expect(missed).toEqual([]);
});

test('a docs search lists sections first, then docs, then posts', async ({
  page,
}) => {
  await page.goto('/docs/search?q=whatsapp');
  const sections = page.locator('[data-results="section"]');
  await expect(
    sections.getByRole('link', { name: /Message button/i })
  ).toBeVisible();

  // Sections, docs and posts each under their own heading, in that order.
  test.skip(!standIn, 'Needs the stand-in docs and blog.');
  await page.goto('/docs/search?q=end-to-end');
  const groups = page.locator('[data-results]');
  const kinds = await groups.evaluateAll((nodes) =>
    nodes.map((node) => node.getAttribute('data-results'))
  );
  expect(kinds.filter((kind) => kind !== 'section')).toEqual(['doc', 'post']);
  if (kinds.includes('section')) expect(kinds[0]).toBe('section');
  await expect(
    page.getByRole('heading', { level: 2, name: 'Blog posts' })
  ).toBeVisible();
  await expect(
    page.locator('[data-results="post"]').getByRole('link', {
      name: /Placeholder guide for the tests/,
    })
  ).toHaveAttribute('href', /^\/blog\//);
  await expect(page.getByRole('status')).toContainText(
    / pages? and \d+ posts? found\./
  );
});

test('a search in a docs folder or tag lists only docs', async ({ page }) => {
  await page.goto('/docs/search?q=whatsapp&in=no/such/folder');
  await expect(page.locator('[data-results="section"]')).toHaveCount(0);
  await page.goto('/blog/search?q=whatsapp');
  await expect(page.locator('[data-results="section"]')).toHaveCount(0);
});
