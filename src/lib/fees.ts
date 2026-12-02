/**
 * The worked examples on /fees. Every number comes from data, never from
 * this code: the fee rule is the one Buildbase rule (Billing, Selling,
 * Money), and its numbers are the owner's.
 *
 * The app owns the reads from Buildbase (its `feeRuleFor`), so the page
 * reads the schedule from the app, as /agents/tools reads the agent tools:
 * `${appUrl}/api/selling/fee-schedule`, answering a `FeeSchedule` below.
 * TODO(app): that route doesn't exist yet; until it does, /fees shows the
 * doc's text and says the examples can't be shown. There is no saved copy:
 * a fee shown wrong is worse than none.
 *
 * TODO(Levuche/kit#20): once kit is released with `feeSplit` and its
 * labels, move the website to that tag and replace `splitForExample` and
 * `FEE_COLUMNS` below with kit's `feeSplit` and labels, so the website, the
 * app and Buildbase's Money preview agree to the cent. Then un-skip the
 * comparison in e2e/fees.spec.ts. The split below is a stand-in until then.
 */
import { appUrl } from '@/lib/site';
import { readStandIn } from '@/lib/stand-in';

/** A fee rule as Buildbase's Money step holds it. */
export interface FeeRule {
  /** Percent of the pre-tax price, in basis points (1% is 100). */
  percentBps: number;
  /** A fixed part per sale, in minor units. */
  fixedMinor: number;
  /** The smallest fee on a paid sale, in minor units. */
  minimumMinor: number;
}

/** Stripe's card fee as an estimate: it varies by card and country. */
export interface StripeEstimate {
  percentBps: number;
  fixedMinor: number;
}

export interface FeeSchedule {
  /** ISO 4217, such as `USD`. */
  currency: string;
  rule: FeeRule;
  stripeEstimate: StripeEstimate;
  /** The prices the table shows, in minor units, in order. */
  examples: number[];
}

export interface FeeExample {
  buyerPays: number;
  levucheFee: number;
  stripeFee: number;
  youGet: number;
}

/** Where the app publishes the fee schedule. */
export const FEE_SCHEDULE_URL = `${appUrl}/api/selling/fee-schedule`;

/**
 * The table's column headings, in order.
 * TODO(Levuche/kit#20): use kit's exported labels.
 */
export const FEE_COLUMNS = [
  'Buyer pays',
  'Levuche fee',
  'Stripe’s card fee, about',
  'You get about',
] as const;

const whole = (value: unknown, max = Number.MAX_SAFE_INTEGER) =>
  typeof value === 'number' &&
  Number.isInteger(value) &&
  value >= 0 &&
  value <= max;

/** True when `value` is a schedule the page can draw. */
export function isFeeSchedule(value: unknown): value is FeeSchedule {
  const s = value as FeeSchedule | null;
  return (
    typeof s === 'object' &&
    s !== null &&
    typeof s.currency === 'string' &&
    /^[A-Za-z]{3}$/.test(s.currency) &&
    typeof s.rule === 'object' &&
    s.rule !== null &&
    whole(s.rule.percentBps, 10_000) &&
    whole(s.rule.fixedMinor) &&
    whole(s.rule.minimumMinor) &&
    typeof s.stripeEstimate === 'object' &&
    s.stripeEstimate !== null &&
    whole(s.stripeEstimate.percentBps, 10_000) &&
    whole(s.stripeEstimate.fixedMinor) &&
    Array.isArray(s.examples) &&
    s.examples.length > 0 &&
    s.examples.length <= 12 &&
    s.examples.every((amount) => whole(amount) && amount > 0)
  );
}

/** A share of an amount, in basis points, rounded half up, whole units. */
const share = (amount: number, bps: number) =>
  Math.floor((amount * bps + 5_000) / 10_000);

/**
 * One row of the table, all in minor units, never negative.
 * TODO(Levuche/kit#20): replace with kit's `feeSplit`, whose rounding
 * matches Buildbase's Money preview.
 */
export function splitForExample(
  amount: number,
  schedule: FeeSchedule
): FeeExample {
  const { rule, stripeEstimate } = schedule;
  const fee =
    amount <= 0
      ? 0
      : Math.min(
          amount,
          Math.max(
            rule.minimumMinor,
            share(amount, rule.percentBps) + rule.fixedMinor
          )
        );
  const stripe =
    amount <= 0
      ? 0
      : Math.min(
          amount - fee,
          share(amount, stripeEstimate.percentBps) + stripeEstimate.fixedMinor
        );
  return {
    buyerPays: amount,
    levucheFee: fee,
    stripeFee: stripe,
    youGet: amount - fee - stripe,
  };
}

/** Minor units as money in the schedule's currency, such as `$1.50`. */
export function formatMinor(amount: number, currency: string): string {
  const format = new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: currency.toUpperCase(),
  });
  const digits = format.resolvedOptions().maximumFractionDigits ?? 2;
  return format.format(amount / 10 ** digits);
}

/**
 * The fee schedule as the app serves it now, or null when it can't be read
 * (the page then leaves the table out). In the e2e tests with no token, the
 * placeholder in e2e/stand-in/fee-schedule.json stands in.
 */
export async function getFeeSchedule(): Promise<FeeSchedule | null> {
  const standIn = await readStandIn('fee-schedule.json');
  if (standIn !== null) {
    try {
      const parsed: unknown = JSON.parse(standIn);
      return isFeeSchedule(parsed) ? parsed : null;
    } catch {
      return null;
    }
  }
  try {
    const response = await fetch(FEE_SCHEDULE_URL, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(4000),
      cache: 'no-store',
    });
    if (!response.ok) return null;
    const schedule: unknown = await response.json();
    return isFeeSchedule(schedule) ? schedule : null;
  } catch (error) {
    console.warn(
      'Fee schedule unavailable:',
      error instanceof Error ? error.message : String(error)
    );
    return null;
  }
}
