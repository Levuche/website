// Keeps the home page's drawings (src/components/home/drawings.ts) as
// pictures in public/home/pages, for the pages people keep from the home
// page: `node scripts/home-pictures.mjs`. Run it after changing a drawing or
// using a new variant of one.
import { readFileSync } from 'node:fs';
import { writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { DRAWINGS } from '../src/components/home/drawings.ts';

const used = new Set(['map-0']);
for (const file of ['people', 'more'])
  for (const [, name, variant = '0'] of readFileSync(
    new URL(`../src/lib/home/${file}.ts`, import.meta.url),
    'utf8'
  ).matchAll(/\['([a-z]+)'(?:, (\d))?\]/g))
    used.add(`${name}-${variant}`);

let total = 0;
for (const key of [...used].sort()) {
  const [name, variant] = key.split('-');
  const svg = DRAWINGS[name]('p', Number(variant)).replace(
    '<svg ',
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="750" '
  );
  const picture = await sharp(Buffer.from(svg))
    .webp({ quality: 82 })
    .toBuffer();
  total += picture.length;
  await writeFile(
    new URL(`../public/home/pages/${key}.webp`, import.meta.url),
    picture
  );
}
console.log(`${used.size} pictures, ${Math.round(total / 1024)} KB`);
