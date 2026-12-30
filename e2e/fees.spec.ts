import type { Page } from '@playwright/test';
import { expectNoA11yViolations } from './a11y';
import { test, expect } from './fixtures';
import { readJson, standIn } from './stand-in-content';

/**
 * The worked examples on /fees (src/components/fee-examples.tsx). Every
 * figure comes from the fee schedule, never from code. In CI the placeholder
 * schedule in e2e/stand-in/fee-schedule.json stands in.
 */
interface Row {
  amount: number;
  fee: number;
  stripe: number;
  net: number;
}

async function rowsOf(page: Page): Promise<Row[]> {
  return page.locator('[data-fee-row]').evaluateAll((els) =>
    els.map((el) => {
      const n = (name: string) => Number(el.getAttribute(`data-${name}`));
      return {
        amount: n('amount'),
        fee: n('fee'),
        stripe: n('stripe'),
        net: n('net'),
      };
    })
  );
}

test('the worked examples follow the fee schedule', async ({ page }) => {
  test.skip(!standIn, 'Needs the stand-in fee schedule.');
  const schedule = readJson<{ examples: number[] }>(
    'e2e',
    'stand-in',
    'fee-schedule.json'
  );
  await page.goto('/fees');
  await expect(page.locator('[data-fee-examples] table')).toBeVisible();
  // The schedule loaded, so the $20 fallback (src/lib/fee-fallback.ts) and
  // its note stay out, and so does the old error.
  await expect(page.locator('[data-fee-fallback-note]')).toHaveCount(0);
  await expect(page.locator('[data-fee-examples]')).not.toContainText(
    'can’t be shown'
  );
  const rows = await rowsOf(page);
  expect(rows.map((row) => row.amount)).toEqual(schedule.examples);
  for (const row of rows) {
    for (const value of [row.fee, row.stripe, row.net]) {
      expect(value).toBeGreaterThanOrEqual(0);
    }
    expect(row.fee + row.stripe + row.net, `${row.amount}`).toBe(row.amount);
  }
  await expectNoA11yViolations(page, '[data-fee-examples]');
});

// The rows on the page come from kit's `feeSplit` (src/lib/fees.ts).
// Playwright can't import kit's TypeScript from node_modules, so the expected
// rows for the stand-in schedule are written out in
// e2e/stand-in/fee-golden.json, worked out with kit's `feeSplit` (website#163).
test('the worked examples match kit’s feeSplit for the stand-in schedule', async ({
  page,
}) => {
  test.skip(!standIn, 'Needs the stand-in fee schedule.');
  await page.goto('/fees');
  const rows = await rowsOf(page);
  const golden = readJson<{ rows: Row[] }>(
    'e2e',
    'stand-in',
    'fee-golden.json'
  ).rows;
  expect(rows).toEqual(golden);
});

// Levuche's fee is 5% of each sale, never more than $149 a year from one page,
// plus Stripe's card fee, and a refund gives back what it took
// (src/lib/seller-fee.ts).
test('the fee page and the home page say 5%', async ({ page }) => {
  test.skip(!standIn, 'Needs the stand-in fees doc.');
  await page.goto('/fees');
  await expect(page.locator('[data-seller-fee]')).toHaveText(
    'Levuche takes 5% of each sale, up to $149 a year from one page. After that it’s 0% until your next year starts. Stripe’s card fee is on top. If you refund a sale, Levuche gives back what it took on it, and Stripe keeps its card fee.'
  );
  await page.goto('/');
  await expect(page.locator('#pricing')).toContainText(
    'Levuche takes 5% of each sale, up to $149 a year from one page. After that it’s 0% until your next year starts. Stripe’s card fee is on top.'
  );
});

// Pricing states the selling fee beside the price, not only in its meta
// description (#501).
test('the pricing page and its twin say 5%', async ({ page, request }) => {
  await page.goto('/pricing');
  await expect(page.locator('main [data-seller-fee]')).toHaveText(
    'Levuche takes 5% of each sale, up to $149 a year from one page. After that it’s 0% until your next year starts. Stripe’s card fee is on top.'
  );
  const twin = await (await request.get('/pricing.md')).text();
  expect(twin).toContain(
    'Levuche takes 5% of each sale, up to $149 a year from one page. After that it’s 0% until your next year starts. Stripe’s card fee is on top.'
  );
});

// Where the questions about selling are answered (#183).
test('the pricing page links to the Selling guide', async ({
  page,
  request,
}) => {
  await page.goto('/pricing');
  const guide = page
    .getByRole('main')
    .getByRole('link', { name: 'Selling guide' });
  await expect(guide).toHaveAttribute('href', '/docs/guides/selling');
  // The stand-in docs don't have the guide; Buildbase does.
  if (!standIn)
    expect((await request.get('/docs/guides/selling')).status()).toBe(200);
});

test('llms.txt gives the 5% fee', async ({ request }) => {
  const text = await (await request.get('/llms.txt')).text();
  expect(text).toContain(
    'Levuche takes 5% of each sale, up to $149 a year from one page. After that it’s 0%'
  );
});
