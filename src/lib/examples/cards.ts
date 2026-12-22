import type { SiteTheme } from '@levuche/ui';
import { galleryEntry } from '@/lib/gallery';
import type { Goal } from '@/lib/gallery-guide';
import { categoryById, examplePath } from './index';
import { RECIPES } from './recipes';
import { siteThemeOf, themeById } from './themes';
import type {
  CategoryId,
  Example,
  ExampleBlock,
  ExampleGrid,
  RecipeId,
} from './types';

/**
 * What a page needs to show one example (its card or its preview), worked
 * out on the server: the drawn theme and the names, so the browser gets
 * plain data and none of the catalog's code.
 */
export type ExampleCardData = {
  slug: string;
  name: string;
  tagline: string;
  category: CategoryId;
  /** The category's name ("Food & drink"). */
  categoryTitle: string;
  recipe: RecipeId;
  /** The layout's name ("Shop"). */
  layout: string;
  themeId: string;
  /** The theme's name ("Saffron"). */
  themeName: string;
  scheme: 'light' | 'dark';
  goals: Goal[];
  /** Its sections' names, in order, each once ("Profile", "Links"). */
  sections: string[];
  href: string;
  theme: SiteTheme;
  blocks: ExampleBlock[];
  /** Set on a page of tiles: each section's place on each screen. */
  grid?: ExampleGrid;
};

/** An example picture in ui's examples, as `/examples/food-1.jpg`. */
const PICTURE = /^\/examples\/([a-z]+-(?:\d|avatar))\.jpg$/;

/**
 * `blocks` with each example picture drawn from its WebP copy beside it in
 * public/examples (about 440 KB for all 50 where the JPEGs are 1.1 MB). ui
 * names the JPEGs, which the app and other sites read; this site serves
 * both, so its own pages take the lighter one.
 */
export function lighterPictures(
  blocks: readonly ExampleBlock[]
): ExampleBlock[] {
  const swap = (value: unknown): unknown => {
    if (typeof value === 'string')
      return value.replace(PICTURE, '/examples/$1.webp');
    if (Array.isArray(value)) return value.map(swap);
    if (typeof value === 'object' && value !== null)
      return Object.fromEntries(
        Object.entries(value).map(([key, item]) => [key, swap(item)])
      );
    return value;
  };
  return blocks.map((block) => ({
    type: block.type,
    props: swap(block.props) as Record<string, unknown>,
  }));
}

export function exampleCard(example: Example): ExampleCardData {
  const theme = themeById(example.theme);
  return {
    slug: example.slug,
    name: example.name,
    tagline: example.tagline,
    category: example.category,
    categoryTitle: categoryById(example.category)?.title ?? example.category,
    recipe: example.recipe,
    layout: RECIPES[example.recipe].name,
    themeId: theme.id,
    themeName: theme.name,
    scheme: theme.scheme,
    goals: example.goals,
    sections: [
      ...new Set(
        example.blocks.map(
          (block) => galleryEntry(block.type)?.name ?? block.type
        )
      ),
    ],
    href: examplePath(example),
    theme: siteThemeOf(theme),
    blocks: lighterPictures(example.blocks),
    ...(example.grid ? { grid: example.grid } : {}),
  };
}
