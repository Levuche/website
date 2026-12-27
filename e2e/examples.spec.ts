import { expect, test } from './fixtures';
import { expectNoA11yViolations } from './a11y';

/*
 * The example pages: made-up creator pages built from the editor's
 * sections in brand themes (src/lib/examples). The home page shows a row
 * of 20, two from each category, with a link to the gallery at /examples.
 */

test('the home page shows 20 example pages and links to the gallery', async ({
  page,
}) => {
  await page.goto('/');
  const section = page.locator('#examples');
  await expect(
    section.getByRole('heading', {
      level: 2,
      name: 'Example pages you can copy',
    })
  ).toBeVisible();
  // The row takes the plain list's place once it is near the screen.
  await section.scrollIntoViewIfNeeded();
  const cards = section.locator('[data-example-card]');
  await expect(cards).toHaveCount(20);
  // Each card's one link is its name, to the example's own page.
  await expect(cards.first().getByRole('link')).toHaveAttribute(
    'href',
    /^\/examples\/[a-z]+\/[a-z0-9-]+$/
  );
  // The first card draws its page once it is near the screen.
  await cards.first().scrollIntoViewIfNeeded();
  await expect(
    cards.first().locator('[data-example-block]').first()
  ).toBeAttached();
  await expect(
    section.getByRole('link', { name: /Browse all 240 examples/ })
  ).toHaveAttribute('href', '/examples');

  // A category shows its own 22, and Food its two Christmas pages and its
  // page in columns (Levuche/ui#510) too.
  await section.getByRole('button', { name: /^Food/ }).click();
  await expect(section.getByRole('button', { name: /^Food/ })).toHaveAttribute(
    'aria-pressed',
    'true'
  );
  await expect(cards).toHaveCount(25);
  await expect(cards.first().getByRole('link')).toHaveAttribute(
    'href',
    /^\/examples\/food\//
  );
});

test('the home page HTML has the examples and sections before scripts run', async ({
  request,
}) => {
  // Search engines, link previews and AI fetchers read the server's HTML
  // (website#330): the names and links are there, the previews come later.
  const html = await (await request.get('/')).text();
  expect(html).toContain('Example pages you can copy');
  expect(html).toContain('Browse all 240 examples');
  expect(html).toMatch(/href="\/examples\/[a-z]+\/[a-z0-9-]+"/);
  expect(html).toMatch(/See all \d+ sections/);
  expect(html).toContain('href="/components/creator-header"');
});

test('the home page previews load only once they are near the screen', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto('/');
  // The hero has drawn its phones, so the page runs in the browser; the
  // sections far below still show the server's plain list.
  await expect(
    page.getByTestId('hero-examples').locator('[data-hero-phone]')
  ).toHaveCount(5);
  await expect(page.getByTestId('home-showcase-list')).toBeAttached();
  await expect(page.getByTestId('showcase-creator-header')).toHaveCount(0);

  await page.locator('#sections').scrollIntoViewIfNeeded();
  await expect(page.getByTestId('showcase-creator-header')).toBeVisible();
  // One dot before the goal, with nothing between it and the section's line
  // (website#388).
  await expect(
    page.getByTestId('showcase-faq-list').locator('p').first()
  ).toHaveText(/[a-z] · Helps you: [A-Z]/);
  // Only pictures of the sections, in Levuche's navy and with no scroll bar
  // under the row of reviews (website#373).
  await expect(
    page.getByTestId('showcase-booking-card').getByText('Book a call')
  ).toBeVisible();
  await expect(
    page.getByTestId('showcase-testimonials').locator('[data-items-track]')
  ).toHaveCSS('scrollbar-width', 'none');
  await expect(page.getByTestId('home-showcase-list')).toHaveCount(0);
  // The examples above came with them, so scrolling back up moves nothing.
  await expect(page.locator('#examples [data-example-card]')).toHaveCount(20);
});

test('a link straight to a place further down loads what is above it', async ({
  page,
}) => {
  await page.goto('/#features');
  await expect(page.locator('#examples [data-example-card]')).toHaveCount(20);
});

test('the row of examples does not make a phone page scroll sideways', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  await page.locator('#examples').scrollIntoViewIfNeeded();
  await expect(page.locator('#examples [data-example-card]')).toHaveCount(20);
  const width = await page.evaluate(() => document.documentElement.scrollWidth);
  expect(width).toBeLessThanOrEqual(375);
});

