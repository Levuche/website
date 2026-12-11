import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  HERO_PLATFORM_LINE,
  HERO_PLATFORMS,
  HERO_PLATFORMS_END,
  HERO_TYPING_LIMIT,
  heroTypingFrames,
} from './hero-copy.ts';

test('the typing runs through every place and stops on the last', () => {
  const frames = heroTypingFrames();
  const texts = frames.map((f) => f.text);
  for (const place of HERO_PLATFORMS) assert.ok(texts.includes(place));
  assert.equal(texts.at(-1), `${HERO_PLATFORMS_END}.`);
  assert.equal(frames.at(-1)?.ms, 0);
});

test('the typing ends inside five seconds, so it needs no pause button', () => {
  const total = heroTypingFrames().reduce((sum, f) => sum + f.ms, 0);
  assert.ok(total < HERO_TYPING_LIMIT, `typing takes ${total} ms`);
});

test('the whole line keeps "link in bio" and every place', () => {
  assert.match(HERO_PLATFORM_LINE, /^Your link in bio for /);
  for (const place of HERO_PLATFORMS)
    assert.ok(HERO_PLATFORM_LINE.includes(place));
});
