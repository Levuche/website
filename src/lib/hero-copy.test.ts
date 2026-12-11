import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  HERO_MOTION_LIMIT,
  HERO_PLATFORM_LINE,
  HERO_PLATFORMS,
  HERO_PLATFORMS_END,
  HERO_ROTATE_WORDS,
  heroRotateMs,
} from './hero-copy.ts';

test('the words rotate through every place and stop on the last', () => {
  for (const place of HERO_PLATFORMS)
    assert.ok(HERO_ROTATE_WORDS.includes(place));
  assert.equal(HERO_ROTATE_WORDS.at(-1), `${HERO_PLATFORMS_END}.`);
});

test('the rotation ends inside five seconds, so it needs no pause button', () => {
  const total = heroRotateMs();
  assert.ok(total < HERO_MOTION_LIMIT, `the rotation takes ${total} ms`);
});

test('the whole line keeps "link in bio" and every place', () => {
  assert.match(HERO_PLATFORM_LINE, /^Your link in bio for /);
  for (const place of HERO_PLATFORMS)
    assert.ok(HERO_PLATFORM_LINE.includes(place));
});