test('the arrows of the row of examples never cover a card (#373)', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Phones swipe the row; it has no arrows there.');
  await page.goto('/');
  const section = page.locator('#examples');
  await section.scrollIntoViewIfNeeded();
  const row = section.locator('ul:has([data-example-card])');
  await expect(row.locator('[data-example-card]')).toHaveCount(20);
  const cards = (await row.boundingBox())!;
  const previous = (await section
    .getByRole('button', { name: 'Previous examples' })
    .boundingBox())!;
  const next = (await section
    .getByRole('button', { name: 'Next examples' })
    .boundingBox())!;
  expect(previous.x + previous.width).toBeLessThanOrEqual(cards.x);
  expect(next.x).toBeGreaterThanOrEqual(cards.x + cards.width);
});

test('the gallery filters example pages and keeps the filters in the address', async ({
  page,
}) => {
  const response = await page.goto('/examples');
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Link in bio examples' })
  ).toBeVisible();
  // Every example is a plain link in the page's HTML.
  await expect(
    page.locator('#every-example ~ div a[href^="/examples/"]')
  ).toHaveCount(250);
  const grid = page.getByTestId('examples-browser');
  const cards = grid.locator('[data-example-card]');
  await expect(cards).toHaveCount(24);
  await expect(page.getByTestId('examples-count')).toHaveText(
    '240 example pages'
  );

  // A link from before the side list still filters (website#682). Fitness
  // has both light and dark themes.
  await page.goto('/examples?category=fitness');
  await expect(cards).toHaveCount(22);
  await grid.getByLabel('Style').selectOption('dark');
  await expect(page).toHaveURL(/category=fitness&style=dark/);
  await expect(page.getByTestId('examples-count')).toHaveText(
    /^(1?\d) of 240 example pages$/
  );

  // Back undoes the last filter.
  await page.goBack();
  await expect(page).toHaveURL(/\?category=fitness$/);
  await expect(cards).toHaveCount(22);
  await page.goto('/examples');
  await expect(cards).toHaveCount(24);

  // Words search names, taglines and sections; no match offers a way out.
  await grid.getByRole('searchbox', { name: 'Search examples' }).fill('zzzz');
  await expect(
    grid.getByText('No example matches all of these.')
  ).toBeVisible();
  await grid.getByRole('button', { name: 'Clear filters' }).first().click();
  await expect(page).toHaveURL(/\/examples$/);
  await expect(cards).toHaveCount(24);

  // Show more pages through the rest.
  await grid.getByRole('button', { name: /^Show more/ }).click();
  await expect(cards).toHaveCount(48);
});

test('the side list leads to a category and keeps what was picked (#682)', async ({
  page,
  isMobile,
}) => {
  await page.goto('/examples');
  const grid = page.getByTestId('examples-browser');
  await grid.getByLabel('Goal').selectOption('sell');
  await expect(page).toHaveURL(/\?goal=sell$/);
  if (isMobile) {
    await page.getByTestId('side-list-button').click();
    await page
      .getByRole('dialog', { name: 'Categories' })
      .getByRole('link', { name: /^Food and cooking/ })
      .click();
  } else {
    await page
      .getByTestId('side-list')
      .getByRole('link', { name: /^Food and cooking/ })
      .click();
  }
  await expect(page).toHaveURL(/\/examples\/food\?goal=sell$/);
  await expect(page.getByTestId('examples-count')).toHaveText(
    /^\d+ of 25 example pages$/
  );
  // The three to open first make way for what was asked for.
  await expect(page.locator('#best-heading')).toHaveCount(0);
  await page.getByRole('button', { name: 'Clear filters' }).first().click();
  await expect(page).toHaveURL(/\/examples\/food$/);
  await expect(page.locator('[data-example-card]')).toHaveCount(25);
  await expect(page.locator('#best-heading')).toBeVisible();
});

test('a layout’s page shows the other layouts in the side list (#682)', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Phones have the Categories button.');
  await page.goto('/examples/layouts/shop-front');
  const layouts = page
    .getByTestId('side-list')
    .getByRole('list', { name: 'Pages in Layouts' });
  await expect(
    layouts.getByRole('link', { name: 'Shop front' })
  ).toHaveAttribute('aria-current', 'page');
  await layouts.getByRole('link', { name: 'Link hub' }).click();
  await expect(page).toHaveURL(/\/examples\/layouts\/link-hub$/);
});

