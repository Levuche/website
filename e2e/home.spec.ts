import type { Page } from '@playwright/test';
import { expectNoA11yViolations } from './a11y';
import { expect, test } from './fixtures';
import { HERO_HEADLINE, HERO_LINE } from '../src/lib/hero-copy';
import { fill } from '../src/lib/home/words';
import { en as india } from '../src/lib/india/en';
import {
  NOT_IN_INDIA_YET,
  SELLER_COUNTRIES_LINK,
} from '../src/lib/seller-countries';

/*
 * The home page: a visitor makes a page in the phone, then the same page is
 * tapped, bought and paid for as they scroll (src/components/home).
 */

const phone = (page: Page) =>
  page.getByRole('group', { name: 'Your page on a phone' });
const root = (page: Page) => page.locator('.lv-home');

/** Puts a step's words where they are read, as a scroll would. */
async function goTo(page: Page, step: number) {
  await page.evaluate((n) => {
    const part = document.querySelector(`[data-step="${n}"]`);
    const narrow = window.innerWidth <= 900;
    const top = part?.getBoundingClientRect().top ?? 0;
    window.scrollTo({
      top: top + window.scrollY - window.innerHeight * (narrow ? 0.6 : 0.2),
      behavior: 'instant',
    });
  }, step);
  await expect(root(page)).toHaveAttribute('data-n', String(step));
}

test('says what Levuche is before any script runs', async ({ request }) => {
  const html = await (await request.get('/')).text();
  expect(html).toContain(HERO_HEADLINE);
  expect(html).toContain(HERO_LINE);
  // The page in the phone, the ways in, and the links search engines follow.
  expect(html).toContain('Sourdough, week one');
  expect(html).toContain('href="/dashboard"');
  expect(html).toContain('href="/agents"');
  expect(html).toContain('href="/examples"');
  expect(html).toContain('href="/components"');
  // The page itself promises nothing for later. The footer names every free
  // tool, and one of them makes a "coming soon" page.
  const main = html.slice(html.indexOf('<main'), html.indexOf('</main>'));
  expect(main).toContain(HERO_HEADLINE);
  expect(main).not.toMatch(/coming soon/i);
});

test('search engines and AI assistants can read it and go on from it', async ({
  request,
}) => {
  const html = await (await request.get('/')).text();
  expect(html).toContain('link in bio');
  // The kinds of examples and the main sections, one press from home.
  for (const id of [
    'food',
    'fitness',
    'music',
    'art',
    'beauty',
    'coaching',
    'digital',
    'writers',
    'local',
    'travel',
  ])
    expect(html).toContain(`href="/examples/${id}"`);
  for (const id of ['creator-header', 'link-list', 'booking-card', 'faq-list'])
    expect(html).toContain(`href="/components/${id}"`);
  // What a visitor picks is never an address: 163 kinds of work with every
  // look and layout must not become thousands of pages to index.
  const links = [...html.matchAll(/<a\b[^>]*\shref="([^"]+)"/g)].map(
    (m) => m[1]
  );
  expect(
    links.filter((href) => /[?&](made|look|layout|who)=/.test(href))
  ).toEqual([]);
  // The same words for assistants that ask for plain text.
  const plain = await (await request.get('/index.md')).text();
  expect(plain).toContain(HERO_HEADLINE);
  expect(plain).toContain(HERO_LINE);
});

