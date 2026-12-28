import type { Page } from '@playwright/test';
import { expectNoA11yViolations } from './a11y';
import { expect, test } from './fixtures';
import { HERO_HEADLINE, HERO_LINE } from '../src/lib/hero-copy';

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
  expect(html).not.toMatch(/coming soon/i);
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
    .selectOption({ label: 'sell and take bookings' });
  await expect(phone(page).locator('[data-s="booking"]')).toBeVisible();
  // A layout is another page made of the same words.
  await page
    .getByRole('group', { name: 'Layout' })
    .getByRole('button', { name: 'Poster' })
    .click();
  await expect(phone(page).locator('[data-s="dates"]')).toBeVisible();
  await expect(
    phone(page).getByLabel('Name on the page', { exact: true })
  ).toHaveText('Ana’s Gym');
  // A look changes its colours.
  await page.getByRole('button', { name: 'Night', exact: true }).click();
  await expect(phone(page).locator('.pg')).toHaveCSS(
    'background-color',
    'rgb(11, 16, 32)'
  );
});

test('anyone can search for what they do and start from its page', async ({
  page,
}) => {
  await page.goto('/');
  const what = page.getByRole('button', { name: /^What you do: / });
  const find = page.getByRole('dialog', { name: 'What do you do?' });
  const box = find.getByRole('searchbox');
  await what.click();
  // Nobody is missing, and someone who isn't there is told what to do.
  await expect(find.locator('[data-who]')).toHaveCount(162);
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
  await page.locator('.s0b [data-keep]').click();
  const href = await page
    .getByRole('link', { name: 'Start my page' })
    .getAttribute('href');
  const kept = Buffer.from(href!.split('#made=')[1], 'base64url').toString();
  const pictures = kept.match(/\/home\/pages\/n-dog-trainer-\d\.webp/g);
  expect(pictures?.length).toBeGreaterThan(0);
  for (const picture of new Set(pictures)) {
    const answer = await page.request.get(picture);
    expect(answer.ok(), picture).toBe(true);
    expect(answer.headers()['content-type']).toBe('image/webp');
  }
});

test('the page takes any look, and colors of their own', async ({ page }) => {
  await page.goto('/');
  const looks = page.getByRole('group', { name: 'Look' });
  await looks.getByRole('button', { name: '+20 more looks' }).click();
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
      .locator('.pg > [data-s]')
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
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const layouts = page.getByRole('group', { name: 'Layout' });
  await layouts.getByRole('button', { name: 'All layouts' }).click();
  const count = await layouts.getByRole('button').count();
  expect(count).toBe(20);
  for (let i = 0; i < count; i++) {
    await layouts.getByRole('button').nth(i).click();
    await goTo(page, 2);
    const stage = (await page.getByTestId('home-stage').boundingBox())!;
    const button = (await phone(page)
      .locator('[data-screen="home"] .prod .b')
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
  await expect(
    ask.getByRole('link', { name: 'Connect your AI assistant' })
  ).toHaveAttribute('href', '/agents');
});

test('a section can be dragged with a mouse', async ({ page, isMobile }) => {
  test.skip(isMobile, 'A finger scrolls; phones have the arrows.');
  await page.goto('/');
  const order = () =>
    phone(page)
      .locator('.pg > [data-s]')
      .evaluateAll((all) => all.map((el) => (el as HTMLElement).dataset.s));
  expect((await order()).slice(0, 3)).toEqual(['profile', 'list', 'product']);
  const picture = phone(page).locator('[data-s="product"] .pic');
  await picture.scrollIntoViewIfNeeded();
  const from = (await picture.boundingBox())!;
  // The end of the list is right above it, so both are in the phone's view.
  const to = (await phone(page)
    .locator('[data-s="list"] .li')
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
  await expect(phone(page).locator('.pr')).toHaveText('$45');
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
  const name = phone(page).getByLabel('Name on the page', { exact: true });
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

test('keeps one Keep this page on screen, and says what comes next', async ({
  page,
}) => {
  await page.goto('/');
  const bar = page.getByTestId('keep-bar');
  const own = page.locator('.s0b [data-keep]');
  await own.scrollIntoViewIfNeeded();
  await expect(bar).toBeHidden();
  await goTo(page, 1);
  await expect(bar).toContainText('rise-and-crumb.levuche.page');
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
