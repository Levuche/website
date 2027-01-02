import { expect, test } from './fixtures';
import { expectNoA11yViolations } from './a11y';
import { drawPreviews } from './previews';

/*
 * The component gallery (/components): every section the Levuche editor
 * offers, drawn in a theme the visitor picks, with a link to copy into the
 * editor; each section's own page shows its variations. Component links are
 * read here by hand (base64url JSON after ?settings=), as the editor reads
 * them with readComponentLink from @levuche/ui.
 */

/** The block and settings in a component link. */
function readLink(link: string) {
  const url = new URL(link);
  const id = url.pathname.replace(/^\/components\//, '');
  const encoded = url.searchParams.get('settings');
  const settings = encoded
    ? (JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as Record<
        string,
        unknown
      >)
    : {};
  return { origin: url.origin, id, settings };
}

test('shows every section, each with a link to copy', async ({ page }) => {
  const response = await page.goto('/components');
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Link in bio sections for your page',
    })
  ).toBeVisible();
  for (const group of ['Profile', 'Links', 'Words, trust and spacing']) {
    await expect(
      page.getByRole('heading', { level: 2, name: group })
    ).toBeVisible();
  }
  const cards = page.locator('[data-testid^="gallery-"]');
  const count = await cards.count();
  expect(count).toBeGreaterThanOrEqual(30);
  // Every card draws its section and has a link to copy.
  await expect(page.locator('[data-gallery-preview]')).toHaveCount(count);
  await expect(page.getByRole('button', { name: /^Copy link: / })).toHaveCount(
    count
  );
  // The profile's link carries its words, never its picture.
  const copy = page.getByRole('button', { name: 'Copy link: Profile' });
  const link = readLink((await copy.getAttribute('data-component-link'))!);
  expect(link.id).toBe('creator-header');
  expect(link.settings.name).toBe('Asha Rao');
  expect(link.settings.avatar).toBeUndefined();
});

test('copies a section’s link', async ({ page, context, browserName }) => {
  test.skip(browserName !== 'chromium', 'Clipboard permissions: Chromium.');
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/components');
  await page
    .getByRole('button', { name: 'Copy link: Questions and answers' })
    .click();
  // A toast says so, with what to do next.
  const toast = page.locator('[data-toast="success"]');
  await expect(toast).toContainText('Link copied');
  await expect(toast).toContainText(
    'Paste it into Paste a link in the Levuche editor.'
  );
  const copied = await page.evaluate(() => navigator.clipboard.readText());
  expect(readLink(copied).id).toBe('faq-list');
});

test('the theme picked is the one every section shows, here and on its page', async ({
  page,
}) => {
  await page.goto('/components');
  const preview = page.locator(
    '[data-gallery-preview="creator-header"] [data-site]'
  );
  await expect(preview).toHaveAttribute('data-site', 'light');
  // The style panel is folded away until it's opened (#383).
  const style = page.getByRole('button', { name: 'Try it in your style' });
  await expect(style).toHaveAttribute('aria-expanded', 'false');
  await expect(page.getByLabel('Light or dark')).toBeHidden();
  await style.click();
  await expect(style).toHaveAttribute('aria-expanded', 'true');
  await page.getByLabel('Light or dark').selectOption('dark');
  await expect(preview).toHaveAttribute('data-site', 'dark');
  await page.getByLabel('Look', { exact: true }).selectOption('paper');
  await page.goto('/components/creator-header');
  await page.getByRole('button', { name: 'Try it in your style' }).click();
  await expect(page.getByLabel('Light or dark')).toHaveValue('dark');
  await expect(page.getByLabel('Look', { exact: true })).toHaveValue('paper');
});

