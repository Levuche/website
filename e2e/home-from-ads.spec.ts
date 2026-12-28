import type { Page } from '@playwright/test';
import { expectNoA11yViolations } from './a11y';
import { expect, test } from './fixtures';

/*
 * An ad opens the home page on the business it is about
 * (src/lib/home/arrive.ts).
 */

const phone = (page: Page) =>
  page.getByRole('group', { name: 'Your page on a phone' });

for (const [id, layout, name] of [
  ['gym', '', 'Back Lot Gym'],
  ['house-cleaner', 'menu', ''],
  ['barber', 'menu', ''],
])
  test(`an ad for ${id} opens on that page`, async ({ page }) => {
    const query = layout ? `for=${id}&layout=${layout}` : `for=${id}`;
    await page.goto(`/?${query}&utm_source=meta&utm_campaign=us20`);
    await expect(phone(page)).not.toContainText('Sourdough, week one');
    if (name) await expect(phone(page)).toContainText(name);
    // One page for search engines, whatever the ad's address.
    const canonical = page.locator('link[rel="canonical"]');
    expect(await canonical.getAttribute('href')).not.toContain('?');
    await expectNoA11yViolations(page);
  });

test('a business nobody has opens the usual page', async ({ page }) => {
  await page.goto('/?for=nobody');
  await expect(phone(page)).toContainText('Sourdough, week one');
});
