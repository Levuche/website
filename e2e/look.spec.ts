import { test, type Page } from '@playwright/test';
const shot = async (page: Page, name: string) => {
  await page.waitForTimeout(1500);
  await page.screenshot({ path: `look/${name}.png` });
};
const go = (page: Page, path: string) =>
  page.goto(path, { waitUntil: 'networkidle' });
test.describe('computer', () => {
  test.use({ viewport: { width: 1440, height: 900 } });
  test('showcases', async ({ page }) => {
    await go(page, '/showcases');
    await shot(page, 'c1-showcases');
    await go(page, '/showcases/category/teaching-and-learning');
    await shot(page, 'c2-showcases-category');
    await go(page, '/showcases?q=zebra');
    await shot(page, 'c3-showcases-none');
  });
  test('examples', async ({ page }) => {
    await go(page, '/examples');
    await shot(page, 'c4-examples');
    await page.evaluate(() => window.scrollTo(0, 700));
    await shot(page, 'c5-examples-scrolled');
    await go(page, '/examples/food');
    await shot(page, 'c6-examples-food');
    await go(page, '/examples/layouts/shop-front');
    await shot(page, 'c7-examples-layout');
  });
  test('components', async ({ page }) => {
    await go(page, '/components');
    await shot(page, 'c8-components');
    await page.getByTestId('side-list').getByRole('link', { name: /^Offers/ }).click();
    await shot(page, 'c9-components-kind');
  });
  test('blog', async ({ page }) => {
    await go(page, '/blog');
    await shot(page, 'c10-blog');
    await page.emulateMedia({ colorScheme: 'dark' });
    await go(page, '/examples');
    await shot(page, 'c11-examples-dark');
  });
});
test.describe('phone', () => {
  test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
  for (const [name, path, inside] of [
    ['showcases', '/showcases', 'Teaching and learning'],
    ['examples', '/examples', 'Layouts'],
    ['components', '/components', 'Offers and bookings'],
    ['blog', '/blog', ''],
  ])
    test(name, async ({ page }) => {
      await go(page, path);
      await shot(page, `p-${name}-1`);
      await page.getByTestId('side-list-button').click();
      await shot(page, `p-${name}-2`);
      if (inside) {
        await page.getByRole('dialog').getByRole('button', { name: new RegExp(`^${inside}`) }).click();
        await shot(page, `p-${name}-3`);
      }
    });
});
