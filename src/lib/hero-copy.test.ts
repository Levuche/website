import assert from 'node:assert/strict';
import { test } from 'node:test';
import { HERO_HEADLINE, HERO_LINE, HOME_DESCRIPTION } from './hero-copy.ts';

test('the home page says it is a link in bio, for no one app', () => {
  assert.match(HERO_LINE, /link in bio/);
  assert.doesNotMatch(`${HERO_HEADLINE} ${HERO_LINE}`, /instagram/i);
});

test('the search description fits a result', () => {
  assert.ok(HOME_DESCRIPTION.length <= 160);
});
