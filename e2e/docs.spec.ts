import type { Page } from '@playwright/test';
import { expectNoA11yViolations } from './a11y';
import { test, expect } from './fixtures';
import { standIn } from './stand-in-content';

/**
 * Docs read in their folder's order (#204): the `order:` line in a doc's
 * front matter, then the title, with On this page, previous and next, and
 * FAQPage data from a Questions section. Against the placeholder docs in
 * e2e/stand-in/docs.json.
 */
const FIRST = '/docs/guides/make-your-first-page';
const ORDER = [
  'Make your first page',
  'Edit your page',
  'Publish your page',
  'About these docs',
];

async function jsonLdOf(page: Page): Promise<Record<string, unknown>[]> {
  const blocks = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  return blocks.map((text) => JSON.parse(text) as Record<string, unknown>);
}

test.describe('docs in order', () => {
  test.skip(!standIn, 'Needs the stand-in docs.');

  test('the folder page and the nav list docs by order, then title', async ({
    page,
  }) => {
    await page.goto('/docs/guides');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Guides');
    const titles = page.locator('main ul > li > a .text-lead');
    await expect(titles).toHaveText(ORDER);
    // The nav starts with Guides; the paging tests' Reference folder follows.
    const nav = page
      .getByRole('navigation', { name: 'Docs' })
      .getByRole('link');
    expect((await nav.allTextContents()).slice(0, ORDER.length + 1)).toEqual([
      'Guides',
      ...ORDER,
    ]);
    await expect(page.getByText('Draft doc')).toHaveCount(0);
  });

  test('a doc hides its front matter and shows On this page', async ({
    page,
    isMobile,
  }) => {
    await page.goto(FIRST);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Make your first page'
    );
    const article = page.locator('article');
    await expect(article).not.toContainText('order:');
    await expect(article).not.toContainText('appVersion');
    if (isMobile) {
      await page.locator('summary', { hasText: 'On this page' }).click();
    }
    await expect(
      page.getByRole('navigation', { name: 'On this page' }).getByRole('link')
    ).toHaveCount(4);
    const faq = (await jsonLdOf(page)).find(
      (block) => block['@type'] === 'FAQPage'
    );
    expect(faq?.mainEntity).toHaveLength(1);
    await expectNoA11yViolations(page, 'main');
  });

  test('previous and next stay within the folder, in its order', async ({
    page,
  }) => {
    await page.goto(FIRST);
    const turn = page.getByRole('navigation', { name: 'Previous and next' });
    await expect(turn.getByRole('link')).toHaveCount(1);
    await turn.getByRole('link', { name: /Next\s*Edit your page/ }).click();
    await expect(page).toHaveURL(/\/docs\/guides\/edit-your-page$/);
    await expect(turn.getByRole('link', { name: /Previous/ })).toHaveAttribute(
      'href',
      FIRST
    );
    await expect(turn.getByRole('link', { name: /Next/ })).toHaveAttribute(
      'href',
      '/docs/guides/publish-your-page'
    );
  });
});
