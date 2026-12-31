/**
 * Makes the free tools' share images, public/og/tools.png and
 * public/og/tools/<slug>.png (1200x630): the tool's name and line on navy,
 * beside its own drawing. It reads the tools from src/lib/tools/pages and
 * needs no running site. Run it after adding a tool or changing its name,
 * line or art:
 *
 *     node scripts/share-images/tools.mjs
 *     node scripts/share-images/tools.mjs cake-price-calculator   # only these
 *
 * CHROME=/path/to/chrome-headless-shell uses that browser instead of
 * Playwright's own. The images are committed, so the build doesn't need a
 * browser.
 */
import { mkdir, readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '@playwright/test';
import { drawScene } from '../../src/lib/home/scene.ts';
import { TOOLS } from '../../src/lib/tools/pages/index.ts';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '../..');
const out = join(root, 'public/og');
const file = async (path, type) =>
  `data:${type};base64,${(await readFile(path)).toString('base64')}`;

const logo = await file(join(here, 'levuche-logo-on-dark.png'), 'image/png');
const faces = await Promise.all(
  [400, 600, 700].map(
    async (weight) =>
      `@font-face{font-family:Sora;font-weight:${weight};src:url(${await file(
        join(root, `src/fonts/Sora-${weight}.ttf`),
        'font/ttf'
      )})}`
  )
);
const drawing = ({ art }) => drawScene(art.things, art.scene, art.paint);
const safe = (text) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;');

// Two things need the drawing's whole width; one fills a tall card.
const frame = ({ over, name, line, art, wide }) => `<!doctype html><style>
${faces.join('')}
*{box-sizing:border-box;margin:0}
body{width:1200px;height:630px;display:flex;font-family:Sora;color:#fff;background:#24257a;overflow:hidden}
.words{width:${wide ? 560 : 640}px;padding:64px ${wide ? 24 : 40}px 58px 72px;display:flex;flex-direction:column}
img{width:264px;margin-left:4px}
.over{margin-top:auto;font-size:25px;font-weight:600;letter-spacing:.02em;text-transform:uppercase;color:#ffb627}
h1{margin-top:14px;font-size:${name.length > 26 ? 56 : wide ? 60 : 66}px;line-height:1.08;font-weight:700;letter-spacing:-.02em;text-wrap:balance}
.line{margin-top:20px;font-size:29px;line-height:1.4;color:#c9cbf2;text-wrap:balance}
.site{margin-top:auto;font-size:27px;font-weight:600;color:#c9cbf2}
.art{flex:1;padding:40px 40px 40px 0;display:grid;gap:16px;grid-template-columns:repeat(${art.length > 1 ? 2 : 1},1fr)}
.art{${wide ? 'align-content:center' : ''}}
.art div{${wide ? 'height:400px;' : ''}border-radius:${art.length > 1 ? 24 : 36}px;overflow:hidden;min-height:0}
svg{display:block;width:100%;height:100%}
</style><div class="words"><img src="${logo}" alt=""><p class="over">${over}</p><h1>${safe(name)}</h1><p class="line">${safe(line)}</p><p class="site">levuche.com</p></div>
<div class="art">${art.map((one) => `<div>${one}</div>`).join('')}</div>`;

const hub = {
  path: 'tools',
  over: 'Free tools',
  name: 'Free tools for people who sell from one link',
  line: 'Price calculators, lists, links and more. No account.',
  art: [
    'cake-price-calculator',
    'art-commission-price-calculator',
    'monthly-or-pay-once',
    'tattoo-price-calculator',
  ].map((slug) => drawing(TOOLS.find((tool) => tool.slug === slug))),
};
const asked = process.argv.slice(2);
const all = [
  hub,
  ...TOOLS.map((tool) => ({
    path: `tools/${tool.slug}`,
    over: 'Free tool',
    name: tool.name,
    line: tool.line,
    art: [drawing(tool)],
    wide: tool.art.things.includes('+'),
  })),
].filter(
  ({ path }) => !asked.length || asked.includes(path.replace('tools/', ''))
);

await mkdir(join(out, 'tools'), { recursive: true });
const browser = await chromium.launch({
  executablePath: process.env.CHROME || undefined,
});
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
});
for (const one of all) {
  await page.setContent(frame(one));
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(out, `${one.path}.png`) });
  console.log(`og/${one.path}.png`);
}
await browser.close();
