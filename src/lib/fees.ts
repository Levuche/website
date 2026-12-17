/**
 * The worked examples on /fees. Every number comes from data, never from
 * this code: the fee rule is the one Buildbase rule (Billing, Selling,
 * Money), and its numbers are the owner's.
 *
 * The app owns the reads from Buildbase (its `feeRuleFor`), so the page
 * reads the schedule from the app, as /agents/tools reads the agent tools:
 * `${appUrl}/api/selling/fee-schedule`, answering a `FeeSchedule` below.
 * When the app can't answer (on 17 Dec 2026 it answered 503 on every load),
 * /fees shows one $20 example from src/lib/fee-fallback.ts instead, at the
 * owner's request, so no visitor sees an error where the examples go.
 *
 * Each row is kit's `feeSplit` and the headings are kit's labels, so the
 * website, the app and Buildbase's Money preview agree to the cent
 * (website#163). e2e/fees.spec.ts compares the rows with a golden fixture.
 */
import { FEE_SPLIT_LABELS, feeSplit } from '@levuche/kit';
import { FALLBACK_FEE_SCHEDULE } from '@/lib/fee-fallback';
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

/** The table's column headings, in order: kit's words for the four lines. */
export const FEE_COLUMNS = [
  FEE_SPLIT_LABELS.buyerPays,
  FEE_SPLIT_LABELS.fee,
  FEE_SPLIT_LABELS.stripeFee,
  FEE_SPLIT_LABELS.creatorGets,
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

/**
 * One row of the table, all in minor units, never negative: kit's
 * `feeSplit`, whose rounding matches Buildbase's Money preview. The
 * schedule's currency goes with the rule and the estimate, since kit refuses
 * a fixed part or minimum in an unnamed currency.
 */
export function splitForExample(
  amount: number,
  schedule: FeeSchedule
): FeeExample {
  const currency = schedule.currency.toLowerCase();
  const split = feeSplit(
    amount,
    currency,
    { ...schedule.rule, currency },
    { ...schedule.stripeEstimate, currency }
  );
  return {
    buyerPays: split.buyerPays,
    levucheFee: split.fee,
    stripeFee: split.stripeFee,
    youGet: split.creatorGets,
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

/** The $20 example /fees shows when the app's schedule can't be read. */
export const fallbackFeeSchedule = (): FeeSchedule => ({
  currency: FALLBACK_FEE_SCHEDULE.currency,
  rule: { ...FALLBACK_FEE_SCHEDULE.rule },
  stripeEstimate: { ...FALLBACK_FEE_SCHEDULE.stripeEstimate },
  examples: [...FALLBACK_FEE_SCHEDULE.examples],
});

/**
 * The fee schedule as the app serves it now, or null when it can't be read
 * (the page then shows `fallbackFeeSchedule()`). In the e2e tests with no token, the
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