test('the colour picker shows only for your own colour (#383)', async ({
  page,
}) => {
  await page.goto('/components');
  await page.getByRole('button', { name: 'Try it in your style' }).click();
  const colour = page.getByLabel('Colour', { exact: true });
  await expect(colour).toHaveValue('');
  await expect(page.getByLabel('Your colour')).toHaveCount(0);
  await colour.selectOption('own');
  await expect(page.getByLabel('Your colour')).toBeVisible();
  await colour.selectOption('');
  await expect(page.getByLabel('Your colour')).toHaveCount(0);
});

test('only the search stays in view while the gallery scrolls (#383)', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'The search is sticky from lg only.');
  await page.goto('/components');
  await page.evaluate(() => window.scrollTo(0, 3000));
  await expect(page.getByLabel('Search sections')).toBeInViewport();
  await expect(
    page.getByLabel('What should your page do?')
  ).not.toBeInViewport();
  // The side list stays too, under the search (website#682).
  const bar = (await page
    .getByRole('search', { name: 'Sections' })
    .boundingBox())!;
  const list = (await page.getByTestId('side-list').boundingBox())!;
  expect(list.y).toBeGreaterThanOrEqual(bar.y + bar.height);
});

test('every section has its own page with its variations', async ({
  page,
  request,
}) => {
  await page.goto('/components');
  const hrefs = await page
    .locator('[data-testid^="gallery-"] h3 a')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
  expect(hrefs.length).toBeGreaterThanOrEqual(30);
  for (const href of hrefs) {
    const response = await request.get(href);
    expect(response.status(), href).toBe(200);
  }
  expect((await request.get('/components/not-a-section')).status()).toBe(404);
});

test('a section page links to its written help in the docs', async ({
  page,
}) => {
  await page.goto('/components/qr-code');
  await expect(
    page.getByRole('link', { name: 'How to set up QR code' })
  ).toHaveAttribute('href', '/docs/components/qr-code');
});

test('a variation can be kept, and its link carries it', async ({ page }) => {
  await page.goto('/components/creator-header');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Profile' })
  ).toBeVisible();
  await expect(
    page.getByRole('heading', { name: 'Every variation' })
  ).toBeVisible();
  await page
    .getByRole('button', { name: 'Use this, Layout: Picture beside' })
    .click();
  const link = readLink(await page.getByLabel('Its link').inputValue());
  expect(link.settings.layout).toBe('row');
  // Changing a word changes the link too.
  await page.getByLabel('Name', { exact: true }).fill('Meera Iyer');
  const named = readLink(await page.getByLabel('Its link').inputValue());
  expect(named.settings.name).toBe('Meera Iyer');
});

test('a section page shows its live preview beside the title (#436)', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Phones show the title, then the preview.');
  await page.goto('/components/creator-header');
  await expect(
    page.getByRole('heading', { level: 1, name: 'Profile' })
  ).toBeInViewport();
  await expect(
    page.getByRole('figure', { name: 'Profile, your version' })
  ).toBeInViewport();
});

test('a section page draws its previews as they come near the screen (#351)', async ({
  page,
}) => {
  await page.goto('/components/local-time');
  const previews = page.locator('[data-gallery-preview]');
  const drawn = page.locator('[data-gallery-preview][data-drawn]');
  const yours = page.getByRole('figure', { name: 'Local time, your version' });
  // The main one draws at once, wherever it is; those far down wait, each
  // with its name and about the height it will have.
  await expect(yours).toHaveAttribute('data-drawn', '');
  const all = await previews.count();
  expect(all).toBeGreaterThan(40);
  expect(await drawn.count()).toBeLessThan(all / 2);
  const last = previews.last();
  await expect(last).not.toHaveAttribute('data-drawn', '');
  await expect(last.locator('[data-block]')).toHaveCount(0);
  expect((await last.boundingBox())!.height).toBeGreaterThan(60);
  // Scrolled to, it draws.
  await last.scrollIntoViewIfNeeded();
  await expect(last).toHaveAttribute('data-drawn', '');
  await expect(last.locator('[data-block]').first()).toBeAttached();
  await drawPreviews(page);
  await expect(drawn).toHaveCount(all);
});

