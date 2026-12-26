import assert from 'node:assert/strict';
import { test } from 'node:test';
import { firstPictures } from './first-pictures.ts';

const blocks = [
  { props: { name: 'Tamarind Table', avatar: '/examples/food-avatar.webp' } },
  {
    props: {
      image: '/examples/food-1.webp',
      href: 'https://example.com/examples/food-2.webp',
    },
  },
  {
    props: {
      items: [
        { image: '/examples/food-1.webp' },
        { image: { src: '/examples/food-3.webp' } },
        { image: '/examples/food-4.webp' },
      ],
    },
  },
  { props: { image: '/examples/food-2.webp' } },
];

test('gives the pictures of the first sections once each, in order', () => {
  assert.deepEqual(firstPictures(blocks), [
    '/examples/food-avatar.webp',
    '/examples/food-1.webp',
    '/examples/food-3.webp',
  ]);
});

test('stops at the sections and the number asked for', () => {
  assert.deepEqual(firstPictures(blocks, { sections: 1 }), [
    '/examples/food-avatar.webp',
  ]);
  assert.deepEqual(firstPictures(blocks, { sections: 4, most: 9 }), [
    '/examples/food-avatar.webp',
    '/examples/food-1.webp',
    '/examples/food-3.webp',
    '/examples/food-4.webp',
    '/examples/food-2.webp',
  ]);
  assert.deepEqual(firstPictures([]), []);
});
