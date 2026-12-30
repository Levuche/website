// Saves every niche's own pictures (src/lib/home/niches) in
// public/home/pages, for the pages people keep from the home page. Each
// build runs it, and the files aren't committed: there are about 1,200, all
// drawn from objects.ts.
import { mkdir, writeFile } from 'node:fs/promises';
import sharp from 'sharp';
import { pictureFile } from '../src/lib/home/blocks.ts';
import { meet } from '../src/lib/home/everyone.ts';
import { made, PICTURE_COUNT } from '../src/lib/home/niche.ts';
import { everyNiche } from '../src/lib/home/niches/load.ts';
import { PACKS } from '../src/lib/india/index.ts';

const folder = new URL('../public/home/pages/', import.meta.url);
await mkdir(folder, { recursive: true });

const people = [
  ...(await everyNiche()),
  ...PACKS.flatMap(({ businesses }) => businesses),
].map(made);
meet(people);
const pictures = people.flatMap(([id, { draw }]) =>
  Array.from({ length: PICTURE_COUNT }, (_, n) => ({
    name: pictureFile([id, n]),
    svg: draw(n).replace(
      '<svg ',
      '<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="625" '
    ),
  }))
);

let total = 0;
const next = pictures.values();
const save = async () => {
  for (const { name, svg } of next) {
    const picture = await sharp(Buffer.from(svg))
      .webp({ quality: 82, effort: 2 })
      .toBuffer();
    total += picture.length;
    await writeFile(new URL(name, folder), picture);
  }
};
// Side by side, as many as sharp works on at once.
await Promise.all(Array.from({ length: 8 }, save));
console.log(`${pictures.length} pictures, ${Math.round(total / 1048576)} MB`);