test('a copied link opens showing its settings', async ({ page }) => {
  const settings = Buffer.from(
    JSON.stringify({ name: 'Meera Iyer', layout: 'row' })
  ).toString('base64url');
  await page.goto(`/components/creator-header?settings=${settings}`);
  await expect(
    page
      .getByRole('figure', { name: 'Profile, your version' })
      .getByText('Meera Iyer')
  ).toBeVisible();
  const link = readLink(await page.getByLabel('Its link').inputValue());
  expect(link.settings).toMatchObject({ name: 'Meera Iyer', layout: 'row' });
});

test('has no serious accessibility problems', async ({ page }) => {
  for (const path of [
    '/components',
    '/components/link-list',
    '/agents',
    '/agents/tools',
  ]) {
    await page.goto(path);
    await drawPreviews(page);
    await expectNoA11yViolations(page);
  }
});

test('the agents guide gives the server address and each app’s steps', async ({
  page,
}) => {
  const response = await page.goto('/agents');
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole('heading', {
      level: 1,
      name: 'Build your page by chatting with Claude or ChatGPT',
    })
  ).toBeVisible();
  await expect(
    page.getByText(/^https:\/\/app[-a-z]*\.levuche\.com\/mcp$/).first()
  ).toBeVisible();
  for (const app of ['Claude', 'ChatGPT', 'Claude Code', 'Cursor', 'VS Code']) {
    await expect(
      page.getByRole('heading', { level: 3, name: app, exact: true })
    ).toBeVisible();
  }
  // For creators first (website#381): who does what, with no tool names or
  // limits before the steps for coding apps.
  await expect(
    page.getByText(
      'Your AI edits the draft. You approve anything that goes live.'
    )
  ).toBeVisible();
  const words = await page.locator('main').innerText();
  for (const term of [
    'add_section',
    'insufficient_scope',
    '429',
    'still_needs',
  ])
    expect(words, term).not.toContain(term);
  await expect(
    page.getByRole('link', { name: 'every section for your page' })
  ).toHaveAttribute('href', '/components');
  await expect(
    page.getByRole('link', {
      name: 'every tool, with its arguments and an example call',
    })
  ).toHaveAttribute('href', '/agents/tools');
  // One-click installs beside the Cursor and VS Code steps.
  await expect(
    page.getByRole('link', { name: 'Add to Cursor' })
  ).toHaveAttribute(
    'href',
    /^cursor:\/\/anysphere\.cursor-deeplink\/mcp\/install\?name=levuche&config=/
  );
  await expect(
    page.getByRole('link', { name: 'Add to VS Code' })
  ).toHaveAttribute(
    'href',
    /^https:\/\/vscode\.dev\/redirect\?url=vscode%3Amcp%2Finstall/
  );
  // The list of servers on GitHub asks for a plain link to the listing.
  const glama = page.getByRole('link', { name: 'Glama', exact: true });
  await expect(glama).toHaveAttribute(
    'href',
    'https://glama.ai/mcp/connectors/com.levuche.app/levuche'
  );
  await expect(glama).not.toHaveAttribute('rel', /nofollow/);
});

