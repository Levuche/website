import { expect } from '@playwright/test';
import { test } from './fixtures';

// The public pricing page shows only what makes a page live (the $9 page).
// Extras for a bought page (own domain, no badge, any future add-on that
// doesn't grant `site`) are sold in the app, never listed here (owner, 8 Dec
// 2026). The seed in content/buildbase/billing.json has both extras, so this
// checks they stay off, and that the card holds a long title or line at
// every width (the pricing break of 8 Dec 2026).
for (const width of [320, 390, 820, 1100, 1440]) {
  test(`pricing shows one card that keeps its content inside at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/pricing');
    const cards = page.locator('main [data-slot="card"]');
    await expect(cards).toHaveCount(1);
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

test('extras stay in the app, with one quiet line on the page', async ({
  page,
}) => {
  await page.goto('/pricing');
  const main = page.locator('main');
  await expect(main).not.toContainText('Your own domain');
  await expect(main).not.toContainText('No Levuche badge');
  await expect(main).toContainText(
    'Optional extras, such as your own domain, are added in the app after you buy.'
  );
});

test('the pricing twin for agents leaves the extras out too', async ({
  request,
}) => {
  const text = await (await request.get('/pricing.md')).text();
  expect(text).not.toContain('Your own domain');
  expect(text).not.toContain('No Levuche badge');
  expect(text).toContain('Optional extras');
});