test('each category has its page with its examples', async ({ page }) => {
  const response = await page.goto('/examples/music');
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Musician and DJ link in bio templates',
    })
  ).toBeVisible();
  await expect(
    page.getByRole('navigation', { name: 'Breadcrumb' }).getByRole('link')
  ).toHaveAttribute('href', '/examples');
  // Music has 22, then its two Christmas pages and its page in columns
  // (Levuche/ui#510) last.
  const cards = page.locator('[data-example-card]');
  await expect(cards).toHaveCount(25);
  await expect(cards.first().getByRole('link')).toHaveAttribute(
    'href',
    /^\/examples\/music\/[a-z0-9-]+$/
  );
  // Its structured data lists the same 25.
  const data = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  const list = data
    .map((text) => JSON.parse(text))
    .flatMap((item) => item['@graph'] ?? [item])
    .find((item) => item['@type'] === 'CollectionPage');
  expect(list.mainEntity.numberOfItems).toBe(25);

  const unknown = await page.goto('/examples/not-a-category');
  expect(unknown?.status()).toBe(404);
});

test('the gallery and its category pages show the newest examples first', async ({
  page,
}) => {
  // One Food page from each time pages were added (src/lib/examples/
  // added.ts), newest to oldest. Pages added later go before them.
  const newestToOldest = [
    '/examples/food/basil-and-brass',
    '/examples/food/little-lantern-bakery',
    '/examples/food/clove-and-crumb-kitchen',
    '/examples/food/crumb-and-ember',
    '/examples/food/crumb-theory',
  ];
  for (const address of ['/examples?category=food', '/examples/food']) {
    await page.goto(address);
    const links = page.locator('[data-example-card] a[href^="/examples/"]');
    await expect(links.first()).toBeVisible();
    const hrefs = await links.evaluateAll((all) =>
      all.map((link) => link.getAttribute('href'))
    );
    expect(hrefs.filter((href) => newestToOldest.includes(href!))).toEqual(
      newestToOldest
    );
  }

  // With no filter, the pages in columns come before every Christmas page.
  await page.goto('/examples');
  const cards = page
    .getByTestId('examples-browser')
    .locator('[data-example-card] a[href^="/examples/"]');
  await expect(cards).toHaveCount(24);
  const all = await cards.evaluateAll((links) =>
    links.map((link) => link.getAttribute('href'))
  );
  expect(all.indexOf('/examples/writers/lantern-letters')).toBeGreaterThan(-1);
  expect(all.indexOf('/examples/writers/lantern-letters')).toBeLessThan(
    all.indexOf('/examples/food/little-lantern-bakery')
  );
});

