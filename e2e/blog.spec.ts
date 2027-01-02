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
    isMobile,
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
    // The parts of the line stay apart when read as text (website#356).
    await expect(
      page.locator('article p', { hasText: 'min read' }).first()
    ).toHaveText(/\d{4} · Updated .+ · \d+ min read · Guides$/);
    await expect(
      page.getByRole('complementary', { name: 'In short' })
    ).toContainText('stands in for the short answer');
    // On this page is open on wide screens and folded on phones (#357).
    const contents = page.getByRole('navigation', { name: 'On this page' });
    if (isMobile) {
      await expect(contents).toBeHidden();
      await page.locator('summary', { hasText: 'On this page' }).click();
    }
    await expect(contents.getByRole('link')).toHaveCount(4);
    // The trail ends with the post itself, not a link (#357).
    const current = page
      .getByRole('navigation', { name: 'Breadcrumb' })
      .getByRole('listitem')
      .last();
    await expect(current).toHaveText(/Placeholder guide for the tests/);
    await expect(current.getByRole('link')).toHaveCount(0);
    await expect(current.locator('[aria-current="page"]')).toHaveCount(1);
    await expect(
      page.getByRole('heading', { name: 'Is this a placeholder question?' })
    ).toBeVisible();
    // One Written by region, however many authors (#357).
    await expect(page.getByRole('region', { name: 'Written by' })).toHaveCount(
      1
    );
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

  test('leads to the free tools it is about, or to none', async ({ page }) => {
    await page.goto('/blog/guides/second-placeholder');
    const tools = page.getByRole('region', { name: 'Free tools for this' });
    await expect(
      tools.getByRole('link', { name: 'QR code maker for your link' })
    ).toHaveAttribute('href', '/tools/link-qr-code-maker');
    await expectNoA11yViolations(page, 'main');
    await page.goto(POST);
    await expect(tools).toHaveCount(0);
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

  test('a post keeps its cover a place while it loads', async ({ page }) => {
    await page.goto('/blog/guides/second-placeholder');
    const cover = page.getByTestId('page-cover');
    await expect(cover).toHaveAttribute('src', 'https://example.com/cover.png');
    await expect(cover).toHaveAttribute('width', '1200');
    await expect(cover).toHaveAttribute('height', '630');
    await expect(cover).toHaveAttribute('fetchpriority', 'high');
  });

  test('a post without questions has no FAQPage data', async ({ page }) => {
    await page.goto('/blog/guides/second-placeholder');
    const types = (await jsonLdOf(page)).map((block) => block['@type']);
    expect(types).toContain('BlogPosting');
    expect(types).not.toContain('FAQPage');
  });

  test('a table keeps its words whole', async ({ page }) => {
    await page.goto('/blog/guides/second-placeholder');
    // A one-word cell stays on one line rather than breaking letter by
    // letter when the table is wide.
    for (const cell of [
      page.getByRole('columnheader', { name: 'Tool' }),
      page.getByRole('cell', { name: 'Koji' }),
    ]) {
      // A cell is as tall as its row, so count the text's own lines.
      const lines = await cell.evaluate((element) => {
        const range = document.createRange();
        range.selectNodeContents(element);
        const tops = [...range.getClientRects()].map((box) =>
          Math.round(box.top)
        );
        return new Set(tops).size;
      });
      expect(lines).toBe(1);
    }
    // The page itself never scrolls sideways; a wide table scrolls alone.
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('a draft is not served', async ({ request }) => {
    const response = await request.get('/blog/guides/draft-placeholder');
    expect(response.status()).toBe(404);
  });

  test('an archived post is not served', async ({ request }) => {
    const response = await request.get('/blog/guides/archived-placeholder');
    expect(response.status()).toBe(404);
  });
});

test.describe('the blog in llms.txt and llms-full.txt', () => {
  test.skip(!standIn, 'Needs the stand-in blog.');

  test('llms.txt lists each published post under its folder', async ({
    request,
  }) => {
    const response = await request.get('/llms.txt');
    expect(response.status()).toBe(200);
    expect(response.headers()['cache-control']).toBe('public, max-age=600');
    const text = await response.text();
    const blog = text.slice(text.indexOf('\n## Blog\n'));
    expect(blog).toContain('\n### Guides\n');
    expect(blog).toMatch(
      /- \[Placeholder guide for the tests\]\(https?:\/\/[^)]+\/blog\/guides\/placeholder-guide\): A placeholder description/
    );
    expect(blog).toMatch(
      /- \[Second placeholder post\]\([^)]+\/blog\/guides\/second-placeholder\): Another placeholder post for the tests\./
    );
    expect(text).toContain('/llms-full.txt');
    for (const hidden of ['Unpublished placeholder', 'Archived placeholder'])
      expect(text).not.toContain(hidden);
    expect(text).not.toContain('draft-placeholder');
    expect(text).not.toContain('archived-placeholder');
  });

  test('llms-full.txt gives each published post in full', async ({
    request,
  }) => {
    const response = await request.get('/llms-full.txt');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain('text/plain');
    expect(response.headers()['cache-control']).toBe('public, max-age=600');
    const text = await response.text();
    expect(text).toMatch(/^# Levuche\n/);
    expect(text).toContain('\n## Blog\n');
    expect(text).toContain('\n### Placeholder guide for the tests\n');
    expect(text).toMatch(
      /\nURL: https?:\/\/[^\n]+\/blog\/guides\/placeholder-guide\n/
    );
    expect(text).toContain('\nUpdated: 2026-12-03\n');
    expect(text).toContain('A placeholder description that stands in');
    // The body, its headings under the title and its links absolute.
    expect(text).toContain('\n#### First section\n');
    expect(text).toContain('##### Is this a placeholder question?');
    expect(text).toMatch(/\[link to pricing\]\(https?:\/\/[^)]+\/pricing\)/);
    expect(text).toContain('\n### Second placeholder post\n');
    for (const hidden of ['Unpublished placeholder', 'Archived placeholder'])
      expect(text).not.toContain(hidden);
  });
});

