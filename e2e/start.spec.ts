import type { APIRequestContext, Page } from '@playwright/test';
import { expectNoA11yViolations } from './a11y';
import { expect, test } from './fixtures';
import { expectCleanLayout } from './layout';
import { fill } from '../src/lib/home/words';
import { PACKS } from '../src/lib/india';
import { INDIA_START } from '../src/lib/start/words-india';
import { START_WORDS } from '../src/lib/start/words';

/*
 * /start, the page maker as the page an ad opens: from the ad's address to a
 * page with someone's own name, prices and number, a private link that opens
 * in another browser, and the editor. Nothing is sent to anyone and no
 * account is made: it stops at the door of the app.
 */
const en = INDIA_START.en;
const pageOf = (page: Page) => page.getByRole('group', { name: 'Your page' });
const press = (page: Page, name: string) =>
  page.getByRole('button', { name, exact: true }).click();

/** Scripts have come once the page's words can be typed on. */
async function open(page: Page, path: string) {
  await page.goto(path);
  await page.mouse.move(5, 5);
  await expect(
    page.locator('.st-page [data-edit="name"][contenteditable]')
  ).toBeVisible({ timeout: 20_000 });
}

/** The page's HTML without its scripts, whose own numbers look like prices. */
const drawnIn = (html: string) =>
  html
    .split('<script')
    .map((part, at) => (at ? part.slice(part.indexOf('</script')) : part))
    .join(' ');

/** Someone else's browser: nothing of this one's is in it. */
const asStranger = (request: APIRequestContext, address: string) =>
  request.get(new URL(address).pathname);

for (const [path, name] of [
  ['/start/gu?for=tiffin&utm_source=ig&utm_campaign=x&fbclid=abc', 'gu-tiffin'],
  ['/start/gu?for=mehendi', 'gu-mehendi'],
  ['/start/hi?for=tiffin', 'hi-tiffin'],
  ['/start/en?for=baker', 'in-baker'],
  ['/start/en?for=cafe', 'in-cafe'],
  ['/start/ta?for=shop', 'ta-shop'],
] as const)
  test(`an ad opens on its own business: ${path}`, async ({ request }) => {
    const answer = await request.get(path);
    expect(answer.status()).toBe(200);
    const html = drawnIn(await answer.text());
    const [language] = path.slice('/start/'.length).split('?');
    const pack = PACKS.find((one) => one.language === language)!;
    const business = pack.businesses.find(({ id }) => id === name)!;
    // In the HTML, so it is there before any script has come.
    expect(html).toContain(business.page[0].replaceAll('&', '&amp;'));
    expect(html).toContain(fill(pack.headline, { price: '₹900' }));
    expect(html).not.toContain('$9');
    expect(answer.headers()['x-robots-tag'] ?? 'noindex').toContain('noindex');
  });

test('an ad elsewhere opens on any of the kinds of work', async ({
  request,
}) => {
  for (const [id, name] of [
    ['florist', 'florist'],
    ['wedding-planner', 'wedding'],
    ['baker', 'Rise'],
  ]) {
    const html = await (await request.get(`/start?for=${id}`)).text();
    expect(html).toContain('$9, once.');
    expect(html.toLowerCase()).toContain(name.toLowerCase());
  }
  expect((await request.get('/start?for=<script>')).status()).toBe(200);
  expect((await request.get('/start/xx')).status()).toBe(404);
});

