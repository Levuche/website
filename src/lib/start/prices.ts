import { line, MOST_ITEMS, type Item } from './own.ts';

/*
 * "Thali 120, half thali 80" as a list with prices, read right in the
 * browser. Anything it can't split goes to the reader on the server
 * (ask-ai.ts), which knows more than commas.
 */

/** ₹, Rs, Rs., INR, $, £, € and the words some people write after a price. */
const SIGN = '(?:₹|\\$|£|€|rs\\.?|inr|રૂ\\.?|रु\\.?|रू\\.?|৳|টাকা|ரூ\\.?)';
const AMOUNT =
  '(\\d{1,3}(?:,\\d{2,3})+(?:\\.\\d{1,2})?|\\d{1,7}(?:\\.\\d{1,2})?)';
const PRICED = new RegExp(
  `^(.*?)[\\s:=\\-–—]*(${SIGN})?\\s*${AMOUNT}\\s*(${SIGN})?\\s*(?:/-|\\/-|only)?$`,
  'iu'
);

/** Digits of Indian scripts, as everyone's keyboards write them. */
export const plainDigits = (text: string) =>
  text.replace(/\p{Nd}/gu, (digit) => {
    const code = digit.codePointAt(0)!;
    let zero = code;
    while (/\p{Nd}/u.test(String.fromCodePoint(zero - 1)) && code - zero < 9)
      zero--;
    return code < 128 ? digit : String(code - zero);
  });

/** "1800" in the money of the page: ₹1,800, as the other prices stand. */
export const priced = (amount: string, money: string) =>
  `${money}${amount.replace(/^\d{4,}/, (whole) =>
    Number(whole).toLocaleString(money === '₹' ? 'en-IN' : 'en-US')
  )}`;

export type Read = {
  items: Item[];
  /** Whether every part had a price, so nobody better needs to look. */
  sure: boolean;
};

export function readLine(typed: string, money: string): Read {
  const parts = plainDigits(typed)
    // A comma in 1,500 is part of the number.
    .split(
      /[;\n•|]+|,(?!\d{2,3}(?:\D|$))|,(?=\s)|(?:\s+(?:and|&)\s+)(?=\D*\d)/iu
    )
    .map((part) => part.trim())
    .filter(Boolean)
    .slice(0, MOST_ITEMS);
  let sure = parts.length > 0;
  const items = parts.flatMap((part): Item[] => {
    const found = PRICED.exec(part);
    const title = line(
      (found?.[1] ?? part).replace(/\s+(?:for|at|is|@)$/i, ''),
      60
    ).replace(/^\p{Ll}/u, (letter) => letter.toUpperCase());
    if (!found || !title) sure = false;
    if (!title) return [];
    const [, , before, amount, after] = found ?? [];
    const sign = [before, after].find((one) => one && /^[$£€]$/.test(one));
    return [
      { title, text: '', price: found ? priced(amount, sign ?? money) : '' },
    ];
  });
  return { items, sure };
}
