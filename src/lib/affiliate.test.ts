// What the public affiliate page says each add-on earns. Run with
// `npm run test:unit`.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { IAddOn } from '@buildbase/sdk';
import {
  AFFILIATE,
  commissionMinor,
  commissionRows,
  exampleCustomer,
} from './affiliate.ts';

const addOn = (slug: string, extra: object, prices: object) =>
  ({
    slug,
    name: slug,
    pricingVariants: [{ currency: 'usd', prices }],
    ...extra,
  }) as unknown as IAddOn;

test('the share is the program percent, rounded half up', () => {
  assert.equal(AFFILIATE.percent, 30);
  assert.equal(commissionMinor(900), 270);
  assert.equal(commissionMinor(1200), 360);
  assert.equal(commissionMinor(5), 2); // 1.5 rounds up
});

test('one row per add-on, a yearly pass renews, nothing free', () => {
  const rows = commissionRows([
    addOn('page', { shape: 'lifetime' }, { oneTime: 900 }),
    addOn(
      'domain',
      { shape: 'one_time', validityDays: 365 },
      { oneTime: 1200 }
    ),
    addOn('monthly', { shape: 'recurring' }, { monthly: 500 }),
    addOn('free', { shape: 'lifetime' }, { oneTime: 0 }),
    addOn('euro', {}, {}),
  ]);
  assert.deepEqual(
    rows.map((r) => [r.key, r.price, r.per, r.earn, r.renews]),
    [
      ['page', '$9', 'once', '$2.70', false],
      ['domain', '$12', 'a year', '$3.60', true],
      ['monthly', '$5', 'a month', '$1.50', true],
    ]
  );
  assert.deepEqual(exampleCustomer(rows), { firstYear: 780, everyYear: 360 });
});
