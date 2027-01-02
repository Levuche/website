import { readFile } from 'node:fs/promises';
import { expect } from '@playwright/test';
import { expectNoA11yViolations } from './a11y';
import { test } from './fixtures';
import { expectCleanLayout } from './layout';
import { standIn } from './stand-in-content';

// The free tools (/tools, src/lib/tools). Their sums are tested in
// src/lib/tools/tools.test.ts: here, that the pages join up.

/** Its answer on /tools, and on its own page where that is another. */
const TOOLS = [
  ['cake-price-calculator', '$68'],
  ['tattoo-price-calculator', '$375'],
  ['art-commission-price-calculator', '$210'],
  ['handmade-price-calculator', '$41'],
  ['price-list-maker', '4 prices'],
  ['whatsapp-link-maker', 'wa.me'],
  ['link-in-bio-page-maker', '.levuche.page'],
  ['media-kit-maker', '16.3K'],
  ['link-in-bio-checker', '7 of 10'],
  ['etsy-fee-calculator', standIn ? '$29.10' : '$'],
  ['selling-fees-compared', standIn ? '$181.20' : '$'],
  ['monthly-or-pay-once', '$144'],
  ['photo-session-price-calculator', '$270'],
  ['coaching-price-calculator', '$105'],
  ['digital-product-price-finder', '$27'],
  ['ugc-rate-calculator', '$450'],
  ['podcast-name-ideas', '10 names', 'Nobody Asked About Gardening'],
  ['bio-fonts', '12 styles', '𝗠𝗮𝗱𝗲 𝗯𝘆 𝗵𝗮𝗻𝗱'],
  ['youtube-money-calculator', '$155'],
  ['instagram-bio-generator', '6 bios', 'Six bios to copy'],
  ['google-review-link-generator', 'Link and QR code', 'Paste your link'],
  ['link-preview-checker', 'See it as others do', 'Ready to share'],
  ['link-qr-code-maker', 'At least 5 cm wide'],
  ['digital-business-card-maker', 'Scan to save', 'Asha Rao'],
  ['qr-code-menu-maker', '6 on the menu'],
  ['upi-qr-code-maker', 'Scan and pay', 'One code, any UPI app'],
  ['email-signature-maker', 'Paste it once', 'Three lines and one link'],
  ['campaign-link-builder', 'One link for each', '3 links'],
  ['engagement-rate-calculator', '4.3%'],
  ['freelance-rate-calculator', '$50'],
  ['course-price-calculator', '$59'],
  ['business-name-ideas', '10 names', 'Maple Bakes'],
  ['profit-margin-calculator', '57.5%'],
  ['break-even-calculator', '28 sales'],
  ['discount-calculator', '$45'],
  ['wifi-qr-code-maker', 'Scan and join', 'One scan, and they’re online'],
  ['username-ideas', '12 usernames', 'ashacakes'],
  ['slogan-ideas', '10 slogans', 'Baked at five. Gone by noon.'],
  ['words-to-minutes-calculator', '5 min 21 sec'],
  ['tutoring-rate-calculator', '$50'],
  ['sponsored-post-rate-calculator', '$300'],
  ['testimonial-maker', 'Ready to show', 'The cake was gone in ten minutes'],
  ['markup-calculator', '$13.20'],
  ['character-counter', 'Does it fit?', '90 characters'],
  ['symbols-for-bios', '30 symbols', '✦ Birthday cakes in Leeds'],
  ['product-description-writer', '3 lengths', 'It smells of oats'],
  ['refund-policy-maker', 'In plain sentences', 'Changed your mind?'],
  ['about-me-writer', '4 lengths', 'I’m a home baker in Leeds.'],
  ['faq-writer', '5 answers', 'How far ahead do I have to order?'],
  ['salon-price-calculator', '$49'],
  ['gig-price-calculator', '$675'],
  ['art-print-price-calculator', '$35'],
  ['workshop-price-calculator', '$55'],
  ['booking-deposit-calculator', '$150'],
  ['membership-price-calculator', '$8'],
  ['newsletter-income-calculator', '$260'],
  ['podcast-income-calculator', '$116.80'],
  ['affiliate-income-calculator', '$15.55'],
  ['followers-needed-calculator', '27,000'],
  ['launch-income-planner', '$776.61'],
  ['artist-bio-writer', '4 lengths', 'Quiet songs about loud cities'],
  ['free-download-ideas', '5 for your trade', 'The five-dinner list'],
  ['button-text-ideas', '8 to pick from', 'Get the candy box'],
  ['email-link-maker', 'mailto:'],
  ['call-and-text-link-maker', 'tel: and sms:'],
  ['add-to-calendar-link-maker', 'A link and a file', 'December 11, 2027'],
  ['newsletter-name-ideas', '10 names', 'The Small Gardens Letter'],
  ['course-name-ideas', '10 names', 'Your First Loaf'],
  ['video-hook-ideas', '10 first lines', 'Most people stop kneading'],
  ['email-sign-up-notice', 'A line and a page', 'I’ll send you new pots'],
  ['ad-and-affiliate-label-maker', 'For a post, a video, a link', 'Ad for'],
  ['brand-pitch-email', 'An email and a reminder', 'An idea for Maple Mugs'],
  ['coupon-code-maker', '18 codes', 'MAPLE15'],
  ['quick-replies-for-sellers', '7 answers', 'So glad you like the blue'],
  ['post-ideas-for-small-businesses', 'One for each day', 'Cut a cake'],
  ['caption-ideas', '6 captions', 'Forty tulips in an old bucket.'],
  ['hashtag-ideas', '3 small sets', '#leedsbakery'],
  ['youtube-title-ideas', '10 titles', 'How to Grow Tomatoes'],
  ['coming-soon-page-maker', 'A page and 3 messages', 'A small bakery on Mill'],
  ['event-page-maker', 'A page and an invitation', 'November 18, 19:30'],
  ['portfolio-page-maker', 'One page, 3 works', 'Illustrator in Leeds'],
  [
    'one-page-website-planner',
    'Part by part, in order',
    'What it is, a picture',
  ],
  ['instagram-line-break-maker', 'For a bio or a caption', '6 lines'],
  ['youtube-subscribe-link-maker', 'And a code to print', 'Type your @name'],
  ['youtube-time-link-maker', 'For a message or a website', '1:35'],
  ['map-and-directions-link-maker', 'From your address', 'Type your address'],
  ['telegram-and-messenger-link-maker', 't.me or m.me', 't.me/'],
  ['youtube-channel-name-ideas', 'For any topic', 'Old Bikes Made Easy'],
  ['etsy-shop-name-ideas', 'From two words', 'FernCandles'],
  [
    'youtube-channel-description-writer',
    'A short one and a long one',
    'Fixing old bikes',
  ],
  ['tiktok-bio-ideas', 'With a line for your link', 'Cakes that go wrong'],
  [
    'linkedin-headline-ideas',
    'With what shows beside a comment',
    'Bookkeeper for cafes',
  ],
  ['color-palette-from-photo', '5 colors from one photo', '#E8872B'],
  ['instagram-grid-planner', 'Up to 12 pictures', 'Pick your next pictures'],
  ['carousel-splitter', 'One photo, 2 to 10 parts', '4 pictures'],
  ['highlight-cover-maker', 'One color, one sign each', '4 covers'],
  ['safe-zone-checker', 'TikTok, Reels, Shorts, stories', '38%'],
  ['qr-code-tester', 'Before you print 500', 'Pick a picture of your code'],
  ['contact-qr-code-maker', 'One scan, and it rings', 'Type your number'],
  ['phone-mockup-maker', 'From a screenshot', 'Pick a screenshot'],
  [
    'linkedin-text-formatter',
    'With *stars* and _lines_',
    'of 3,000 characters',
  ],
  ['ebook-royalty-calculator', '$4.59'],
  ['sales-page-checker', '7 of 10'],
  ['where-does-this-link-go', 'Before you press it', 'bakery.example'],
  ['tiktok-money-calculator', '$80 to $200'],
  ['twitch-income-calculator', '$218.55'],
  ['link-in-bio-importer', 'All your links in one go', '3 links'],
  ['stripe-fee-calculator', standIn ? '$47' : '$'],
  ['paypal-fee-calculator', standIn ? '$47' : '$'],
  ['gumroad-fee-calculator', standIn ? '$36' : '$'],
  ['patreon-and-ko-fi-fee-calculator', standIn ? '$7' : '$'],
  ['topmate-and-instamojo-fee-calculator', standIn ? '₹750' : '$'],
] as const;

