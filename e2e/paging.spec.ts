import type { Page } from '@playwright/test';
import { expectNoA11yViolations } from './a11y';
import { test, expect } from './fixtures';
import { standIn } from './stand-in-content';

/**
 * Long lists come 20 a page (#203): a docs folder, the blog index and
 * search, against the stand-in content (e2e/stand-in/), which has 22 docs in
 * Reference and 22 posts in Archive.
 */

const pager = (page: Page) => page.getByRole('navigation', { name: 'Pages' });

async function canonical(page: Page) {
  return page.locator('link[rel="canonical"]').getAttribute('href');
}

test.describe('paging long lists', () => {
  test.skip(!standIn, 'Needs the stand-in docs and blog.');

  test('a docs folder: page 1, page 2 and past the end', async ({ page }) => {
    await page.goto('/docs/reference');
    const titles = page.locator('main ul > li > a .text-lead');
    await expect(titles).toHaveCount(20);
    await expect(titles.first()).toHaveText('Reference page 01');
    expect(await canonical(page)).toMatch(/\/docs\/reference$/);
    await expect(pager(page)).toContainText('Page 1 of 2');
    await expect(
      pager(page).getByRole('link', { name: 'Page 1' })
    ).toHaveAttribute('aria-current', 'page');
    await expectNoA11yViolations(page, 'main');

    await pager(page).getByRole('link', { name: 'Next page, 2' }).click();
    await expect(page).toHaveURL(/\/docs\/reference\?page=2$/);
    await expect(titles).toHaveText(['Reference page 21', 'Reference page 22']);
    await expect(page).toHaveTitle(/Reference · Docs · Page 2/);
    expect(await canonical(page)).toMatch(/\/docs\/reference\?page=2$/);
    await expect(
      pager(page).getByRole('link', { name: 'Previous page, 1' })
    ).toHaveAttribute('href', '/docs/reference');
    await expect(
      pager(page).getByRole('link', { name: /Next page/ })
    ).toHaveCount(0);

    expect((await page.goto('/docs/reference?page=3'))?.status()).toBe(404);
    expect((await page.goto('/docs/reference?page=two'))?.status()).toBe(404);
    await page.goto('/docs/reference?page=1');
    await expect(page).toHaveURL(/\/docs\/reference$/);
  });

  test('a short folder has no pager', async ({ page }) => {
    await page.goto('/docs/guides');
    await expect(page.locator('[data-pager]')).toHaveCount(0);
  });

  test('the blog: page 1, page 2 and past the end', async ({ page }) => {
    await page.goto('/blog');
    // The newest posts are on page 1.
    await expect(
      page.getByRole('link', { name: /Placeholder guide for the tests/ })
    ).toBeVisible();
    await expect(pager(page)).toContainText('Page 1 of 2');
    await pager(page).getByRole('link', { name: 'Page 2' }).click();
    await expect(page).toHaveURL(/\/blog\?page=2$/);
    await expect(page).toHaveTitle(/comparisons and tips · Page 2/);
    expect(await canonical(page)).toMatch(/\/blog\?page=2$/);
    await expect(
      page.getByRole('link', { name: /Archive note 01/ })
    ).toBeVisible();
    await expectNoA11yViolations(page, 'main');
    expect((await page.goto('/blog?page=3'))?.status()).toBe(404);
  });

  test('a blog folder pages too', async ({ page }) => {
    await page.goto('/blog/archive?page=2');
    await expect(page).toHaveTitle(/Archive · Blog · Page 2/);
    await expect(
      page.getByRole('link', { name: /Archive note 02/ })
    ).toBeVisible();
    expect((await page.goto('/blog/archive?page=3'))?.status()).toBe(404);
  });

  test('search keeps its words on every page', async ({ page }) => {
    await page.goto('/docs/search?q=reference');
    await expect(page.getByRole('status')).toHaveText('22 pages found.');
    const next = pager(page).getByRole('link', { name: 'Next page, 2' });
    await expect(next).toHaveAttribute(
      'href',
      '/docs/search?q=reference&page=2'
    );
    await next.click();
    await expect(page).toHaveTitle(/Search the docs · Page 2/);
    await expect(page.getByRole('status')).toHaveText('22 pages found.');
    await expect(
      page.getByRole('link', { name: /Reference page/ })
    ).toHaveCount(2);
    expect((await page.goto('/docs/search?q=reference&page=3'))?.status()).toBe(
      404
    );

    await page.goto('/blog/search?q=archive&page=2');
    await expect(page.getByRole('link', { name: /Archive note/ })).toHaveCount(
      2
    );
  });
});
