import { expect } from '@playwright/test';
import { test } from './fixtures';

// The public affiliate program page (Levuche affiliate program): what each
// add-on earns, read from Buildbase Billing (the seed in
// content/buildbase/billing.json stands in locally), a row for add-ons
// launched later, and the way to join and to the terms.
test('the affiliate page shows what each add-on earns', async ({ page }) => {
  const response = await page.goto('/affiliates');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toContainText('30%');
  const table = page.getByRole('table');
  await expect(table).toBeVisible();
  // Each add-on on sale has a row, plus one for add-ons launched later.
  const rows = table.locator('[data-commission-row]');
  expect(await rows.count()).toBeGreaterThan(0);
  for (const row of await rows.all())
    await expect(row.getByRole('cell').nth(1)).toContainText('$');
  await expect(table).toContainText('Every extra we launch later');
  await expect(page.locator('[data-affiliate-currency]')).toContainText(
    'You earn 30% of what they paid, and we pay you in US dollars.'
  );
  // Joining happens on the app's affiliate screen.
  await expect(page.locator('[data-affiliate-join]').first()).toHaveAttribute(
    'href',
    /\/affiliates$/
  );
  await page.getByRole('link', { name: 'Read the terms' }).click();
  await expect(page).toHaveURL(/\/affiliate-terms$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Affiliate terms'
  );
});

// The Workers put the visitor's currency on the request (currency.ts); here
// the header says it. A deployed site's Workers write their own.
test.describe('from India', () => {
  test.skip(Boolean(process.env.E2E_BASE_URL), 'the Workers set the header');
  test.use({ extraHTTPHeaders: { 'x-levuche-currency': 'inr' } });

  test('prices and earnings are in rupees', async ({ page }) => {
    await page.goto('/affiliates');
    const row = page.locator('[data-commission-row="levuche"]');
    await expect(row).toContainText('₹900');
    await expect(row).toContainText('₹270');
    await expect(page.getByRole('table')).not.toContainText('$');
    await expect(page.locator('[data-affiliate-example]')).not.toContainText(
      '$'
    );
    await expect(page.locator('[data-affiliate-currency]')).toContainText(
      'These prices are in Indian rupees'
    );
  });
});

test('the questions say what earns nothing (#303, #572)', async ({ page }) => {
  await page.goto('/affiliates');
  for (const question of [
    'Do I earn on what a creator sells from their page?',
    'Do sales from Europe count?',
  ])
    await expect(page.locator('main')).toContainText(question);
});

for (const width of [320, 390, 1280]) {
  test(`the affiliate page fits at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/affiliates');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}
