import { expect, test } from './fixtures';

/*
 * The example pages: made-up creator pages built from the editor's
 * sections in brand themes (src/lib/examples). The home page shows a row
 * of 20, two from each category, with a link to the gallery at /examples.
 */

test('the home page shows 20 example pages and links to the gallery', async ({
  page,
}) => {
  await page.goto('/');
  const section = page.locator('#examples');
  await expect(
    section.getByRole('heading', { level: 2, name: 'Pages made with Levuche' })
  ).toBeVisible();
  const cards = section.locator('[data-example-card]');
  await expect(cards).toHaveCount(20);
  // Each card's one link is its name, to the example's own page.
  await expect(cards.first().getByRole('link')).toHaveAttribute(
    'href',
    /^\/examples\/[a-z]+\/[a-z0-9-]+$/
  );
  // The first card draws its page once it is near the screen.
  await cards.first().scrollIntoViewIfNeeded();
  await expect(
    cards.first().locator('[data-example-block]').first()
  ).toBeAttached();
  await expect(
    section.getByRole('link', { name: /Browse all 200 examples/ })
  ).toHaveAttribute('href', '/examples');

  // A category shows its own 20.
  await section.getByRole('button', { name: /^Food/ }).click();
  await expect(section.getByRole('button', { name: /^Food/ })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await expect(cards).toHaveCount(20);
  await expect(cards.first().getByRole('link')).toHaveAttribute(
    'href',
    /^\/examples\/food\//
  );
});

test('the row of examples does not make a phone page scroll sideways', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  await expect(page.locator('#examples [data-example-card]')).toHaveCount(20);
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(375);
});
