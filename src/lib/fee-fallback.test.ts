import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { FALLBACK_FEE_SCHEDULE } from './fee-fallback.ts';
import { SELLER_FEE } from './seller-fee.ts';

const json = (path: string) =>
  JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));

test('the fallback charges the seller fee in words', () => {
  assert.equal(`${FALLBACK_FEE_SCHEDULE.rule.percentBps / 100}%`, SELLER_FEE);
});

test('the fallback is the stand-in schedule, so kit’s golden rows apply', () => {
  const standIn = json('../../e2e/stand-in/fee-schedule.json');
  assert.equal(FALLBACK_FEE_SCHEDULE.currency, standIn.currency);
  assert.deepEqual(FALLBACK_FEE_SCHEDULE.rule, standIn.rule);
  assert.deepEqual(
    FALLBACK_FEE_SCHEDULE.stripeEstimate,
    standIn.stripeEstimate
  );
});

test('a $20 sale gives Levuche $1.00, Stripe $0.88 and the creator $18.12', () => {
  assert.deepEqual(FALLBACK_FEE_SCHEDULE.examples, [2000]);
  const golden = json('../../e2e/stand-in/fee-golden.json').rows;
  assert.deepEqual(
    golden.find((row: { amount: number }) => row.amount === 2000),
    { amount: 2000, fee: 100, stripe: 88, net: 1812 }
  );
});