/** The page behind Keep this page, as the app reads it. */
function kept(href: string) {
  const made = new URL(href, 'https://levuche.com').hash.replace('#made=', '');
  return JSON.parse(Buffer.from(made, 'base64url').toString('utf8'));
}

test('every tool is on /tools with a sample answer, and in the footer', async ({
  page,
}) => {
  await page.goto('/tools');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'Free tools for people who sell from one link'
  );
  const main = page.locator('main');
  const footer = page.getByRole('contentinfo');
  for (const [slug, answer] of TOOLS) {
    const card = main.getByRole('listitem').filter({
      has: page.locator(`a[href="/tools/${slug}"]`),
    });
    // The hub knows no other company's fees, so these two have words there.
    if (!/fee/.test(slug)) await expect(card).toContainText(answer);
  }
  // The footer has every one of them, on every page, and leads here.
  await expect(footer.locator('a[href^="/tools/"]')).toHaveCount(TOOLS.length);
  await expect(footer.locator('a[href="/tools"]')).toHaveCount(1);
});

test('the side list finds a tool and leads to each kind', async ({
  page,
  isMobile,
}) => {
  await page.goto('/tools');
  if (isMobile) await page.getByTestId('side-list-button').click();
  const find = page
    .getByRole('searchbox', { name: 'Find a tool' })
    .filter({ visible: true });
  // By the words people type, not only by the tool's own name.
  await find.fill('slogan generator');
  await expect(
    page
      .getByRole('link', { name: 'Slogan ideas' })
      .filter({ visible: true })
      .first()
  ).toBeVisible();
  await find.fill('qr');
  await page
    .getByRole('link', { name: 'Google review link and QR code' })
    .filter({ visible: true })
    .first()
    .click();
  await expect(page).toHaveURL(/\/tools\/google-review-link-generator$/);

  await page.goto('/tools');
  const kinds = page
    .getByRole('navigation', { name: 'Kinds of tools' })
    .filter({ visible: true });
  if (isMobile) {
    await page.getByTestId('side-list-button').click();
    await kinds.getByRole('button', { name: /Words and names/ }).click();
  }
  await kinds.getByRole('link', { name: /Words and names/ }).click();
  await expect(
    page.getByRole('heading', { name: 'Words and names' })
  ).toBeInViewport();
});

