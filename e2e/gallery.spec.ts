import { expect, test } from './fixtures';
import { expectNoA11yViolations } from './a11y';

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
    page.getByRole('heading', { level: 1, name: 'Every section for your page' })
  ).toBeVisible();
  for (const group of ['Profile', 'Links', 'Words and trust']) {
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
  await expect(
    page.getByText('Copied. Paste it into Paste a link in the Levuche editor.')
  ).toBeVisible();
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
  await page.getByLabel('Light or dark').selectOption('dark');
  await expect(preview).toHaveAttribute('data-site', 'dark');
  await page.getByLabel('Look', { exact: true }).selectOption('paper');
  await page.goto('/components/creator-header');
  await expect(page.getByLabel('Light or dark')).toHaveValue('dark');
  await expect(page.getByLabel('Look', { exact: true })).toHaveValue('paper');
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
    await expectNoA11yViolations(page);
  }
});

test('the agents guide gives the server address and each app’s steps', async ({
  page,
}) => {
  const response = await page.goto('/agents');
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Connect your AI agent' })
  ).toBeVisible();
  await expect(
    page.getByText(/^https:\/\/app[-a-z]*\.levuche\.com\/mcp$/).first()
  ).toBeVisible();
  for (const app of ['Claude', 'ChatGPT', 'Claude Code', 'Cursor', 'VS Code']) {
    await expect(
      page.getByRole('heading', { level: 3, name: app, exact: true })
    ).toBeVisible();
  }
  await expect(
    page.getByRole('rowheader', { name: 'add_section' })
  ).toBeVisible();
  await expect(
    page.getByRole('link', { name: 'every section for your page' })
  ).toHaveAttribute('href', '/components');
});

test('the tools page lists every tool, its arguments and an example call', async ({
  page,
}) => {
  const response = await page.goto('/agents/tools');
  expect(response?.status()).toBe(200);
  await expect(
    page.getByRole('heading', { level: 1, name: 'What AI agents can do' })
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
  await expect(
    page.getByRole('link', { name: 'the guide to connecting your AI agent' })
  ).toHaveAttribute('href', '/agents');
});