test('a category page helps people make a page of their kind', async ({
  page,
}) => {
  // website#447: what to put on it, where to start and what people ask.
  await page.goto('/examples/fitness');
  await expect(page).toHaveTitle(/^Fitness and yoga link in bio templates/);
  const best = page.locator('section[aria-labelledby="best-heading"]');
  await expect(best.getByRole('link')).toHaveCount(3);
  for (const link of await best.getByRole('link').all())
    await expect(link).toHaveAttribute('href', /^\/examples\/fitness\//);
  const advice = page.locator('section[aria-labelledby="advice-heading"]');
  await expect(advice.getByRole('heading', { level: 3 })).toHaveCount(5);
  await expect(
    advice.getByRole('link', { name: 'Booking', exact: true })
  ).toHaveAttribute('href', '/components/booking-card');
  const questions = page.locator('section[aria-labelledby="questions"]');
  await expect(questions.getByRole('heading', { level: 3 })).toHaveCount(5);
  const next = page.locator('section[aria-labelledby="next"]');
  await expect(next.getByRole('link').first()).toHaveAttribute(
    'href',
    '/blog/use-cases/website-for-yoga-and-fitness-teachers'
  );
  await expect(next.locator('a[href="/components"]')).toHaveCount(1);
  await expect(next.locator('a[href="/pricing"]')).toHaveCount(1);
  // Search reads the same questions.
  const data = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  const faq = data
    .map((text) => JSON.parse(text))
    .find((item) => item['@type'] === 'FAQPage');
  expect(faq.mainEntity).toHaveLength(5);
  await expectNoA11yViolations(page, 'main');
});

test('each layout has a page with every example that uses it', async ({
  page,
  request,
}) => {
  // website#453.
  await page.goto('/examples');
  const layouts = page.locator('#layouts a[href^="/examples/layouts/"]');
  await expect(layouts).toHaveCount(9);
  const paths = await layouts.evaluateAll((links) =>
    links.map((link) => link.getAttribute('href')!)
  );
  for (const path of paths)
    expect((await request.get(path)).status(), path).toBe(200);

  await page.goto('/examples/layouts/shop-front');
  await expect(
    page.getByRole('heading', { level: 1, name: /^Shop front/ })
  ).toBeVisible();
  const cards = page.locator('[data-example-card]');
  const count = await cards.count();
  expect(count).toBeGreaterThan(20);
  await expect(
    page.getByRole('heading', {
      name: `${count} example pages with this layout`,
    })
  ).toBeVisible();
  await expect(
    page.locator('[data-example-card] a[href="/examples/food/tamarind-table"]')
  ).toHaveCount(1);
  await expectNoA11yViolations(page, 'main');

  // An example links to its layout, and the list has one address.
  await page.goto('/examples/food/tamarind-table');
  await expect(
    page.locator('main a[href="/examples/layouts/shop-front"]')
  ).toHaveCount(1);
  await page.goto('/examples/layouts');
  await expect(page).toHaveURL(/\/examples#layouts$/);
  expect((await request.get('/examples/layouts/nothing')).status()).toBe(404);
});

test('an example has its own page that says how it is made', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  const response = await page.goto('/examples/music/sitar-and-sub');
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Sitar & Sub' })
  ).toBeVisible();
  // The preview draws the page, and switches between phone, tablet and
  // desktop, each drawn at that screen's own width.
  const preview = page.getByTestId('example-page');
  await expect(preview.locator('[data-example-block]').first()).toBeAttached();
  const screen = preview.locator('[data-example-screen]');
  await expect(screen).toHaveCSS('width', '390px');
  await preview.getByRole('button', { name: 'Tablet' }).click();
  await expect(preview.locator('figure[data-width]')).toHaveAttribute(
    'data-width',
    'tablet'
  );
  await expect(screen).toHaveCSS('width', '820px');
  await preview.getByRole('button', { name: 'Desktop' }).click();
  await expect(preview.locator('figure[data-width]')).toHaveAttribute(
    'data-width',
    'desktop'
  );
  await expect(screen).toHaveCSS('width', '1280px');
  // Each section links to its own page in the component gallery.
  const design = page.locator('section[aria-labelledby="design"]');
  await expect(
    design.getByRole('link', { name: 'Profile' }).first()
  ).toHaveAttribute('href', '/components/creator-header');
  await expect(design.getByText('Theme:')).toBeVisible();
  // Its fonts and colours have plain names (website#456).
  await expect(design.getByText('Text colour')).toBeVisible();
  await expect(
    design.getByText(/^Font: (Sans serif|Serif|Mono)/)
  ).toBeVisible();
  await expect(page.getByText(/Its layout helps you [a-z]/)).toBeVisible();
  // The button says it starts from this example, at the top and at the end
  // (website#452); both open the app's new page with its sections and theme.
  const starts = page.getByRole('link', {
    name: 'Start from Sitar & Sub, free',
  });
  await expect(starts).toHaveCount(2);
  for (const start of await starts.all())
    await expect(start).toHaveAttribute(
      'href',
      '/dashboard?example=music%2Fsitar-and-sub'
    );
  await expect(page.getByRole('link', { name: 'Get started' })).toHaveCount(0);
  // The prompt can be read on the page, and names the tools to use.
  await page.getByText('Read the prompt').click();
  await expect(
    page.getByRole('region', { name: 'The prompt for your AI assistant' })
  ).toContainText('set_design');
  await page
    .getByRole('button', { name: /^Copy prompt for your AI assistant/ })
    .click();
  const prompt = await page.evaluate(() => navigator.clipboard.readText());
  expect(prompt).toContain('set_design');
  expect(prompt).toContain('type "creator-header"');
  // More like this stays in the example's category (website#454).
  const more = page.locator(
    'section[aria-labelledby="more"] [data-example-card]'
  );
  await expect(more).toHaveCount(6);
  for (const link of await more.getByRole('link').all()) {
    await expect(link).toHaveAttribute('href', /^\/examples\/music\//);
  }
  // The title keeps the category's capitals, and no keywords tag is left.
  await expect(page).toHaveTitle(
    /^Sitar & Sub: Music and DJs link in bio example/
  );
  await expect(page.locator('meta[name="keywords"]')).toHaveCount(0);
  await expect(
    page.getByText('A made-up creator, built to show what you can make.')
  ).toBeVisible();

  const unknown = await page.goto('/examples/music/not-an-example');
  expect(unknown?.status()).toBe(404);
});

test('a card in the gallery opens the example in a preview window', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/examples?category=food');
  const grid = page.getByTestId('examples-browser');
  const card = grid.locator('[data-example-card]').first();
  const link = card.getByRole('link');
  const href = (await link.getAttribute('href'))!;
  const name = (await link.textContent())!.trim();
  await link.click();

  // The window shows the example on a desktop, and the address is the
  // example's own page while it's open.
  const preview = page.getByTestId('example-preview');
  await expect(preview).toBeVisible();
  await expect(preview.getByRole('heading', { level: 2, name })).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await expect(preview.locator('[data-example-block]').first()).toBeAttached();
  const switches = preview.getByRole('group', { name: 'Screen size' });
  await expect(
    switches.getByRole('button', { name: 'Desktop' })
  ).toHaveAttribute('aria-pressed', 'true');
  await switches.getByRole('button', { name: 'Tablet' }).click();
  await expect(preview.locator('figure[data-width]')).toHaveAttribute(
    'data-width',
    'tablet'
  );
  await switches.getByRole('button', { name: 'Phone' }).click();
  await expect(preview.locator('[data-example-screen]')).toHaveCSS(
    'width',
    '390px'
  );

  // The QR code opens the example's page on a phone.
  await preview
    .getByRole('button', { name: 'QR code to open it on your phone' })
    .click();
  await expect(
    preview.getByRole('img', {
      name: `QR code that opens ${name} on your phone`,
    })
  ).toBeVisible();

  // It starts a page from this example, and links to its full screen and
  // its page.
  const id = href.replace('/examples/', '');
  await expect(
    preview.getByRole('link', { name: 'Make a page like this' })
  ).toHaveAttribute('href', `/dashboard?example=${encodeURIComponent(id)}`);
  await expect(
    preview.getByRole('link', { name: 'Full screen' })
  ).toHaveAttribute('href', `${href}/view`);
  await expect(
    preview.getByRole('link', { name: 'How it’s made' })
  ).toHaveAttribute('href', href);
  await expectNoA11yViolations(page, '[data-testid="example-preview"]');

  // Back closes it and brings the gallery's address and filters back.
  await page.goBack();
  await expect(preview).toHaveCount(0);
  await expect(page).toHaveURL(/\/examples\?category=food$/);
  await expect(page.getByTestId('examples-count')).toHaveText(
    '25 of 240 example pages'
  );

  // Escape closes it too, and focus goes back to the card.
  await link.click();
  await expect(preview).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(preview).toHaveCount(0);
  await expect(page).toHaveURL(/\/examples\?category=food$/);
  await expect(link).toBeFocused();

  // With a modifier key the card is a plain link, for a new tab.
  await expect(link).toHaveAttribute('href', href);
});

