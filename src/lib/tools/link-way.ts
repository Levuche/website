import { headOf } from './page-check.ts';
import type { ReadPage } from './read-page.ts';

/*
 * Where a link goes, for the tool that shows it: each address on the way and
 * what is at the end. Pure code, so the tests need no real link.
 */

/** The fields of the tool's form that reading a link fills in. */
export type Way = {
  /** Each address in its order, as JSON. */
  way: string;
  /** `page` when the last one opened, or why it didn't. */
  end: 'page' | 'refused' | 'unreadable';
  title: string;
};

export const wayOf = (way: readonly string[], page: ReadPage): Way => ({
  way: JSON.stringify(way.map((one) => one.slice(0, 2000))),
  end:
    'html' in page
      ? 'page'
      : page.error === 'unreadable'
        ? 'unreadable'
        : 'refused',
  title: 'html' in page ? headOf(page.html).title.slice(0, 200) : '',
});

export const readWay = (text: string): string[] => {
  try {
    const way: unknown = JSON.parse(text);
    return Array.isArray(way)
      ? way.filter((one) => typeof one === 'string')
      : [];
  } catch {
    return [];
  }
};

/** What is added to an address to follow who pressed it. */
const FOLLOWS =
  /^(utm_\w+|fbclid|gclid|gbraid|wbraid|dclid|msclkid|ttclid|twclid|igshid?|igsh|si|mc_[ce]id|mkt_tok|_hsenc|_hsmi|yclid|epik|vero_id|ref_src)$/i;

/** The same address without those, and how many there were. */
export function withoutFollowers(address: string): {
  clean: string;
  count: number;
} {
  try {
    const url = new URL(address);
    const names = [...new Set(url.searchParams.keys())].filter((name) =>
      FOLLOWS.test(name)
    );
    for (const name of names) url.searchParams.delete(name);
    return { clean: names.length ? url.href : address, count: names.length };
  } catch {
    return { clean: address, count: 0 };
  }
}
