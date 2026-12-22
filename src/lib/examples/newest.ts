import { sortNewestFirst } from './added';
import { CATEGORIES, slugify } from './index';
import type { Example } from './types';

/** The pages the gallery opened with: the first 20 brands of each category. */
const OPENING = new Set(
  CATEGORIES.flatMap((category) =>
    category.brands
      .slice(0, 20)
      .map(([name]) => `${category.id}/${slugify(name)}`)
  )
);

/**
 * `examples` in the order the gallery shows them: the newest first
 * (added.ts). For showing only: EXAMPLES keeps the catalog's order, which
 * the home page's picks and "More like this" read.
 */
export const newestFirst = (examples: readonly Example[]): Example[] =>
  sortNewestFirst(examples, OPENING);