test('a category page opens its examples in the preview window', async ({
  page,
}) => {
  await page.goto('/examples/fitness');
  const link = page.locator('[data-example-card]').first().getByRole('link');
  const href = (await link.getAttribute('href'))!;
  await link.click();
  const preview = page.getByTestId('example-preview');
  await expect(preview).toBeVisible();
  await expect(page).toHaveURL(new RegExp(`${href}$`));
  await preview.getByRole('button', { name: 'Close' }).click();
  await expect(preview).toHaveCount(0);
  await expect(page).toHaveURL(/\/examples\/fitness$/);
});

test('an example’s first pictures load ahead of the script that draws it (#355)', async ({
  request,
}) => {
  for (const path of [
    '/examples/food/tamarind-table',
    '/examples/food/tamarind-table/view',
  ]) {
    const html = await (await request.get(path)).text();
    for (const picture of ['food-avatar', 'food-1', 'food-2'])
      expect(html, path).toMatch(
        new RegExp(`<link rel="preload" href="/examples/${picture}\\.webp"`)
      );
  }
});

test('an example has a full-screen view that search engines skip', async ({
  page,
}) => {
  const response = await page.goto('/examples/music/sitar-and-sub/view');
  expect(response?.status()).toBe(200);
  const view = page.getByTestId('example-full-screen');
  await expect(view.locator('[data-example-block]').first()).toBeAttached();
  // Only the example: no site header or footer.
  await expect(page.getByRole('navigation', { name: 'Main' })).toHaveCount(0);
  await expect(
    page.getByRole('link', { name: 'Make one like this' })
  ).toHaveAttribute('href', '/dashboard?example=music%2Fsitar-and-sub');
  await expect(
    page.getByRole('link', { name: 'Leave full screen' })
  ).toHaveAttribute('href', '/examples/music/sitar-and-sub');
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    /noindex/
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    'href',
    /\/examples\/music\/sitar-and-sub$/
  );
  await expectNoA11yViolations(page);

  const unknown = await page.goto('/examples/music/not-an-example/view');
  expect(unknown?.status()).toBe(404);
});