test('the tools page lists every tool, its arguments and an example call', async ({
  page,
}) => {
  const response = await page.goto('/agents/tools');
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole('heading', { level: 1, name: 'What AI assistants can do' })
  ).toBeVisible();
  for (const tool of [
    'list_sites',
    'add_section',
    'get_section_catalog',
    'upload_picture',
    'publish_site',
  ])
    await expect(page.locator(`article#${tool}`)).toBeVisible();
  const add = page.locator('article#add_section');
  await expect(add.getByRole('rowheader', { name: /site_id/ })).toBeVisible();
  await add.getByText('Example call').click();
  await expect(add.getByText('"name": "add_section"')).toBeVisible();
  // Every permission the sign-in can grant, and what a developer needs.
  const scopes = page.locator('section[aria-labelledby="scopes-title"]');
  for (const scope of [
    'sites:read',
    'sites:edit',
    'sites:live',
    'sites:manage',
    'sites:delete',
    'sites:team',
    'sites:billing',
  ]) {
    await expect(
      scopes.getByRole('listitem').filter({ hasText: `${scope}:` })
    ).toBeVisible();
  }
  await expect(page.locator('#developers')).toContainText('insufficient_scope');
  // Plain words (website#386): sentence case, no empty cell, no "any" type,
  // and what twenty tools repeated is said once.
  await expect(page.locator('article#get_user_profile h3')).toContainText(
    'Get my profile'
  );
  for (const tool of ['list_form_answers', 'set_page_layout', 'set_footer']) {
    const cells = await page.locator(`article#${tool} td`).allTextContents();
    expect(cells.length, tool).toBeGreaterThan(2);
    for (const cell of cells) {
      expect(cell.trim(), tool).not.toBe('');
      expect(cell.trim(), tool).not.toBe('any');
    }
  }
  await expect(
    page.getByText('Only when the creator asked for it')
  ).toHaveCount(0);
  await expect(page.locator('article#publish_draft')).toContainText(
    'Asks first'
  );
  await expect(
    page.getByRole('link', {
      name: 'the guide to connecting your AI assistant',
    })
  ).toHaveAttribute('href', '/agents');
});

test('search and goals narrow the sections, and say how many fit', async ({
  page,
}) => {
  await page.goto('/components');
  const search = page.getByRole('searchbox', { name: 'Search sections' });
  // Each goal says how many sections help with it.
  const goals = page.getByLabel('What should your page do?');
  await expect(goals.locator('option').first()).toHaveText(
    /^Everything \(\d+\)$/
  );
  await expect(goals.locator('option').nth(1)).toHaveText(/^\D+ \(\d+\)$/);
  // "/" from anywhere on the page goes to the search, once the page's script
  // listens for it.
  await expect(async () => {
    await page.keyboard.press('/');
    await expect(search).toBeFocused({ timeout: 500 });
  }).toPass();
  await search.fill('youtube');
  await expect(page.getByTestId('gallery-youtube-video')).toBeVisible();
  await expect(page.getByTestId('gallery-faq-list')).toHaveCount(0);
  await expect(page.getByTestId('section-count')).toHaveText(
    /\d+ sections? fits?\./
  );
  // Nothing fits: say so and offer a way back.
  await search.fill('zzzz nothing');
  await expect(
    page.getByRole('heading', { name: /No section fits/ })
  ).toBeVisible();
  await page.getByRole('button', { name: 'Clear the search' }).click();
  await expect(search).toHaveValue('');
  // A goal shows the sections that help with it.
  await goals.selectOption('sell');
  await expect(page.getByTestId('gallery-booking-card')).toBeVisible();
  await expect(page.getByTestId('gallery-spacer')).toHaveCount(0);
});

