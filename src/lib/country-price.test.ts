import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pagePrice } from './country-price.ts';

test('a page in India costs ₹900, written the way people there do', () => {
  assert.equal(pagePrice('IN'), '₹900');
});