test('four answers make a page, with no account', async ({
  page,
  playwright,
  baseURL,
}) => {
  await open(page, '/start/en');
  await page.locator('.st-chips button').nth(3).click();

  // Its name shows on the page and in its address as it is typed.
  await page.getByLabel(en.nameLabel).fill('Asha Tiffin');
  await expect(pageOf(page)).toContainText('Asha Tiffin');
  await expect(page.locator('.st-address')).toHaveText(
    'asha-tiffin.levuche.page'
  );
  await press(page, en.next);

  await press(page, en.byLine);
  await page.getByLabel(en.lineLabel).fill('Thali 120, half thali 80');
  await press(page, en.lineGo);
  await expect(pageOf(page)).toContainText('Half thali');
  await expect(pageOf(page)).toContainText('₹80');
  // A box for each, to put one right.
  await page.getByLabel('Price 2', { exact: true }).last().fill('₹90');
  await expect(pageOf(page)).toContainText('₹90');
  await press(page, en.keep);

  await page.getByLabel(en.numberLabel).fill('12345');
  await press(page, en.next);
  await expect(page.getByText(en.numberBad)).toBeVisible();
  await page.getByLabel(en.numberLabel).fill('98765 43210');
  await press(page, en.next);
  await expect(pageOf(page)).toContainText('98765 43210');
  await expect(page.getByRole('heading', { name: en.ready })).toBeVisible();

  // A reload loses nothing.
  await page.reload();
  await expect(pageOf(page)).toContainText('Half thali');
  await expect(page.getByRole('heading', { name: en.ready })).toBeVisible();

  // The private link opens for someone with none of this browser's data.
  await press(page, en.private);
  await press(page, en.linkGo);
  const box = page.getByRole('textbox', { name: en.private });
  await expect(box).toHaveValue(/\/see\/[a-z0-9]{20}$/);
  const address = await box.inputValue();
  const stranger = await playwright.request.newContext({
    baseURL,
    extraHTTPHeaders: process.env.CF_ACCESS_CLIENT_ID
      ? {
          'CF-Access-Client-Id': process.env.CF_ACCESS_CLIENT_ID,
          'CF-Access-Client-Secret': process.env.CF_ACCESS_CLIENT_SECRET ?? '',
        }
      : {},
  });
  const seen = await asStranger(stranger, address);
  expect(seen.status()).toBe(200);
  const html = await seen.text();
  expect(html).toContain('Asha Tiffin');
  expect(html).toContain('₹90');
  expect(html).toContain('https://wa.me/919876543210');
  expect(html).toContain('noindex');

  // The address opens the page, so nobody else is told it: no visit counter,
  // ad tag or error report.
  const id = address.split('/').pop()!;
  const told: string[] = [];
  const own = new URL(address).origin;
  page.on('request', (sent) => {
    if (new URL(sent.url()).origin === own) return;
    const said = decodeURIComponent(sent.url()) + (sent.postData() ?? '');
    if (said.includes(id)) told.push(sent.url());
  });
  const start = page.url();
  await page.goto(address);
  await expect(page.getByText('Asha Tiffin').first()).toBeVisible();
  // The counter and the tags come a moment after a page.
  await page.waitForTimeout(3000);
  await page.goto(start);
  await press(page, en.private);
  expect(told).toEqual([]);

  // Nobody without the key can change it, and its maker can take it down.
  const refused = await stranger.post('/api/start/link', {
    data: { id, key: 'a'.repeat(20), gone: true },
  });
  expect(refused.status()).toBe(403);
  await press(page, en.takeDown);
  await expect(page.getByText(en.takenDown)).toBeVisible();
  await stranger.dispose();
});

test('their name is on the card with the address too', async ({ page }) => {
  await open(page, '/start/en?for=cafe');
  await expect(pageOf(page)).toContainText('Opposite the college gate');
  await expect(pageOf(page)).toContainText('Second Chai');
  await press(page, 'café owner');
  await page.getByLabel(en.nameLabel).fill('Asha Tiffin');
  await expect(
    pageOf(page).getByRole('heading', { name: 'Asha Tiffin', level: 3 })
  ).toBeVisible();
  await expect(pageOf(page)).not.toContainText('Second Chai');
});

