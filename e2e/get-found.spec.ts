import { expect } from '@playwright/test';
import { test } from './fixtures';

// The public page about being found on Google and what an own domain adds
// (src/lib/get-found.ts). The price is Buildbase's: the seed in
// content/buildbase/billing.json stands in locally.
test('the page says what every page has, what a domain adds and its price', async ({
  page,
}) => {
  const response = await page.goto('/get-found');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Be found on Google under your own name'
  );
  const main = page.locator('main');
  await expect(main.locator('[data-own-domain-cost]')).toContainText(
    /costs \$\d+(\.\d\d)? a year for one page/
  );
  // One Get started at a time (website-pages): the hero's.
  await expect(
    page.getByRole('link', { name: 'Make your page' }).filter({ visible: true })
  ).toHaveCount(1);
  await expect(
    page
      .getByRole('banner')
      .getByRole('link', { name: 'Get started', exact: true })
  ).toHaveCount(0);
  await main.getByRole('link', { name: 'See what a page costs' }).click();
  await expect(page).toHaveURL(/\/pricing$/);
});

test('it never promises a place on Google', async ({ page }) => {
  await page.goto('/get-found');
  const main = page.locator('main');
  await expect(main).toContainText(
    'A domain doesn’t put you higher on Google by itself, and nobody can promise you a place there.'
  );
  await expect(main).toContainText(
    'Example. Google picks the name, words and icon it shows.'
  );
  // The example is at addresses nobody can claim, never a real page's.
  const example = main.locator('[data-search-example]');
  await expect(example).toContainText('yourname.levuche.page');
  await expect(example).toContainText('yourname.com');
});

test('its questions are there for search engines too', async ({ page }) => {
  await page.goto('/get-found');
  const blocks = (
    await page.locator('script[type="application/ld+json"]').allTextContents()
  ).map((text) => JSON.parse(text));
  const faq = blocks.find((item) => item['@type'] === 'FAQPage');
  expect(faq.mainEntity.length).toBe(6);
  for (const { name } of faq.mainEntity)
    await expect(page.locator('main')).toContainText(name);
});

for (const width of [320, 390, 1024, 1440]) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`the page fits at ${width}px, ${colorScheme}`, async ({
      page,
      isMobile,
    }, testInfo) => {
      test.skip(isMobile, 'Widths are set here; one run is enough.');
      await page.emulateMedia({ colorScheme });
      await page.setViewportSize({ width, height: 900 });
      for (const [path, name] of [
        ['/get-found', 'get-found'],
        ['/pricing', 'pricing'],
      ]) {
        await page.goto(path);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth
        );
        expect(overflow, path).toBeLessThanOrEqual(0);
        await testInfo.attach(`${name}-${width}-${colorScheme}`, {
          body: await page.screenshot({ fullPage: true }),
          contentType: 'image/png',
        });
      }
    });
  }
}
