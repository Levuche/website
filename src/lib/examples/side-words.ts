import type { SideWords } from '@/components/side-list';

/*
 * The words of the examples' side list, apart from side.ts so the browser
 * gets them without the catalog.
 */

/** The id of the group that holds the layouts. */
export const LAYOUTS = 'layouts';

export const EXAMPLE_WORDS: SideWords = {
  groups: 'Categories',
  items: 'Pages',
  all: 'All examples',
  find: 'Find a category or layout',
  none: 'No category or layout has that name yet.',
};
