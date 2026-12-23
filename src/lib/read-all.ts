/**
 * Buildbase lists come a page at a time. `readAllPages` asks for page 1, 2,
 * 3 and so on while the platform says there is a next page, and returns
 * every entry in the order the pages came in (website#202). Before this the
 * site read one page of 100, so a 101st doc or post was silently missing
 * from the nav, folder pages, search, the sitemap and the llms files.
 *
 * `readPage` returns null when a read fails (`read` in content.ts has
 * already logged why). A failed first page gives null, so the caller keeps
 * its "nothing to show" path; a failed later page keeps the pages already
 * read, since a short list is better than none.
 */

/** The part of Buildbase's `Paginated` envelope this needs. */
export interface ListPage<T> {
  docs: T[];
  hasNextPage: boolean;
}

/** Entries asked for per page. The org API allows up to 500. */
export const PAGE_SIZE = 100;

/** A ceiling, so a server that always says "more" can't loop forever. */
export const MAX_PAGES = 50;

export async function readAllPages<T>(
  readPage: (page: number) => Promise<ListPage<T> | null>,
  maxPages: number = MAX_PAGES
): Promise<T[] | null> {
  const all: T[] = [];
  for (let page = 1; page <= maxPages; page += 1) {
    const result = await readPage(page);
    if (!result) return page === 1 ? null : all;
    all.push(...(result.docs ?? []));
    if (!result.hasNextPage || (result.docs ?? []).length === 0) break;
  }
  return all;
}

/**
 * Reads the folder tree and one page at the same time, rather than the page
 * after the tree. `readItem` gets the tree as a promise, for the page whose
 * own lookup finds nothing.
 */
export async function readTogether<Tree, Item>(
  readTree: () => Promise<Tree>,
  readItem: (tree: Promise<Tree>) => Promise<Item>
): Promise<[Tree, Item]> {
  const tree = readTree();
  return Promise.all([tree, readItem(tree)]);
}
