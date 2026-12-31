/**
 * How many countries a seller can be in: the ones Stripe can pay and the
 * owner allows. The list itself is the answer to "Where can I sell from?" on
 * /pricing (Buildbase, `pricing-faq`), which every line here links to. When it
 * changes there, change this number too.
 */
export const SELLER_COUNTRIES = 38;

/** After "You can sell if you’re in one of the". */
export const SELLER_COUNTRIES_LINK = `${SELLER_COUNTRIES} countries on our pricing page`;

/**
 * For someone in India, which isn't one of them: at the end of the home
 * page's sale story, in place of the line above.
 */
export const NOT_IN_INDIA_YET =
  'Selling on Levuche isn’t open in India yet. Your page can still show your photos, prices and timings, with a WhatsApp button so people can order from you directly.';