test('the header leads to the free tools at every width', async ({
  page,
  isMobile,
}) => {
  await page.goto('/pricing');
  const header = page.getByRole('banner');
  if (isMobile) await header.getByRole('button', { name: 'Menu' }).click();
  await header
    .getByRole('link', { name: 'Free tools', exact: true })
    .filter({ visible: true })
    .click();
  await expect(page).toHaveURL(/\/tools$/);
});

test.describe('with no script', () => {
  test.use({ javaScriptEnabled: false });
  for (const [slug, sample, answer = sample] of TOOLS)
    test(`${slug} has its answer and the page it becomes`, async ({ page }) => {
      await page.goto(`/tools/${slug}`);
      await expect(
        page.getByRole('region', { name: 'Your answer' })
      ).toContainText(answer);
      await expect(page.locator('.tool-phone .pg')).toHaveCount(1);
      await expect(
        page.getByRole('link', { name: 'Keep this page' })
      ).toHaveAttribute('href', /^\/dashboard/);
    });
});

test('a card is saved as a file, and its code goes on paper', async ({
  page,
}) => {
  await page.goto('/tools/digital-business-card-maker');
  await page.getByLabel('Your name').fill('Asha Rao');
  await page.getByLabel('Phone').fill('+44 20 7946 0000');
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Save the contact file' }).click(),
  ]);
  expect(file.suggestedFilename()).toBe('contact.vcf');
  const text = await readFile((await file.path())!, 'utf8');
  expect(text).toContain('FN:Asha Rao\r\nTEL;TYPE=CELL:+442079460000');
  await page.emulateMedia({ media: 'print' });
  const sheet = page.locator('.tool-sheet');
  await expect(sheet).toContainText('Asha Rao');
  await expect(sheet.locator('.tool-sheet-code svg')).toBeVisible();
});

