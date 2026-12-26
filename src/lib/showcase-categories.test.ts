// The showcase categories (src/lib/showcase-categories.ts). Run with
// `npm run test:unit`.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  categoryCounts,
  categoryLine,
  categoryOf,
  SHOWCASE_CATEGORIES,
  showcaseCategory,
} from './showcase-categories.ts';
import { filterKey, SLUG_PATTERN } from './showcase-data.ts';

const item = (slug: string, niche: string, ...tags: string[]) => ({
  slug,
  niche,
  tags,
});

describe('the list of categories', () => {
  test('every id is a clean address and used once', () => {
    const ids = SHOWCASE_CATEGORIES.map((one) => one.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const id of ids) assert.match(id, SLUG_PATTERN);
  });

  test('is in order from A to Z', () => {
    const titles = SHOWCASE_CATEGORIES.map((one) => one.title);
    assert.deepEqual(
      titles,
      [...titles].sort((a, b) => a.localeCompare(b))
    );
  });

  test('no word means two categories', () => {
    const words = SHOWCASE_CATEGORIES.flatMap((one) => [
      filterKey(one.title),
      ...(one.aliases ?? []),
    ]);
    assert.equal(new Set(words).size, words.length);
    for (const word of words) assert.equal(word, filterKey(word));
  });

  test('an unknown id is null', () => {
    assert.equal(showcaseCategory('nothing'), null);
    assert.equal(showcaseCategory('music')?.title, 'Music');
  });
});

describe('categoryOf', () => {
  test('reads the title tag however it is written', () => {
    assert.equal(
      categoryOf({ tags: ['crochet', 'Crafts and makers'] })?.id,
      'crafts-and-makers'
    );
    assert.equal(categoryOf({ tags: ['MUSIC'] })?.id, 'music');
  });

  test('a title wins over an alias before it', () => {
    assert.equal(categoryOf({ tags: ['teaching', 'Music'] })?.id, 'music');
  });

  test('an alias works, and nothing is null', () => {
    assert.equal(categoryOf({ tags: ['coding'] })?.id, 'tech-and-code');
    assert.equal(categoryOf({ tags: ['sample-design'] }), null);
    assert.equal(categoryOf({ tags: [] }), null);
  });
});

describe('categoryCounts', () => {
  const list = [
    item('groomer', 'Dog groomer', 'Pets and animals'),
    item('groomer-two', 'dog  groomer', 'Pets and animals'),
    item('beekeeper', 'beekeeper', 'Pets and animals'),
    item('producer', 'music producer', 'music'),
    item('nowhere', 'Unsorted', 'other'),
  ];
  const counts = categoryCounts(list);

  test('lists only categories in use, in order', () => {
    assert.deepEqual(
      counts.map(({ id, count }) => [id, count]),
      [
        ['music', 1],
        ['pets-and-animals', 3],
      ]
    );
  });

  test('joins one niche written two ways, and sorts them', () => {
    assert.deepEqual(counts[1].niches, [
      { label: 'Beekeeper', key: 'beekeeper', count: 1, slug: 'beekeeper' },
      { label: 'Dog groomer', key: 'dog groomer', count: 2, slug: null },
    ]);
  });

  test('holds at a thousand stories', () => {
    const many = Array.from({ length: 1000 }, (_, i) =>
      item(
        `story-${i}`,
        `Niche ${i}`,
        SHOWCASE_CATEGORIES[i % SHOWCASE_CATEGORIES.length].title
      )
    );
    const all = categoryCounts(many);
    assert.equal(all.length, SHOWCASE_CATEGORIES.length);
    assert.equal(
      all.reduce((sum, one) => sum + one.count, 0),
      1000
    );
  });
});

describe('categoryLine', () => {
  const niches = (...labels: string[]) =>
    labels.map((label) => ({ label, key: label, count: 1, slug: null }));
  const line = (count: number, ...labels: string[]) =>
    categoryLine({
      id: 'music',
      title: 'Music',
      count,
      niches: niches(...labels),
    });

  test('names up to three niches', () => {
    assert.match(
      line(4, 'Bagpiper', 'Cellist', 'Piano teacher', 'Singer'),
      /^4 sample Levuche pages for music, such as Bagpiper, Cellist and Piano teacher\. /
    );
    assert.match(
      line(1, 'Bagpiper'),
      /^1 sample Levuche page for music, such as Bagpiper\. /
    );
    assert.match(line(2), /^2 sample Levuche pages for music\. /);
  });
});