test('the side list goes to a kind of section and finds one by name (#682)', async ({
  page,
  isMobile,
}) => {
  test.skip(isMobile, 'Phones have the Kinds of section button.');
  await page.goto('/components');
  const list = page.getByTestId('side-list');
  // It opens once the page's script runs.
  await expect(async () => {
    await list.getByRole('link', { name: /^Contact and places/ }).click();
    await expect(
      list.getByRole('list', { name: 'Sections in Contact and places' })
    ).toBeVisible({ timeout: 500 });
  }).toPass();
  await expect(page).toHaveURL(/#contact$/);
  // Still there once the sections around it are drawn.
  const heading = page.getByRole('heading', {
    level: 2,
    name: 'Contact and places',
  });
  await expect(
    page.locator('#contact [data-gallery-preview]').first()
  ).toHaveAttribute('data-drawn', '');
  await expect(heading).toBeInViewport();
  await list.getByRole('searchbox', { name: 'Find a section' }).fill('faq');
  await list.getByRole('link', { name: /^FAQ/ }).click();
  await expect(page).toHaveURL(/\/components\/faq-list$/);
});

test('a section’s page says what it’s for and hands it to an AI agent', async ({
  page,
}) => {
  await page.goto('/components/link-list');
  await expect(
    page.getByRole('heading', { name: 'What it’s for' })
  ).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Good for' })).toBeVisible();
  await expect(
    page.getByRole('button', { name: /^Copy prompt: / })
  ).toBeVisible();
  const claude = page.getByRole('link', { name: /Open in Claude/ });
  await expect(claude).toHaveAttribute(
    'href',
    /^https:\/\/claude\.ai\/new\?q=/
  );
  await expect(page.getByRole('table', { name: 'Its settings' })).toBeVisible();
  const call = JSON.parse(
    (await page
      .getByRole('region', { name: /^The add_section call/ })
      .textContent())!
  );
  expect(call.tool).toBe('add_section');
  expect(call.arguments.type).toBe('link-list');
});

test('a section’s page says how it works with a keyboard and a screen reader, and has a picture without scripts (#441, #341)', async ({
  page,
  request,
}) => {
  await page.goto('/components/link-list');
  const guide = page.getByRole('region', { name: 'What it’s for' });
  await expect(guide).toContainText('With a keyboard:');
  await expect(guide).toContainText('With a screen reader:');
  const html = await (await request.get('/components/link-list')).text();
  expect(html).toMatch(
    /<noscript>.*?\/og\/components\/link-list\.png.*?<\/noscript>/s
  );
});

test('the Live status page speaks of a link to the channel, not of a player', async ({
  page,
  request,
}) => {
  await page.goto('/components/live-status');
  const purpose = page.getByRole('region', { name: 'What it’s for' });
  await expect(purpose).toContainText('nothing loads from Twitch on your page');
  await expect(purpose).not.toContainText('player');
  // Its Markdown twin, for AI agents, says the same.
  const twin = await request.get('/components/live-status.md');
  expect(await twin.text()).toContain('nothing loads from Twitch on your page');
});

test('a section’s page says how to add it, its limits and where it’s used', async ({
  page,
}) => {
  await page.goto('/components/link-list');
  const use = page.getByRole('region', { name: 'Add it to your page' });
  await expect(use).toContainText('choose Add a section, then pick Links');
  await expect(use.locator('[data-live-page]')).toHaveCount(0);
  await expect(
    use.getByRole('link', { name: 'Editing your page guide' })
  ).toHaveAttribute('href', '/docs/guides/editing');
  await expect(use.locator('[data-example-use]')).toContainText(
    /Used in \d+ of our 240 example pages/
  );
  const table = page.getByRole('table', { name: 'Its settings' });
  await expect(table).toContainText(/Up to \d+ characters/);
  await expect(table).not.toContainText('Any words');

  // A section only a pasted link adds says so, and what the live page does:
  // a player plays on the page itself (#608), Amazon Music's too (#611).
  for (const id of ['youtube-video', 'amazon-music-embed']) {
    await page.goto(`/components/${id}`);
    const player = page.getByRole('region', { name: 'Add it to your page' });
    await expect(player).toContainText('Paste its link');
    await expect(player.locator('[data-live-page]')).toContainText(
      'plays right on your page once a visitor presses it'
    );
    await expect(player.locator('[data-live-page]')).not.toContainText(
      'link out'
    );
  }
  // A calendar, tickets or a booking page can't show inside a live page.
  await page.goto('/components/calendar-embed');
  const linkOnly = page.getByRole('region', { name: 'Add it to your page' });
  await expect(linkOnly).toContainText('Paste its link');
  await expect(linkOnly.locator('[data-live-page]')).toContainText(
    'shows as a link out'
  );
});

test('a section’s page lists the part names its custom style can reach (#471)', async ({
  page,
  request,
}) => {
  await page.goto('/components/booking-card');
  const parts = page.getByRole('region', { name: 'Style its parts' });
  await expect(parts).toContainText('Custom style (advanced)');
  await expect(parts.locator('code').first()).toHaveText(
    "[data-part='title'] { letter-spacing: -0.02em }"
  );
  // Its own parts in order, then the badge and status every section has.
  await expect(parts.locator('[data-part-name]')).toHaveCount(9);
  await expect(parts.locator('[data-part-name]').first()).toHaveAttribute(
    'data-part-name',
    'title'
  );
  await expect(parts.locator('[data-part-name="status"]')).toHaveCount(1);
  await expectNoA11yViolations(page);

  // The same list in its Markdown twin and in the catalog.
  const twin = await (await request.get('/components/booking-card.md')).text();
  expect(twin).toContain('## Style its parts');
  expect(twin).toContain("`[data-part='title'] { letter-spacing: -0.02em }`");
  const catalog = await (await request.get('/components.json')).json();
  for (const section of catalog.sections) {
    const names = section.parts.map((part: { name: string }) => part.name);
    expect(names, section.type).toContain('tag');
    expect(new Set(names).size, section.type).toBe(names.length);
    for (const part of section.parts)
      expect(part.selector).toBe(`[data-part='${part.name}']`);
  }
});

test('the settings tables list each group’s fields with their limits, and the whole shared look (#472 to #481)', async ({
  page,
  request,
}) => {
  await page.goto('/components/link-card');
  const own = page.getByRole('table', { name: 'Its settings' });
  // A group shows each of its fields and their limits, not just their names.
  await expect(own.getByRole('row', { name: /buttonStyle/ })).toContainText(
    'height (44 to 72 px)'
  );
  await expect(own.getByRole('row', { name: /rowStyle/ })).toContainText(
    'arrowLineWidth (0 to 3 px)'
  );
  const look = page.getByRole('table', {
    name: 'The look every section takes',
  });
  // The look the editor shows: card, badge, status, space and the rest.
  for (const [name, limit] of [
    ['surface', 'padding (0 to 48 px)'],
    ['tag', 'lineWidth (0 to 4 px)'],
    ['presence', 'state (one of:'],
    ['space', 'top (0 to 96 px)'],
    ['itemEntrance', 'One of:'],
    ['rowHover', 'One of:'],
    ['tap', 'One of:'],
    ['attention', 'plays (1 to 3'],
  ])
    await expect(
      look.getByRole('row', { name: new RegExp(`^${name}\\b`) })
    ).toContainText(limit);
  await expectNoA11yViolations(page);

  const twin = await (await request.get('/components/link-card.md')).text();
  expect(twin).toContain('## The look every section takes');
  expect(twin).toContain('height (44 to 72 px)');
  const catalog = await (await request.get('/components.json')).json();
  const names = catalog.look.settings.map((row: { name: string }) => row.name);
  for (const name of [
    'surface',
    'tag',
    'presence',
    'space',
    'customCss',
    'motion',
    'itemEntrance',
    'hover',
    'cardHover',
    'buttonHover',
    'rowHover',
    'tap',
    'attention',
  ])
    expect(names).toContain(name);
  // Each look setting is in every section's schema, so an agent may send it.
  for (const section of catalog.sections)
    for (const name of names)
      expect(
        section.schema.properties,
        `${section.type}.${name}`
      ).toHaveProperty(name);
});

test('the catalog for agents lists every section with its schema', async ({
  request,
}) => {
  const response = await request.get('/components.json');
  expect(response.status()).toBe(200);
  const catalog = await response.json();
  const types = new Set<string>(
    catalog.sections.map((section: { type: string }) => section.type)
  );
  expect(types.size).toBeGreaterThanOrEqual(30);
  for (const section of catalog.sections) {
    // Every section has its guide, and its example fits its schema.
    expect(section.goals.length, section.type).toBeGreaterThan(0);
    expect(section.tip, section.type).not.toBe('');
    expect(section.schema.type).toBe('object');
    for (const name of Object.keys(section.example))
      expect(
        section.schema.properties,
        `${section.type}.${name}`
      ).toHaveProperty(name);
    for (const other of section.related)
      expect(types.has(other), `${section.type} → ${other}`).toBe(true);
  }
  const llms = await request.get('/llms.txt');
  expect(llms.status()).toBe(200);
  const text = await llms.text();
  expect(text).toMatch(/^# Levuche/);
  expect(text).toContain('/components.json');
  expect(text).toContain('/agents/tools');
});

test('a failed copy says so in an error toast', async ({ page }) => {
  await page.goto('/components');
  await page.evaluate(() => {
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText: () => Promise.reject(new Error('blocked')) },
    });
  });
  await page.getByRole('button', { name: 'Copy link: Profile' }).click();
  const toast = page
    .getByRole('region', { name: 'Notifications' })
    .locator('[aria-live="assertive"] [data-toast="error"]');
  await expect(toast).toContainText('Couldn’t copy');
  await toast.getByRole('button', { name: /^Dismiss/ }).click();
  await expect(toast).toHaveCount(0);
});