test('the editor gets the page as it was left', async ({ page }) => {
  await open(page, '/start/gu?for=mehendi');
  const gu = INDIA_START.gu;
  await page.locator('.st-chips button').first().click();
  await page.getByLabel(gu.nameLabel).fill('આશા મહેંદી');
  await press(page, gu.next);
  await press(page, gu.skip);
  await page.getByLabel(gu.numberLabel).fill('૯૮૭૬૫૪૩૨૧૦');
  await press(page, gu.next);
  await page.locator('.st-ask').getByText(gu.online, { exact: true }).click();
  const go = page
    .getByRole('dialog')
    .getByRole('link', { name: gu.onlineGo, exact: true });
  const href = (await go.getAttribute('href')) ?? '';
  expect(href).toMatch(/\/dashboard\?made=1&lang=gu.*#made=/);
  const made = JSON.parse(
    Buffer.from(href.split('#made=')[1], 'base64url').toString()
  ) as { name: string; blocks: { type: string; props: { href?: string } }[] };
  expect(made.name).toBe('આશા મહેંદી');
  expect(
    made.blocks.find(({ type }) => type === 'action-card')?.props.href
  ).toBe('https://wa.me/919876543210');
  // The app reads no more than this.
  expect(href.split('#made=')[1].length).toBeLessThan(24_000);
});

test('work nobody listed still gets its own page', async ({ page }) => {
  await open(page, '/start/en');
  await press(page, en.workOther);
  await page.getByLabel(en.workType).fill('snake charmer');
  await press(page, en.workFor);
  await expect(pageOf(page)).toContainText('Snake charmer');
  await expect(pageOf(page)).toContainText(en.ownItems[0]);
  // Nothing on it is about the shop it took its colors from.
  await expect(pageOf(page).locator('[data-s="product"]')).toHaveCount(0);
});

test('the photo button stands by the photo on every screen', async ({
  page,
}) => {
  for (const width of [390, 820, 1100, 1366, 1440, 1920]) {
    await page.setViewportSize({ width, height: 850 });
    await open(page, '/start/gu?for=tiffin');
    const name = page.locator('.st-page [data-edit="name"]');
    const under = async () => {
      const at = await name.boundingBox();
      const button = await page.locator('.st-pic').boundingBox();
      return (button?.y ?? 9999) - ((at?.y ?? 0) + (at?.height ?? 0));
    };
    // Two columns once put it at the foot of the page on a computer.
    await expect.poll(under, { message: `${width} wide` }).toBeLessThan(160);
  }
  // Accounts nobody gave would lead nowhere. This page has them on the home page.
  await open(page, '/start?for=baker');
  await expect(
    page.locator(
      '.st-page a[href*="instagram.com"], .st-page a[href^="mailto:"]'
    )
  ).toHaveCount(0);
});

test('outside India a plumber finds a page, in dollars', async ({ page }) => {
  await open(page, '/start');
  await page.locator('.st-other').click();
  await page.getByLabel(START_WORDS.workType).fill('Plumber');
  await press(page, START_WORDS.workFor);
  await expect(pageOf(page)).toContainText('Plumber');
  await expect(pageOf(page)).toContainText('$100');
  await page.getByLabel(START_WORDS.nameLabel).fill('Bay Pipes');
  await press(page, START_WORDS.next);
  await press(page, START_WORDS.skip);
  await page.getByLabel(START_WORDS.numberLabel).fill('(555) 010-0142');
  await press(page, START_WORDS.next);
  await expect(pageOf(page)).toContainText('(555) 010-0142');
});

test('words on the page can be typed on where they stand', async ({ page }) => {
  await open(page, '/start/en?for=tiffin');
  const name = page.locator('.st-page [data-edit="name"]');
  await name.fill('Mina Kitchen');
  await page.keyboard.press('Enter');
  await expect(page.locator('.st-address')).toHaveText(
    'mina-kitchen.levuche.page'
  );
  await expect(name).toHaveText('Mina Kitchen');
  await expect(name).not.toHaveAttribute('data-sample');
  const price = page.locator('.st-page [data-edit^="items.0.price"]').first();
  if (await price.count()) {
    await price.fill('₹150');
    await page.keyboard.press('Enter');
    await expect(price).toHaveText('₹150');
    await expect(price).not.toHaveAttribute('data-sample');
  }
});

test('an Instagram link goes on the page and is never read', async ({
  page,
}) => {
  const asked: string[] = [];
  page.on('request', (request) => {
    if (/\/api\/start\/read/.test(request.url())) asked.push(request.url());
  });
  await open(page, '/start/en?for=baker');
  await page.locator('.st-chips button').first().click();
  await press(page, en.skip);
  await press(page, en.byLink);
  await page.getByLabel(en.linkLabel).fill('two words');
  await press(page, en.linkAdd);
  await expect(page.getByText(en.linkBad)).toBeVisible();
  await page.getByLabel(en.linkLabel).fill('instagram.com/ashacakes?igsh=x');
  await press(page, en.linkAdd);
  await expect(pageOf(page)).toContainText('instagram.com/ashacakes');
  await expect(
    page.getByRole('heading', { name: fill(en.linkOn, { site: 'Instagram' }) })
  ).toBeVisible();
  expect(asked).toEqual([]);
});

test('a website without prices never passes off the examples as theirs', async ({
  page,
}) => {
  await page.route('**/api/start/site', (route) =>
    route.fulfill({
      json: {
        checks: { name: '', tagline: 'Rugs, washed by hand', items: [] },
      },
    })
  );
  await open(page, '/start/en?for=cafe');
  await page.locator('.st-chips button').first().click();
  await press(page, en.skip);
  await press(page, en.byLink);
  await page.getByLabel(en.linkLabel).fill('example.org');
  await press(page, en.linkAdd);
  await press(page, en.siteYes);
  await expect(page.getByText(en.noPrices)).toBeVisible();
  await expect(pageOf(page)).toContainText('Rugs, washed by hand');
  await expect(page.getByRole('heading', { name: en.right })).toHaveCount(0);
});

test('a photo of a menu fills the page, or asks for the prices', async ({
  page,
}) => {
  test.setTimeout(60_000);
  await open(page, '/start/en?for=cafe');
  await page.locator('.st-chips button').first().click();
  await press(page, en.skip);
  await press(page, en.byPhoto);
  // A printed menu, drawn here so no picture is kept in the repo.
  const menu = await page.evaluate(() => {
    const canvas = document.createElement('canvas');
    canvas.width = 900;
    canvas.height = 700;
    const on = canvas.getContext('2d')!;
    on.fillStyle = '#fffdf2';
    on.fillRect(0, 0, 900, 700);
    on.fillStyle = '#222';
    on.font = 'bold 70px serif';
    on.fillText('Kiran Tea House', 60, 110);
    on.font = '48px serif';
    [
      ['Masala chai', '25'],
      ['Ginger chai', '30'],
      ['Bun maska', '45'],
      ['Poha', '40'],
    ].forEach(([thing, price], at) => {
      on.fillText(thing, 60, 230 + at * 90);
      on.fillText(price, 720, 230 + at * 90);
    });
    return canvas.toDataURL('image/png').split(',')[1];
  });
  const chooser = page.waitForEvent('filechooser');
  await press(page, en.photoPick);
  await (
    await chooser
  ).setFiles({
    name: 'menu.png',
    mimeType: 'image/png',
    buffer: Buffer.from(menu, 'base64'),
  });
  await expect(page.getByText(en.readingPhoto)).toBeVisible();
  const right = page.getByRole('heading', { name: en.right });
  const type = page.getByRole('heading', { name: en.line });
  await expect(right.or(type)).toBeVisible({ timeout: 40_000 });
  // Off the Worker there is nobody to read it, and past the day's amount
  // nobody either: then they type.
  const read = await right.isVisible();
  console.log(`start: the photo was ${read ? 'read' : 'not read'}`);
  if (!read) return;
  await expect(pageOf(page)).toContainText('Bun maska');
  await expect(pageOf(page)).toContainText('₹45');
  await press(page, en.undo);
  await expect(pageOf(page)).not.toContainText('Bun maska');
});

test('the cookie notice never covers the questions', async ({ page }) => {
  await open(page, '/start/en');
  const banner = page.getByRole('region', { name: 'Cookie consent' });
  if (!(await banner.isVisible())) return;
  const card = await page.locator('.st-ask').boundingBox();
  const notice = await banner.boundingBox();
  const apart =
    card!.y + card!.height <= notice!.y + 1 ||
    card!.y >= notice!.y + notice!.height - 1;
  expect(apart).toBe(true);
});

test('what it asks of the server is checked there', async ({ request }) => {
  const read = (data: object) => request.post('/api/start/read', { data });
  expect((await read({})).status()).toBe(400);
  expect((await read({ photo: 'https://example.com/a.png' })).status()).toBe(
    400
  );
  const site = (address: string) =>
    request.post('/api/start/site', { data: { address } });
  expect((await site('https://127.0.0.1/')).status()).toBe(400);
  const link = (data: object) => request.post('/api/start/link', { data });
  expect((await link({ page: '{}', language: 'en' })).status()).toBe(400);
  expect((await link({ id: '../x', key: 'y' })).status()).toBe(400);
  expect((await request.get('/see/nothing')).status()).toBe(404);
  expect((await request.get(`/see/${'a'.repeat(20)}`)).status()).toBe(404);
});

test('on a small phone the page, its name and the question are all in view', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'The card stands beside the page on a computer.');
  test.setTimeout(90_000);
  // Phones as Facebook's and Instagram's own browsers leave them: their bars
  // take about 110 px of the screen.
  for (const [width, height] of [
    [360, 560],
    [390, 664],
    [412, 780],
  ])
    for (const path of ['/start/en?for=tiffin', '/start/ta?for=shop']) {
      await page.setViewportSize({ width, height });
      await page.goto(path);
      await page.evaluate(() => sessionStorage.clear());
      await open(page, path);
      const seen = await page.evaluate(() => {
        const box = (at: string) => {
          const el = document.querySelector(at);
          if (!el) return null;
          const { top, bottom, left, right } = el.getBoundingClientRect();
          return [top, bottom, left, right].map(Math.round);
        };
        return {
          head: box('.st-head h1'),
          view: box('.st-view'),
          avatar: box('.st-page [data-s="profile"] img'),
          name: box('.st-page [data-edit="name"]'),
          card: box('.st-ask'),
          chips: box('.st-chips'),
          high: window.innerHeight,
          wide: document.documentElement.scrollWidth,
        };
      });
      console.log(`start ${width}x${height} ${path}`, JSON.stringify(seen));
      const [cardTop, cardBottom] = seen.card!;
      expect(cardBottom).toBeLessThanOrEqual(seen.high);
      expect(seen.wide).toBeLessThanOrEqual(width);
      // Some of the finished page shows between the promise and the card.
      expect(cardTop - seen.view![0]).toBeGreaterThan(70);
      // Every step's card stays inside the window.
      await page.locator('.st-chips button').first().click();
      for (let step = 1; step < 4; step++) {
        const card = (await page.locator('.st-ask').boundingBox())!;
        expect(card.y).toBeGreaterThanOrEqual(56);
        expect(card.y + card.height).toBeLessThanOrEqual(height);
        await page.locator('.st-ask .st-skip').click();
      }
    }
});

