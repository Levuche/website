import { EXAMPLES, examplesIn } from '@levuche/ui';
import type { Example } from './types';
import { themeById } from './themes';

/*
 * The example pages: 10 categories of made-up brands, each a page layout in
 * a brand theme, plus pages of tiles and the Christmas pages. They come
 * from @levuche/ui, the one copy the app also starts pages from, so a page
 * here is always one the app can copy (website#614). Change an example in
 * ui, release it and bump @levuche/ui here. Read by the home page's
 * examples, the gallery at /examples, its category and example pages, and
 * /examples.json.
 */
export {
  EXAMPLE_CATEGORIES as CATEGORIES,
  EXAMPLES,
  exampleBySlug,
  exampleCategory as categoryById,
  examplesIn,
  mixedExamples,
  exampleSlug as slugify,
} from '@levuche/ui';

/** An example's page on this site. */
export const examplePath = (example: Pick<Example, 'category' | 'slug'>) =>
  `/examples/${example.category}/${example.slug}`;

/** Every example built with a layout, in the catalog's order. */
export const examplesWith = (layout: Example['recipe']) =>
  EXAMPLES.filter((example) => example.recipe === layout);

export { themeById };

/**
 * Examples like this one, for "More like this": the same category only
 * (website#454), up to half with the same layout, then the ones after it
 * in the list. This site's own choice, so not ui's relatedExamples, which
 * reaches into other categories.
 */
export function relatedExamples(example: Example, count = 6): Example[] {
  const all = examplesIn(example.category);
  const sameCategory = all.filter((other) => other.slug !== example.slug);
  const sameLayout = sameCategory.filter(
    (other) => other.recipe === example.recipe
  );
  const start = Math.max(
    0,
    all.findIndex((other) => other.slug === example.slug)
  );
  const picked: Example[] = sameLayout.slice(0, Math.ceil(count / 2));
  for (
    let step = 0;
    picked.length < count && step < sameCategory.length;
    step++
  ) {
    const next = sameCategory[(start + step) % sameCategory.length];
    if (next && !picked.includes(next)) picked.push(next);
  }
  return picked;
}
