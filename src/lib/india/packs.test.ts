import assert from 'node:assert/strict';
import { test } from 'node:test';
import { blocksOf, pictureFile, piecesOf } from '../home/blocks.ts';
import { contrast } from '../home/color.ts';
import { addressFor, startDemo } from '../home/demo.ts';
import { meet, moreOf, personOf } from '../home/everyone.ts';
import { appFont, keepHref } from '../home/hand-off.ts';
import { LAYOUTS } from '../home/layouts.ts';
import { made, PICTURE_COUNT, type Niche } from '../home/niche.ts';
import type { SectionId } from '../home/people.ts';
import { GROUPS } from '../home/niches/index.ts';
import { HOME_WORDS } from '../home/words.ts';
import { indiaPath, packFor, PACKS } from './index.ts';
import { KINDS, openOn, type IndiaPack } from './pack.ts';

const everyone = PACKS.flatMap(({ businesses }) => businesses);
meet(everyone.map(made));
const each = (check: (niche: Niche, pack: IndiaPack) => void) =>
  PACKS.forEach((pack) => pack.businesses.forEach((one) => check(one, pack)));
/** How long words look: a mark on a letter takes no room of its own. */
const long = (text: string) => text.replace(/\p{M}/gu, '').length;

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
  // The home page never lists them.
  const listed = new Set(
    GROUPS.flatMap(({ people }) => people.map((p) => p.id))
  );
  for (const { language, businesses } of PACKS) {
    assert.equal(businesses.length, KINDS.length);
    for (const what of ['id', 'who', 'style', 'layout'] as const)
      assert.equal(
        new Set(businesses.map((one) => one[what])).size,
        KINDS.length,
        `${language} ${what}`
      );
  }
  assert.equal(new Set(everyone.map(({ id }) => id)).size, everyone.length);
  each(({ id }) => assert.ok(!listed.has(id), id));
});

test('an ad opens the business it names, and anything else the first', () => {
  for (const pack of PACKS) {
    const { businesses } = pack;
    KINDS.forEach((kind, at) =>
      assert.equal(openOn(pack, kind), businesses[at].id)
    );
    assert.match(openOn(pack, 'tuition'), /-tuition$/);
    for (const odd of ['nobody', '', undefined, ['yoga', 'cafe']])
      assert.equal(openOn(pack, odd), businesses[0].id);
  }
});

test('each language has an address, and a page in its own letters', () => {
  assert.equal(indiaPath('en'), '/india');
  assert.equal(indiaPath('hi'), '/india/hi');
  assert.equal(packFor('gu')?.own, 'ગુજરાતી');
  assert.equal(packFor('xx'), undefined);
  for (const pack of PACKS) {
    if (pack.language === 'en') continue;
    // Nothing on it was left in English: every line has a letter that isn't
    // Latin, and none is the English page's.
    const english = new Set(Object.values(HOME_WORDS).filter(isText));
    const lines = linesOf({ ...pack, businesses: [], language: '', sky: '' });
    assert.ok(lines.length > 90);
    for (const line of lines) {
      assert.match(line, /[\u0900-\u0d7f\u0600-\u06ff]/, line);
      assert.ok(!english.has(line), line);
    }
    // Every name an address can be made of.
    for (const { page } of pack.businesses)
      assert.match(addressFor(page[0]), /^[a-z][a-z-]{3,}\.levuche\.page$/);
  }
});

test('the same things are said in every language', () => {
  const [first, ...others] = PACKS;
  const shape = ({ gives, steps, questions, terms }: IndiaPack) =>
    [gives.items, steps, questions.items, terms.items].map((l) => l.length);
  const holes = (text: string) => (text.match(/\{\w+\}/g) ?? []).sort();
  for (const pack of others) {
    assert.deepEqual(shape(pack), shape(first), pack.language);
    for (const key of Object.keys(HOME_WORDS) as (keyof typeof HOME_WORDS)[]) {
      const [mine, theirs] = [pack.words[key], first.words[key]];
      if (isText(mine) && isText(theirs))
        assert.deepEqual(holes(mine), holes(theirs), `${pack.language} ${key}`);
    }
    // The headline and the first question say the price, as the ad did.
    for (const line of [pack.headline, pack.questions.items[0][0]])
      assert.match(line, /\{price\}/);
    assert.match(pack.footer.owner, /\{owner\}/);
  }
});

test('every price on their pages is in rupees', () => {
  // Levuche's own price comes from Buildbase (billing.ts).
  for (const pack of PACKS)
    for (const line of linesOf({ ...pack, businesses: [] }))
      assert.doesNotMatch(line, /[$₹]|\b900\b/, line);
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
  each(({ id, page, sell, goods, art, things }, { free }) => {
    assert.ok(long(page[0]) <= 24, `${id}: ${page[0]}`);
    assert.ok(long(page[1]) <= 60, `${id}: ${page[1]}`);
    assert.ok(long(sell[0]) <= 34, `${id}: ${sell[0]}`);
    assert.ok(long(sell[1]) <= 72, `${id}: ${sell[1]}`);
    assert.equal(new Set(art).size, 4, id);
    assert.equal(new Set(things ?? art).size, 4, id);
    for (const item of goods.slice(1)) {
      assert.ok(long(item.split('|')[0]) <= 20, `${id}: ${item}`);
      assert.match(item, /^[^|]+\|[^|]+\|[^|]+$/, `${id}: ${item}`);
      const [, , price] = item.split('|');
      assert.ok(price === free || /^₹[\d,]+$/.test(price), `${id}: ${item}`);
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

test('a kept page says its language and keeps its typefaces', () => {
  each(({ id, language }) => {
    const { theme } = personOf(id);
    for (const font of [theme.headingFont, theme.bodyFont])
      assert.match(appFont(font) ?? '', /^g:/, `${id}: ${font}`);
    const [address, made] = keepHref(startDemo(id, 'sell')).split('#made=');
    // The app goes on in the language they came in.
    assert.equal(
      new URL(address, 'https://levuche.com').searchParams.get('lang'),
      language ?? null,
      id
    );
    const page = JSON.parse(Buffer.from(made, 'base64url').toString());
    assert.equal(page.theme.language, language, id);
  });
});

const isText = (value: unknown): value is string => typeof value === 'string';

/** Every line of words in something. */
function linesOf(value: unknown): string[] {
  if (isText(value)) return value ? [value] : [];
  if (value && typeof value === 'object')
    return Object.values(value).flatMap(linesOf);
  return [];
}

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
  assert.ok(shops >= 30, String(shops));
});
