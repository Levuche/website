import { expect } from '@playwright/test';
import { test } from './fixtures';

// The pricing cards come from Buildbase offers, whose titles and lines can be
// long (the own-domain card broke the page on 8 Dec 2026: a one-word column,
// an address past the card, a button label past its outline). The seed in
// content/buildbase/billing.json has two cards with long lines, so this
// checks nothing in a card reaches past it, at every width the site serves.
for (const width of [320, 390, 820, 1100, 1440]) {
  test(`pricing cards keep their content inside at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/pricing');
    const cards = page.locator('main [data-slot="card"]');
    await expect(cards).toHaveCount(2);
    const problems = await cards.evaluateAll((all) =>
      all.flatMap((card) => {
        const box = card.getBoundingClientRect();
        const found: string[] = [];
        for (const el of card.querySelectorAll<HTMLElement>('*')) {
          const r = el.getBoundingClientRect();
          const what = `${el.tagName} "${(el.textContent ?? '').trim().slice(0, 30)}"`;
          if (r.width && (r.left < box.left - 1 || r.right > box.right + 1))
            found.push(`past the card: ${what}`);
          if (el.scrollWidth > el.clientWidth + 1)
            found.push(`spills out: ${what}`);
          // A one-word-wide column: a line of text narrower than 6rem.
          if (el.tagName === 'LI' && r.width < 96)
            found.push(`squeezed: ${what}`);
        }
        return found;
      })
    );
    expect(problems).toEqual([]);
  });
}

test('the own-domain card leads to the app and keeps the levuche.page link', async ({
  page,
}) => {
  await page.goto('/pricing');
  const card = page
    .locator('main [data-slot="card"]')
    .filter({ hasText: 'Your own domain' });
  await expect(card).toContainText('a year');
  await expect(card).toContainText('levuche.page link stays');
  await expect(card.getByRole('link', { name: 'Open the app' })).toBeVisible();
  // An example domain is never a link to someone's real site.
  await expect(card.getByRole('link', { name: /yourname/ })).toHaveCount(0);
});
