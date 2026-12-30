import { expect } from '@playwright/test';
import { expectNoA11yViolations } from './a11y';
import { test } from './fixtures';
import { expectCleanLayout } from './layout';

// The free tools (/tools, src/lib/tools). Their sums are tested in
// src/lib/tools/tools.test.ts: here, that the pages join up.

const TOOLS = [
  ['cake-price-calculator', '$68'],
  ['tattoo-price-calculator', '$375'],
  ['art-commission-price-calculator', '$210'],
  ['handmade-price-calculator', '$41'],
  ['monthly-or-pay-once', '$144'],
] as const;

/** The page behind Keep this page, as the app reads it. */
function kept(href: string) {
  const made = new URL(href, 'https://levuche.com').hash.replace('#made=', '');
  return JSON.parse(Buffer.from(made, 'base64url').toString('utf8'));
}

test('every tool is on /tools with a sample answer, and in the footer', async ({
  page,
}) => {
  await page.goto('/tools');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Free tools for people who sell from one link'
  );
  const main = page.locator('main');
  const footer = page.getByRole('contentinfo');
  for (const [slug, answer] of TOOLS) {
    const card = main.getByRole('listitem').filter({
      has: page.locator(`a[href="/tools/${slug}"]`),
    });
    await expect(card).toContainText(answer);
    await expect(footer.locator(`a[href="/tools/${slug}"]`)).toHaveCount(1);
  }
});

test('the header leads to the free tools at every width', async ({
  page,
  isMobile,
}) => {
  await page.goto('/pricing');
  const header = page.getByRole('banner');
  if (isMobile) await header.getByRole('button', { name: 'Menu' }).click();
  await header
    .getByRole('link', { name: 'Free tools', exact: true })
    .filter({ visible: true })
    .click();
  await expect(page).toHaveURL(/\/tools$/);
});

test.describe('with no script', () => {
  test.use({ javaScriptEnabled: false });
  for (const [slug, answer] of TOOLS)
    test(`${slug} has its answer and the page it becomes`, async ({ page }) => {
      await page.goto(`/tools/${slug}`);
      await expect(
        page.getByRole('region', { name: 'Your answer' })
      ).toContainText(answer);
      await expect(page.locator('.tool-phone .pg')).toHaveCount(1);
      await expect(
        page.getByRole('link', { name: 'Keep this page' })
      ).toHaveAttribute('href', /^\/dashboard/);
    });
});

test('a cake’s price follows what is typed, onto the page they keep', async ({
  page,
}) => {
  await page.goto('/tools/cake-price-calculator');
  const answer = page.getByRole('region', { name: 'Your answer' });
  await page.getByLabel('Name of the cake').fill('Lemon drip cake');
  await page.getByLabel('Ingredients').fill('30');
  await expect(answer).toContainText('$87');
  await page.getByLabel('Your bakery’s name').fill('Asha Bakes');
  const phone = page.locator('.tool-phone');
  await expect(phone).toContainText('Asha Bakes');
  await expect(phone).toContainText('Lemon drip cake');
  await expect(phone).toContainText('$87');
  const keep = page.getByRole('link', { name: 'Keep this page' });
  await expect(keep).toHaveAttribute('href', /#made=/);
  const made = kept((await keep.getAttribute('href'))!);
  expect(made).toMatchObject({
    name: 'Asha Bakes',
    named: true,
    address: 'asha-bakes',
  });
  expect(JSON.stringify(made.blocks)).toContain('"$87"');
  // What they typed is only ever after the #, which no server is sent.
  expect(page.url()).toMatch(/\/tools\/cake-price-calculator$/);
});

test('odd numbers still get a calm answer', async ({ page }) => {
  await page.goto('/tools/cake-price-calculator');
  const answer = page.getByRole('region', { name: 'Your answer' });
  for (const label of ['Ingredients', 'Box and board', 'Time it takes'])
    await page.getByLabel(label).fill('abc');
  await expect(answer).toContainText('$0');
  await expect(answer).toContainText('You haven’t added any time');
  await page.getByLabel('Ingredients').fill('9'.repeat(16));
  await expect(answer).not.toContainText(/NaN|Infinity/);
});

test('another currency starts from its own numbers', async ({ page }) => {
  await page.goto('/tools/cake-price-calculator');
  await page.getByLabel('Currency').selectOption('inr');
  await expect(page.getByRole('region', { name: 'Your answer' })).toContainText(
    '₹1,284'
  );
  await expect(page.locator('.tool-phone')).toContainText('₹1,284');
});

test.describe('a visitor in India', () => {
  test.skip(
    Boolean(process.env.E2E_BASE_URL),
    'on a deployed site the Workers say the currency'
  );
  test.use({ extraHTTPHeaders: { 'x-levuche-currency': 'inr' } });
  test('starts in rupees', async ({ page }) => {
    await page.goto('/tools/cake-price-calculator');
    await expect(page.getByLabel('Currency')).toHaveValue('inr');
    await expect(
      page.getByRole('region', { name: 'Your answer' })
    ).toContainText('₹1,284');
  });
});

test('the answer can be copied', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/tools/art-commission-price-calculator');
  await page.getByRole('button', { name: 'Copy the three prices' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'Sketch: $84\nFlat color: $147\nFinished: $210'
  );
});

test('a tool that isn’t there answers 404', async ({ request }) => {
  expect((await request.get('/tools/no-such-tool')).status()).toBe(404);
});

for (const colorScheme of ['light', 'dark'] as const)
  for (const path of ['/tools', ...TOOLS.map(([slug]) => `/tools/${slug}`)])
    test(`${path} can be used by everyone, ${colorScheme}`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      await expectNoA11yViolations(page);
    });

// layout.spec.ts looks at two of the tools: this looks at each of them, with
// the longest name and numbers someone may type.
for (const [slug] of TOOLS)
  test(`${slug} holds together with long words and numbers`, async ({
    page,
    isMobile,
  }, testInfo) => {
    test.skip(isMobile, 'It sets its own widths.');
    await page.goto(`/tools/${slug}`);
    const form = page.locator('main form');
    for (const box of await form.locator('input[inputmode=decimal]').all())
      await box.fill('12345.67');
    await form.getByRole('textbox').last().fill('Bernadette’s '.repeat(5));
    for (const width of [320, 390, 768, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expectCleanLayout(page, testInfo, `${slug}-${width}`);
    }
  });
