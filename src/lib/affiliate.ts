import type { IAddOn } from '@buildbase/sdk';

/**
 * The Levuche affiliate program: anyone with a Levuche account can join,
 * gets a link and a code, and earns a share of everything the customers
 * they bring pay Levuche, for as long as those customers buy. Separate
 * from creators selling on their own pages.
 *
 * The program's terms live in the Buildbase affiliate program (Billing,
 * Selling, Affiliates) and its legal text in the Buildbase doc
 * `legal/affiliate-terms`; this mirrors the numbers the public page shows.
 * Change them in both places together. The add-ons and their prices come
 * from Buildbase Billing on each request (src/lib/billing.ts), so a new
 * add-on shows up here with what it earns, and no price is kept in code.
 */
export const AFFILIATE = {
  /** Share of what the customer pays, after discounts and before tax. */
  percent: 30,
  /** Days a click on an affiliate's link counts before the first purchase. */
  windowDays: 30,
  /** Days each commission is held for refunds before it can be paid. */
  holdDays: 30,
  /** The least a payout sends, in minor units of `currency`. */
  minPayoutMinor: 5000,
  currency: 'usd',
  payoutMethods: ['PayPal', 'Wise (bank transfer)'],
} as const;

/** What one add-on earns an affiliate, for the public page's table. */
export interface CommissionRow {
  key: string;
  name: string;
  /** "$9", what the customer pays. */
  price: string;
  /** "once", "a year", "a month". */
  per: string;
  /** "$2.70", what the affiliate earns from it. */
  earn: string;
  earnMinor: number;
  /** Paid again each time it renews. */
  renews: boolean;
}

/** `minor` times the program's share, rounded half up as Buildbase does. */
export const commissionMinor = (minor: number) =>
  Math.round((minor * AFFILIATE.percent) / 100);

/**
 * "$9" for whole amounts, "$2.70" otherwise, as src/lib/billing.ts writes
 * prices (kept here without `@/` imports, so the unit test can load it).
 */
export function money(minor: number, currency = 'usd'): string {
  const code = currency.toUpperCase();
  const decimals =
    new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: code,
    }).resolvedOptions().maximumFractionDigits ?? 2;
  const major = minor / 10 ** decimals;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: code,
    minimumFractionDigits: Number.isInteger(major) ? 0 : decimals,
  }).format(major);
}

/**
 * One row per add-on on sale in the site's currency: what a customer pays
 * and what the affiliate earns from it. A yearly add-on (one_time, 365
 * days, such as the own domain) reads as "a year" and renews.
 */
export function commissionRows(
  addOns: readonly IAddOn[],
  currency: string = AFFILIATE.currency
): CommissionRow[] {
  const rows: CommissionRow[] = [];
  for (const addOn of addOns) {
    const variant = addOn.pricingVariants.find(
      (v) => v.currency.toLowerCase() === currency
    );
    const prices = variant?.prices ?? {};
    const shape = (addOn as { shape?: string }).shape;
    const days = (addOn as { validityDays?: number }).validityDays;
    const yearlyPass = shape === 'one_time' && days === 365;
    const [minor, per, renews] =
      prices.oneTime != null
        ? yearlyPass
          ? [prices.oneTime, 'a year', true]
          : [prices.oneTime, 'once', false]
        : prices.yearly != null
          ? [prices.yearly, 'a year', true]
          : prices.monthly != null
            ? [prices.monthly, 'a month', true]
            : [null, '', false];
    if (minor == null || minor <= 0) continue;
    const earnMinor = commissionMinor(minor);
    rows.push({
      key: addOn.slug,
      name: addOn.name,
      price: money(minor, currency),
      per,
      earn: money(earnMinor, currency),
      earnMinor,
      renews,
    });
  }
  return rows;
}

/**
 * The worked example: one customer who buys every add-on on sale. What the
 * affiliate earns in the first year, and each later year from renewals.
 */
export function exampleCustomer(rows: readonly CommissionRow[]) {
  const firstYear = rows.reduce((sum, row) => sum + row.earnMinor, 0);
  const everyYear = rows
    .filter((row) => row.renews && row.per === 'a year')
    .reduce((sum, row) => sum + row.earnMinor, 0);
  return { firstYear, everyYear };
}
