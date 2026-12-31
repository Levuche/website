import type { Locator, Page } from '@playwright/test';
import { expectNoA11yViolations } from './a11y';
import { expect, test } from './fixtures';

/*
 * The cookie banner shows while something needs consent: Buildbase web
 * analytics (NEXT_PUBLIC_BUILDBASE_ANALYTICS=on) or a tag attached in the
 * Buildbase console, with sign-in set up. The site's tests cover web
 * analytics, as on the dev site; elsewhere they are skipped. Its look
 * (Levuche/design#6) is tested everywhere, CI included, on the copy in the
 * /ui gallery, which needs no Buildbase values.
 */
const analyticsOn = process.env.NEXT_PUBLIC_BUILDBASE_ANALYTICS === 'on';
// The banner lives inside the Buildbase provider, which mounts only once the
// org and its sign-in client are set (isAuthConfigured in buildbase-config).
const signInSetUp = Boolean(
  /^[0-9a-f]{24}$/i.test(
    process.env.NEXT_PUBLIC_BUILDBASE_ORG_ID?.trim() ?? ''
  ) && process.env.NEXT_PUBLIC_BUILDBASE_CLIENT_ID?.trim()
);

// Token values (design tokens v2.0), as computed colours.
const tokens = {
  light: {
    card: 'rgb(255, 255, 255)',
    primary: 'rgb(36, 37, 122)',
    switchOff: 'rgb(91, 93, 126)',
  },
  dark: {
    card: 'rgb(20, 21, 58)',
    primary: 'rgb(255, 182, 39)',
    switchOff: 'rgb(163, 166, 214)',
  },
} as const;

const bannerIn = (scope: Page | Locator) =>
  scope.getByRole('region', { name: 'Cookie consent' });

/** What a visitor sees of an element: its colours, shape and size. */
function looks(el: Locator) {
  return el.evaluate((node) => {
    const s = getComputedStyle(node);
    const box = node.getBoundingClientRect();
    return {
      background: s.backgroundColor,
      color: s.color,
      border: `${s.borderTopWidth} ${s.borderTopColor}`,
      weight: s.fontWeight,
      radius: s.borderTopLeftRadius,
      width: Math.round(box.width),
      height: Math.round(box.height),
    };
  });
}

test.describe('cookie banner look, in the /ui gallery', () => {
  test.beforeEach(async ({ page }) => {
    const response = await page.goto('/ui');
    expect(response?.status(), 'the gallery should load').toBe(200);
  });

  for (const mode of ['light', 'dark'] as const) {
    test(`${mode}: a Levuche card, Reject all and Accept all alike`, async ({
      page,
      isMobile,
    }) => {
      const panel = page.getByTestId(`gallery-${mode}`);
      const banner = bannerIn(panel);
      await expect(banner).toBeVisible();

      const card = await looks(banner);
      expect(card.background).toBe(tokens[mode].card);
      expect(card.radius).toBe('16px');
      expect(card.border.startsWith('2px')).toBe(true);

      // Same colours, weight, shape and size, so neither is the easier answer.
      const reject = await looks(
        banner.getByRole('button', { name: 'Reject all' })
      );
      const accept = await looks(
        banner.getByRole('button', { name: 'Accept all' })
      );
      expect(accept).toEqual(reject);
      expect(reject.background).toBe(tokens[mode].primary);
      // 40 px with a mouse; 44 px on touch screens, like the site's buttons.
      expect(reject.height).toBeGreaterThanOrEqual(isMobile ? 44 : 40);
      const choose = await looks(
        banner.getByRole('button', { name: 'Choose' })
      );
      expect(choose.height).toBe(reject.height);
    });

    test(`${mode}: works from the keyboard, with the site's focus ring`, async ({
      page,
    }) => {
      const panel = page.getByTestId(`gallery-${mode}`);
      const banner = bannerIn(panel);
      await banner.getByRole('link', { name: /privacy/i }).focus();

      await page.keyboard.press('Tab');
      const reject = banner.getByRole('button', { name: 'Reject all' });
      await expect(reject).toBeFocused();
      const ring = await reject.evaluate((el) => {
        const s = getComputedStyle(el);
        return `${s.outlineStyle} ${s.outlineWidth}`;
      });
      expect(ring).toBe('solid 3px');

      await page.keyboard.press('Tab');
      const choose = banner.getByRole('button', { name: 'Choose' });
      await expect(choose).toBeFocused();
      await page.keyboard.press('Enter');
      await expect(choose).toHaveAttribute('aria-expanded', 'true');

      // The SDK moves focus to the first switch; Space turns it on.
      const switches = banner.getByRole('switch');
      await expect(switches.first()).toBeFocused();
      await page.keyboard.press('Space');
      await expect(switches.first()).toHaveAttribute('aria-checked', 'true');
      // The switch fades to its new colour, so wait for it to settle.
      await expect
        .poll(async () => (await looks(switches.first())).background)
        .toBe(tokens[mode].primary);

      // Off is text-3 against the card (over 3:1), and big enough to see.
      const off = await looks(switches.last());
      expect(off.background).toBe(tokens[mode].switchOff);
      expect(off.height).toBeGreaterThanOrEqual(24);

      // Nothing was answered: the banner is still asking.
      await expect(banner).toBeVisible();
      await expectNoA11yViolations(
        page,
        `[data-testid="gallery-${mode}"] .lv-cookie-banner`,
        { buildbase: true }
      );
    });
  }
});