test('the sentence makes the page in the phone', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { level: 1, name: HERO_HEADLINE })
  ).toBeVisible();
  await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  await page.getByRole('button', { name: /^What you do: / }).click();
  await page
    .getByRole('dialog', { name: 'What do you do?' })
    .getByRole('button', { name: 'Personal trainer', exact: true })
    .click();
  await page.getByLabel('Your name or brand').fill('Ana’s Gym');
  await expect(
    phone(page).getByLabel('Name on the page', { exact: true })
  ).toHaveText('Ana’s Gym');
  await expect(
    phone(page).getByLabel('What you sell', { exact: true })
  ).toHaveText('12-week garage plan');
  await page
    .getByRole('combobox', { name: 'What you want' })
    .selectOption({ label: 'take bookings' });
  await expect(phone(page).locator('[data-s="booking"]')).toBeVisible();
  // A layout is another page made of the same words.
  await page.getByRole('button', { name: /^Layout: / }).click();
  await page
    .getByRole('group', { name: 'Layout' })
    .getByRole('button', { name: 'Poster' })
    .click();
  await expect(phone(page).locator('[data-s="dates"]')).toBeVisible();
  await expect(
    phone(page).getByLabel('Name on the page', { exact: true })
  ).toHaveText('Ana’s Gym');
  // A look changes its colours.
  await page.getByRole('button', { name: /^Look: / }).click();
  await page.getByRole('button', { name: 'Night', exact: true }).click();
  await expect(phone(page).locator('.pg')).toHaveCSS(
    'background-color',
    'rgb(11, 16, 32)'
  );
  // A closed choice says what is picked.
  await expect(page.getByRole('button', { name: 'Look: Night' })).toBeVisible();
});

test('the phone’s page is in the HTML in its own place', async ({
  request,
}) => {
  const html = await (await request.get('/')).text();
  // Not in a hidden part at the end that a script puts in place.
  const from = html.indexOf('data-screen="home"');
  const inPhone = html.slice(from, html.indexOf('class="tap"', from));
  expect(inPhone).toContain('Sourdough, week one');
  expect(inPhone).toContain('Starter in a jar');
});

// A press always shows something at once (the owner's rule, 28 Dec 2026), so
// nobody presses again because nothing seems to happen.
test('a press answers at once, however slow the connection', async ({
  page,
  request,
}) => {
  // What comes after the page itself waits for the test to let it in: the
  // group the dog trainer is in on its own, then all the rest.
  const gate = () => {
    let open: (how: 'in' | 'lost') => void = () => {};
    const wait = new Promise<'in' | 'lost'>((resolve) => (open = resolve));
    return { wait, open: (how: 'in' | 'lost') => open(how) };
  };
  const rest = gate();
  let group = gate();
  const html = await (await request.get('/')).text();
  await page.route('**/_next/static/chunks/**', async (route) => {
    const url = route.request().url();
    if (!html.includes(new URL(url).pathname.split('/').at(-1)!)) {
      const script = await (await request.get(url)).text();
      const theirs = script.includes('Good Dog, Gus');
      if ((await (theirs ? group : rest).wait) === 'lost') return route.abort();
    }
    // On to the route in fixtures.ts, which signs in to a preview. The page
    // may be closed by now.
    await route.fallback().catch(() => {});
  });
  await page.goto('/');
  const what = page.getByRole('button', { name: /^What you do: / });
  const find = page.getByRole('dialog', { name: 'What do you do?' });

  // A choice made before the pages can be drawn again.
  await page.getByRole('button', { name: /^Layout: / }).click();
  await page
    .getByRole('group', { name: 'Layout' })
    .getByRole('button', { name: 'Poster' })
    .click();
  await expect(phone(page)).toContainText('Getting your page…');
  await page.keyboard.press('Escape');
  // Further down, the sign turns in the middle of what shows of each page.
  for (const box of ['.wide', '.shows > div', '.aft']) {
    const off = await page.locator(box).evaluate((all) => {
      // The line across the plain list hides what is before it.
      const line = getComputedStyle(all).getPropertyValue('--x');
      const start = (parseFloat(line) || 0) / 100;
      const of = all.getBoundingClientRect();
      const at = all.querySelector(':scope > .gt')!.getBoundingClientRect();
      const across = of.x + of.width * (start + (1 - start) / 2);
      return Math.max(
        Math.abs(at.x + at.width / 2 - across),
        Math.abs(at.y + at.height / 2 - (of.y + of.height / 2))
      );
    });
    expect(off, box).toBeLessThan(3);
  }
  await what.click();
  await expect(find).toContainText('Getting the list…');
  await expectNoA11yViolations(page);
  rest.open('in');
  await expect(find.locator('[data-who]')).toHaveCount(163);
  await expect(phone(page)).not.toContainText('Getting your page…');

  // The pop-up closes on the press, and the phone says what is coming.
  await find.getByRole('button', { name: 'Dog trainer', exact: true }).click();
  await expect(find).toBeHidden();
  await expect(what).toHaveAccessibleName('What you do: a dog trainer');
  await expect(phone(page)).toContainText('Getting a page for a dog trainer…');

  // One that never comes says so, and comes when they try again.
  const lost = group;
  group = gate();
  lost.open('lost');
  const again = phone(page).getByRole('button', { name: 'Try again' });
  // The browser asks once more by itself before it gives up.
  group.open('lost');
  await expect(again).toBeVisible();
  await expect(what).toHaveAccessibleName('What you do: a baker');
  group = gate();
  group.open('in');
  await again.click();
  await expect(
    phone(page).getByLabel('Name on the page', { exact: true })
  ).toHaveText('Good Dog, Gus');
  await expect(again).toBeHidden();
});

