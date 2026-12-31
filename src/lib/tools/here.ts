import { headers } from 'next/headers';
import { pageOnce } from '@/lib/billing';
import { CURRENCY_HEADER, knownCurrency } from '@/lib/currency';
import { pricesHere } from '@/lib/prices-here';
import type { Once } from '@/lib/tools/calculator';
import { amountIn, toolCurrency } from '@/lib/tools/money';

/** Said when Buildbase can't be asked for the price. */
const DOLLARS: Once = { amount: 9, text: '$9', currency: 'usd' };

/**
 * What a tools page needs to know about its visitor: the currency its sums
 * start in, and what one Levuche page costs them. Each currency has a kept
 * copy of the page (src/lib/currency.ts, showsPrices).
 */
export async function toolsHere() {
  const [{ addOns, currency }, asked] = await Promise.all([
    pricesHere(),
    headers(),
  ]);
  // In a currency the tools can count in, for "monthly or pay once".
  const counted = toolCurrency(currency);
  const text = pageOnce(addOns, counted);
  const once: Once = text
    ? { amount: amountIn(text), text, currency: counted }
    : DOLLARS;
  return {
    /** Theirs, on sale or not: what they sell is in it either way. */
    currency: toolCurrency(knownCurrency(asked.get(CURRENCY_HEADER))),
    /** "$9", or empty when it isn't known. */
    price: pageOnce(addOns, currency),
    once,
  };
}
