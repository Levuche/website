/**
 * Makes each section page's share image, public/og/components/<id>.png
 * (1200x630): it photographs the frame at /share/components/<id>, which
 * draws the section itself, as a creator's page shows it, beside its name
 * and goals. Run it against a running site (npm run dev, a preview link or
 * the dev site) after adding a section or changing one's sample or summary:
 *
 *     node scripts/share-images/sections.mjs http://localhost:3000
 *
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
const ids = catalog.sections.map((section) => section.type);
await mkdir(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  colorScheme: 'light',
});
for (const id of ids) {
  await page.goto(`${base}/share/components/${id}`, {
    waitUntil: 'networkidle',
  });
  await page.locator('[data-share-frame] [data-ready]').waitFor();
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