test('agents can read every example as JSON and find it in llms.txt', async ({
  request,
}) => {
  const response = await request.get('/examples.json');
  expect(response.status()).toBe(200);
  const catalog = await response.json();
  expect(catalog.categories).toHaveLength(10);
  expect(catalog.examples).toHaveLength(240);
  const types = new Set<string>();
  for (const example of catalog.examples) {
    expect(typeof example.name).toBe('string');
    expect(example.page).toMatch(/\/examples\/[a-z]+\/[a-z0-9-]+$/);
    expect(['light', 'dark']).toContain(example.design.scheme);
    expect(example.design.page).toMatch(/^#[0-9a-f]{6}$/i);
    expect(example.sections.length).toBeGreaterThanOrEqual(5);
    for (const section of example.sections) {
      types.add(section.type);
      expect(typeof section.settings).toBe('object');
    }
  }
  // Every section type is one the component gallery lists.
  const sections = await (await request.get('/components.json')).json();
  const known = new Set(
    sections.sections.map((section: { type: string }) => section.type)
  );
  for (const type of types) expect(known.has(type), type).toBe(true);

  const llms = await (await request.get('/llms.txt')).text();
  expect(llms).toContain('## Example pages');
  expect(llms).toContain('/examples.json');
});

test('the header links to the examples and marks them when open', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/examples');
  const link = page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Examples' });
  await expect(link).toHaveAttribute('href', '/examples');
  await expect(link).toHaveAttribute('aria-current', 'page');
});

test('the example pages pass the accessibility checks', async ({ page }) => {
  for (const path of [
    '/examples',
    '/examples/beauty',
    '/examples/local/corner-crumb-bakery',
  ]) {
    const response = await page.goto(path);
    expect(response?.status(), path).toBe(200);
    // Check the drawn pages too, not only the words around them.
    // They are drawn as they come near the screen: on a phone, a category's
    // cards start further down.
    if (path === '/examples/beauty')
      await page
        .locator('[data-example-card]')
        .first()
        .scrollIntoViewIfNeeded();
    await expect(page.locator('[data-example-block]').first()).toBeAttached();
    await expectNoA11yViolations(page);
  }
  await page.goto('/');
  await page.locator('#examples').scrollIntoViewIfNeeded();
  await expect(
    page.locator('#examples [data-example-block]').first()
  ).toBeAttached();
  await expectNoA11yViolations(page, '#examples');
});