test('anyone can search for what they do and start from its page', async ({
  page,
  request,
}) => {
  await page.goto('/');
  const what = page.getByRole('button', { name: /^What you do: / });
  const find = page.getByRole('dialog', { name: 'What do you do?' });
  const box = find.getByRole('searchbox');
  await what.click();
  // Nobody is missing, and someone who isn't there is told what to do.
  await expect(find.locator('[data-who]')).toHaveCount(163);
  await expectNoA11yViolations(page);
  await box.fill('astronaut');
  await expect(find).toContainText('We don’t have “astronaut” yet.');
  // Escape goes back to where they were.
  await page.keyboard.press('Escape');
  await expect(find).toBeHidden();
  await expect(what).toBeFocused();
  await what.click();
  await box.fill('puppy');
  await box.press('Enter');
  await expect(find).toBeHidden();
  await expect(what).toHaveAccessibleName('What you do: a dog trainer');
  await expect(
    phone(page).getByLabel('Name on the page', { exact: true })
  ).toHaveText('Good Dog, Gus');
  await expect(phone(page).locator('[data-s="steps"]')).toBeVisible();
  // Its pictures are ones the app can fetch when the page is kept.
  await page.locator('.s0 [data-keep]').click();
  const href = await page
    .getByRole('link', { name: 'Start my page' })
    .getAttribute('href');
  const kept = Buffer.from(href!.split('#made=')[1], 'base64url').toString();
  const pictures = kept.match(/\/home\/pages\/n-dog-trainer-\d\.webp/g);
  expect(pictures?.length).toBeGreaterThan(0);
  for (const picture of new Set(pictures)) {
    // Not page.request, which previews send to their sign-in page.
    const answer = await request.get(picture);
    expect(answer.ok(), picture).toBe(true);
    expect(answer.headers()['content-type']).toBe('image/webp');
  }
});

test('the page takes any look, and colors of their own', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^Look: / }).click();
  const looks = page.getByRole('group', { name: 'Look' });
  await looks.getByRole('button', { name: 'Matcha' }).click();
  const drawn = phone(page).locator('.pg');
  await expect(drawn).toHaveCSS('background-color', 'rgb(243, 247, 239)');
  await looks.getByRole('button', { name: 'Your colors' }).click();
  const own = page.getByRole('group', { name: 'Your colors' });
  await own.getByLabel('Page').fill('#102030');
  await expect(drawn).toHaveCSS('background-color', 'rgb(16, 32, 48)');
  await own.getByLabel('Name in').selectOption({ label: 'Tall' });
  await expect(
    phone(page).getByLabel('Name on the page', { exact: true })
  ).toHaveCSS('text-transform', 'uppercase');
  await expectNoA11yViolations(page);
});

test('they can type on the page and move its sections', async ({ page }) => {
  await page.goto('/');
  const title = phone(page).getByLabel('What you sell', { exact: true });
  await title.fill('My first cake');
  const order = () =>
    phone(page)
      .locator('.pg [data-s]')
      .evaluateAll((all) => all.map((el) => (el as HTMLElement).dataset.s));
  expect(await order()).toEqual(['profile', 'list', 'product', 'map', 'form']);
  await phone(page).locator('[data-s="product"]').hover();
  await phone(page)
    .getByRole('button', { name: 'Move down: Something to sell' })
    .click();
  expect((await order()).slice(0, 3)).toEqual(['profile', 'list', 'map']);
  await expect(title).toHaveText('My first cake');
});

