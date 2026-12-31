import { expect, test } from './fixtures';
import { expectCleanLayout } from './layout';
import { drawPreviews } from './previews';

/**
 * Every page, at every width a person uses, drawn without broken layout:
 * no text outside its card or button, nothing cut off, no column squeezed to
 * a word a line, no text on top of text (e2e/layout.ts says what each check
 * means). Pages come from the sitemap, so a new page is checked without
 * anyone adding it here: every top-level page, and the first two of each
 * deeper kind (a blog post, a guide, a component, an example).
 */

const WIDTHS = [320, 390, 768, 1024, 1280, 1440];
/**
 * Known breaks in parts drawn by another repo, each with its open issue.
 * Take a line out when its issue closes; never add one for our own pages.
 */
const KNOWN = [
  // Link card squeezes its words beside a picture: Levuche/ui#268
  '[data-block="link-card"]',
];
// Dark changes colours, rarely sizes: one phone and one desktop width.
const DARK_WIDTHS = [390, 1280];

const FALLBACK = [
  '/',
  '/pricing',
  '/get-found',
  '/india',
  '/india/hi',
  '/india/gu',
  '/india/mr',
  '/india/bn',
  '/india/ta',
  '/start',
  '/start/en',
  '/start/gu',
  '/start/ta',
  '/blog',
  '/docs',
  '/contact',
  '/terms',
  '/agents',
  '/agents/tools',
  '/components',
  '/components/creator-header',
  '/examples',
  '/examples/food',
  '/examples/food/crumb-theory',
  '/examples/layouts/shop-front',
];

async function pagesToCheck(
  request: import('@playwright/test').APIRequestContext
) {
  const response = await request.get('/sitemap.xml');
  // The dev site and previews have no sitemap (404, src/app/sitemap.ts):
  // there, one page of each kind.
  if (!response.ok()) return FALLBACK;
  const xml = await response.text();
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (m) => new URL(m[1]).pathname
  );
  const picked: string[] = [];
  const seen = new Map<string, number>();
  for (const path of paths) {
    const parts = path.split('/').filter(Boolean);
    if (parts.length <= 1) {
      picked.push(path);
      continue;
    }
    const kind = `${parts[0]}/${parts.length}`;
    const count = seen.get(kind) ?? 0;
    if (count < 2) picked.push(path);
    seen.set(kind, count + 1);
  }
  // Opened by ads only, so not in the sitemap.
  return [
    ...picked,
    ...FALLBACK.filter((path) => /^\/(india|start)/.test(path)),
  ];
}

test.describe('layout', () => {
  test.skip(
    ({ isMobile }) => isMobile,
    'Widths are set here; the desktop run covers phone sizes too.'
  );

  test('every page in the sitemap holds together at every width', async ({
    page,
    request,
  }, testInfo) => {
    test.setTimeout(600_000);
    const paths = await pagesToCheck(request);
    expect(paths).toContain('/pricing');
    const failures: string[] = [];
    for (const path of paths) {
      for (const [scheme, widths] of [
        ['light', WIDTHS],
        ['dark', DARK_WIDTHS],
      ] as const) {
        await page.emulateMedia({
          colorScheme: scheme,
          reducedMotion: 'reduce',
        });
        for (const width of widths) {
          await page.setViewportSize({ width, height: 900 });
          await page.goto(path, { waitUntil: 'load' });
          await expect(page.locator('main').first()).toBeVisible();
          await drawPreviews(page);
          // Collect every page's problems, then fail once with all of them.
          await test.step(`${path} ${width}px ${scheme}`, async () => {
            try {
              await expectCleanLayout(
                page,
                testInfo,
                `${path.replaceAll('/', '_') || 'home'}-${width}-${scheme}`,
                { ignore: KNOWN }
              );
            } catch (error) {
              failures.push((error as Error).message.split('\n\n')[0]);
            }
          });
        }
      }
    }
    expect(failures, failures.join('\n\n')).toEqual([]);
  });

  test("an example's preview window and full-screen view hold together", async ({
    page,
  }, testInfo) => {
    // Neither is in the sitemap: the window opens over the gallery, and
    // the full-screen view isn't for search.
    test.setTimeout(240_000);
    const failures: string[] = [];
    for (const [scheme, widths] of [
      ['light', WIDTHS],
      ['dark', DARK_WIDTHS],
    ] as const) {
      await page.emulateMedia({ colorScheme: scheme, reducedMotion: 'reduce' });
      for (const width of widths) {
        await page.setViewportSize({ width, height: 900 });
        await page.goto('/examples', { waitUntil: 'load' });
        await page
          .getByTestId('examples-browser')
          .locator('[data-example-card]')
          .first()
          // The name: the small drawn page's own links are inert.
          .getByRole('link')
          .click();
        const preview = page.getByTestId('example-preview');
        await expect(preview).toBeVisible();
        await preview
          .getByRole('button', { name: 'QR code to open it on your phone' })
          .click();
        for (const [name, path] of [
          ['preview', null],
          ['view', '/examples/food/crumb-theory/view'],
        ] as const) {
          if (path) await page.goto(path, { waitUntil: 'load' });
          await test.step(`${name} ${width}px ${scheme}`, async () => {
            try {
              await expectCleanLayout(
                page,
                testInfo,
                `example-${name}-${width}-${scheme}`,
                { ignore: KNOWN }
              );
            } catch (error) {
              failures.push((error as Error).message.split('\n\n')[0]);
            }
          });
        }
      }
    }
    expect(failures, failures.join('\n\n')).toEqual([]);
  });

  test('pricing holds together when its Buildbase wording is longer', async ({
    page,
  }, testInfo) => {
    // Offer names, descriptions and questions are typed in Buildbase, not
    // here, so the cards must take longer names and unbroken addresses.
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/pricing');
      await expectCleanLayout(page, testInfo, `pricing-stress-${width}`, {
        // Only the parts typed in Buildbase: offer names and lines, the
        // questions. Our own labels are fixed and checked as they are.
        stress: ['main h2', '.lv-plan-features', 'main details'],
      });
    }
  });
});