test.describe('cookie banner', () => {
  test.skip(!analyticsOn, 'Web analytics is off for this build.');
  test.skip(!signInSetUp, 'Buildbase sign-in is not set for this build.');

  test('asks once, remembers the answer and opens again from the footer', async ({
    page,
    context,
  }) => {
    await page.goto('/');
    const banner = page.getByRole('region', { name: 'Cookie consent' });
    await expect(banner).toBeVisible();
    await expect(
      banner.getByRole('link', { name: 'Cookie policy' })
    ).toHaveAttribute('href', '/cookies');

    await banner.getByRole('button', { name: 'Reject all' }).click();
    await expect(banner).toBeHidden();
    const cookies = await context.cookies();
    expect(cookies.some((c) => c.name === 'bb_consent')).toBe(true);
    expect(cookies.some((c) => c.name === 'bb_vid')).toBe(false);

    // The answer is kept: no banner on the next page.
    await page.goto('/pricing');
    await expect(
      page.getByRole('region', { name: 'Cookie consent' })
    ).toBeHidden();

    // "Cookie settings" in the footer asks again.
    await page
      .getByRole('navigation', { name: 'Footer' })
      .getByRole('button', { name: 'Cookie settings' })
      .click();
    await expect(
      page.getByRole('region', { name: 'Cookie consent' })
    ).toBeVisible();
  });

  test('sits as a card at the bottom and never hides the page', async ({
    page,
  }) => {
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto('/');
      const banner = bannerIn(page);
      await expect(banner).toBeVisible();
      expect((await looks(banner)).background).toBe(tokens[colorScheme].card);

      // Inside the window, a gutter (16 px or more) from its edges.
      const viewport = page.viewportSize() ?? { width: 0, height: 0 };
      const box = await banner.boundingBox();
      expect(box?.x ?? 0).toBeGreaterThanOrEqual(15);
      expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(
        viewport.width - 15
      );
      await expect
        .poll(async () => {
          const b = await banner.boundingBox();
          return (b?.y ?? 0) + (b?.height ?? 0);
        })
        .toBeLessThanOrEqual(viewport.height - 15);

      // At the end of the page the footer scrolls clear of the banner.
      await expect
        .poll(async () => {
          await page.evaluate(() =>
            window.scrollTo({
              top: document.documentElement.scrollHeight,
              behavior: 'instant',
            })
          );
          const footer = await page.getByRole('contentinfo').boundingBox();
          const b = await banner.boundingBox();
          return (b?.y ?? 0) - ((footer?.y ?? 0) + (footer?.height ?? 0));
        })
        .toBeGreaterThanOrEqual(0);
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow).toBeLessThanOrEqual(0);
    }
  });
});

/*
 * What the Cookies policy promises, in a real browser (website#516). The SDK
 * keeps quiet in an automated browser, so these pages say they aren't one,
 * and its address answers here instead of at Buildbase: nothing is counted.
 * The answer carries what the visitor's country allows by default, which is
 * how a visit from the EEA, the UK or Switzerland is played.
 */
