// What the public affiliate page says each add-on earns. Run with
// `npm run test:unit`.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { IAddOn } from '@buildbase/sdk';
import {
  AFFILIATE,
  affiliateTermsFrom,
  commissionMinor,
  commissionRows,
  exampleCustomer,
  percentOf,
} from './affiliate.ts';

const addOn = (slug: string, extra: object, prices: object, currency = 'usd') =>
  ({
    slug,
    name: slug,
    pricingVariants: [{ currency, prices }],
    ...extra,
  }) as unknown as IAddOn;

/** The sample add-ons, with the prices Buildbase has in dollars and rupees. */
const sample = JSON.parse(
  readFileSync(
    new URL('../../content/buildbase/billing.json', import.meta.url),
    'utf8'
  )
).addOns as IAddOn[];

const ID = 'a'.repeat(24);
/** Buildbase's public answer about the program, as it is today. */
const answer = {
  _id: ID,
  owner: { type: 'app' },
  active: true,
  kind: 'percent',
  percentBps: 3000,
  windowDays: 30,
  holdDays: 30,
  payoutMethods: ['paypal', 'wise_export'],
  payoutCurrency: 'usd',
};

test('the share is the program percent, rounded half up', () => {
  assert.equal(percentOf(AFFILIATE), '30%');
  assert.equal(commissionMinor(900, AFFILIATE), 270);
  assert.equal(commissionMinor(90000, AFFILIATE), 27000);
  assert.equal(commissionMinor(5, AFFILIATE), 2); // 1.5 rounds up
});

test('one row per add-on, a yearly pass renews, nothing free', () => {
  const rows = commissionRows(
    [
      addOn('page', { shape: 'lifetime' }, { oneTime: 900 }),
      addOn(
        'domain',
        { shape: 'one_time', validityDays: 365 },
        { oneTime: 1200 }
      ),
      addOn('monthly', { shape: 'recurring' }, { monthly: 500 }),
      addOn('free', { shape: 'lifetime' }, { oneTime: 0 }),
      addOn('euro', {}, {}),
    ],
    AFFILIATE
  );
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

test('dollars and rupees: every add-on on sale', () => {
  const said = (currency: string) =>
    commissionRows(sample, AFFILIATE, currency).map((r) => [
      r.key,
      r.price,
      r.earn,
    ]);
  assert.deepEqual(said('usd'), [
    ['levuche', '$9', '$2.70'],
    ['levuche-pages', '$29', '$8.70'],
    ['own-domain', '$12', '$3.60'],
    ['no-badge', '$99', '$29.70'],
    ['levuche-more-pages', '$20', '$6'],
  ]);
  assert.deepEqual(said('inr'), [
    ['levuche', '₹900', '₹270'],
    ['levuche-pages', '₹2,900', '₹870'],
    ['own-domain', '₹1,200', '₹360'],
    ['no-badge', '₹9,900', '₹2,970'],
    ['levuche-more-pages', '₹2,000', '₹600'],
  ]);
});

test('a new price, rate or currency in Buildbase needs nothing here', () => {
  const page = (minor: number, currency: string, percentBps = 3000) => {
    const terms = affiliateTermsFrom({ ...answer, percentBps }, ID);
    assert.ok(terms);
    const [row] = commissionRows(
      [addOn('page', { shape: 'lifetime' }, { oneTime: minor }, currency)],
      terms,
      currency
    );
    return [row.price, row.earn, percentOf(terms)];
  };
  assert.deepEqual(page(100000, 'inr'), ['₹1,000', '₹300', '30%']);
  assert.deepEqual(page(90000, 'inr', 3333), ['₹900', '₹299.97', '33.33%']);
  assert.deepEqual(page(1400, 'jpy'), ['¥1,400', '¥420', '30%']);
  // Forints are charged in hundredths, dinars in thousandths.
  assert.deepEqual(page(349000, 'huf'), [
    'HUF\u00a03,490',
    'HUF\u00a01,047',
    '30%',
  ]);
  assert.deepEqual(page(2750, 'kwd'), [
    'KWD\u00a02.750',
    'KWD\u00a00.825',
    '30%',
  ]);
});

test('the terms are read from the app’s own open program only', () => {
  assert.deepEqual(affiliateTermsFrom(answer, ID), AFFILIATE);
  assert.deepEqual(affiliateTermsFrom({ data: answer }, ID), AFFILIATE);
  const other = affiliateTermsFrom(
    {
      ...answer,
      percentBps: 2550,
      windowDays: 60,
      holdDays: 0,
      payoutCurrency: 'EUR',
      payoutMethods: ['transfer', 'new_way'],
    },
    ID
  );
  assert.deepEqual(other, {
    percentBps: 2550,
    windowDays: 60,
    holdDays: 0,
    currency: 'eur',
    payoutMethods: ['Stripe'],
  });
  assert.equal(other && percentOf(other), '25.5%');
  for (const wrong of [
    null,
    'no',
    {},
    { ...answer, active: false },
    { ...answer, owner: { type: 'seller' } },
    { ...answer, kind: 'fixed', percentBps: null },
    { ...answer, percentBps: 0 },
    { ...answer, percentBps: 10001 },
    { ...answer, holdDays: null },
  ])
    assert.equal(affiliateTermsFrom(wrong, ID), null);
  assert.equal(affiliateTermsFrom(answer, 'b'.repeat(24)), null);
});

test('the share picture says the same rate', () => {
  // A picture can't be read from Buildbase: draw it again for a new rate.
  const pictures = readFileSync(
    new URL('../../scripts/share-images/make.py', import.meta.url),
    'utf8'
  );
  assert.ok(pictures.includes(`Earn ${percentOf(AFFILIATE)} of every`));
});
