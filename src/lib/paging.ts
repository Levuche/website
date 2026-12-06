/**
 * Long lists a page at a time (#203): docs folders, the blog index, blog
 * folders and search. `?page=N`, 20 a page, with numbered links drawn on the
 * server, so paging works with no scripts.
 *
 * Page 1 has no `?page`; `?page=1` sends you to the bare address. A page past
 * the end, or a `?page` that isn't a whole number from 2 up, is not found.
 *
 * Keep this file free of `@/` imports and Node-only APIs, so `node --test`
 * runs it (paging.test.ts).
 */

/** How many entries a page shows. */
export const PAGE_SIZE = 20;

/** What `?page=` asks for. */
export type PageAsk =
  | { kind: 'page'; page: number }
  /** `?page=1`: the bare address is page 1. */
  | { kind: 'first' }
  /** Anything else that isn't a page. */
  | { kind: 'bad' };

/** Reads `?page=`: missing is page 1, `2` and up a page, the rest bad. */
export function readPage(value: string | string[] | undefined): PageAsk {
  if (value === undefined) return { kind: 'page', page: 1 };
  const raw = Array.isArray(value) ? value[0] : value;
  if (raw === '1') return { kind: 'first' };
  if (!/^[1-9]\d{0,5}$/.test(raw ?? '')) return { kind: 'bad' };
  return { kind: 'page', page: Number(raw) };
}

export interface Paged<T> {
  items: T[];
  page: number;
  /** How many pages in all, at least 1. */
  pages: number;
  total: number;
}

/** One page of `items`, or null when `page` is past the end. */
export function pageOf<T>(
  items: readonly T[],
  page: number,
  size = PAGE_SIZE
): Paged<T> | null {
  const pages = Math.max(1, Math.ceil(items.length / size));
  if (page < 1 || page > pages) return null;
  return {
    items: items.slice((page - 1) * size, page * size),
    page,
    pages,
    total: items.length,
  };
}

/**
 * The address of page `page` of `path`, keeping the other query words (a
 * search's `q`, `tag` and `in`) in a fixed order. Page 1 has no `page`.
 */
export function pageHref(
  path: string,
  page: number,
  query: Record<string, string | undefined> = {}
): string {
  const params = new URLSearchParams();
  for (const name of Object.keys(query).sort()) {
    const value = query[name];
    if (name !== 'page' && value) params.set(name, value);
  }
  if (page > 1) params.set('page', String(page));
  const search = params.toString();
  return search ? `${path}?${search}` : path;
}

/**
 * The page numbers a pager shows: the first, the last, and the current one
 * with one either side; null marks a gap.
 */
export function pageNumbers(page: number, pages: number): (number | null)[] {
  const wanted = new Set([1, pages, page - 1, page, page + 1]);
  const shown = [...wanted]
    .filter((n) => n >= 1 && n <= pages)
    .sort((a, b) => a - b);
  const out: (number | null)[] = [];
  for (const n of shown) {
    const last = out[out.length - 1];
    if (typeof last === 'number' && n - last === 2) out.push(n - 1);
    else if (typeof last === 'number' && n - last > 2) out.push(null);
    out.push(n);
  }
  return out;
}

/** A title for page 2 and on: "Guides · Docs · Page 2". */
export function pagedTitle(title: string, page: number): string {
  return page > 1 ? `${title} · Page ${page}` : title;
}