test('keeping a variation says so in a toast', async ({ page }) => {
  await page.goto('/components/creator-header');
  await page
    .getByRole('button', { name: 'Use this, Layout: Picture beside' })
    .click();
  await expect(page.locator('[data-toast="info"]')).toContainText(
    'Layout: Picture beside'
  );
});

test('a section opens larger in a pop-up, as wide as a phone or the screen', async ({
  page,
}) => {
  await page.goto('/components');
  await page
    .getByRole('button', { name: 'Open larger: Profile, an example' })
    .click();
  const dialog = page.getByRole('dialog', {
    name: 'Profile, an example, larger',
  });
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByRole('figure', { name: 'Profile, an example, larger' })
  ).toBeVisible();
  const phone = dialog.getByRole('button', { name: 'Phone' });
  await expect(phone).toHaveAttribute('aria-pressed', 'true');
  await dialog.getByRole('button', { name: 'Wide' }).click();
  await expect(phone).toHaveAttribute('aria-pressed', 'false');
  await expectNoA11yViolations(page);
  // Escape closes it, and the button can open it again.
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
  await page
    .getByRole('button', { name: 'Open larger: Profile, an example' })
    .click();
  await dialog.getByRole('button', { name: 'Close' }).click();
  await expect(dialog).toHaveCount(0);
});