test('every layout has what the buyer presses in view', async ({ page }) => {
  // Twenty layouts, each picked and scrolled to.
  test.slow();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const chip = page.getByRole('button', { name: /^Layout: / });
  const layouts = page
    .getByRole('group', { name: 'Layout' })
    .locator('[aria-pressed]');
  await chip.click();
  await expect(layouts).toHaveCount(20);
  for (let i = 0; i < 20; i++) {
    if (i) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await chip.click();
    }
    await layouts.nth(i).click();
    await goTo(page, 2);
    const stage = (await page.getByTestId('home-stage').boundingBox())!;
    const button = (await phone(page)
      .locator('[data-screen="home"] [data-s="product"] [data-part="button"]')
      .boundingBox())!;
    expect(button.y, String(i)).toBeGreaterThan(stage.y);
    expect(button.y + button.height, String(i)).toBeLessThanOrEqual(
      stage.y + stage.height
    );
  }
});

test('asking for something in the sample chat changes the page', async ({
  page,
}) => {
  await page.goto('/');
  const ask = page.locator('#ask');
  await ask.scrollIntoViewIfNeeded();
  await expect(ask.locator('.pg')).toBeVisible();
  await ask.getByRole('button', { name: 'Make it dark.' }).click();
  await expect(ask.locator('.pg')).toHaveCSS(
    'background-color',
    'rgb(11, 16, 32)'
  );
  await expect(ask.getByRole('log')).toContainText('Night look');
  await ask.getByRole('button', { name: 'Undo that' }).click();
  await expect(ask.locator('.pg')).toHaveCSS(
    'background-color',
    'rgb(249, 220, 143)'
  );
  // Up from what it costs now, never to a price that could be lower.
  await ask.getByRole('button', { name: 'Put the price up by $5.' }).click();
  await expect(ask.getByRole('log')).toContainText('It’s $25 now.');
  await expect(ask.locator('.pg [data-s="product"]')).toContainText('$25');
  await expect(
    ask.getByRole('link', { name: 'Connect your AI assistant' })
  ).toHaveAttribute('href', '/agents');
});

test('a section can be dragged with a mouse', async ({ page, isMobile }) => {
  test.skip(isMobile, 'A finger scrolls; phones have the arrows.');
  await page.goto('/');
  // The page's own script has taken over from the HTML.
  await expect(
    phone(page).getByLabel('What you sell', { exact: true })
  ).toBeVisible();
  const order = () =>
    phone(page)
      .locator('.pg [data-s]')
      .evaluateAll((all) => all.map((el) => (el as HTMLElement).dataset.s));
  expect((await order()).slice(0, 3)).toEqual(['profile', 'list', 'product']);
  const picture = phone(page).locator('[data-s="product"] img');
  await picture.scrollIntoViewIfNeeded();
  const from = (await picture.boundingBox())!;
  // The end of the list is right above it, so both are in the phone's view.
  const to = (await phone(page)
    .locator('[data-s="list"] li')
    .last()
    .boundingBox())!;
  await page.mouse.move(from.x + 40, from.y + 40);
  await page.mouse.down();
  await page.mouse.move(to.x + 20, to.y + 10, { steps: 6 });
  await page.mouse.up();
  await expect
    .poll(async () => (await order()).slice(0, 3))
    .toEqual(['profile', 'product', 'list']);
});