test.describe('consent, as the Cookies policy has it', () => {
  test.skip(!analyticsOn, 'Web analytics is off for this build.');
  test.skip(!signInSetUp, 'Buildbase sign-in is not set for this build.');

  type Sent = { t?: string; vid?: string; pc?: boolean };

  /** Plays a visit; `country` is the default Buildbase answers with. */
  async function visit(page: Page, country: 'denied' | 'unknown') {
    const sent: Sent[] = [];
    await page.addInitScript(() =>
      Object.defineProperty(Navigator.prototype, 'webdriver', {
        get: () => false,
      })
    );
    await page.route('**/api/v1/public/*/e', async (route) => {
      sent.push(JSON.parse(route.request().postData() ?? '{}') as Sent);
      await route.fulfill({
        status: 202,
        contentType: 'application/json',
        headers: { 'access-control-allow-origin': '*' },
        body: JSON.stringify(country === 'unknown' ? {} : { c: country }),
      });
    });
    await page.goto('/');
    await expect(bannerIn(page)).toBeVisible();
    await expect.poll(() => sent.length).toBeGreaterThan(0);
    return sent;
  }

  /** The two analytics cookies, by name. */
  const ids = async (page: Page) =>
    (await page.context().cookies())
      .map((cookie) => cookie.name)
      .filter((name) => name === 'bb_vid' || name === 'bb_sid')
      .sort();

  const settings = (page: Page) =>
    page
      .getByRole('navigation', { name: 'Footer' })
      .getByRole('button', { name: 'Cookie settings' });

  for (const country of ['denied', 'unknown'] as const) {
    const who =
      country === 'denied'
        ? 'where a yes is needed'
        : 'whose country isn’t known';

    test(`a visitor ${who}: no analytics cookie before a yes, none after a no`, async ({
      page,
    }) => {
      const sent = await visit(page, country);
      expect(await ids(page)).toEqual([]);

      await bannerIn(page).getByRole('button', { name: 'Reject all' }).click();
      await expect(bannerIn(page)).toBeHidden();
      sent.length = 0;
      await page.goto('/pricing');
      await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
      await expect(settings(page)).toBeVisible();
      expect(await ids(page)).toEqual([]);
      // Whatever is still counted can't tell one visitor from another.
      expect(sent.filter((event) => event.vid)).toEqual([]);
    });
  }

  test('after a no, no link carries a visitor’s numbers', async ({ page }) => {
    await visit(page, 'denied');
    await bannerIn(page).getByRole('button', { name: 'Reject all' }).click();
    await expect(bannerIn(page)).toBeHidden();
    // Google's tag adds them (`_gl=`) as a link is pressed, if it was asked to.
    const asked = await page.evaluate(() =>
      ((window as { dataLayer?: unknown[] }).dataLayer ?? []).some(
        (one) => (one as unknown[])[1] === 'url_passthrough'
      )
    );
    expect(asked).toBe(false);
    const keep = page.locator('.s0 [data-keep]');
    await keep.click();
    await page.getByRole('button', { name: 'Go back' }).click();
    expect(await keep.getAttribute('href')).not.toContain('_gl');
  });

  test('a yes can be taken back, and clearing cookies asks again', async ({
    page,
    context,
  }) => {
    const sent = await visit(page, 'denied');
    await bannerIn(page).getByRole('button', { name: 'Accept all' }).click();
    await expect.poll(() => ids(page)).toEqual(['bb_sid', 'bb_vid']);

    // Taken back: the cookies go at once, and stay away.
    await settings(page).click();
    await bannerIn(page).getByRole('button', { name: 'Reject all' }).click();
    await expect.poll(() => ids(page)).toEqual([]);
    sent.length = 0;
    await page.goto('/pricing');
    await expect(settings(page)).toBeVisible();
    await expect(bannerIn(page)).toBeHidden();
    expect(await ids(page)).toEqual([]);
    expect(sent.filter((event) => event.vid)).toEqual([]);

    // A cleared answer is no answer.
    await context.clearCookies();
    await page.goto('/');
    await expect(bannerIn(page)).toBeVisible();
    expect(await ids(page)).toEqual([]);
  });
});

/*
 * Looks at the page itself for whether anything asks about cookies, so it
 * also runs where the tests aren't told that analytics is on.
 */
test('Global Privacy Control is a no, until the visitor says otherwise', async ({
  page,
  context,
}) => {
  await page.addInitScript(() =>
    Object.defineProperty(Navigator.prototype, 'globalPrivacyControl', {
      get: () => true,
    })
  );
  await page.goto('/');
  const settings = page
    .getByRole('navigation', { name: 'Footer' })
    .getByRole('button', { name: 'Cookie settings' });
  const asks = await settings
    .waitFor({ timeout: 10_000 })
    .then(() => true)
    .catch(() => false);
  test.skip(!asks, 'Nothing on this build asks about cookies.');

  const answer = async () =>
    (await context.cookies()).find(({ name }) => name === 'bb_consent')?.value;
  await expect.poll(answer).toBe('v1.a0.m0');
  await expect(bannerIn(page)).toBeHidden();

  // Their own yes stands on the next page.
  await settings.click();
  await bannerIn(page).getByRole('button', { name: 'Accept all' }).click();
  await expect.poll(answer).toMatch(/^v1\.a1\./);
  await page.goto('/pricing');
  await expect(settings).toBeVisible();
  expect(await answer()).toMatch(/^v1\.a1\./);
});

test('no cookie banner while web analytics is off', async ({ page }) => {
  test.skip(analyticsOn && signInSetUp, 'Web analytics is on for this build.');
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Accept all' })).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Cookie settings' })
  ).toHaveCount(0);
});
