import { expectNoA11yViolations } from './a11y';
import { expect, test } from './fixtures';
import { expectCleanLayout } from './layout';
import { standIn } from './stand-in-content';

/**
 * /showcases and its entries (src/app/showcases), against the stand-in
 * collection in e2e/stand-in/showcases.json: two published entries (one our
 * product, one a demo), a draft, and 26 short placeholders in three
 * categories, so lists have a second page. The first entry uses every MDX
 * component, a link to an expiring share link and a long settings row.
 */

const WIDTHS = [320, 390, 768, 1024, 1440];
const PAGES = [
  '/showcases',
  '/showcases?page=2',
  '/showcases?q=nothing-like-this',
  '/showcases/category/pets-and-animals',
  '/showcases/sample-studio',
  '/showcases/artist-demo',
];

test.describe('showcases', () => {
  test.skip(!standIn, 'Needs the stand-in showcases.');

  test('the gallery lists published entries only, 2 or 1 to a row', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Widths are set here.');
    await page.goto('/showcases');
    await expect(page.locator('h1')).toHaveText('Showcases');
    const cards = page.getByTestId('showcase-card');
    // 24 of the 28 published.
    await expect(cards).toHaveCount(24);
    await expect(page.getByTestId('showcase-count')).toHaveText('28 showcases');
    await expect(page.getByText('A draft nobody should see')).toHaveCount(0);
    // Newest published first.
    await expect(cards.first()).toContainText('artist');
    await expect(cards.first()).toContainText('Demo from public info');
    await expect(cards.nth(1)).toContainText('Our product');
    await expect(cards.nth(1)).toContainText('Sample Studio');

    const perRow = async () => {
      const tops = await cards.evaluateAll((all) =>
        all.map((el) => Math.round(el.getBoundingClientRect().top))
      );
      return tops.filter((top) => top === tops[0]).length;
    };
    for (const [width, expected] of [
      [1280, 2], // beside the side list
      [800, 2],
      [390, 1],
    ] as const) {
      await page.setViewportSize({ width, height: 900 });
      expect(await perRow()).toBe(expected);
    }
    // The first showcases are on the first screen of a computer.
    await page.setViewportSize({ width: 1280, height: 800 });
    const box = await cards.first().boundingBox();
    expect(box!.y).toBeLessThan(450);
  });

  test('the side list opens a category and its niches', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Phones have the Categories button.');
    await page.goto('/showcases');
    const list = page.getByTestId('showcase-side-list');
    const all = list.getByRole('link', { name: /^All showcases/ });
    await expect(all).toHaveAttribute('aria-current', 'page');
    await list.getByRole('link', { name: 'Pets and animals 12' }).click();
    await expect(page).toHaveURL(/\/showcases\/category\/pets-and-animals$/);
    await expect(page.locator('h1')).toHaveText('Pets and animals showcases');
    await expect(page.getByTestId('showcase-card')).toHaveCount(12);
    await expect(page.getByTestId('showcase-count')).toContainText(
      '12 of 28 showcases'
    );
    const niches = list.getByRole('list', {
      name: 'Niches in Pets and animals',
    });
    await expect(niches.getByRole('link')).toHaveCount(8);
    await list.getByRole('button', { name: 'Show all 11' }).click();
    await expect(niches.getByRole('link')).toHaveCount(11);
    // A niche with one story leads to it, one with more to a list.
    await expect(
      niches.getByRole('link', { name: 'Beekeeper' })
    ).toHaveAttribute('href', '/showcases/placeholder-02');
    await niches.getByRole('link', { name: 'Dog groomer' }).click();
    await expect(page).toHaveURL(/\/showcases\?niche=dog\+groomer$/);
    await expect(page.getByTestId('showcase-card')).toHaveCount(2);
    await expect(
      niches.getByRole('link', { name: 'Dog groomer' })
    ).toHaveAttribute('aria-current', 'page');
    await expectNoA11yViolations(page, 'main');
    await page
      .getByRole('main')
      .getByRole('link', { name: 'Show all', exact: true })
      .click();
    await expect(page).toHaveURL(/\/showcases$/);
  });

  test('the side list finds a category or a niche by its name', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Phones have the Categories button.');
    await page.goto('/showcases', { waitUntil: 'networkidle' });
    const list = page.getByTestId('showcase-side-list');
    const find = list.getByRole('searchbox', {
      name: 'Find a category or niche',
    });
    await find.fill('dog');
    await expect(list.getByRole('link')).toHaveText([
      'Dog groomer',
      'Dog trainer',
      'Dog walker',
    ]);
    await find.fill('music');
    await expect(list.getByRole('link')).toHaveText([/^Music/]);
    await find.fill('zzz');
    await expect(list.getByRole('status')).toBeVisible();
    await find.fill('');
    await expect(
      list.getByRole('link', { name: /^All showcases/ })
    ).toBeVisible();
  });

  test('a phone opens the categories as a full screen', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/showcases', { waitUntil: 'networkidle' });
    await expect(page.getByTestId('showcase-side-list')).toBeHidden();
    const button = page.getByTestId('showcase-categories-button');
    await button.click();
    const dialog = page.getByRole('dialog', { name: 'Categories' });
    await expect(dialog).toBeVisible();
    await expectNoA11yViolations(page, 'dialog');
    await page.keyboard.press('Escape');
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(button).toBeFocused();

    await button.click();
    await dialog.getByRole('button', { name: /^Pets and animals/ }).click();
    const inside = page.getByRole('dialog', { name: 'Pets and animals' });
    await expect(inside.getByRole('link', { name: 'Farrier' })).toBeVisible();
    await inside
      .getByRole('button', { name: 'Back to all categories' })
      .click();
    await dialog.getByRole('button', { name: /^Pets and animals/ }).click();
    await inside
      .getByRole('link', { name: /^All of Pets and animals/ })
      .click();
    await expect(page).toHaveURL(/\/category\/pets-and-animals$/);
    await expect(page.getByRole('dialog')).toHaveCount(0);
    await expect(button).toContainText('Pets and animals');
  });

  test('a category page is one for search engines, once it holds enough', async ({
    page,
  }) => {
    await page.goto('/showcases/category/pets-and-animals');
    await expect(page).toHaveTitle(/^Pets and animals showcases/);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      /\/showcases\/category\/pets-and-animals$/
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      /^12 sample Levuche pages for pets and animals, such as Aquarium designer, Beekeeper and Bird trainer\./
    );
    const graph = await page
      .locator('script[type="application/ld+json"]')
      .evaluateAll((all) =>
        all
          .map((one) => JSON.parse(one.textContent ?? '{}'))
          .flatMap((one) => one['@graph'] ?? [])
      );
    const list = graph.find((one) => one['@type'] === 'CollectionPage');
    expect(list.mainEntity.itemListElement).toHaveLength(12);
    expect(graph.some((one) => one['@type'] === 'BreadcrumbList')).toBe(true);
    // Two stories are too few for a page of its own in search.
    await page.goto('/showcases/category/music');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      /noindex/
    );
    for (const missing of ['beauty', 'not-a-category'])
      expect(
        (await page.goto(`/showcases/category/${missing}`))?.status()
      ).toBe(404);
  });

  test('a long list has numbered pages', async ({ page }) => {
    await page.goto('/showcases');
    const pager = page.getByRole('navigation', { name: 'Pages' });
    await pager.getByRole('link', { name: 'Next page, 2' }).click();
    await expect(page).toHaveURL(/\/showcases\?page=2$/);
    await expect(page.getByTestId('showcase-card')).toHaveCount(4);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      /\/showcases\?page=2$/
    );
    expect((await page.goto('/showcases?page=3'))?.status()).toBe(404);
  });

  test('a tag still filters by its address, in any case', async ({ page }) => {
    await page.goto('/showcases?tag=ART');
    await expect(page.getByTestId('showcase-card')).toHaveCount(1);
    await expect(page.getByTestId('showcase-card')).toContainText('artist');
  });

  test.describe('with no script', () => {
    test.use({ javaScriptEnabled: false });
    test('the categories and the search work', async ({ page }) => {
      await page.goto('/showcases');
      const main = page.getByRole('main');
      await main
        .getByRole('link', { name: /^Pets and animals/ })
        .filter({ visible: true })
        .first()
        .click();
      await expect(page.getByTestId('showcase-card')).toHaveCount(12);
      const search = page.getByRole('searchbox', { name: 'Search showcases' });
      await search.fill('painter');
      await search.press('Enter');
      await expect(page).toHaveURL(/q=painter/);
      await expect(page.getByTestId('showcase-card')).toHaveCount(1);
    });
  });

  test('an entry draws every component, with alt text on every picture', async ({
    page,
  }) => {
    await page.goto('/showcases/sample-studio');
    await expect(page).toHaveTitle(
      "Sample Studio's link in bio | Showcases | Levuche"
    );
    await expect(page.locator('meta[name="description"]')).toHaveAttribute(
      'content',
      /booking page for a design studio/
    );
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      /\/showcases\/sample-studio$/
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      'content',
      /\/gallery\/desk\.jpg$/
    );
    const meta = page.getByTestId('showcase-meta');
    await expect(meta).toContainText('Sample Studio');
    await expect(meta).toContainText('Our product');
    await expect(meta).toContainText('Levuche MCP');
    await expect(
      meta.getByRole('link', { name: 'Sample Studio' })
    ).toHaveAttribute('rel', /nofollow/);
    await expect(page.getByTestId('showcase-demo-note')).toHaveCount(0);

    for (const id of [
      'showcase-device-gallery',
      'showcase-steps',
      'showcase-prompt',
      'showcase-settings',
      'showcase-before-after',
      'showcase-code',
    ])
      await expect(page.getByTestId(id)).toHaveCount(1);
    await expect(
      page.locator('.lv-prose').getByTestId('showcase-screenshot')
    ).toHaveCount(3);
    await expect(page.getByTestId('showcase-callout')).toHaveCount(3);
    await expect(page.getByTestId('showcase-steps').locator('li')).toHaveCount(
      3
    );
    await expect(page.getByTestId('showcase-code')).toContainText(
      '"mcpServers"'
    );
    await expect(page.getByTestId('showcase-prompt')).toContainText(
      'add a booking button first'
    );

    // Expiring Levuche links are drawn as text; other links stay.
    await expect(page.locator('main a[href*="/showcase/"]')).toHaveCount(0);
    await expect(page.getByText('This link is left out')).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'this one stays' })
    ).toBeVisible();

    // Every picture loads and has alt text (the card picture on the gallery
    // is the only empty one, and it's beside its title).
    // (The stacked before/after copy is hidden from md up.)
    const images = page.locator('main img').filter({ visible: true });
    expect(await images.count()).toBeGreaterThanOrEqual(4);
    for (const img of await images.all()) {
      await img.scrollIntoViewIfNeeded();
      await expect(img).toHaveAttribute('alt', /\S/);
      await expect
        .poll(() =>
          img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth)
        )
        .toBeGreaterThan(0);
    }
    await expect(
      page.getByRole('navigation', { name: 'More showcases' })
    ).toContainText('Previous');
    await expectNoA11yViolations(page, 'main');
  });

  test('a demo says it is a demo; unknown tags and expressions are left out', async ({
    page,
  }) => {
    await page.goto('/showcases/artist-demo');
    await expect(page.getByTestId('showcase-demo-note')).toHaveText(
      'This page is a demonstration built from public information. It is not Example Painter’s own page and is not endorsed by them.'
    );
    await expect(
      page.getByText('Text inside an unknown tag is kept.')
    ).toBeVisible();
    await expect(page.locator('main')).not.toContainText('1 + 1');
    // A fenced block becomes a CodeBlock with colours.
    await expect(
      page
        .getByTestId('showcase-code')
        .locator('.hljs-built_in, .hljs-keyword, span')
    ).not.toHaveCount(0);
    await expect(
      page.getByRole('navigation', { name: 'More showcases' })
    ).toContainText('Next');
    await expectNoA11yViolations(page, 'main');
  });

  test('a story shows its cover, screenshots, facts and live page with UTM tags', async ({
    page,
  }) => {
    await page.goto('/showcases/sample-studio');
    const cover = page.getByTestId('showcase-cover').locator('img');
    await expect(cover).toHaveAttribute('src', /desk/);
    await expect(cover).toHaveAttribute('alt', /\S/);
    const shots = page.getByTestId('showcase-screenshots');
    await expect(shots.getByRole('heading')).toHaveText('Screenshots');
    await expect(shots.getByTestId('showcase-screenshot')).not.toHaveCount(0);
    const facts = page.getByTestId('showcase-facts');
    await expect(facts).toContainText('Design studio');
    await expect(facts).toContainText('Booking page');
    await expect(facts).toContainText('Clean and light');
    await expect(
      facts.getByRole('link', { name: 'Design studio' })
    ).toHaveAttribute('href', '/showcases?niche=design+studio');
    const live = page.getByTestId('showcase-live');
    const href = new URL((await live.getAttribute('href')) ?? '');
    expect(href.host).toBe('sample-studio.levuche.page');
    expect(href.searchParams.get('utm_source')).toBe('levuche.com');
    expect(href.searchParams.get('utm_medium')).toBe('showcase');
    expect(href.searchParams.get('utm_campaign')).toBe('sample-studio');
    await expect(page.getByTestId('showcase-made-with')).toContainText(
      'design studio & put the booking button first'
    );
    // The share image says its size, from the stored picture sizes.
    await expect(
      page.locator('meta[property="og:image:width"]')
    ).toHaveAttribute('content', '1200');
    await expectNoA11yViolations(page, 'main');
  });

  test('text stored escaped reads plain, and a claim link is never the live page', async ({
    page,
  }) => {
    await page.goto('/showcases/artist-demo');
    await expect(page.locator('main')).toContainText('Paint & prints.');
    await expect(page.locator('main')).not.toContainText('&amp;');
    await expect(page.getByTestId('showcase-live')).toHaveCount(0);
    await expect(page.locator('main')).not.toContainText('levuche-story');
  });

  test('a story links to its category, niche and use case', async ({
    page,
  }) => {
    await page.goto('/showcases/artist-demo');
    const facts = page.getByTestId('showcase-facts');
    await expect(
      facts.getByRole('link', { name: 'Art and illustration' })
    ).toHaveAttribute('href', '/showcases/category/art-and-illustration');
    await facts.getByRole('link', { name: 'Artist' }).click();
    await expect(page).toHaveURL(/niche=artist/);
    await expect(page.getByTestId('showcase-card')).toHaveCount(1);
    await expect(page.getByTestId('showcase-card')).toContainText('artist');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      /noindex/
    );
    await page.goto('/showcases?use=booking+page');
    await expect(page.getByTestId('showcase-card')).toHaveCount(1);
    await expect(page.getByTestId('showcase-card')).toContainText(
      'Sample Studio'
    );
  });

  test('the search finds words, and says so when it finds none', async ({
    page,
  }) => {
    await page.goto('/showcases');
    const search = page.getByRole('searchbox', { name: 'Search showcases' });
    await search.fill('painter');
    await search.press('Enter');
    await expect(page).toHaveURL(/q=painter/);
    await expect(page.getByTestId('showcase-card')).toHaveCount(1);
    await page.goto('/showcases?q=nothing-like-this');
    await expect(page.getByTestId('showcase-card')).toHaveCount(0);
    await expect(
      page.getByRole('heading', {
        name: 'No showcase for “nothing-like-this” yet',
      })
    ).toBeVisible();
    await expect(
      page.getByRole('link', { name: 'Pets and animals 12' }).last()
    ).toBeVisible();
    await page.getByRole('link', { name: 'See every showcase' }).click();
    await expect(page).toHaveURL(/\/showcases$/);
  });

  test('drafts open only in a preview, with noindex', async ({ page }) => {
    const hidden = await page.goto('/showcases/draft-entry');
    expect(hidden?.status()).toBe(404);
    await page.goto('/showcases/draft-entry?preview=1');
    await expect(page.locator('h1')).toHaveText('A draft nobody should see');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      /noindex/
    );
    await page.goto('/showcases?preview=1');
    await expect(page.getByTestId('showcase-count')).toHaveText('29 showcases');
    await page.goto('/showcases?preview=1&q=nobody');
    await expect(
      page.getByTestId('showcase-card').filter({ hasText: 'Draft' })
    ).toHaveCount(1);
    // The preview is kept from list to list.
    await expect(
      page.getByRole('link', { name: 'Show all', exact: true })
    ).toHaveAttribute('href', '/showcases?preview=1');
  });

  test('a screenshot opens larger and closes with Escape', async ({ page }) => {
    await page.goto('/showcases/sample-studio', { waitUntil: 'networkidle' });
    await page
      .getByRole('link', { name: /On a computer|finished page on a computer/ })
      .click();
    const dialog = page.getByRole('dialog');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('img')).toHaveAttribute('alt', /finished page/);
    await page.keyboard.press('Escape');
    await expect(dialog).toHaveCount(0);
  });

  test('before and after is a slider on a computer, stacked on a phone', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Widths are set here.');
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto('/showcases/sample-studio');
    const box = page.getByTestId('showcase-before-after');
    await expect(box.getByRole('slider')).toBeVisible();
    await box.getByRole('slider').fill('20');
    await page.setViewportSize({ width: 390, height: 900 });
    await expect(box.getByRole('slider')).toBeHidden();
    await expect(
      box.getByText('Before', { exact: true }).first()
    ).toBeVisible();
  });

  test('every page holds together at every width, light and dark', async ({
    page,
    isMobile,
  }, testInfo) => {
    test.skip(isMobile, 'Widths are set here.');
    test.setTimeout(240_000);
    const failures: string[] = [];
    for (const path of PAGES)
      for (const scheme of ['light', 'dark'] as const) {
        await page.emulateMedia({
          colorScheme: scheme,
          reducedMotion: 'reduce',
        });
        for (const width of WIDTHS) {
          await page.setViewportSize({ width, height: 900 });
          await page.goto(path, { waitUntil: 'load' });
          const scroll = await page.evaluate(
            () => document.documentElement.scrollWidth - window.innerWidth
          );
          if (scroll > 0)
            failures.push(`${path} ${width} ${scheme}: scrolls ${scroll}px`);
          try {
            await expectCleanLayout(
              page,
              testInfo,
              `${path.replaceAll('/', '_')}-${width}-${scheme}`
            );
          } catch (error) {
            failures.push((error as Error).message.split('\n\n')[0]);
          }
        }
      }
    expect(failures, failures.join('\n\n')).toEqual([]);
  });
});