test('each section page tells search engines and link previews about itself', async ({
  page,
}) => {
  await page.goto('/components/youtube-video');
  await expect(page).toHaveTitle(/^YouTube video section for your link in bio/);
  const description = await page
    .locator('meta[name="description"]')
    .getAttribute('content');
  expect(description!.length).toBeGreaterThan(60);
  expect(description!.length).toBeLessThanOrEqual(160);
  // Whole sentences, never cut off with "…" (website#339).
  expect(description).toMatch(/\.$/);
  await expect(page.locator('meta[name="keywords"]')).toHaveAttribute(
    'content',
    /youtube/i
  );
  await expect(
    page.locator('link[rel="alternate"][type="application/json"]')
  ).toHaveAttribute('href', /\/components\.json$/);
  const graphs = await page
    .locator('script[type="application/ld+json"]')
    .allTextContents();
  const types = graphs.flatMap((text) =>
    (JSON.parse(text)['@graph'] ?? []).map(
      (node: { '@type': string }) => node['@type']
    )
  );
  expect(types).toEqual(expect.arrayContaining(['WebPage', 'BreadcrumbList']));

  await page.goto('/components');
  const list = (
    await page.locator('script[type="application/ld+json"]').allTextContents()
  ).map((text) => JSON.parse(text));
  const collection = list
    .flatMap((data) => data['@graph'] ?? [])
    .find((node: { '@type': string }) => node['@type'] === 'CollectionPage');
  expect(collection.mainEntity.numberOfItems).toBeGreaterThanOrEqual(30);

  await page.goto('/agents');
  await expect(page.locator('meta[name="keywords"]')).toHaveAttribute(
    'content',
    /MCP/
  );
});

