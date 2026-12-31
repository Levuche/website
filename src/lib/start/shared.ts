import { fromSaved } from '../home/saved.ts';
import type { Demo } from '../home/demo.ts';

/*
 * A page on a private link: what is kept, for how long, and who may change
 * it. The page is the text the browser tab keeps (../home/saved.ts), so it is
 * read back just as strictly. Where it is kept is shelf.ts.
 */

/** How long a private link works, in days. The words on /start say 30. */
export const LINK_DAYS = 30;

/** The longest page that is kept, with its photo. */
export const MOST_PAGE = 170_000;

/** No capitals, since the site sends those to small letters. */
const LETTERS = 'abcdefghijkmnpqrstuvwxyz23456789';
const LONG = 20;

/** A name nobody can guess: 100 random bits. */
export function newName(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(LONG));
  return Array.from(bytes, (byte) => LETTERS[byte & 31]).join('');
}

export const isName = (value: unknown): value is string =>
  typeof value === 'string' &&
  new RegExp(`^[${LETTERS}]{${LONG}}$`).test(value);

export const seePath = (id: string) => `/see/${id}`;

/** The key's print: the key itself stays with who made the page. */
export async function printOf(key: string): Promise<string> {
  const bytes = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(key)
  );
  return Array.from(new Uint8Array(bytes), (byte) =>
    byte.toString(16).padStart(2, '0')
  ).join('');
}

export type Kept = {
  v: 1;
  /** As ../home/saved.ts writes it. */
  page: string;
  /** Which /start it was made on: "gu", or "" outside India. */
  language: string;
  /** printOf the key that may change it or take it down. */
  print: string;
};

export function readKept(text: string | null): Kept | null {
  if (!text) return null;
  try {
    const kept = JSON.parse(text) as Partial<Kept>;
    return kept.v === 1 &&
      typeof kept.page === 'string' &&
      typeof kept.language === 'string' &&
      typeof kept.print === 'string'
      ? (kept as Kept)
      : null;
  } catch {
    return null;
  }
}

/** A page that can be drawn, or null. Whoever it starts from must be met. */
export const pageIn = (page: string): Promise<Demo | null> => fromSaved(page);
