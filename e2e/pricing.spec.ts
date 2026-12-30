import { expect } from '@playwright/test';
import { test } from './fixtures';

// The public pricing page shows only what makes a page live: the $9 page and
// the site with several pages.
// Extras for a bought page (no badge, any future add-on that doesn't grant
// `site`) are sold in the app, never listed here (owner, 8 Dec 2026). The own
// domain is the one whose price shows, in a row under the cards (owner, 26
// Dec 2026). The seed in content/buildbase/billing.json has both extras, so this
// checks which one shows, and that the card holds a long title or line at
// every width (the pricing break of 8 Dec 2026).
for (const width of [320, 390, 820, 1100, 1440]) {
  test(`pricing shows two cards that keep their content inside at ${width}px`, async ({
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

test('the first card lists what its price includes (#302)', async ({
  page,
}) => {
  await page.goto('/pricing');
  const cards = page.locator('main [data-slot="card"]');
  const includes = cards.first().locator('[data-includes] li');
  await expect(includes).toHaveCount(5);
  await expect(includes.first()).toContainText('Every section is included');
  await expect(cards.nth(1).locator('[data-includes]')).toHaveCount(0);
});

test('extras stay in the app, with one quiet line on the page', async ({
  page,
}) => {
  await page.goto('/pricing');
  const main = page.locator('main');
  await expect(main).not.toContainText('No Levuche badge');
  await expect(main).not.toContainText('$99');
  // More pages for a page already paid for: sold in the app, where the price
  // is the rest, never here.
  await expect(main).not.toContainText('Levuche, more pages');
  // On the cards only: a question can use $20 as an example sale.
  for (const card of await main.locator('[data-slot="card"]').all())
    await expect(card).not.toContainText('$20');
  await expect(main).toContainText(
    'Optional extras are added in the app after you buy.'
  );
});

test('the own domain has its price in a row under the cards', async ({
  page,
}) => {
  await page.goto('/pricing');
  const row = page.locator('main [data-own-domain]');
  await expect(row).toHaveCount(1);
  await expect(row).toContainText(/\$12\s*a year/);
  // Said on the row: the domain itself is bought elsewhere.
  await expect(row).toContainText('You buy the domain itself from a company');
  // Not a card: a card is something to buy here.
  await expect(
    page.locator('main [data-slot="card"]', { hasText: 'Your own domain' })
  ).toHaveCount(0);
  await row.getByRole('link', { name: 'What your own domain does' }).click();
  await expect(page).toHaveURL(/\/get-found$/);
});

test('one page and several pages are two cards, each saying what it is per', async ({
  page,
}) => {
  await page.goto('/pricing');
  await expect(page.locator('main h1')).toHaveText('One page, or several');
  const cards = page.locator('main [data-slot="card"]');
  await expect(cards.nth(0)).toContainText(/\$9\s*once per page/);
  await expect(cards.nth(1)).toContainText(/\$29\s*once per site/);
  await expect(cards.nth(1)).toContainText(
    'Already paid for your page? Add more pages to it in the app.'
  );
});

test('home still leads with the one-page price', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#pricing')).toContainText(
    /\$9\s*Once, for one page/
  );
});

test('the pricing twin for agents has the same extra and no other', async ({
  request,
}) => {
  const text = await (await request.get('/pricing.md')).text();
  expect(text).toContain('## Your own domain\n\n**$12** a year');
  expect(text).not.toContain('No Levuche badge');
  expect(text).toContain('Optional extras');
});

test('search engines read the price and the questions (#331)', async ({
  page,
}) => {
  await page.goto('/pricing');
  const blocks = (
    await page.locator('script[type="application/ld+json"]').allTextContents()
  ).map((text) => JSON.parse(text));
  const app = blocks.find((item) => item['@type'] === 'SoftwareApplication');
  expect(app.offers.length).toBeGreaterThan(0);
  for (const offer of app.offers) {
    expect(offer.price).toMatch(/^\d+(\.\d+)?$/);
    expect(offer.priceCurrency).toBe('USD');
    // The page shows the same price.
    await expect(page.locator('main')).toContainText(`$${offer.price}`);
  }
  // Extras are bought in the app, so none is an offer here.
  expect(JSON.stringify(app)).not.toContain('Your own domain');
  const faq = blocks.find((item) => item['@type'] === 'FAQPage');
  const shown = page.getByRole('heading', { level: 2, name: 'Questions' });
  await expect(shown).toHaveCount(faq ? 1 : 0);
});

test('the price says when you get your money back, as the policy does (#392)', async ({
  page,
  request,
}) => {
  await page.goto('/pricing');
  const card = page.locator('[data-refund-line]').locator('..');
  await expect(card).toContainText(
    'Get all your money back within 14 days of paying, for any reason.'
  );
  await expect(
    card.getByRole('link', { name: 'Refund policy' })
  ).toHaveAttribute('href', '/refunds');
  const twin = await (await request.get('/pricing.md')).text();
  expect(twin).toContain('within 14 days of paying, for any reason');
});

// The Workers put the visitor's currency on the request (currency.ts); here
// the header says it. A deployed site's Workers write their own.
test.describe('from India', () => {
  test.skip(Boolean(process.env.E2E_BASE_URL), 'the Workers set the header');
  test.use({ extraHTTPHeaders: { 'x-levuche-currency': 'inr' } });

  test('pricing shows rupees everywhere', async ({ page }) => {
    await page.goto('/pricing');
    const main = page.locator('main');
    const cards = main.locator('[data-slot="card"]');
    await expect(cards.nth(0)).toContainText(/₹900\s*once per page/);
    await expect(cards.nth(1)).toContainText(/₹2,900\s*once per site/);
    await expect(main.locator('[data-own-domain]')).toContainText(
      '₹1,200 a year'
    );
    await expect(main).toContainText('Is the ₹900 really paid once?');
    // Our own prices; the yearly limit on the sales fee is in dollars.
    await expect(main).not.toContainText(/\$(9|29|12)\b/);
    await expect(main.locator('[data-seller-fee]')).toContainText(
      'up to $149 a year from one page. After that it’s 0%'
    );
    // Posts are written with dollar prices, so those that name one stay out.
    await expect(page.locator('#blog')).not.toContainText(/\$\d/);
    await expect(page).toHaveTitle(/₹900 once/);
    const offers = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((all) =>
        all.flatMap((one) => JSON.parse(one.textContent ?? '{}').offers ?? [])
      );
    expect(offers).toEqual([
      expect.objectContaining({ price: '900', priceCurrency: 'INR' }),
      expect.objectContaining({ price: '2900', priceCurrency: 'INR' }),
    ]);
  });

  test('home and get-found show rupees too', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('main').first()).toContainText(
      'Pay ₹900 once when you publish.'
    );
    const pricing = page.locator('#pricing');
    await expect(pricing).toContainText(/₹900\s*Once, for one page/);
    await expect(pricing).toContainText('Paying ₹1,200 a month now?');
    await expect(pricing).toContainText('Put it online for ₹900');
    // The one dollar amount left is the yearly limit on the sales fee.
    await expect(pricing).not.toContainText(/\$(?!149\b)/);
    await expect(pricing).toContainText('up to $149 a year from one page.');
    await expect(page.locator('#blog')).not.toContainText(/\$\d/);
    await page.goto('/get-found');
    await expect(page.locator('[data-own-domain-cost]')).toContainText(
      '₹1,200 a year'
    );
  });
});

test('a currency with no price reads dollars', async ({ browser }) => {
  test.skip(Boolean(process.env.E2E_BASE_URL), 'the Workers set the header');
  const context = await browser.newContext({
    extraHTTPHeaders: { 'x-levuche-currency': 'gbp' },
  });
  const page = await context.newPage();
  await page.goto('http://localhost:3100/pricing');
  await expect(page.locator('main [data-slot="card"]').first()).toContainText(
    /\$9\s*once per page/
  );
  await context.close();
});
