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

for (const id of SELLER_TERMS_ANCHORS.filter((one) => one !== 'downloads')) {
  test(`the Seller terms open at the ${id} section`, async ({ page }) => {
    await page.goto(`/seller-terms#${id}`);
    const section = page.locator(`#${id}`);
    // The section comes with Seller terms 1.3: before it's published here,
    // there's nothing to open.
    test.skip(
      !standIn && (await section.count()) === 0,
      `The ${id} section isn't published here yet.`
    );
    await expect(section).toHaveCount(1);
    await expect(section).toBeVisible();
  });
}

test('the old pack terms address goes to Buying from a creator', async ({
  request,
}) => {
  const response = await request.get('/pack-terms', { maxRedirects: 0 });
  expect(response.status()).toBe(308);
  expect(response.headers().location).toMatch(/\/buying-from-a-creator$/);
});

// Addresses people guess go to the real page (next.config.ts), so a typed
// /refund-policy doesn't end on a 404 (17 Dec 2026).
const GUESSES: [string, string][] = [
  ['/refund-policy', '/refunds'],
  ['/refund', '/refunds'],
  ['/privacy-policy', '/privacy'],
  ['/cookie-policy', '/cookies'],
  ['/terms-of-service', '/terms'],
  ['/terms-and-conditions', '/terms'],
];

for (const [guess, real] of GUESSES) {
  test(`${guess} goes to ${real}`, async ({ request }) => {
    const response = await request.get(guess, { maxRedirects: 0 });
    expect(response.status()).toBe(308);
    expect(response.headers().location).toMatch(new RegExp(`${real}$`));
  });
}

test('every link in the legal menu leads to a real page', async ({
  page,
  request,
}) => {
  await page.goto('/terms');
  const menu = page.getByRole('navigation', { name: 'Legal and security' });
  const hrefs = await menu
    .getByRole('link')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
  expect(hrefs.length).toBeGreaterThan(5);
  for (const href of new Set(hrefs)) {
    const response = href.startsWith('/')
      ? await request.get(href)
      : await page.request.get(href);
    expect(response.status(), href).toBe(200);
  }
});

test('the box about security issues never links to the page it is on (#325)', async ({
  page,
}) => {
  const box = page.locator('aside', { hasText: 'Found a security issue?' });
  await page.goto('/terms');
  await expect(box.getByText('for how we handle reports')).toBeVisible();
  await expect(box.locator('p a[href="/security"]')).toHaveCount(1);
  await page.goto('/security');
  await expect(
    box.getByText('This page says how we handle reports.')
  ).toBeVisible();
  await expect(box.locator('p a[href="/security"]')).toHaveCount(0);
});
