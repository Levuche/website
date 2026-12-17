/**
 * The one worked example /fees shows when it can't read the fee schedule
 * from the app (src/lib/fees.ts). On 17 Dec 2026 the app's
 * /api/selling/fee-schedule answered 503 on every load, so /fees said "The
 * worked examples can't be shown right now" to every visitor. The owner
 * asked for this table in its place: a $20 sale with a US card gives
 * Levuche $1.00, Stripe $0.88 and the creator $18.12, the same example
 * /pricing gives.
 *
 * Levuche's part is the 5% in src/lib/seller-fee.ts; Stripe's part is its
 * US-card estimate (2.9% + 30¢). It is the stand-in schedule's rule, and
 * src/lib/fee-fallback.test.ts checks it against seller-fee.ts and against
 * kit's golden rows in e2e/stand-in/fee-golden.json, so a change to the fee
 * that misses this file fails the tests. Change them together.
 *
 * When the app's schedule loads, /fees shows that instead, with all its rows.
 */
export const FALLBACK_FEE_SCHEDULE = {
  currency: 'USD',
  rule: { percentBps: 500, fixedMinor: 0, minimumMinor: 0 },
  stripeEstimate: { percentBps: 290, fixedMinor: 30 },
  examples: [2000],
} as const;

/** Said under the fallback table, since Stripe's part is an estimate. */
export const FALLBACK_FEE_NOTE =
  'Stripe’s fee here is for a US card. It varies by card and country.';
