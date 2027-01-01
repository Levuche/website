import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DRAWINGS } from '../../../components/home/drawings.ts';
import { pictureFile, piecesOf } from '../blocks.ts';
import { contrast } from '../color.ts';
import { startDemo } from '../demo.ts';
import { isKnown, meet, moreOf, personOf } from '../everyone.ts';
import { keepHref } from '../hand-off.ts';
import { LAYOUTS } from '../layouts.ts';
import { made, PICTURE_COUNT, type Niche } from '../niche.ts';
import { PERSON_IDS, SWITCHES, type SectionId } from '../people.ts';
import { GROUPS } from './index.ts';
import { everyNiche } from './load.ts';

const niches = await everyNiche();
meet(niches.map(made));
const each = (check: (niche: Niche) => void) => niches.forEach(check);

/** What a section shows that a niche writes itself when it's on its page. */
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

test('the search lists everyone once, in the words on their page', () => {
  const listed = GROUPS.flatMap(({ people }) => people);
  assert.equal(listed.length, 163);
  assert.equal(new Set(listed.map(({ id }) => id)).size, 163);
  assert.equal(new Set(listed.map(({ who }) => who)).size, 163);
  for (const { id, who } of listed) {
    assert.ok(isKnown(id), id);
    assert.equal(personOf(id).sentence, who);
  }
  assert.equal(niches.length + PERSON_IDS.length, 163);
});

test('no two pages are put together, colored and named the same', () => {
  const seen = (what: (niche: Niche) => string) =>
    new Set(niches.map(what)).size;
  assert.equal(
    seen(({ page }) => page[0]),
    niches.length
  );
  assert.equal(
    seen(({ style }) => style.split(' ').slice(0, 4).join()),
    niches.length
  );
  // The same sections in the same layout: never.
  const same = Map.groupBy(
    niches,
    ({ layout, sections }) => `${layout} ${sections}`
  );
  for (const [how, people] of same)
    assert.equal(
      people.length,
      1,
      `${how}: ${people.map(({ id }) => id).join()}`
    );
  // Nor do two people in one group share a layout.
  for (const { id, people } of GROUPS) {
    const layouts = people.map((one) => personOf(one.id).layout);
    assert.equal(new Set(layouts).size, layouts.length, `${id}: ${layouts}`);
  }
});

test('each page opens as its layout does, with something to sell', () => {
  const known = new Set<string>(['profile', ...SWITCHES.map((one) => one.id)]);
  each(({ id, layout, sections, ...niche }) => {
    const list = sections.split(' ') as SectionId[];
    assert.ok(
      list.every((one) => known.has(one)),
      id
    );
    assert.equal(new Set(list).size, list.length, id);
    assert.equal(list[0], LAYOUTS[layout].sections[0], `${id} opens wrong`);
    assert.ok(list.includes('product') && list.includes('profile'), id);
    for (const one of list) {
      const own = OWN[one];
      assert.ok(!own || own in niche, `${id} shows ${one} and doesn't say it`);
    }
  });
});

test('its words fit, and are written the way the site writes', () => {
  each(({ id, page, sell, goods, links, stats, art }) => {
    const { person, more } = { person: personOf(id), more: moreOf(id) };
    assert.ok(page[0].length <= 24, `${id}: ${page[0]}`);
    assert.ok(page[1].length <= 60, `${id}: ${page[1]}`);
    assert.ok(sell[0].length <= 34, `${id}: ${sell[0]}`);
    assert.ok(sell[1].length <= 72, `${id}: ${sell[1]}`);
    assert.ok(Number.isInteger(sell[2]) && sell[2] >= 3, id);
    assert.equal(new Set(art).size, 4, id);
    for (const item of goods.slice(1)) {
      assert.equal(item.split('|').length, 3, `${id}: ${item}`);
      assert.ok(item.split('|')[0].length <= 20, `${id}: ${item}`);
      assert.match(item, /\|(Free|(From )?\$[\d,.]+)$/, `${id}: ${item}`);
    }
    assert.ok(links.length >= 2 && links.length <= 4, id);
    for (const { value } of more.stats) assert.match(value, /\d/, id);
    if (stats) assert.equal(more.stats.length, 3, id);
    assert.doesNotMatch(
      JSON.stringify([person, more]),
      /'|undefined|\s-\s|—/,
      id
    );
  });
});

test('everything on it can be read, in its own colors', () => {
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

test('its pictures are its own, and each says what it shows', () => {
  each(({ id }) => {
    assert.ok(!Object.hasOwn(DRAWINGS, id), id);
    // PICTURE in the app's home-start.ts lets no other name through.
    assert.match(pictureFile([id, 7]), /^n-[a-z0-9-]{1,38}\.webp$/);
    const svgs = Array.from({ length: PICTURE_COUNT }, (_, n) => {
      const [, known] = made(niches.find((one) => one.id === id)!);
      assert.match(known.shows!(n), /^A drawing of an? |^A drawing of [a-z]/);
      return known.draw!(n);
    });
    assert.equal(new Set(svgs).size, PICTURE_COUNT, id);
  });
});

test('a kept page fits what the app reads', () => {
  each(({ id }) => {
    const all = ['profile' as const, ...SWITCHES.map((one) => one.id)];
    const demo = { ...startDemo(id, 'sell'), sections: all };
    const made = keepHref(demo).split('#made=')[1];
    // HOME_START_MAX in the app's home-start.ts.
    assert.ok(made.length <= 24_000, id);
  });
});

test('who sells no file says what the buyer gets instead', () => {
  const others = niches.filter(({ next }) => next).map(({ id }) => id);
  assert.deepEqual(others.sort(), [
    'bookstore',
    'cafe',
    'career-coach',
    'gym',
    'restaurant',
  ]);
  each(({ id, next = '' }) => {
    assert.equal(personOf(id).product.next ?? '', next, id);
    // Two short lines on the phone, and never a file.
    assert.ok(next.length <= 60, `${id}: ${next}`);
    assert.doesNotMatch(next, /download|file/i, id);
  });
  // A place, a visit or something in the post is never a download.
  each(({ id, sell, next }) => {
    if (/gift|we post|any day|someone checking/i.test(sell[1]))
      assert.ok(next, `${id} sells no file: say what comes next`);
  });
});

test('a name they type is the shop’s on its address and evenings too', () => {
  let shops = 0;
  each(({ id, page: [sample], place }) => {
    const drawn = (name: string) =>
      JSON.stringify(
        piecesOf({ ...startDemo(id, 'sell', name), sections: ['map', 'dates'] })
      );
    const before = drawn('');
    const after = drawn('Asha Tiffin');
    const shop = place?.[0] === sample;
    if (shop) shops++;
    assert.equal(after.includes('"place":"Asha Tiffin"'), shop, id);
    assert.ok(!after.includes(JSON.stringify(sample).slice(0, -1)), id);
    // A place with a name of its own keeps it.
    if (!before.includes(JSON.stringify(sample).slice(0, -1)))
      assert.equal(after, before, id);
  });
  assert.ok(shops >= 10, String(shops));
});
