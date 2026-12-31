import type { Page } from '@playwright/test';
import { expectNoA11yViolations } from './a11y';
import { expect, test } from './fixtures';
import { fill } from '../src/lib/home/words';
import { indiaPath, PACKS } from '../src/lib/india';
import { en } from '../src/lib/india/en';

/*
 * /india and its languages, the pages ads in India open: ₹900 and no other
 * price, nothing about selling, the business the ad was about in the phone,
 * and every word in the page's own language.
 */

const phone = (page: Page) =>
  page.getByRole('group', { name: 'Your page on a phone' });

test('opens on the business in the ad, before any script runs', async ({
  request,
}) => {
  const html = await (await request.get('/india?for=tuition')).text();
  expect(html).toContain(fill(en.headline, { price: '₹900' }));
  expect(html).toContain('Mehta Maths Classes');
  expect(html).toContain('₹900');
  const other = await (await request.get('/india?for=nobody')).text();
  expect(other).toContain('Tamarind House');
});

test('says ₹900 and no other price, and nothing about selling', async ({
  page,
}) => {
  await page.goto('/india');
  const main = page.locator('main');
  await expect(main).toContainText('₹900');
  const words = await main.innerText();
  expect(words).not.toContain('$');
  expect(words).not.toMatch(/\bsell|\bsale|Stripe|5%/i);
  // The header leads to no other price either.
  const header = page.getByRole('banner');
  await expect(header.locator('a[href="/pricing"]')).toHaveCount(0);
  await expect(header).not.toContainText(/sell/i);
  await expectNoA11yViolations(page);
});

test('search engines leave it out', async ({ page }) => {
  await page.goto('/india?for=yoga');
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
    'content',
    /noindex/
  );
  const canonical = page.locator('link[rel="canonical"]');
  expect(await canonical.getAttribute('href')).toMatch(/\/india$/);
});