test('the evening goes from the bio to the money', async ({ page }) => {
  // Without the slides, so each press lands on a screen that has arrived.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const screen = (name: string) =>
    phone(page).locator(`[data-screen="${name}"]`);
  await goTo(page, 1);
  await expect(screen('bio')).toBeVisible();
  await expect(screen('bio')).toContainText('rise-and-crumb.levuche.page');
  await goTo(page, 2);
  await expect(screen('home')).toBeVisible();
  await page.locator('#home-price').fill('45');
  await expect(screen('home').locator('[data-s="product"]')).toContainText(
    '$45'
  );
  await goTo(page, 3);
  await expect(screen('buyer')).toContainText('$45.00');
  // Each press on the phone goes on to what comes next.
  await screen('buyer')
    .getByRole('button', { name: 'Continue to payment' })
    .click();
  await expect(screen('card')).toBeVisible();
  await screen('card').getByRole('button', { name: 'Pay $45.00' }).click();
  await expect(screen('file')).toBeVisible();
  await screen('file').getByRole('button', { name: 'Download' }).click();
  await expect(screen('money')).toContainText('You sold Sourdough, week one');
  await expect(
    page.getByRole('heading', { name: /You get about \$41\.\d\d of a \$45/ })
  ).toBeVisible();
});

test('what isn’t a file never ends in a download', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/?for=gym');
  await expect(phone(page)).toContainText('Back Lot Gym');
  await goTo(page, 4);
  await expect(
    page.getByRole('heading', { name: /Your thank-you goes out by itself/ })
  ).toBeVisible();
  const last = phone(page).locator('[data-screen="file"]');
  await expect(last).toContainText('Show this email at your first class.');
  await expect(last.getByRole('button', { name: 'Download' })).toHaveCount(0);
  // It still leads on to the money.
  await last.getByRole('button', { name: 'See your order' }).click();
  await expect(phone(page).locator('[data-screen="money"]')).toContainText(
    'You sold Your first month'
  );
  await expect(page.locator('.story')).not.toContainText('file goes out');
});

test('says who can sell, with a link to the countries', async ({
  page,
  request,
}) => {
  await page.goto('/');
  const line = page.locator('[data-seller-countries]');
  await expect(line).toContainText('You can sell if you’re in one of the');
  await expect(
    line.getByRole('link', { name: SELLER_COUNTRIES_LINK })
  ).toHaveAttribute('href', '/pricing');
  await expect(line).not.toContainText('India');
  const plain = await (await request.get('/index.md')).text();
  expect(plain).toContain(SELLER_COUNTRIES_LINK);
});

// The Workers put the visitor's currency on the request (currency.ts); here
// the header says it. A deployed site's Workers write their own.
test.describe('from India', () => {
  test.skip(Boolean(process.env.E2E_BASE_URL), 'the Workers set the header');
  test.use({ extraHTTPHeaders: { 'x-levuche-currency': 'inr' } });

  test('the first words and the end of the story are India’s own', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(
      page.getByRole('heading', {
        level: 1,
        name: fill(india.headline, { price: '₹900' }),
      })
    ).toBeVisible();
    await expect(page.locator('.s0 .sub')).toHaveText(india.line);
    const line = page.locator('[data-seller-countries]');
    await expect(line).toContainText(NOT_IN_INDIA_YET);
    await expect(line).not.toContainText('You can sell');
    await expectNoA11yViolations(page);
  });
});

test('the page they made is still there after a reload, and after a Back', async ({
  page,
}) => {
  await page.goto('/');
  const what = page.getByRole('button', { name: /^What you do: / });
  const name = phone(page).getByLabel('Name on the page', { exact: true });
  await what.click();
  await page
    .getByRole('dialog', { name: 'What do you do?' })
    .getByRole('button', { name: 'Dog trainer', exact: true })
    .click();
  await expect(name).toHaveText('Good Dog, Gus');
  await page.getByLabel('Your name or brand').fill('Bjørn Østergård');
  await page.getByRole('button', { name: /^Look: / }).click();
  await page.getByRole('button', { name: 'Night', exact: true }).click();
  await page.keyboard.press('Escape');

  const same = async () => {
    await expect(name).toHaveText('Bjørn Østergård');
    await expect(what).toHaveAccessibleName('What you do: a dog trainer');
    await expect(page.getByLabel('Your name or brand')).toHaveValue(
      'Bjørn Østergård'
    );
    await expect(phone(page).locator('.pg')).toHaveCSS(
      'background-color',
      'rgb(11, 16, 32)'
    );
  };
  await page.reload();
  await same();
  await page.goto('/pricing');
  await page.goBack();
  await same();
  // The address has the letters the app would give it.
  await page.locator('.s0 [data-keep]').click();
  await expect(
    page.getByRole('dialog', { name: 'Ready to keep it?' })
  ).toContainText('bjorn-ostergard.levuche.page');

  // An ad still opens on the business it is about.
  await page.goto('/?for=gym');
  await expect(name).toHaveText('Back Lot Gym');
  // It is this tab's alone: nowhere another tab, or our server, would see it.
  const shared = await page.evaluate(
    () => JSON.stringify(window.localStorage) + document.cookie
  );
  expect(shared).not.toMatch(/Bj(ø|%C3%B8)rn/i);
  await page.evaluate(() => window.sessionStorage.clear());
  await page.goto('/');
  await expect(name).toHaveText('Rise & Crumb');
  await expect(page.getByLabel('Your name or brand')).toHaveValue('');
});