test('the share-picture frames are kept out of search', async ({
  page,
  request,
}) => {
  const response = await page.goto('/share/components/link-list');
  expect(response?.status()).toBe(200);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    'content',
    /noindex/
  );
  await expect(page.locator('[data-share-frame="link-list"]')).toBeVisible();
  const robots = await (await request.get('/robots.txt')).text();
  // levuche.com keeps crawlers out of /share/; previews keep them out of all.
  expect(robots).toMatch(/Disallow: \/(share\/)?$/m);
});

test('every section page has its own share picture', async ({
  page,
  request,
}) => {
  // The sitemap lists these too, but only on levuche.com, so read each page.
  await page.goto('/components');
  const paths = new Set(
    await page
      .locator('a[href^="/components/"]')
      .evaluateAll((links) =>
        links.map((link) => new URL((link as HTMLAnchorElement).href).pathname)
      )
  );
  expect(paths.size).toBeGreaterThanOrEqual(30);
  for (const path of paths) {
    const html = await (await request.get(path)).text();
    const image = html.match(
      /<meta property="og:image" content="([^"]+)"/
    )?.[1];
    expect(image, path).toBeTruthy();
    const file = new URL(image!).pathname;
    expect(file, path).toBe(`/og/components/${path.split('/').pop()}.png`);
    const picture = await request.get(file);
    expect(picture.status(), file).toBe(200);
    expect(picture.headers()['content-type'], file).toBe('image/png');
  }
});

test('a section only a pasted link adds says so on its card (#435)', async ({
  page,
}) => {
  await page.goto('/components');
  const badge = (id: string) =>
    page.getByTestId(`gallery-${id}`).locator('[data-link-only]');
  for (const id of ['apple-music-embed', 'tiktok-video', 'link-embed'])
    await expect(badge(id)).toHaveText('Added by pasting a link');
  await expect(badge('link-list')).toHaveCount(0);
  await expect(
    page.getByRole('link', { name: 'Read the help for each section' })
  ).toHaveAttribute('href', '/docs/components');
  // Chips come four to a row, so the card draws four (#387).
  await page.getByTestId('gallery-link-chip').scrollIntoViewIfNeeded();
  await expect(
    page
      .getByTestId('gallery-link-chip')
      .locator('[data-gallery-preview] a[href]')
  ).toHaveCount(4);
});

test('a section’s page has the words people search, and the editor’s name (#440)', async ({
  page,
}) => {
  await page.goto('/components/faq-list');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    'FAQ (questions and answers)'
  );
  await expect(page.locator('[data-editor-name]')).toContainText(
    'Questions and answers'
  );
  // One whose name is already what people search has no such line.
  await page.goto('/components/contact-form');
  await expect(page.locator('[data-editor-name]')).toHaveCount(0);
  // Where its messages go, what keeps spam out, and both guides (#443).
  const note = page.locator('[data-answers-note]');
  await expect(note).toContainText('Answers tab');
  await expect(note).toContainText('spam');
  await expect(note.getByRole('link', { name: 'Answers' })).toHaveAttribute(
    'href',
    '/docs/guides/answers'
  );
  await expect(
    note.getByRole('link', { name: 'Your policies' })
  ).toHaveAttribute('href', '/docs/guides/policies');
});

test('no section page says that no example uses it (#444)', async ({
  request,
}) => {
  for (const id of ['spacer', 'qr-code', 'creator-header']) {
    const html = await (await request.get(`/components/${id}`)).text();
    expect(html, id).not.toContain('uses it yet');
    expect(html, id).toContain('data-example-use');
  }
});