test.describe('the blog index', () => {
  test.skip(!standIn, 'Needs the stand-in blog.');

  test('each card shows its cover, tags and authors', async ({ page }) => {
    await page.goto('/blog');
    const guide = page.getByRole('link', {
      name: /Placeholder guide for the tests/,
    });
    await expect(guide.getByTestId('entry-tags')).toHaveText('#Testing');
    await expect(guide.getByTestId('entry-authors')).toHaveText(
      'By Test Author'
    );
    // The placehold.co stand-in is not a cover.
    await expect(guide.getByTestId('entry-cover')).toHaveCount(0);

    const second = page.getByRole('link', { name: /Second placeholder post/ });
    // Each title is a heading, for the page's outline (website#357).
    await expect(second.getByRole('heading', { level: 2 })).toContainText(
      'Second placeholder post'
    );
    await expect(second.getByTestId('entry-cover')).toHaveAttribute(
      'src',
      'https://example.com/cover.png'
    );
    // Only the first card's cover comes at once.
    await expect(second.getByTestId('entry-cover')).toHaveAttribute(
      'loading',
      'lazy'
    );
    // Co-authors are both named, in the post's order.
    await expect(second.getByTestId('entry-authors')).toHaveText(
      'By Second Author and Test Author'
    );
    await expectNoA11yViolations(page, 'main');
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
    await expect(
      page.getByRole('link', { name: 'Website', exact: true })
    ).toHaveAttribute('href', 'https://example.com');
    const types = (await jsonLdOf(page)).map((block) => block['@type']);
    expect(types).toContain('ProfilePage');
    // A person's page, not a website, to link previews (#406).
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute(
      'content',
      'profile'
    );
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

test.describe('the blog’s hub pages (#336, #384)', () => {
  test.skip(!standIn, 'Needs the stand-in blog.');

  test('each has its own title, description and words', async ({ page }) => {
    const seen = new Set<string>();
    for (const path of [
      '/blog',
      '/blog?page=2',
      '/blog/guides',
      '/blog/archive',
      '/blog/archive?page=2',
    ]) {
      await page.goto(path);
      const description = await page
        .locator('meta[name="description"]')
        .getAttribute('content');
      expect(description!.length, path).toBeLessThanOrEqual(160);
      seen.add(await page.title());
      seen.add(description!);
    }
    expect(seen.size).toBe(10);

    await page.goto('/blog/guides');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Guides to selling from one page'
    );
    await expect(
      page.getByRole('heading', { level: 2, name: 'About these posts' })
    ).toBeVisible();
    await expectNoA11yViolations(page, 'main');
  });

  test('the topics are down the side, with how many posts each holds (#682)', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Phones have the Topics button.');
    await page.goto('/blog');
    const list = page.getByTestId('side-list');
    await expect(
      list.getByRole('link', { name: /^All posts/ })
    ).toHaveAttribute('aria-current', 'page');
    await list.getByRole('link', { name: /^Guides \d+$/ }).click();
    await expect(page).toHaveURL(/\/blog\/guides$/);
    await expect(list.getByRole('link', { name: /^Guides/ })).toHaveAttribute(
      'aria-current',
      'page'
    );
    await expectNoA11yViolations(page, 'main');
  });

  test('home and pricing link the newest posts (#335)', async ({ page }) => {
    for (const path of ['/', '/pricing']) {
      await page.goto(path);
      const block = page.locator('#blog');
      await expect(
        block.getByRole('heading', { level: 2, name: 'From the blog' })
      ).toBeVisible();
      await expect(block.locator('li a[href^="/blog/"]')).toHaveCount(3);
      await expect(
        block.getByRole('link', { name: 'See every post' })
      ).toHaveAttribute('href', '/blog');
    }
  });

  test('a post’s cover has words for its picture (#337)', async ({ page }) => {
    await page.goto('/blog/guides/second-placeholder');
    await expect(
      page.getByAltText('Cover picture for “Second placeholder post”')
    ).toHaveCount(1);
  });
});