test('on a small phone, what the buyer presses is in view', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto('/');
  const stage = (await page.getByTestId('home-stage').boundingBox())!;
  for (const [step, name] of [
    [3, 'Continue to payment'],
    [4, 'Download'],
  ] as const) {
    await goTo(page, step);
    const button = (await phone(page)
      .getByRole('button', { name })
      .boundingBox())!;
    const now = (await page.getByTestId('home-stage').boundingBox())!;
    expect(button.y + button.height, name).toBeLessThanOrEqual(
      now.y + stage.height
    );
  }
});

test('other people’s pages start another one', async ({ page, isMobile }) => {
  await page.goto('/');
  await goTo(page, 6);
  // Past the first screen it is a page to look at, not to type on.
  const name = phone(page).locator('[data-s="profile"] [data-edit="name"]');
  await page.getByRole('button', { name: 'Teacher', exact: true }).click();
  await expect(name).toHaveText('Room Twelve');
  await expect(
    page.getByRole('link', { name: /^See all \d+ example pages$/ })
  ).toHaveAttribute('href', '/examples');
  // On a phone only the edges of the other pages show.
  if (isMobile) return;
  // A page beside theirs that is on the screen. They are drawn one at a
  // time, each in a place that is held for it, so wait for the first.
  const find = () =>
    page
      .getByRole('button', { name: /^Start from / })
      .evaluateAll((buttons) => {
        for (const button of buttons) {
          const r = button.getBoundingClientRect();
          const [x, y] = [r.x + r.width / 2, r.y + r.height / 2];
          if (document.elementFromPoint(x, y) === button)
            return { x, y, label: button.getAttribute('aria-label') };
        }
        return null;
      });
  await expect.poll(find).not.toBeNull();
  const spot = await find();
  await page.mouse.click(spot!.x, spot!.y);
  await expect(name).toHaveText(spot!.label!.replace('Start from ', ''));
});

test('sections go on the page and come off it', async ({ page }) => {
  await page.goto('/');
  const add = page.locator('#sections');
  await add.scrollIntoViewIfNeeded();
  const drawn = add.locator('.pg');
  await expect(drawn).toBeVisible();
  const tips = add.getByRole('button', { name: 'Tips' });
  await expect(tips).toHaveAttribute('aria-pressed', 'false');
  await tips.click();
  await expect(tips).toHaveAttribute('aria-pressed', 'true');
  await expect(drawn.locator('[data-s="tips"]')).toBeVisible();
  await tips.click();
  await expect(drawn.locator('[data-s="tips"]')).toHaveCount(0);
});

