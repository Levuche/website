import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ADDED_LATER, sortNewestFirst } from './added.ts';

const page = (address: string) => {
  const [category, slug] = address.split('/');
  return { category, slug };
};
const sorted = (addresses: string[], opening: string[]) =>
  sortNewestFirst(addresses.map(page), new Set(opening)).map(
    ({ category, slug }) => `${category}/${slug}`
  );

test('the newest group comes first and the opening pages last', () => {
  assert.deepEqual(
    sorted(
      [
        'food/first',
        'food/crumb-and-ember',
        'food/clove-and-crumb-kitchen',
        'food/basil-and-brass',
        'music/first',
        'music/night-tram-sound',
      ],
      ['food/first', 'music/first']
    ),
    [
      'food/basil-and-brass',
      'music/night-tram-sound',
      'food/clove-and-crumb-kitchen',
      'food/crumb-and-ember',
      'food/first',
      'music/first',
    ]
  );
});

test('a page nobody has listed yet leads the gallery', () => {
  assert.deepEqual(
    sorted(['food/first', 'food/basil-and-brass', 'food/new'], ['food/first']),
    ['food/new', 'food/basil-and-brass', 'food/first']
  );
});

test('the groups run from newest to oldest, each page once', () => {
  const dates = ADDED_LATER.map((group) => group.added);
  assert.deepEqual(dates, [...dates].sort().reverse());
  const pages = ADDED_LATER.flatMap((group) => group.pages);
  assert.equal(new Set(pages).size, pages.length);
});
