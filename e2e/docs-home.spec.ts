import { expectNoA11yViolations } from './a11y';
import { test, expect } from './fixtures';
import { standIn } from './stand-in-content';

/**
 * The docs home (#205): search, cards and Start here from the `docs-home`
 * collection (its seed without a token), the "If something goes wrong"
 * index from the stand-in docs, and links to pages that already exist.
 */
test.describe('the docs home', () => {
  test.skip(!standIn, 'Needs the stand-in docs.');

  test('points to guides, sections and the pages that exist', async ({
    page,
  }) => {
    await page.goto('/docs');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Docs');
    await expect(
      page.getByRole('searchbox', { name: 'Search the docs' })
    ).toBeVisible();

    // The seed's "Get started" card points at /docs/guides/sites, which the
    // stand-in docs don't have, so it is hidden rather than a dead link.
    const cards = page.locator('[data-docs-cards] a');
    await expect(cards).toHaveCount(2);
    await expect(cards.nth(0)).toHaveAttribute('href', '/docs/guides');
    await expect(cards.nth(1)).toHaveAttribute('href', '/components');
    await expect(page.locator('main a[href="/docs/guides/sites"]')).toHaveCount(
      0
    );

    await expect(page.locator('[data-start-here] li')).toHaveCount(3);

    for (const href of [
      '/pricing',
      '/examples',
      '/agents',
      '/components.json',
      '/examples.json',
      '/llms.txt',
    ]) {
      await expect(page.locator(`main a[href="${href}"]`)).toHaveCount(1);
    }
    await expectNoA11yViolations(page, 'main');
  });

  test('indexes each doc’s fixes, linked, not copied', async ({ page }) => {
    await page.goto('/docs');
    const index = page.locator('[data-trouble-index]');
    await expect(
      index.getByRole('heading', { level: 2, name: 'If something goes wrong' })
    ).toBeVisible();
    const problem = index.getByRole('link', { name: '"Placeholder error"' });
    await expect(problem).toHaveAttribute(
      'href',
      '/docs/guides/publish-your-page#md-if-something-goes-wrong'
    );
    // The fix itself stays on the guide.
    await expect(index).not.toContainText('placeholder fix');
    await problem.click();
    await expect(page.locator('#md-if-something-goes-wrong')).toBeVisible();
  });
});

test('the docs home works with no scripts', async ({ browser }) => {
  test.skip(!standIn, 'Needs the stand-in docs.');
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto('/docs');
  await expect(page.locator('[data-docs-cards] a')).toHaveCount(2);
  await expect(page.locator('[data-trouble-index] a').first()).toBeVisible();
  await context.close();
});