test('every section keeps to its own place on a wide page', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'A phone puts them one under another');
  await page.goto('/');
  await page.getByRole('button', { name: /^Layout:/ }).click();
  await page.getByRole('button', { name: 'Poster', exact: true }).click();
  await page.keyboard.press('Escape');
  const add = page.locator('#sections');
  await add.scrollIntoViewIfNeeded();
  await expect(add.locator('.pg')).toBeVisible();
  // Each press takes a button off this list, so it is always the first.
  const off = add.getByRole('button', { pressed: false });
  for (let left = await off.count(); left > 0; left--) {
    await off.first().evaluate((el) => (el as HTMLElement).click());
    await expect(off).toHaveCount(left - 1);
  }
  // A link has the width of its half of the page, not a ninth of it.
  await expect
    .poll(
      async () =>
        (await add.locator('[data-s="links"] li').first().boundingBox())!.width
    )
    .toBeGreaterThan(200);
  // The picture stands beside the first few, and the rest go on below it.
  const top = (await add.locator('[data-s="profile"]').boundingBox())!;
  const all = (await add.locator('.pg').boundingBox())!;
  expect(top.height).toBeLessThan(all.height * 0.6);
});

test('a long name is set smaller, never cut', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /^Layout:/ }).click();
  await page.getByRole('button', { name: 'Poster', exact: true }).click();
  await page.getByLabel('Your name or brand').fill('Photographers United');
  const name = phone(page).locator('[data-part="name"]').first();
  await expect(name).toContainText('Photographers');
  expect(
    await name.evaluate((el) => {
      const words = document.createRange();
      words.selectNodeContents(el);
      const glass = el.closest('.in')!.getBoundingClientRect();
      const box = words.getBoundingClientRect();
      return box.left >= glass.left && box.right <= glass.right;
    })
  ).toBe(true);
});

test('keeps one Keep this page on screen, and says what comes next', async ({
  page,
  isMobile,
}) => {
  await page.goto('/');
  const bar = page.getByTestId('keep-bar');
  const own = page.locator('.s0 [data-keep]');
  await own.scrollIntoViewIfNeeded();
  await expect(bar).toBeHidden();
  // Past their own button: at the first step it can still be in view.
  await goTo(page, 2);
  await expect(bar).toBeVisible();
  // In the header on a wide window, so it is never on the page's own words.
  if (!isMobile) {
    const header = (await page.locator('header').first().boundingBox())!;
    const button = (await bar.getByRole('link').boundingBox())!;
    expect(button.y + button.height).toBeLessThanOrEqual(
      header.y + header.height
    );
  }
  await page.locator('#pricing [data-keep]').scrollIntoViewIfNeeded();
  await expect(bar).toBeHidden();
  await page.locator('#pricing [data-keep]').click();
  const dialog = page.getByRole('dialog', { name: 'Ready to keep it?' });
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByRole('link', { name: 'Start my page' })
  ).toHaveAttribute('href', /^\/dashboard\?made=1#made=[\w-]+$/);
  await dialog.getByRole('button', { name: 'Go back' }).click();
  await expect(dialog).toBeHidden();
  // The header leaves its own Get started out.
  await expect(
    page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Get started' })
  ).toHaveCount(0);
});

test('everything to make a page with fits on the first screen', async ({
  page,
}) => {
  const sizes = [
    [1440, 780],
    [1280, 650],
    [920, 640],
    [390, 664],
    [320, 568],
  ] as const;
  for (const [width, height] of sizes) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    const size = `${width}x${height}`;
    const low = async (it: ReturnType<Page['locator']>) => {
      const box = (await it.boundingBox())!;
      expect(box.y, size).toBeGreaterThanOrEqual(0);
      expect(box.y + box.height, size).toBeLessThanOrEqual(height);
    };
    await low(page.locator('.s0 [data-keep]'));
    await low(page.getByLabel('Your name or brand'));
    // The whole phone, on a phone too: not half of it. It is made to fit
    // once the script runs.
    await expect(async () => {
      const stage = (await page.getByTestId('home-stage').boundingBox())!;
      const drawn = (await phone(page).boundingBox())!;
      expect(drawn.y, size).toBeGreaterThanOrEqual(stage.y - 1);
      expect(drawn.x, size).toBeGreaterThanOrEqual(stage.x - 1);
      expect(drawn.x + drawn.width, size).toBeLessThanOrEqual(
        stage.x + stage.width + 1
      );
      expect(drawn.y + drawn.height, size).toBeLessThanOrEqual(
        Math.min(height, stage.y + stage.height) + 1
      );
    }).toPass();
    // What opens lies on top: nothing below it moves, and it is all in view.
    const before = await page.locator('.s0 [data-keep]').boundingBox();
    for (const name of [/^Look: /, /^Layout: /]) {
      await page.getByRole('button', { name }).click();
      await low(page.locator('.pop'));
      expect(await page.locator('.s0 [data-keep]').boundingBox()).toEqual(
        before
      );
      await page.keyboard.press('Escape');
      await expect(page.locator('.pop')).toHaveCount(0);
    }
  }
});

