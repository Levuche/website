import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { IAddOn } from '@buildbase/sdk';
import {
  CURRENCY_HEADER,
  currencyOf,
  currencyOnSale,
  formatMajor,
  formatPrice,
  knownCurrency,
  roundRate,
  withCurrency,
  wordsIn,
} from './currency.ts';

/** The sample add-ons, sold in dollars and rupees. */
const addOns = JSON.parse(
  readFileSync(
    new URL('../../content/buildbase/billing.json', import.meta.url),
    'utf8'
  )
).addOns as IAddOn[];

test('a country reads as its own currency, dollars when there is none', () => {
  assert.equal(currencyOf('IN'), 'inr');
  assert.equal(currencyOf('gb'), 'gbp');
  assert.equal(currencyOf('AE'), 'aed');
  assert.equal(currencyOf('US'), 'usd');
  for (const place of ['KE', 'XX', 'T1', '', null, undefined, 7])
    assert.equal(currencyOf(place), 'usd');
  assert.equal(knownCurrency('inr'), 'inr');
  for (const other of ['toString', 'xyz', '', null])
    assert.equal(knownCurrency(other), 'usd');
});

test('a currency is on sale once every add-on has a price in it', () => {
  assert.equal(currencyOnSale(addOns, 'inr'), 'inr');
  assert.equal(currencyOnSale(addOns, 'gbp'), 'usd');
  assert.equal(currencyOnSale([], 'inr'), 'usd');
  const [first, ...rest] = addOns;
  const dollarsOnly = {
    ...first,
    pricingVariants: first.pricingVariants.slice(0, 1),
  };
  assert.equal(currencyOnSale([dollarsOnly, ...rest], 'inr'), 'usd');
});

test('prices read as people write them', () => {
  assert.equal(formatPrice(900, 'usd'), '$9');
  assert.equal(formatPrice(1250, 'usd'), '$12.50');
  assert.equal(formatPrice(90000, 'inr'), '₹900');
  assert.equal(formatPrice(1400, 'jpy'), '¥1,400');
  assert.equal(formatMajor(14400, 'inr'), '₹14,400');
});

test('our own prices change in a sentence, other amounts stay', () => {
  const rupees = (text: string) => wordsIn(text, addOns, 'inr');
  assert.equal(
    rupees('Is $9 a one-off payment? Yes, $9. A site is $29, paid once.'),
    'Is ₹900 a one-off payment? Yes, ₹900. A site is ₹2,900, paid once.'
  );
  assert.equal(
    rupees('Your own domain is $12 a year.'),
    'Your own domain is ₹1,200 a year.'
  );
  // An example sale, though the upgrade in the app costs the same.
  const sale = 'On a $20 product, Levuche keeps $1.00 and you get $18.12.';
  assert.equal(rupees(sale), sale);
  assert.equal(rupees('More than $9.50, or $900'), 'More than $9.50, or $900');
  assert.equal(wordsIn('$9 once', addOns, 'usd'), '$9 once');
});

test('the yearly limit in dollars is left out of other currencies', () => {
  for (const [text, without] of [
    [
      'Levuche takes 5% of each sale, never more than $149 a year from one page. Stripe’s card fee is on top.',
      'Levuche takes 5% of each sale. Stripe’s card fee is on top.',
    ],
    [
      'Levuche takes 5% of the sale (at most $149 a year), plus Stripe’s card fee.',
      'Levuche takes 5% of the sale, plus Stripe’s card fee.',
    ],
    [
      'Levuche takes 5% of each sale, up to $149 a year, plus Stripe’s card fee',
      'Levuche takes 5% of each sale, plus Stripe’s card fee',
    ],
  ]) {
    assert.equal(wordsIn(text, addOns, 'inr'), without);
    assert.equal(wordsIn(text, addOns, 'usd'), text);
  }
});

test('the slider’s steps stay round', () => {
  assert.equal(roundRate(9, 9), 1);
  assert.equal(roundRate(8, 9), 1);
  assert.equal(roundRate(900, 9), 100);
  assert.equal(roundRate(35, 9), 5);
  assert.equal(roundRate(1350, 9), 200);
  assert.equal(roundRate(9, 0), 1);
});

test('only a page with prices is told the currency', () => {
  const ask = (path: string, init?: RequestInit, country = 'IN') => {
    const request = new Request(`https://levuche.com${path}`, init);
    Object.defineProperty(request, 'cf', { value: { country } });
    return request;
  };
  const told = (request: Request, fromNear = false) =>
    withCurrency(request, { fromNear }).headers.get(CURRENCY_HEADER);
  assert.equal(told(ask('/pricing')), 'inr');
  const post = ask('/blog');
  assert.equal(withCurrency(post), post);
  const sent = ask('/', { method: 'POST' });
  assert.equal(withCurrency(sent), sent);
  // The site's own Worker takes the near one's word, if it is a currency.
  const said = (value: string) =>
    ask('/', { headers: { [CURRENCY_HEADER]: value } }, 'US');
  assert.equal(told(said('inr'), true), 'inr');
  assert.equal(told(said('nonsense'), true), 'usd');
  assert.equal(told(said('inr')), 'usd');
});