test.describe('the home page hero', () => {
  test('turns through five example pages, with dots and a pause button', async ({
    page,
  }) => {
    await page.goto('/');
    const hero = page.getByRole('region', {
      name: 'Example pages with made-up creators',
    });
    await expect(hero.locator('[data-hero-phone]')).toHaveCount(5);
    // The front phone draws its whole page.
    await expect(
      hero.locator('[data-place="0"] [data-example-block]').first()
    ).toBeAttached();
    // The name under the phones opens that example's page.
    await expect(hero.getByRole('link')).toHaveAttribute(
      'href',
      /^\/examples\/[a-z]+\/[a-z0-9-]+$/
    );
    // A dot brings its example to the front.
    const dots = hero.getByRole('group', { name: 'Choose an example' });
    await expect(dots.getByRole('button')).toHaveCount(5);
    const third = dots.getByRole('button').nth(2);
    await third.click();
    await expect(third).toHaveAttribute('aria-current', 'true');
    const name = (await third.getAttribute('aria-label'))?.replace('Show ', '');
    await expect(hero.getByRole('link')).toHaveText(name ?? '');
    // Pause stops it moving by itself.
    await hero.getByRole('button', { name: 'Pause the examples' }).click();
    await expect(hero).toHaveAttribute('data-playing', 'false');
    await expect(
      hero.getByRole('button', { name: 'Play the examples' })
    ).toBeVisible();
  });

  test('shows its phones, at the right size, before its script runs (#365)', async ({
    page,
  }) => {
    await page.route(/\/_next\/static\/.*\.js/, (route) => route.abort());
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto('/');
    const place = (n: number) => page.locator(`[data-place="${n}"]`);
    await expect(place(0)).toBeVisible();
    await expect(place(0).locator('[data-example-block]')).toHaveCount(4);
    for (const n of [1, -1])
      await expect(place(n).locator('[data-example-block]')).toHaveCount(3);
    // The page drawn inside fills the phone's screen, as it will once the
    // script has measured it, so nothing jumps then.
    const screen = place(0).locator('.lv-hero-screen');
    const outer = (await screen.boundingBox())!;
    const inner = (await screen.locator('> div').boundingBox())!;
    expect(Math.abs(inner.width - outer.width)).toBeLessThan(2);
    expect(Math.abs(inner.height - outer.height)).toBeLessThan(3);
  });

  test('its page passes behind the phone’s top, not around the notch', async ({
    page,
  }) => {
    await page.goto('/');
    const notch = page.locator('[data-place="0"] [data-hero-notch]');
    const pill = page.locator('[data-place="0"] [data-hero-notch] + span');
    const [strip, dot] = [
      (await notch.boundingBox())!,
      (await pill.boundingBox())!,
    ];
    expect(strip.y + strip.height).toBeGreaterThan(dot.y + dot.height);
    // The page's own colour, not a missing one (website#388).
    expect(
      await notch.evaluate((node) => getComputedStyle(node).backgroundImage)
    ).toMatch(/^linear-gradient\(rgb\(/);
  });

  test('stays still with reduced motion', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const hero = page.getByTestId('hero-examples');
    await expect(hero.locator('[data-hero-phone]')).toHaveCount(5);
    await expect(hero).toHaveAttribute('data-playing', 'false');
    await expect(
      hero.getByRole('button', { name: /the examples$/ })
    ).toHaveCount(0);
  });

  test('does not make a phone page scroll sideways', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto('/');
    await expect(
      page.getByTestId('hero-examples').locator('[data-hero-phone]')
    ).toHaveCount(5);
    const width = await page.evaluate(
      () => document.documentElement.scrollWidth
    );
    expect(width).toBeLessThanOrEqual(375);
  });
});

test('a page of tiles is drawn on the grid, squares lined up on even rows', async ({
  page,
}) => {
  await page.goto('/examples/food/crumb-and-ember');
  const drawn = page.locator('[data-example-drawn="crumb-and-ember"]').first();
  await expect(drawn.locator('[data-rows="even"]')).toHaveCount(1);
  await expect(drawn.locator('[data-example-block]')).toHaveCount(10);
  // On the phone frame two small tiles share a row and are squares.
  const tiles = drawn.locator('[data-example-block="logo-tile"]');
  const first = (await tiles.nth(0).locator('a').first().boundingBox())!;
  const second = (await tiles.nth(1).locator('a').first().boundingBox())!;
  expect(Math.abs(first.y - second.y)).toBeLessThan(2);
  expect(Math.abs(first.width - first.height)).toBeLessThan(3);
  expect(Math.abs(second.width - second.height)).toBeLessThan(3);
  await expect(page.getByText('Page of tiles').first()).toBeVisible();
});