test('the pages beside the phone move, and stop when asked', async ({
  page,
}) => {
  await page.goto('/');
  const strip = page.locator('.strip.b > div');
  const play = () =>
    strip.evaluate((el) => getComputedStyle(el).animationPlayState);
  const stop = page.getByRole('button', { name: 'Stop the moving pages' });
  await expect(stop).toBeVisible();
  await expect.poll(play).toBe('running');
  await stop.click();
  await page.mouse.move(0, 0);
  expect(await play()).toBe('paused');
  await page.getByRole('button', { name: 'Move the pages again' }).click();
  await page.mouse.move(0, 0);
  await expect.poll(play).toBe('running');
  // They wait for whoever tabs to one.
  const starts = page.getByRole('button', { name: /^Start from / });
  await expect(starts.nth(1)).toBeAttached();
  await starts.first().focus();
  await page.keyboard.press('Tab');
  await expect.poll(play).toBe('paused');
});

test('only draws the pages beside the phone that are in sight', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const places = page.locator('.strip .mini');
  const drawn = places.filter({ has: page.locator('.pg') });
  await expect.poll(() => drawn.count()).toBeGreaterThan(1);
  await page.waitForTimeout(3000);
  // Every one in sight is there, and the others wait.
  const [waiting, empty] = await places.evaluateAll((all) => {
    const stage = document.querySelector('.stage')!.getBoundingClientRect();
    const none = all.filter((el) => !el.querySelector('.pg'));
    return [
      none.length,
      none.filter((el) => {
        const r = el.getBoundingClientRect();
        return (
          r.width > 0 &&
          r.bottom > stage.top + 2 &&
          r.top < stage.bottom - 2 &&
          r.right > stage.left + 2 &&
          r.left < stage.right - 2
        );
      }).length,
    ];
  });
  expect(empty).toBe(0);
  expect(waiting).toBeGreaterThan(2);
});

test('says how the owner hears about their page', async ({ page, request }) => {
  await page.goto('/');
  const news = page.locator('#news');
  await news.scrollIntoViewIfNeeded();
  await expect(
    news.getByRole('heading', { name: 'Know what happens, without checking.' })
  ).toBeVisible();
  await expect(news.locator('[data-news]')).toHaveCount(3);
  // About the page they are making, with the app's own words.
  await expect(news.getByText('Sam published Rise & Crumb')).toBeVisible();
  await expect(
    news.getByRole('link', { name: 'Connect another app' })
  ).toHaveAttribute('href', '/docs/guides/other-apps');
  await expectNoA11yViolations(page);
  // The same cards for assistants that ask for plain text.
  const plain = await (await request.get('/index.md')).text();
  expect(plain).toContain('## Know what happens, without checking');
  expect(plain).toContain('Someone signed up');
});

test('stays still with reduced motion, and still tells the story', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.locator('.strip > div').first()).toHaveCSS(
    'animation-name',
    'none'
  );
  await goTo(page, 5);
  await expect(phone(page).locator('[data-screen="money"]')).toBeVisible();
});

for (const width of [320, 375, 900, 1240]) {
  test(`nothing scrolls sideways at ${width} px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    for (const step of [0, 3, 6]) {
      await goTo(page, step);
      const wide = await page.evaluate(
        () => document.documentElement.scrollWidth
      );
      expect(wide).toBeLessThanOrEqual(width);
    }
  });
}

test('has no serious accessibility problems through the evening', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const step of [1, 2, 3, 4, 5, 6]) {
    await goTo(page, step);
    await expectNoA11yViolations(page);
  }
});
