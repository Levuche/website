/**
 * Levuche's seller fee in words: 5% of each sale, plus Stripe's card fee,
 * with Levuche's part given back on a refund. The owner set it on
 * 10 Dec 2026, and Buildbase's fee rule (Billing, Selling, Money) holds the
 * same 5% in development and production. Change both together.
 *
 * The owner also set the most it takes from one page in a year, $149, on
 * 29 Dec 2026. Buildbase works that out before each sale, so nothing over it
 * is ever taken, and its `feeYearlyLimit` holds the same $149 in development
 * and production. Change it there and here together.
 *
 * The worked examples on /fees still come from the fee schedule
 * (src/lib/fees.ts), so their cents always match what Buildbase charges.
 */
export const SELLER_FEE = '5%';

/** The most Levuche takes from one page in a year. */
export const SELLER_FEE_LIMIT = '$149';

/** What it takes from the rest of the year's sales once it has the limit. */
export const SELLER_FEE_AFTER = '0%';

/** What a page sells in a year before the fee reaches it: 149 at 5%. */
export const SELLER_FEE_LIMIT_SALES = '$2,980';

/** One sentence for the home page, pricing and anywhere selling is named. */
export const SELLER_FEE_LINE = `Levuche takes ${SELLER_FEE} of each sale, up to ${SELLER_FEE_LIMIT} a year from one page. After that it’s ${SELLER_FEE_AFTER} until your next year starts. Stripe’s card fee is on top.`;

/** The same, with what happens on a refund, for /fees. */
export const SELLER_FEE_WITH_REFUND = `${SELLER_FEE_LINE} If you refund a sale, Levuche gives back what it took on it, and Stripe keeps its card fee.`;

/** How the year works, for /fees. */
export const SELLER_FEE_YEAR = `Your year starts with your page’s first paid sale since the limit began. Levuche’s ${SELLER_FEE} reaches ${SELLER_FEE_LIMIT} at ${SELLER_FEE_LIMIT_SALES} of sales. On the sale that would pass it, Levuche takes only what’s left. After that its fee is ${SELLER_FEE_AFTER} until your next year starts.`;

/** Right after "5%" or "5% of the sale", mid-sentence. */
export const SELLER_FEE_UP_TO = ` (up to ${SELLER_FEE_LIMIT} a year, then ${SELLER_FEE_AFTER})`;
