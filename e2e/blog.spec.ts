import type { Page } from '@playwright/test';
import { expectNoA11yViolations } from './a11y';
import { test, expect } from './fixtures';
import { standIn } from './stand-in-content';

/**
 * A blog post's parts (src/components/content/post-parts.tsx) and the author
 * pages, against the placeholder blog in e2e/stand-in/blog.json.
 */
const POST = '/blog/guides/placeholder-guide';

/** Every JSON-LD block on the page, parsed. */
async function jsonLdOf(page: Page): Promise<Record<string, unknown>[]> {
  const blocks = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  return blocks.map((text) => JSON.parse(text) as Record<string, unknown>);
}

test.describe('a blog post', () => {
  test.skip(!standIn, 'Needs the stand-in blog.');

  test('shows its byline, short answer, contents and questions', async ({
    page,
  }) => {
    await page.goto(POST);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Placeholder guide for the tests'
    );
    const byline = page.getByRole('link', { name: 'Test Author' }).first();
    await expect(byline).toHaveAttribute('href', '/blog/author/test-author');
    await expect(page.getByText(/min read/)).toBeVisible();
    await expect(page.locator('.lv-reading-progress')).toHaveCount(1);
    await expect(page.getByText(/^Updated/)).toBeVisible();
    await expect(
      page.getByRole('complementary', { name: 'In short' })
    ).toContainText('stands in for the short answer');
    const contents = page.getByRole('navigation', { name: 'On this page' });
    await page.getByText('On this page').click();
    await expect(contents.getByRole('link')).toHaveCount(4);
    await expect(
      page.getByRole('heading', { name: 'Is this a placeholder question?' })
    ).toBeVisible();
    await expect(
      page.getByRole('region', { name: 'Written by' })
    ).toBeVisible();
    await expect(
      page.getByRole('heading', { name: 'Make your own page' })
    ).toBeVisible();
    await expect(
      page
        .getByRole('region', { name: 'Read next' })
        .getByRole('link', { name: /Second placeholder post/ })
    ).toBeVisible();
    await expectNoA11yViolations(page, 'main');
  });

  test('describes itself to search engines and AI', async ({ page }) => {
    await page.goto(POST);
    const blocks = await jsonLdOf(page);
    const types = blocks.map((block) => block['@type']);
    expect(types).toEqual(
      expect.arrayContaining(['BlogPosting', 'BreadcrumbList', 'FAQPage'])
    );
    const article = blocks.find((block) => block['@type'] === 'BlogPosting');
    expect(article?.author).toEqual([
      expect.objectContaining({
        '@type': 'Person',
        name: 'Test Author',
        url: expect.stringMatching(/\/blog\/author\/test-author$/),
      }),
    ]);
    expect(article?.articleSection).toBe('Guides');
    const faq = blocks.find((block) => block['@type'] === 'FAQPage');
    expect(faq?.mainEntity).toHaveLength(2);
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
      'content',
      'article'
    );
    // Buildbase's stand-in cover (placehold.co) is no cover at all.
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      /\/og\/blog\.png$/
    );
    await expect(page.locator('main img[src*="placehold.co"]')).toHaveCount(0);
    expect(article?.image).toEqual(expect.stringMatching(/\/og\/blog\.png$/));
  });

  test('a post without questions has no FAQPage data', async ({ page }) => {
    await page.goto('/blog/guides/second-placeholder');
    const types = (await jsonLdOf(page)).map((block) => block['@type']);
    expect(types).toContain('BlogPosting');
    expect(types).not.toContain('FAQPage');
  });

  test('a draft is not served', async ({ request }) => {
    const response = await request.get('/blog/guides/draft-placeholder');
    expect(response.status()).toBe(404);
  });
});

test.describe('author pages', () => {
  test.skip(!standIn, 'Needs the stand-in blog.');

  test('an author page lists their posts', async ({ page }) => {
    await page.goto('/blog/author/test-author');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Test Author'
    );
    await expect(
      page.getByRole('link', { name: /Placeholder guide for the tests/ })
    ).toBeVisible();
    await expect(page.getByRole('link', { name: 'Website' })).toHaveAttribute(
      'href',
      'https://example.com'
    );
    const types = (await jsonLdOf(page)).map((block) => block['@type']);
    expect(types).toContain('ProfilePage');
    await expectNoA11yViolations(page, 'main');
  });

  test('the authors page lists everyone with a post', async ({ page }) => {
    await page.goto('/blog/author');
    await expect(page.getByRole('link', { name: /Test Author/ })).toBeVisible();
    await expect(
      page.getByRole('link', { name: /Second Author/ })
    ).toBeVisible();
  });

  test('an unknown author is a 404', async ({ request }) => {
    const response = await request.get('/blog/author/no-such-person');
    expect(response.status()).toBe(404);
  });

  test('the feed names each post’s author and folder', async ({ request }) => {
    const xml = await (await request.get('/blog/rss.xml')).text();
    expect(xml).toContain('<dc:creator>Test Author</dc:creator>');
    expect(xml).toContain('<category>Guides</category>');
    expect(xml).not.toContain('Unpublished placeholder');
  });
});
