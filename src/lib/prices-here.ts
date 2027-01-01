import { headers } from 'next/headers';
import { cache } from 'react';
import { getAddOns, soldOrSample } from '@/lib/billing';
import {
  CURRENCY_HEADER,
  currencyOnSale,
  knownCurrency,
  wordsIn,
} from '@/lib/currency';

/**
 * The add-ons on sale, the currency this visitor sees them in, and `words`,
 * which fills our prices into copy in it. Asked once a request.
 *
 * Only for a page listed in currency.ts's `showsPrices`: its kept copy has the
 * currency in its key, and the Workers put the visitor's on the request.
 * Dollars on a run without them, such as `next start`.
 */
export const pricesHere = cache(async () => {
  const [addOns, asked] = await Promise.all([getAddOns(), headers()]);
  const currency = currencyOnSale(
    addOns,
    knownCurrency(asked.get(CURRENCY_HEADER))
  );
  return {
    addOns,
    currency,
    words: (text: string) => wordsIn(text, soldOrSample(addOns), currency),
  };
});
