/**
 * Levuche's seller fee in words: 5% of each sale, plus Stripe's card fee,
 * with Levuche's part given back on a refund. The owner set it on
 * 10 Dec 2026, and Buildbase's fee rule (Billing, Selling, Money) holds the
 * same 5% in development and production. Change both together.
 *
 * The worked examples on /fees still come from the fee schedule
 * (src/lib/fees.ts), so their cents always match what Buildbase charges.
 */
export const SELLER_FEE = '5%';

/** One sentence for the home page, pricing and anywhere selling is named. */
export const SELLER_FEE_LINE = `Levuche takes ${SELLER_FEE} of each sale, plus Stripe’s card fee.`;

/** The same, with what happens on a refund, for /fees. */
export const SELLER_FEE_WITH_REFUND = `${SELLER_FEE_LINE} If you refund a sale, Levuche gives back its ${SELLER_FEE}, and Stripe keeps its card fee.`;