test('a visitor makes their page and keeps it', async ({ page }) => {
  await page.goto('/india');
  await page
    .getByLabel('What you do')
    .selectOption({ label: 'a yoga teacher' });
  await expect(phone(page)).toContainText('Slow Morning Yoga');
  await page.getByLabel('Your name or brand').fill('Asha Yoga');
  await expect(phone(page)).toContainText('Asha Yoga');
  await page
    .locator('main')
    .getByRole('link', { name: 'Keep this page' })
    .first()
    .click();
  const dialog = page.getByRole('dialog');
  await expect(dialog).toContainText('asha-yoga.levuche.page');
  await expect(dialog).toContainText('pay ₹900 once');
  await expect(
    dialog.getByRole('link', { name: 'Start my page' })
  ).toHaveAttribute('href', /\/dashboard\?made=1.*#made=/);
  // Loading the page again doesn't lose it.
  await page.reload();
  await expect(phone(page)).toContainText('Asha Yoga');
  await expect(page.getByLabel('What you do')).toHaveValue('in-yoga');
});

for (const pack of PACKS.filter(({ language }) => language !== 'en')) {
  const { language, words, businesses } = pack;
  const path = indiaPath(language);
  const nameOf = (kind: string) =>
    businesses.find(({ id }) => id === `${language}-${kind}`)!.page[0];

  test.describe(path, () => {
    test('is all in its own language, from the first byte', async ({
      page,
      request,
    }) => {
      const html = await (await request.get(`${path}?for=yoga`)).text();
      expect(html).toContain(fill(pack.headline, { price: '₹900' }));
      expect(html).toContain(nameOf('yoga'));

      await page.goto(`${path}?for=yoga`);
      const root = page.locator('.india');
      await expect(root).toHaveAttribute('lang', language);
      // Brands, and numbers, are all that is in Latin letters.
      const latin = (await root.innerText())
        .replace(/[a-z0-9-]+\.levuche\.page/gi, '')
        .replace(
          /WhatsApp|Google|YouTube|[Ll]evuche|Jagodana LLC|English|QR|Drive|AM|PM/g,
          ''
        )
        .match(/[A-Za-z]{2,}/g);
      expect(latin).toBeNull();
      await expect(page.locator('main')).toContainText('₹900');
      expect(await root.innerText()).not.toContain('$');
      await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute(
        'content',
        /noindex/
      );
      await expectNoA11yViolations(page);
    });

    test('a visitor types a name in their own letters and keeps the page', async ({
      page,
    }) => {
      await page.goto(path);
      await page
        .getByLabel(words.whatYouDo, { exact: true })
        .selectOption(`${language}-tuition`);
      const phone = page.getByRole('group', { name: words.phone });
      await expect(phone).toContainText(nameOf('tuition'));
      await page.getByLabel(words.yourName).fill('આશા क्लास');
      await expect(phone).toContainText('આશા क्लास');
      await page
        .locator('main')
        .getByRole('link', { name: words.keep })
        .first()
        .click();
      const dialog = page.getByRole('dialog');
      await expect(dialog).toContainText('asha-klas.levuche.page');
      await expect(dialog).toContainText('₹900');
      await expect(
        dialog.getByRole('link', { name: words.start })
      ).toHaveAttribute('href', /\/dashboard\?made=1.*#made=/);
    });
  });
}

test('another language opens the same business', async ({ page }) => {
  await page.goto('/india?for=tuition');
  await page.getByLabel('Language', { exact: true }).first().selectOption('gu');
  await page.waitForURL('**/india/gu?for=tuition');
  await expect(page.getByRole('main')).toContainText('મહેતા મેથ્સ ક્લાસ');
});

test('a language it doesn’t have is not found', async ({ request }) => {
  for (const language of ['xx', 'en'])
    expect((await request.get(`/india/${language}`)).status()).toBe(404);
});

test('the header and the keep dialog fit a small phone, in every language', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  for (const pack of PACKS) {
    await page.goto(indiaPath(pack.language));
    const nav = await page
      .getByRole('banner')
      .getByRole('navigation')
      .boundingBox();
    expect(nav?.y, pack.language).toBeLessThan(40);
    await page
      .locator('main')
      .getByRole('link', { name: pack.words.keep })
      .first()
      .click();
    const over = await page
      .getByRole('dialog')
      .evaluate((el) => el.scrollWidth - el.clientWidth);
    expect(over, pack.language).toBeLessThanOrEqual(0);
  }
});

test('the cookie question leaves the choices and Keep this page in view on a phone, in every language', async ({
  page,
}) => {
  test.setTimeout(120_000);
  // Without its entrance, so it is measured where it stays.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  // This build may have no Buildbase, so no banner of its own: the one in the
  // gallery is the same, and is pinned here as components/cookie-banner.tsx
  // pins it.
  await page.goto('/ui');
  const banner = page.getByRole('region', { name: 'Cookie consent' });
  await expect(banner.first()).toBeVisible();
  const drawn = await banner
    .first()
    .evaluate((el) => el.parentElement!.outerHTML);

  for (const { language, words } of PACKS) {
    for (const [width, height] of [
      [360, 640],
      [390, 664],
      [412, 732],
    ]) {
      const at = `${language} ${width}x${height}`;
      await page.setViewportSize({ width, height });
      await page.goto(indiaPath(language));
      await page.evaluate((html) => {
        document.querySelector('.lv-cookie-banner')?.parentElement?.remove();
        document.body.insertAdjacentHTML('beforeend', html);
        const el = document.querySelector<HTMLElement>('.lv-cookie-banner')!;
        el.classList.add('lv-cookie-banner--pinned', 'fixed');
        const bottom = parseFloat(getComputedStyle(el).bottom) || 0;
        document.documentElement.style.setProperty(
          '--lv-cookie-banner-space',
          `${Math.ceil(el.offsetHeight + bottom + 8)}px`
        );
      }, drawn);

      // A strip along the bottom edge, its three buttons in one row.
      const strip = (await banner.boundingBox())!;
      expect(strip.x, at).toBe(0);
      // As wide as the page, which leaves room for a scrollbar beside it. Not
      // clientWidth: with scrollbars hidden, as here, it counts that room too.
      expect(strip.width, at).toBe(
        await page.evaluate(
          () => document.documentElement.getBoundingClientRect().width
        )
      );
      expect(strip.height, at).toBeLessThanOrEqual(140);
      const [reject, choose, accept] = await Promise.all(
        ['Reject all', 'Choose', 'Accept all'].map(
          async (name) =>
            (await banner.getByRole('button', { name }).boundingBox())!
        )
      );
      expect(choose.y, at).toBeCloseTo(reject.y, 0);
      expect(accept.y, at).toBeCloseTo(reject.y, 0);
      // Neither is the easier answer, and both are tall enough to press.
      expect(accept.width, at).toBeCloseTo(reject.width, 0);
      expect(accept.height, at).toBeCloseTo(reject.height, 0);
      expect(reject.height, at).toBeGreaterThanOrEqual(40);

      // What makes the page, and what keeps it, are all above the strip.
      const main = page.locator('main');
      for (const it of [
        main.getByLabel(words.whatYouDo, { exact: true }),
        main.getByLabel(words.yourName),
        main.getByRole('link', { name: words.keep }).first(),
      ])
        await expect(async () => {
          const box = (await it.boundingBox())!;
          expect(box.y, at).toBeGreaterThanOrEqual(0);
          expect(box.y + box.height, at).toBeLessThanOrEqual(strip.y);
        }).toPass({ timeout: 5_000 });
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(over, at).toBeLessThanOrEqual(0);
    }
  }
});
