/**
 * Levuche's seller fee in words: 5% of each sale, plus Stripe's card fee,
 * with Levuche's part given back on a refund. The owner set it on
 * 10 Dec 2026, and Buildbase's fee rule (Billing, Selling, Money) holds the
 * same 5% in development and production. Change both together.
 *
 * The owner also set the most it takes from one page in a year, $149, on
 * 29 Dec 2026. Buildbase works that out before each sale, so nothing over it
 * is ever taken, and its `feeYearlyLimit` holds the same $149. These words
 * say it only where NEXT_PUBLIC_SELLER_FEE_LIMIT is `on`
 * (.github/workflows/deploy.yml): the test site now, and levuche.com from
 * the day it's turned on in Buildbase for production, never before.
 *
 * The worked examples on /fees still come from the fee schedule
 * (src/lib/fees.ts), so their cents always match what Buildbase charges.
 */
export const SELLER_FEE = '5%';

/** The most Levuche takes from one page in a year. */
export const SELLER_FEE_LIMIT = '$149';

/** What a page sells in a year before the fee reaches it: 149 at 5%. */
export const SELLER_FEE_LIMIT_SALES = '$2,980';

/** The fee's sentences, with or without the yearly limit. */
export function sellerFeeWords(limited: boolean) {
  if (!limited) {
    const line = `Levuche takes ${SELLER_FEE} of each sale, plus Stripe’s card fee.`;
    return {
      line,
      withRefund: `${line} If you refund a sale, Levuche gives back its ${SELLER_FEE}, and Stripe keeps its card fee.`,
      year: null,
      upTo: '',
    };
  }
  const line = `Levuche takes ${SELLER_FEE} of each sale, never more than ${SELLER_FEE_LIMIT} a year from one page. Stripe’s card fee is on top.`;
  return {
    line,
    withRefund: `${line} If you refund a sale, Levuche gives back what it took on it, and Stripe keeps its card fee.`,
    year: `Your year starts with your page’s first sale. Levuche’s ${SELLER_FEE} reaches ${SELLER_FEE_LIMIT} at ${SELLER_FEE_LIMIT_SALES} of sales. On the sale that would pass it, Levuche takes only what’s left, and after that nothing until your next year.`,
    upTo: ` (at most ${SELLER_FEE_LIMIT} a year)`,
  };
}

const WORDS = sellerFeeWords(process.env.NEXT_PUBLIC_SELLER_FEE_LIMIT === 'on');

/** One sentence for the home page, pricing and anywhere selling is named. */
export const SELLER_FEE_LINE = WORDS.line;

/** The same, with what happens on a refund, for /fees. */
export const SELLER_FEE_WITH_REFUND = WORDS.withRefund;

/** How the year works, for /fees; null with no limit. */
export const SELLER_FEE_YEAR = WORDS.year;

/** Right after "5%" or "5% of the sale", mid-sentence; empty with no limit. */
export const SELLER_FEE_UP_TO = WORDS.upTo;