test('nothing on it stands in the way of anyone', async ({ page }) => {
  await open(page, '/start/en?for=tiffin');
  await expectNoA11yViolations(page);
});

test('every step holds together', async ({ page, isMobile }, testInfo) => {
  test.setTimeout(150_000);
  // No words cut, outside their box or on top of others, and a picture kept
  // of each for whoever reviews the change.
  const shot = async (name: string, within?: string) => {
    const file = `${isMobile ? 'phone' : 'wide'}-${name}`;
    await page.screenshot({ path: `test-results/start-shots/${file}.png` });
    await expectCleanLayout(page, testInfo, file, within ? { within } : {});
  };
  await open(page, '/start/gu?for=tiffin');
  await shot('1-gu-first');
  await open(page, '/start/en');
  await shot('2-en-first');
  await page.locator('.st-chips button').nth(3).click();
  await page.getByLabel(en.nameLabel).fill('Asha Tiffin');
  await shot('3-name');
  await press(page, en.next);
  await shot('4-prices');
  await press(page, en.byLine);
  await page
    .getByLabel(en.lineLabel)
    .fill('Thali 120, half thali 80, kheer 60, extra roti 5');
  await press(page, en.lineGo);
  await page.waitForTimeout(1200);
  await shot('5-check');
  await press(page, en.keep);
  await page.getByLabel(en.numberLabel).fill('98765 43210');
  await press(page, en.next);
  await page.waitForTimeout(900);
  await page.locator('.st-ask').getByText(en.online, { exact: true }).click();
  await shot('6b-online', '.st-sheet');
  await press(page, en.keepEditing);
  await press(page, en.colors);
  await shot('6c-colors');
  await press(page, en.done);
  await shot('6-ready');
  await press(page, en.private);
  await shot('7-link', '.st-sheet');
  await press(page, en.linkGo);
  await expect(page.getByRole('textbox', { name: en.private })).toBeVisible();
  const address = await page
    .getByRole('textbox', { name: en.private })
    .inputValue();
  await page.goto(new URL(address).pathname);
  await page.waitForTimeout(900);
  await shot('8-see');
  if (!isMobile) {
    await page.setViewportSize({ width: 820, height: 1100 });
    await open(page, '/start');
    await shot('9-tablet');
  }
});
