import assert from 'node:assert/strict';
import { test } from 'node:test';
import { blocksOf, pictureFile } from '../blocks.ts';
import { contrast } from '../color.ts';
import { startDemo } from '../demo.ts';
import { meet, moreOf, personOf } from '../everyone.ts';
import { keepHref } from '../hand-off.ts';
import { LAYOUTS } from '../layouts.ts';
import { made, PICTURE_COUNT, type Niche } from '../niche.ts';
import type { SectionId } from '../people.ts';
import { GROUPS } from './index.ts';
import { india, indiaPerson } from './india.ts';

meet(india.map(made));
const each = (check: (niche: Niche) => void) => india.forEach(check);

/** What a section shows that a page has to say itself. */
const OWN: Partial<Record<SectionId, keyof Niche>> = {
  booking: 'book',
  video: 'film',
  stats: 'stats',
  steps: 'steps',
  dates: 'dates',
  track: 'track',
  map: 'place',
  compare: 'compare',
};

test('twelve businesses, each with a look and a layout of its own', () => {
  assert.equal(india.length, 12);
  for (const what of ['id', 'who', 'style', 'layout'] as const)
    assert.equal(new Set(india.map((one) => one[what])).size, 12, what);
  // The home page never lists them.
  const listed = new Set(
    GROUPS.flatMap(({ people }) => people.map((p) => p.id))
  );
  each(({ id }) => assert.ok(!listed.has(id), id));
});

test('an ad opens the business it names, and anything else the first', () => {
  assert.equal(indiaPerson('tuition'), 'in-tuition');
  for (const odd of ['nobody', '', undefined, ['yoga', 'cafe']])
    assert.equal(indiaPerson(odd), 'in-restaurant');
});

test('every price on their pages is in rupees', () => {
  each(({ id }) => {
    const page = JSON.stringify(blocksOf(startDemo(id, 'sell')));
    assert.doesNotMatch(page, /\$/, id);
    assert.match(page, /₹/, id);
  });
  const welder = JSON.stringify(blocksOf(startDemo('in-welder', 'sell')));
  assert.match(welder, /₹18,500/);
});

test('each page opens as its layout does and says what it shows', () => {
  each(({ id, layout, sections, ...niche }) => {
    const list = sections.split(' ') as SectionId[];
    assert.equal(list[0], LAYOUTS[layout].sections[0], `${id} opens wrong`);
    assert.ok(list.includes('product') && list.includes('profile'), id);
    // Its email box says Join, which isn't what these businesses need.
    assert.ok(!list.includes('form') && !list.includes('tips'), id);
    for (const one of list) {
      const own = OWN[one];
      assert.ok(!own || own in niche, `${id} shows ${one} and doesn't say it`);
    }
  });
});

test('their words fit, and are written the way the site writes', () => {
  each(({ id, page, sell, goods, art }) => {
    assert.ok(page[0].length <= 24, `${id}: ${page[0]}`);
    assert.ok(page[1].length <= 60, `${id}: ${page[1]}`);
    assert.ok(sell[0].length <= 34, `${id}: ${sell[0]}`);
    assert.ok(sell[1].length <= 72, `${id}: ${sell[1]}`);
    assert.equal(new Set(art).size, 4, id);
    for (const item of goods.slice(1)) {
      assert.ok(item.split('|')[0].length <= 20, `${id}: ${item}`);
      assert.match(item, /^[^|]+\|[^|]+\|(Free|₹[\d,]+)$/, `${id}: ${item}`);
    }
    assert.doesNotMatch(
      JSON.stringify([personOf(id), moreOf(id)]),
      /'|undefined|\s-\s|—/,
      id
    );
  });
});

test('everything on them can be read, in their own colors', () => {
  each(({ id }) => {
    const { theme } = personOf(id);
    const say = (what: string, a: string, b: string, least: number) =>
      assert.ok(
        contrast(a, b) >= least,
        `${id} ${what} ${contrast(a, b).toFixed(2)}`
      );
    say('words', theme.text, theme.background, 7);
    say('words on cards', theme.text, theme.surface, 7);
    say('small words', theme.text2, theme.background, 4.5);
    say('small words on cards', theme.text2, theme.surface, 4.5);
    say('words on tint', theme.text, theme.surface2, 4.5);
    say('button', theme.onAccent, theme.accent, 4.5);
    say('button on page', theme.accent, theme.background, 3);
    say('button on cards', theme.accent, theme.surface, 3);
  });
});

test('a kept page fits what the app reads, pictures too', () => {
  each((niche) => {
    assert.match(pictureFile([niche.id, 7]), /^n-[a-z0-9-]{1,38}\.webp$/);
    const [, known] = made(niche);
    const svgs = Array.from({ length: PICTURE_COUNT }, (_, n) =>
      known.draw!(n)
    );
    assert.equal(new Set(svgs).size, PICTURE_COUNT, niche.id);
    assert.ok(keepHref(startDemo(niche.id, 'sell')).length < 16_000, niche.id);
  });
});