test('an example’s picture grid has the columns it asks for, and its social links their own marks', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'The columns are a computer’s (app#1242).');
  // Kofi Strings: four pictures in two columns, and TikTok and YouTube links.
  await page.goto('/examples/music/kofi-strings');
  const grid = page.locator('[data-block="image-grid"]').first();
  // The page is drawn once its script runs.
  await expect(grid.locator('img')).toHaveCount(4);
  const lefts = await grid
    .locator('img')
    .evaluateAll(
      (all) =>
        new Set(all.map((img) => Math.round(img.getBoundingClientRect().left)))
          .size
    );
  expect(lefts).toBe(2);
  await expect(grid).not.toHaveAttribute('columns', /./);
  // Each platform draws its own mark, not a camera, a play button or a
  // globe it shares with another (app#1243).
  const icons = page.locator('[data-block="social-icons"] a');
  await expect(icons.first()).toBeVisible();
  const marks = await icons.evaluateAll((all) =>
    all.map(
      (a) =>
        a.querySelector('[data-platform]')?.getAttribute('data-platform') ??
        'none'
    )
  );
  expect(marks.length).toBeGreaterThan(0);
  for (const mark of marks)
    expect([
      'instagram',
      'tiktok',
      'youtube',
      'spotify',
      'soundcloud',
      'pinterest',
      'twitch',
      'none',
    ]).toContain(mark);
  expect(marks.filter((mark) => mark !== 'none').length).toBeGreaterThan(0);
});

test('the sample song and video an example plays are served', async ({
  request,
}) => {
  for (const [path, type] of [
    ['/examples/sample-song.mp3', 'audio/mpeg'],
    ['/examples/sample-video.mp4', 'video/mp4'],
  ]) {
    const res = await request.get(path);
    expect(res.status(), path).toBe(200);
    expect(res.headers()['content-type'], path).toContain(type);
  }
});

test('example pages are ui’s, drawn with the lighter pictures (website#614)', async ({
  page,
}) => {
  // Kofi Strings: ui's data gives each picture its own description and
  // the Spotify card its address (app#1239, #1240).
  await page.goto('/examples/music/kofi-strings/view');
  const pictures = page.locator('[data-block] img[src*="/examples/"]');
  await expect(pictures.first()).toBeVisible();
  const srcs = await pictures.evaluateAll((all) =>
    all.map((img) => img.getAttribute('src') ?? '')
  );
  for (const src of srcs)
    expect(src).not.toMatch(/\/examples\/[a-z0-9-]+\.jpg/);
  const alts = await page
    .locator('[data-block="image-grid"] img')
    .evaluateAll((all) => all.map((img) => img.getAttribute('alt')));
  // Four different pictures, four different descriptions.
  expect(new Set(alts).size).toBe(alts.length);
});

test('a desktop or tablet preview on an example page is drawn big enough to read (app#1242)', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'A phone shows the phone frame at full size.');
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/examples/music/kofi-strings');
  const frame = page.getByTestId('example-page').locator('[data-width]');
  for (const [screen, least] of [
    ['Desktop', 0.85],
    ['Tablet', 1],
  ] as const) {
    await page.getByRole('button', { name: screen, exact: true }).click();
    await expect(frame).toHaveAttribute('data-width', screen.toLowerCase());
    // Beside the facts a 1280 px desktop drew at about half size; across
    // the row it keeps its words near their own size.
    await expect
      .poll(async () => Number(await frame.getAttribute('data-scale')))
      .toBeGreaterThanOrEqual(least);
  }
  // Make a page like this is still on the page, under the frame.
  await expect(
    page.getByRole('heading', { name: 'Make a page like this' })
  ).toBeVisible();
  // The phone frame keeps the facts beside it.
  await page.getByRole('button', { name: 'Phone', exact: true }).click();
  const facts = await page
    .getByRole('heading', { name: 'Make a page like this' })
    .boundingBox();
  const phone = await frame.boundingBox();
  expect(facts!.x).toBeGreaterThan(phone!.x + phone!.width);
});

test('the gallery’s filters are links before scripts run (#341)', async ({
  request,
}) => {
  const html = await (await request.get('/examples')).text();
  for (const href of [
    '/examples/food',
    '/examples/travel',
    '/examples/layouts/shop-front',
  ])
    expect(html).toContain(`href="${href}"`);
  // A category's page holds every one of its examples too.
  const food = await (await request.get('/examples/food')).text();
  expect(food).toContain('href="/examples/food/crumb-theory"');
});
