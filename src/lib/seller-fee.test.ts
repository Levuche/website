import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  SELLER_FEE,
  SELLER_FEE_AFTER,
  SELLER_FEE_LIMIT,
  SELLER_FEE_LIMIT_SALES,
  SELLER_FEE_LINE,
  SELLER_FEE_UP_TO,
  SELLER_FEE_WITH_REFUND,
  SELLER_FEE_YEAR,
} from './seller-fee.ts';

test('every sentence that names the fee names the yearly limit and the 0% after it', () => {
  assert.equal(
    SELLER_FEE_LINE,
    'Levuche takes 5% of each sale, up to $149 a year from one page. After that it’s 0% until your next year starts. Stripe’s card fee is on top.'
  );
  for (const sentence of [
    SELLER_FEE_LINE,
    SELLER_FEE_WITH_REFUND,
    SELLER_FEE_YEAR,
    SELLER_FEE_UP_TO,
  ]) {
    assert.ok(sentence.includes(SELLER_FEE_LIMIT), sentence);
    assert.ok(sentence.includes(SELLER_FEE_AFTER), sentence);
  }
});

test('the sales it names are where the fee reaches the limit', () => {
  const number = (text: string) => Number(text.replace(/[$,%]/g, ''));
  assert.equal(
    (number(SELLER_FEE_LIMIT_SALES) * number(SELLER_FEE)) / 100,
    number(SELLER_FEE_LIMIT)
  );
});