test('a Wi-Fi code goes on paper, with the password only if asked', async ({
  page,
}) => {
  await page.goto('/tools/wifi-qr-code-maker');
  const answer = page.getByRole('region', { name: 'Your answer' });
  await page.getByLabel('Network name').fill('Asha Guests');
  await expect(answer).toContainText('Now add the password');
  await page.getByLabel('Wi-Fi password').fill('three plain words');
  await expect(answer).toContainText('Joins Asha Guests');
  await expect(answer.getByRole('img', { name: 'QR code' })).toBeVisible();
  const sheet = page.locator('.tool-sheet');
  await expect(sheet).toContainText('three plain words');
  await page.getByLabel('Print the password under the code').uncheck();
  await expect(sheet).not.toContainText('three plain words');
  // Neither is on the page they keep.
  const keep = page.getByRole('link', { name: 'Keep this page' });
  await expect(keep).toHaveAttribute('href', /#made=/);
  const made = kept((await keep.getAttribute('href'))!);
  expect(JSON.stringify(made)).not.toMatch(/Asha Guests|three plain/);
});

test('kind words go on the page as they were written', async ({ page }) => {
  await page.goto('/tools/testimonial-maker');
  await page
    .getByLabel('Their words', { exact: true })
    .fill('“So soft! My son won’t take it off.”');
  await page.getByLabel('Who said it').fill('Meera');
  await expect(page.getByRole('region', { name: 'Your answer' })).toContainText(
    '“So soft!”'
  );
  await expect(page.locator('.tool-phone')).toContainText(
    'So soft! My son won’t take it off.'
  );
});

test('a photo stays in the browser, is cut in parts and saved', async ({
  page,
}) => {
  await page.goto('/tools/carousel-splitter');
  const sent: string[] = [];
  page.on('request', (one) => {
    if (one.method() !== 'GET') sent.push(one.postData() ?? '');
  });
  const answer = page.getByRole('region', { name: 'Your answer' });
  await page
    .getByLabel('A wide photo')
    .setInputFiles('public/og/tools/carousel-splitter.png');
  await expect(answer.getByText('Ready to post, in this order')).toBeVisible();
  await expect(page.getByRole('img', { name: 'Picture 1' })).toBeVisible();
  await page.getByLabel('Parts').fill('2');
  await expect(answer.getByText('3 pictures')).toBeVisible();
  // Drawn: its middle has a color.
  await expect
    .poll(() =>
      answer
        .getByRole('img', { name: 'Part 1 of 2' })
        .evaluate(
          (one: HTMLCanvasElement) =>
            one
              .getContext('2d')!
              .getImageData(one.width / 2, one.height / 2, 1, 1).data[3]
        )
    )
    .toBe(255);
  const saving = page.waitForEvent('download');
  await answer.getByRole('button', { name: 'Save picture 2' }).click();
  expect((await saving).suggestedFilename()).toBe('part-2.jpg');
  expect(sent.join('')).not.toMatch(/image\//);
});

test('the code tester reads the code that the code maker saves', async ({
  page,
}, about) => {
  await page.goto('/tools/link-qr-code-maker');
  await page.getByLabel('Address the code opens').fill('example.com/menu');
  const saving = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Save the code' }).click();
  const file = about.outputPath('code.png');
  await (await saving).saveAs(file);

  await page.goto('/tools/qr-code-tester');
  const answer = page.getByRole('region', { name: 'Your answer' });
  await page.getByLabel('A picture of the QR code').setInputFiles(file);
  await expect(answer.getByText('It’s good to print')).toBeVisible();
  await expect(answer.getByText('https://example.com/menu')).toBeVisible();
});

test('a date is saved as a file for any calendar', async ({ page }) => {
  await page.goto('/tools/add-to-calendar-link-maker');
  await page.getByLabel('What it is').fill('Bowls & tea');
  await page.getByLabel('Day', { exact: true }).fill('2028-02-29');
  await page.getByLabel('Starts at').fill('18:30');
  const answer = page.getByRole('region', { name: 'Your answer' });
  await expect(answer).toContainText('Tuesday, February 29, 2028, 18:30');
  const [file] = await Promise.all([
    page.waitForEvent('download'),
    answer.getByRole('button', { name: 'Save the file' }).click(),
  ]);
  expect(file.suggestedFilename()).toBe('event.ics');
  const text = await readFile(await file.path(), 'utf8');
  expect(text).toContain('DTSTART:20280229T183000');
  expect(text).toContain('SUMMARY:Bowls & tea');
});

test('a signature is copied with its looks, and as plain lines', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/tools/email-signature-maker');
  await page.getByLabel('Your name').fill('Asha Rao');
  await page.getByLabel('Your page or site').fill('example.com/asha');
  await page.getByRole('button', { name: 'Copy the signature' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  const [html, plain] = await page.evaluate(async () => {
    const [item] = await navigator.clipboard.read();
    return Promise.all(
      ['text/html', 'text/plain'].map(async (type) =>
        (await item.getType(type)).text()
      )
    );
  });
  expect(html).toContain('href="https://example.com/asha"');
  expect(html).toContain('Asha Rao');
  expect(plain).toBe('Asha Rao\nexample.com/asha');
});

test('a cake’s price follows what is typed, onto the page they keep', async ({
  page,
}) => {
  await page.goto('/tools/cake-price-calculator');
  const answer = page.getByRole('region', { name: 'Your answer' });
  await page.getByLabel('Name of the cake').fill('Lemon drip cake');
  await page.getByLabel('Ingredients').fill('30');
  await expect(answer).toContainText('$87');
  await page.getByLabel('Your bakery’s name').fill('Asha Bakes');
  const phone = page.locator('.tool-phone');
  await expect(phone).toContainText('Asha Bakes');
  await expect(phone).toContainText('Lemon drip cake');
  await expect(phone).toContainText('$87');
  const keep = page.getByRole('link', { name: 'Keep this page' });
  await expect(keep).toHaveAttribute('href', /#made=/);
  const made = kept((await keep.getAttribute('href'))!);
  expect(made).toMatchObject({
    name: 'Asha Bakes',
    named: true,
    address: 'asha-bakes',
  });
  expect(JSON.stringify(made.blocks)).toContain('"$87"');
  // What they typed is only ever after the #, which no server is sent.
  expect(page.url()).toMatch(/\/tools\/cake-price-calculator$/);
});

test('a pasted review link becomes a code, a message and a button to try', async ({
  page,
}) => {
  await page.goto('/tools/google-review-link-generator');
  const answer = page.getByRole('region', { name: 'Your answer' });
  const box = page.getByLabel('Review link from Google');
  await box.fill('https://www.google.com/url?q=https://example.com');
  await expect(answer).toContainText('That isn’t a review link');
  await expect(answer.getByRole('link', { name: 'Try it' })).toHaveCount(0);
  await box.fill('g.page/r/CabcD_12-x');
  await expect(answer.getByRole('link', { name: 'Try it' })).toHaveAttribute(
    'href',
    'https://g.page/r/CabcD_12-x/review'
  );
  await expect(
    answer.getByRole('img', { name: 'QR code of this link' })
  ).toBeVisible();
});

test('a link’s preview is read once, and changes with the words', async ({
  page,
}) => {
  let sent = '';
  await page.route('**/api/tools/link-preview', async (route) => {
    sent = route.request().postData() ?? '';
    await route.fulfill({
      json: { checks: { title: 'Home', text: '', picture: '' } },
    });
  });
  await page.goto('/tools/link-preview-checker');
  const answer = page.getByRole('region', { name: 'Your answer' });
  await expect(answer).toContainText('A sample link');
  await expect(answer.getByRole('img')).toBeVisible();
  await page.getByLabel('Address of the page').fill('asha.example.com');
  expect(sent).toBe('');
  await page.getByRole('button', { name: 'Show its preview' }).click();
  await expect(answer).toContainText('2 things to fix');
  await expect(answer).toContainText('No picture');
  await expect(answer).toContainText('asha.example.com');
  expect(JSON.parse(sent)).toEqual({ address: 'asha.example.com' });
  await page.getByLabel('Words under it').fill('Cakes for Saturdays in Leeds.');
  await expect(answer).toContainText('One thing to fix');

  await page.unroute('**/api/tools/link-preview');
  await page.getByLabel('Address of the page').fill('127.0.0.1');
  await page.getByRole('button', { name: 'Show its preview' }).click();
  await expect(page.getByText('That isn’t a page’s address')).toBeVisible();
});

test('odd numbers still get a calm answer', async ({ page }) => {
  await page.goto('/tools/cake-price-calculator');
  const answer = page.getByRole('region', { name: 'Your answer' });
  for (const label of ['Ingredients', 'Box and board', 'Time it takes'])
    await page.getByLabel(label).fill('abc');
  await expect(answer).toContainText('$0');
  await expect(answer).toContainText('You haven’t added any time');
  await page.getByLabel('Ingredients').fill('9'.repeat(16));
  await expect(answer).not.toContainText(/NaN|Infinity/);
});

test('another currency starts from its own numbers', async ({ page }) => {
  await page.goto('/tools/cake-price-calculator');
  await page.getByLabel('Currency').selectOption('inr');
  await expect(page.getByRole('region', { name: 'Your answer' })).toContainText(
    '₹1,284'
  );
  await expect(page.locator('.tool-phone')).toContainText('₹1,284');
});

test.describe('a visitor in India', () => {
  test.skip(
    Boolean(process.env.E2E_BASE_URL),
    'on a deployed site the Workers say the currency'
  );
  test.use({ extraHTTPHeaders: { 'x-levuche-currency': 'inr' } });
  test('starts in rupees', async ({ page }) => {
    await page.goto('/tools/cake-price-calculator');
    await expect(page.getByLabel('Currency')).toHaveValue('inr');
    await expect(
      page.getByRole('region', { name: 'Your answer' })
    ).toContainText('₹1,284');
  });
});

test('the answer can be copied', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/tools/art-commission-price-calculator');
  await page.getByRole('button', { name: 'Copy the three prices' }).click();
  await expect(page.getByRole('button', { name: 'Copied' })).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(
    'Sketch: $84\nFlat color: $147\nFinished: $210'
  );
});

test('a price list grows, prints alone and goes on the page', async ({
  page,
}) => {
  await page.goto('/tools/price-list-maker');
  const form = page.locator('main form');
  await page.getByLabel('Your business’s name').fill('Asha Nails');
  await form.getByRole('button', { name: 'Add another' }).click();
  // The new line's first box is ready to type in.
  await expect(form.getByLabel('What it is').nth(4)).toBeFocused();
  await page.keyboard.type('Gel manicure');
  await form.getByLabel('Price').nth(4).fill('35');
  await form.getByRole('button', { name: 'Remove Blow dry' }).click();
  const answer = page.getByRole('region', { name: 'Your answer' });
  await expect(answer).toContainText('4 prices');
  await expect(answer).toContainText('Gel manicure');
  await expect(answer).not.toContainText('Blow dry');
  const phone = page.locator('.tool-phone');
  await expect(phone).toContainText('Gel manicure');
  await expect(phone).toContainText('$35');
  await page.emulateMedia({ media: 'print' });
  const sheet = page.locator('.tool-sheet');
  await expect(sheet).toBeVisible();
  await expect(sheet).toContainText('Asha Nails');
  await expect(page.locator('main')).toBeHidden();
});

test('a WhatsApp link can be tried, scanned and kept', async ({ page }) => {
  await page.goto('/tools/whatsapp-link-maker');
  const answer = page.getByRole('region', { name: 'Your answer' });
  await expect(answer.getByRole('link')).toHaveCount(0);
  await page.getByLabel('Country').selectOption({ label: 'India (+91)' });
  await page.getByLabel('WhatsApp number').fill('098765 43210');
  await page.getByRole('button', { name: 'Hi, how much is it?' }).click();
  await expect(answer.getByRole('link', { name: 'Try it' })).toHaveAttribute(
    'href',
    'https://wa.me/919876543210?text=Hi%2C%20how%20much%20is%20it%3F'
  );
  await expect(answer.getByRole('img', { name: 'QR code' })).toBeVisible();
  const keep = page.getByRole('link', { name: 'Keep this page' });
  await expect(keep).toHaveAttribute('href', /#made=/);
  const made = kept((await keep.getAttribute('href'))!);
  expect(JSON.stringify(made.blocks)).toContain('+919876543210');
  await page.getByLabel('WhatsApp number').fill('call me');
  await expect(answer).toContainText('Check the number');
});

test('a page follows the name, the work and the links', async ({ page }) => {
  await page.goto('/tools/link-in-bio-page-maker');
  await page.getByLabel('Your name or brand').fill('Asha Bakes');
  await expect(page.getByRole('region', { name: 'Your answer' })).toContainText(
    'asha-bakes.levuche.page'
  );
  await page.getByLabel('Words on it').first().fill('Order a cake');
  const phone = page.locator('.tool-phone');
  await expect(phone).toContainText('Order a cake');
  // Someone whose page isn't here yet: it is brought, with the same words.
  await page.getByLabel('What you do').selectOption('tour-guide');
  await page.getByLabel('Look', { exact: true }).selectOption('night');
  const keep = page.getByRole('link', { name: 'Keep this page' });
  await expect(keep).toHaveAttribute('href', /#made=/);
  await expect(phone).toContainText('Order a cake');
  const made = kept((await keep.getAttribute('href'))!);
  expect(made.address).toBe('asha-bakes');
  expect(JSON.stringify(made.blocks)).toContain('Order a cake');
});

test('a media kit has short numbers and says what it leaves out', async ({
  page,
}) => {
  await page.goto('/tools/media-kit-maker');
  await page.getByLabel('Followers').nth(1).fill('999950');
  const answer = page.getByRole('region', { name: 'Your answer' });
  await expect(answer).toContainText('1M');
  await expect(answer).toContainText('On request');
  await expect(page.locator('.tool-phone')).toContainText('On request');
});

test('one Etsy sale follows the country and the ad', async ({ page }) => {
  test.skip(!standIn, 'needs the made-up fees in e2e/stand-in');
  await page.goto('/tools/etsy-fee-calculator');
  const answer = page.getByRole('region', { name: 'Your answer' });
  await expect(answer).toContainText('$12.10 after your own costs');
  await page.getByLabel(/Etsy ad on another site/).selectOption('yes');
  await expect(answer).toContainText('$22.10');
  // Another country brings its own money and its own first numbers.
  await page.getByLabel('Price of the item').fill('99');
  await page.getByLabel('Where your bank account is').selectOption('India');
  await expect(page.getByLabel('Price of the item')).toHaveValue('1500');
  await expect(answer).toContainText('₹');
  await expect(answer).not.toContainText('$');
});

test('selling fees put the best place first, whoever that is', async ({
  page,
}) => {
  test.skip(!standIn, 'needs the made-up fees in e2e/stand-in');
  await page.goto('/tools/selling-fees-compared');
  const lines = page
    .getByRole('region', { name: 'Your answer' })
    .getByRole('listitem');
  await expect(lines.first()).toContainText('Levuche');
  await page.getByLabel('What you pay a month now').fill('1');
  await expect(lines.first()).toContainText('What you use now');
});

test('the checker reads one page when asked, and can be done by hand', async ({
  page,
}) => {
  let sent = '';
  await page.route('**/api/tools/page-check', async (route) => {
    sent = route.request().postData() ?? '';
    await route.fulfill({
      json: { checks: { price: 'yes', share: 'yes', pictures: 'unsure' } },
    });
  });
  await page.goto('/tools/link-in-bio-checker');
  const answer = page.getByRole('region', { name: 'Your answer' });
  await expect(answer).toContainText('7 of 10');
  const check = page.getByRole('button', { name: 'Check this page' });
  await expect(check).toBeDisabled();
  await page.getByLabel('Address of your page').fill('asha.example.com');
  expect(sent).toBe('');
  await expect(answer).toContainText('A sample page has');
  await page.getByLabel('Address of your page').press('Enter');
  await expect(answer).toContainText('9 of 9');
  await expect(answer).toContainText('Your page has');
  expect(JSON.parse(sent)).toEqual({ address: 'asha.example.com' });
  await expect(
    page.getByText('Couldn’t tell. Tick it if it’s true.')
  ).toBeVisible();
  await page.getByLabel(/Pictures have words/).check();
  await expect(answer).toContainText('10 of 10');

  await page.unroute('**/api/tools/page-check');
  await page.getByLabel('Address of your page').fill('127.0.0.1');
  await check.click();
  await expect(page.getByText('That isn’t a page’s address')).toBeVisible();
});

test('a link is followed when asked, and its way is shown', async ({
  page,
}) => {
  await page.route('**/api/tools/link-way', (route) =>
    route.fulfill({
      json: {
        checks: {
          way: '["https://a.example/x","https://shop.example/tea?utm_source=b"]',
          end: 'page',
          title: 'Tea',
        },
      },
    })
  );
  await page.goto('/tools/where-does-this-link-go');
  const answer = page.getByRole('region', { name: 'Your answer' });
  await page.getByLabel('The link you got').fill('a.example/x');
  await page.getByRole('button', { name: 'See where it goes' }).click();
  await expect(answer).toContainText('shop.example');
  await expect(answer).toContainText('1 step on the way');
  await expect(
    answer.getByRole('button', { name: 'Copy it without those parts' })
  ).toBeVisible();
  // What was found isn't a box to fill in.
  await expect(page.getByLabel('The way')).toHaveCount(0);
});

test('links are brought from an old page, names and all', async ({ page }) => {
  await page.route('**/api/tools/link-import', (route) =>
    route.fulfill({
      json: {
        checks: {
          links: '[{"label":"Order","url":"https://shop.example.com/a"}]',
          about: 'Cakes in Leeds',
        },
      },
    })
  );
  await page.goto('/tools/link-in-bio-importer');
  await page
    .getByLabel('Address of the page you have')
    .fill('links.example.com/asha');
  await page.getByRole('button', { name: 'Bring my links' }).click();
  const answer = page.getByRole('region', { name: 'Your answer' });
  await expect(answer).toContainText('1 link');
  await expect(page.getByLabel('What people read')).toHaveValue('Order');
});

test('a page of another site can’t ask for a check', async ({ request }) => {
  for (const tool of ['page-check', 'sales-check', 'link-way', 'link-import']) {
    const answer = await request.post(`/api/tools/${tool}`, {
      headers: {
        Origin: 'https://example.com',
        'Sec-Fetch-Site': 'cross-site',
      },
      data: { address: 'example.com' },
    });
    expect(answer.status(), tool).toBe(403);
  }
});

test('each tool tells search what it is, with its own picture', async ({
  page,
  request,
}) => {
  test.slow();
  const titles = new Set<string>();
  const check = async (path: string) => {
    const answer = await request.get(path);
    expect(answer.status(), path).toBe(200);
    // Read where nothing it names is loaded.
    const said = await page.evaluate(
      (html) => {
        const made = new DOMParser().parseFromString(html, 'text/html');
        const meta = (name: string) =>
          made.querySelector(`meta[${name}]`)?.getAttribute('content') ?? '';
        return {
          title: made.title,
          about: meta('name="description"'),
          image: meta('property="og:image"'),
          alt: meta('property="og:image:alt"'),
          canonical: made
            .querySelector('link[rel=canonical]')
            ?.getAttribute('href'),
          data: [...made.querySelectorAll('script[type="application/ld+json"]')]
            .map((one) => one.textContent)
            .join(),
        };
      },
      await answer.text()
    );
    expect(said.title.length, said.title).toBeLessThanOrEqual(60);
    titles.add(said.title);
    expect(said.about.length, said.about).toBeGreaterThan(100);
    expect(said.about.length, said.about).toBeLessThanOrEqual(160);
    expect(said.canonical).toMatch(new RegExp(`${path}$`));
    expect(said.image).toMatch(new RegExp(`/og${path}\\.png$`));
    expect(said.alt).toMatch(/drawing/i);
    expect((await request.get(`/og${path}.png`)).status()).toBe(200);
    for (const type of path === '/tools'
      ? ['CollectionPage', 'ItemList', 'BreadcrumbList']
      : ['WebApplication', 'BreadcrumbList', 'FAQPage'])
      expect(said.data, `${path} ${type}`).toContain(`"@type":"${type}"`);
  };
  const paths = ['/tools', ...TOOLS.map(([slug]) => `/tools/${slug}`)];
  // A few side by side: one after another, 100 pages take half a minute.
  for (let at = 0; at < paths.length; at += 6)
    await Promise.all(paths.slice(at, at + 6).map(check));
  expect(titles.size).toBe(TOOLS.length + 1);
});

test('a tool that isn’t there answers 404', async ({ request }) => {
  expect((await request.get('/tools/no-such-tool')).status()).toBe(404);
});

for (const colorScheme of ['light', 'dark'] as const)
  for (const path of ['/tools', ...TOOLS.map(([slug]) => `/tools/${slug}`)])
    test(`${path} can be used by everyone, ${colorScheme}`, async ({
      page,
    }) => {
      await page.emulateMedia({ colorScheme });
      await page.goto(path);
      await expectNoA11yViolations(page);
    });

// layout.spec.ts looks at two of the tools: this looks at each of them, with
// the longest name and numbers someone may type.
for (const [slug] of TOOLS)
  test(`${slug} holds together with long words and numbers`, async ({
    page,
    isMobile,
  }, testInfo) => {
    test.skip(isMobile, 'It sets its own widths.');
    await page.goto(`/tools/${slug}`);
    const form = page.locator('main form');
    for (const box of await form.locator('input[inputmode=decimal]').all())
      await box.fill('12345.67');
    await form.getByRole('textbox').last().fill('Bernadette’s '.repeat(5));
    for (const width of [320, 390, 768, 1024, 1280, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await expectCleanLayout(page, testInfo, `${slug}-${width}`);
    }
  });

// On the narrowest phone, and where a long address sits beside a short word.
for (const [slug, width] of [
  ['topmate-and-instamojo-fee-calculator', 320],
  ['selling-fees-compared', 320],
  ['membership-price-calculator', 320],
  ['where-does-this-link-go', 1280],
] as const)
  test(`/tools/${slug} keeps each amount on one line at ${width}`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`/tools/${slug}`);
    const split = await page
      .getByRole('region', { name: 'Your answer' })
      .locator('li > span:last-child, dd')
      .evaluateAll(async (values) => {
        await document.fonts.ready;
        return values
          .filter(({ textContent }) => (textContent ?? '').length <= 16)
          .filter((value) => {
            const range = document.createRange();
            range.selectNodeContents(value);
            const tops = [...range.getClientRects()].map(({ top }) =>
              Math.round(top)
            );
            return new Set(tops).size > 1;
          })
          .map(({ textContent }) => textContent);
      });
    expect(split).toEqual([]);
  });
