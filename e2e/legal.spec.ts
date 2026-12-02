import { test, expect } from './fixtures';
import { SELLER_TERMS_ANCHORS } from '../src/lib/legal';
import { readJson, standIn } from './stand-in-content';

/**
 * The selling legal pages (website#139). Their text is Buildbase docs; in CI
 * the placeholders in e2e/stand-in/legal/ stand in, so every check runs. On a
 * deployed site a page whose doc isn't published yet says it's being
 * written, and only its address is checked; its version line is checked
 * once its slug has a row in content/legal-versions.json (as in
 * legal-versions.spec.ts).
 */
const listed = new Set(
  readJson<{ versions: { slug: string }[] }>(
    'content',
    'legal-versions.json'
  ).versions.map((row) => row.slug)
);
const SELLING_PAGES = [
  '/seller-terms',
  '/fees',
  '/creator-rules',
  '/buying-from-a-creator',
];

for (const path of SELLING_PAGES) {
  test(`${path} answers and shows its version line`, async ({ page }) => {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const body = page.locator('[data-legal-body]');
    if (!standIn && (await body.count()) === 0) {
      test.info().annotations.push({
        type: 'note',
        description: `${path}: its doc isn't published here yet`,
      });
      return;
    }
    await expect(body).toBeVisible();
    if (!standIn && !listed.has(path.slice(1))) {
      test.info().annotations.push({
        type: 'note',
        description: `${path}: no row in content/legal-versions.json yet, so its version line isn't checked`,
      });
      return;
    }
    const line = page.locator('[data-legal-version]');
    await expect(line, `${path} has no version line`).toBeVisible();
    await expect(line).toHaveAttribute('data-legal-version', /\S/);
    await expect(line).toHaveAttribute(
      'data-legal-effective',
      /^\d{4}-\d{2}-\d{2}$/
    );
  });
}

test('the Seller terms start with the downloads section', async ({ page }) => {
  await page.goto('/seller-terms#downloads');
  const body = page.locator('[data-legal-body]');
  test.skip(
    !standIn && (await body.count()) === 0,
    "The Seller terms aren't published here yet."
  );
  const downloads = page.locator('#downloads');
  await expect(downloads).toHaveCount(1);
  await expect(downloads).toBeVisible();
  // Of the selling-type sections, downloads comes first.
  const ids = await body
    .locator(SELLER_TERMS_ANCHORS.map((id) => `#${id}`).join(', '))
    .evaluateAll((els) => els.map((el) => el.id));
  expect(ids[0]).toBe('downloads');
});

test('the old pack terms address goes to Buying from a creator', async ({
  request,
}) => {
  const response = await request.get('/pack-terms', { maxRedirects: 0 });
  expect(response.status()).toBe(308);
  expect(response.headers().location).toMatch(/\/buying-from-a-creator$/);
});
