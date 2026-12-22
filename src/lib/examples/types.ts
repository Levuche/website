import type { Example } from '@levuche/ui';

/*
 * The example pages' types, from @levuche/ui: the one copy of the example
 * pages, which the app also starts pages from (website#614). These names
 * are the ones this site's code has always used.
 */
export type {
  Example,
  ExampleBlock,
  ExampleCategory as CategoryContent,
  ExampleCategoryId as CategoryId,
  ExampleLayoutId as RecipeId,
  ExampleSocial as Social,
} from '@levuche/ui';

/** Where each section of a page of tiles sits, on each screen. */
export type ExampleGrid = NonNullable<Example['grid']>;
/** Where a section sits on the 10-column grid: columns and rows from 0. */
export type ExamplePlace = ExampleGrid[keyof ExampleGrid][number];
