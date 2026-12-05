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

// TODO(Levuche/kit#20): un-skip once kit is released with `feeSplit` and the
// website is on that tag. Playwright can't import kit's TypeScript from
// node_modules, so copy kit's golden fixture (the owner's values at $1, $5,
// $10, $50, $100 and $500) into e2e/stand-in/ and compare each row with it,
// and with kit's `feeSplit` for the same rule.
test.skip('the worked examples match kit’s feeSplit for the fixture amounts', async ({
  page,
}) => {
  await page.goto('/fees');
  const rows = await rowsOf(page);
  const golden = readJson<{ rows: Row[] }>(
    'e2e',
    'stand-in',
    'fee-golden.json'
  ).rows;
  expect(rows).toEqual(golden);
});
