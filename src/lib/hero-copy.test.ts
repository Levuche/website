import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  HERO_PLATFORM_LINE,
  HERO_PLATFORMS,
  HERO_PLATFORMS_END,
  HERO_ROTATE_WORDS,
} from './hero-copy.ts';

test('the rotating words are every place, then anywhere you post', () => {
  assert.deepEqual(HERO_ROTATE_WORDS, [...HERO_PLATFORMS, HERO_PLATFORMS_END]);
});

test('the whole line keeps "link in bio" and every place', () => {
  assert.match(HERO_PLATFORM_LINE, /^Your link in bio for /);
  for (const place of HERO_ROTATE_WORDS)
    assert.ok(HERO_PLATFORM_LINE.includes(place));
});
