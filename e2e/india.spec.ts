import type { Page } from '@playwright/test';
import { expectNoA11yViolations } from './a11y';
import { expect, test } from './fixtures';
import { indiaHeadline } from '../src/lib/india-copy';

/*
 * /india, the page ads in India open: ₹900 and no other price, nothing about
 * selling, and the business the ad was about in the phone.
 */

const phone = (page: Page) =>
  page.getByRole('group', { name: 'Your page on a phone' });

test('opens on the business in the ad, before any script runs', async ({
  request,
}) => {
  const html = await (await request.get('/india?for=tuition')).text();
  expect(html).toContain(indiaHeadline('₹900'));
  expect(html).toContain('Mehta Maths Classes');
  expect(html).toContain('₹900');
  const other = await (await request.get('/india?for=nobody')).text();
  expect(other).toContain('Tamarind House');
});

test('says ₹900 and no other price, and nothing about selling', async ({
  page,
}) => {
  await page.goto('/india');
  const main = page.locator('main');
  await expect(main).toContainText('₹900');
  const words = await main.innerText();
  expect(words).not.toContain('$');
  expect(words).not.toMatch(/\bsell|\bsale|Stripe|5%/i);
  // The header leads to no other price either.
  const header = page.getByRole('banner');
  await expect(header.locator('a[href="/pricing"]')).toHaveCount(0);
  await expect(header).not.toContainText(/sell/i);
  await expectNoA11yViolations(page);
});

test('search engines leave it out', async ({ page }) => {
  await page.goto('/india?for=yoga');
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
    'content',
    /noindex/
  );
  const canonical = page.locator('link[rel="canonical"]');
  expect(await canonical.getAttribute('href')).toMatch(/\/india$/);
});

test('a visitor makes their page and keeps it', async ({ page }) => {
  await page.goto('/india');
  await page
    .getByLabel('What you do')
    .selectOption({ label: 'a yoga teacher' });
  await expect(phone(page)).toContainText('Slow Morning Yoga');
  await page.getByLabel('Your name or brand').fill('Asha Yoga');
  await expect(phone(page)).toContainText('Asha Yoga');
  await page
    .locator('main')
    .getByRole('link', { name: 'Keep this page' })
    .first()
    .click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('asha-yoga.levuche.page');
  await expect(dialog).toContainText('pay ₹900 once');
  await expect(
    dialog.getByRole('link', { name: 'Start my page' })
  ).toHaveAttribute('href', /\/dashboard\?made=1.*#made=/);
});
