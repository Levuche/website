/*
 * Money in the free tools (/tools). What is worked out here is what the
 * visitor makes or sells, so it is in the currency they pick, not in the one
 * Levuche's own price shows in (src/lib/currency.ts). No other imports, so
 * the tests and the browser share it.
 */

/** What a tool can work in, with the sign before an amount. */
export const TOOL_CURRENCIES = {
  usd: { sign: '$', name: 'US dollar' },
  eur: { sign: '€', name: 'Euro' },
  gbp: { sign: '£', name: 'Pound' },
  inr: { sign: '₹', name: 'Rupee' },
  cad: { sign: '$', name: 'Canadian dollar' },
  aud: { sign: '$', name: 'Australian dollar' },
} as const;

export type ToolCurrency = keyof typeof TOOL_CURRENCIES;

/** The visitor's own currency where the tools have it, else US dollars. */
export const toolCurrency = (currency: string): ToolCurrency =>
  Object.hasOwn(TOOL_CURRENCIES, currency) ? (currency as ToolCurrency) : 'usd';

/** More than this is a slip of the finger. */
const MOST = 1e9;

/**
 * The number in what someone typed: "1,284.50", "2,5", "₹ 450". Nothing,
 * letters and less than zero all count as 0, so a sum never breaks.
 */
export function amountIn(text: string): number {
  const digits = text.replace(/[^\d.,-]/g, '');
  // "2,5" is two and a half in much of Europe. "1,284" is a thousand.
  const plain = /^\d*,\d{1,2}$/.test(digits)
    ? digits.replace(',', '.')
    : digits.replace(/,/g, '');
  const number = Number.parseFloat(plain);
  return number > 0 ? Math.min(number, MOST) : 0;
}

/** To the cent, a half going up, whatever binary made of it. */
export const cents = (amount: number): number =>
  Math.round((amount + Number.EPSILON) * 100) / 100;

/** Up to the next `step`: 67.8 is 68, and 68.00000001 still is. */
export const upTo = (amount: number, step = 1): number =>
  Math.ceil(cents(amount) / step) * step;

/** From here an amount is written short, or it runs out of its box. */
const LONG = 1e8;
const short = { notation: 'compact', maximumFractionDigits: 2 } as const;

/** "$68", "$5.67", "₹1,28,400", "$1.52B": no cents on a whole amount. */
export function writeMoney(amount: number, currency: ToolCurrency): string {
  const exact = cents(amount);
  const digits = Number.isInteger(exact) ? 0 : 2;
  const text = exact.toLocaleString(
    currency === 'inr' ? 'en-IN' : 'en-US',
    exact < LONG
      ? { minimumFractionDigits: digits, maximumFractionDigits: digits }
      : short
  );
  return TOOL_CURRENCIES[currency].sign + text;
}

/** "2.5", "1,200": a number that isn't money. */
export const writeNumber = (value: number): string =>
  value.toLocaleString(
    'en-US',
    value < LONG ? { maximumFractionDigits: 2 } : short
  );
