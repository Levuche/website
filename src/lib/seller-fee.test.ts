import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  SELLER_FEE,
  SELLER_FEE_LIMIT,
  SELLER_FEE_LIMIT_SALES,
  SELLER_FEE_LINE,
  SELLER_FEE_YEAR,
  sellerFeeWords,
} from './seller-fee.ts';

test('with no setting, the site says nothing about a yearly limit', () => {
  assert.equal(
    SELLER_FEE_LINE,
    'Levuche takes 5% of each sale, plus Stripe’s card fee.'
  );
  assert.equal(SELLER_FEE_YEAR, null);
  const words = JSON.stringify(sellerFeeWords(false));
  assert.ok(!words.includes(SELLER_FEE_LIMIT));
});

test('turned on, every sentence that names the fee names the limit', () => {
  const words = sellerFeeWords(true);
  assert.equal(
    words.line,
    'Levuche takes 5% of each sale, never more than $149 a year from one page. Stripe’s card fee is on top.'
  );
  for (const sentence of Object.values(words))
    assert.ok(sentence?.includes(SELLER_FEE_LIMIT), String(sentence));
});

test('the sales it names are where the fee reaches the limit', () => {
  const number = (text: string) => Number(text.replace(/[$,%]/g, ''));
  assert.equal(
    (number(SELLER_FEE_LIMIT_SALES) * number(SELLER_FEE)) / 100,
    number(SELLER_FEE_LIMIT)
  );
});
