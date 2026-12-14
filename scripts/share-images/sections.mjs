/**
 * Makes each section page's share image, public/og/components/<id>.png
 * (1200x630): it photographs the frame at /share/components/<id>, which
 * draws the section itself, as a creator's page shows it, beside its name
 * and goals. Run it against a running site (npm run dev, a preview link or
 * the dev site) after adding a section or changing one's sample or summary:
 *
 *     node scripts/share-images/sections.mjs http://localhost:3000
 *
 * Names after the address make only those sections' images:
 *
 *     node scripts/share-images/sections.mjs http://localhost:3000 countdown timeline
 *
 * CHROME=/path/to/chrome-headless-shell uses that browser instead of
 * Playwright's own (see the website-pages skill for a cloud session).
 * The images are committed, so the build doesn't need a browser.
 */
import { mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';

const base = (process.argv[2] ?? 'http://localhost:3000').replace(/\/$/, '');
const out = join(
  dirname(fileURLToPath(import.meta.url)),
  '../../public/og/components'
);

const catalog = await (await fetch(`${base}/components.json`)).json();
const asked = process.argv.slice(3);
const ids = catalog.sections
  .map((section) => section.type)
  .filter((id) => asked.length === 0 || asked.includes(id));
await mkdir(out, { recursive: true });

const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
});
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  colorScheme: 'light',
});
for (const id of ids) {
  await page.goto(`${base}/share/components/${id}`, {
    waitUntil: 'networkidle',
  });
  await page.locator('[data-share-frame] [data-ready]').waitFor();
  // npm run dev draws its own buttons in a corner (Next's and React
  // Query's); they aren't the page's.
  await page.addStyleTag({
    content:
      'nextjs-portal, .tsqd-parent-container { display: none !important; }',
  });
  // Pictures in the section load before it's photographed.
  await page.waitForFunction(() =>
    [...document.images].every((image) => image.complete)
  );
  await page
    .locator('[data-share-frame]')
    .screenshot({ path: join(out, `${id}.png`) });
  console.log(`og/components/${id}.png`);
}
await browser.close();
console.log(`Wrote ${ids.length} images to public/og/components`);
