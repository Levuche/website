import type { IAddOn } from '@buildbase/sdk';
import { DEFAULT_CURRENCY, formatPrice } from './currency.ts';

/**
 * The Levuche affiliate program: anyone with a Levuche account can join,
 * gets a link and a code, and earns a share of everything the customers
 * they bring pay Levuche, for as long as those customers buy. Separate
 * from creators selling on their own pages.
 *
 * The program lives in Buildbase (Billing, Selling, Affiliates), and so do its
 * terms: `getAffiliateTerms` (src/lib/billing.ts) reads them on each request,
 * as it reads the add-ons and their prices in every currency. What an add-on
 * earns is worked out from the two, so a new rate, price or currency there
 * shows here by itself, and nobody is shown another amount than they're paid.
 * Its legal text is the Buildbase doc `legal/affiliate-terms`, which has to be
 * changed by hand, with the notice it promises.
 */
export interface AffiliateTerms {
  /** Share of what the customer pays, after discounts and before tax, in
   * hundredths of a percent as Buildbase keeps it: 3000 is 30%. */
  percentBps: number;
  /** Days a click on an affiliate's link counts before the first purchase. */
  windowDays: number;
  /** Days each commission is held for refunds before it can be paid. */
  holdDays: number;
  /** What affiliates are paid in, whatever the customer paid in. */
  currency: string;
  /** "PayPal", "Wise". */
  payoutMethods: readonly string[];
}

/** What stands in while the program can't be read (a local run, an outage). */
export const AFFILIATE: AffiliateTerms = {
  percentBps: 3000,
  windowDays: 30,
  holdDays: 30,
  currency: 'usd',
  payoutMethods: ['PayPal', 'Wise'],
};

/**
 * The least a payout sends, in the smallest unit of what affiliates are paid
 * in. The one term Buildbase's public answer leaves out: change it here when
 * it changes there.
 */
export const MIN_PAYOUT_MINOR = 2500;

const METHODS: Record<string, string> = {
  paypal: 'PayPal',
  wise_export: 'Wise',
  transfer: 'Stripe',
  manual: 'bank transfer',
};

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

const isCount = (value: unknown): value is number =>
  typeof value === 'number' && Number.isInteger(value) && value >= 0;

/**
 * The terms in Buildbase's answer, when it is the app's own, active program
 * with the id asked for and pays a percent; null otherwise.
 */
export function affiliateTermsFrom(
  body: unknown,
  id: string
): AffiliateTerms | null {
  const doc = isRecord(body) && isRecord(body.data) ? body.data : body;
  if (!isRecord(doc) || doc._id !== id || doc.active !== true) return null;
  if (!isRecord(doc.owner) || doc.owner.type !== 'app') return null;
  const { kind, percentBps, windowDays, holdDays, payoutCurrency } = doc;
  if (kind !== 'percent' || !isCount(percentBps)) return null;
  if (percentBps < 1 || percentBps > 10000) return null;
  if (!isCount(windowDays) || !isCount(holdDays)) return null;
  const methods = Array.isArray(doc.payoutMethods)
    ? doc.payoutMethods.flatMap((method) => METHODS[String(method)] ?? [])
    : [];
  return {
    percentBps,
    windowDays,
    holdDays,
    currency:
      typeof payoutCurrency === 'string' && /^[a-z]{3}$/i.test(payoutCurrency)
        ? payoutCurrency.toLowerCase()
        : AFFILIATE.currency,
    payoutMethods: methods.length ? methods : AFFILIATE.payoutMethods,
  };
}

/** "30%", "33.34%". */
export const percentOf = ({ percentBps }: AffiliateTerms) =>
  `${percentBps / 100}%`;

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

/** The program's share of `minor`, rounded half up as Buildbase does. */
export const commissionMinor = (
  minor: number,
  { percentBps }: Pick<AffiliateTerms, 'percentBps'>
) => Math.round((minor * percentBps) / 10000);

/**
 * One row per add-on on sale in the site's currency: what a customer pays
 * and what the affiliate earns from it. A yearly add-on (one_time, 365
 * days, such as the own domain) reads as "a year" and renews.
 */
export function commissionRows(
  addOns: readonly IAddOn[],
  terms: AffiliateTerms,
  currency: string = DEFAULT_CURRENCY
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
    const earnMinor = commissionMinor(minor, terms);
    rows.push({
      key: addOn.slug,
      name: addOn.name,
      price: formatPrice(minor, currency),
      per,
      earn: formatPrice(earnMinor, currency),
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
