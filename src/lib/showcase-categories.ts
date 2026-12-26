/**
 * The categories of /showcases: the side list's top level, each with its
 * own page at /showcases/category/<id>. A story's category is one of its
 * tags, written as the title below ("Pets and animals"); the first stories
 * carry a shorter tag instead, listed under `aliases`. No `@/` imports, so
 * its unit test (showcase-categories.test.ts) loads it with plain Node.
 */
import { filterKey, type Showcase } from './showcase-data.ts';

export interface ShowcaseCategory {
  id: string;
  title: string;
  /** Other tags that mean this category, in lower case. */
  aliases?: string[];
}

export const SHOWCASE_CATEGORIES: ShowcaseCategory[] = [
  {
    id: 'art-and-illustration',
    title: 'Art and illustration',
    aliases: ['art', 'illustration'],
  },
  { id: 'beauty', title: 'Beauty' },
  { id: 'business-and-marketing', title: 'Business and marketing' },
  { id: 'careers-and-coaching', title: 'Careers and coaching' },
  { id: 'community-and-causes', title: 'Community and causes' },
  { id: 'crafts-and-makers', title: 'Crafts and makers' },
  { id: 'digital-products', title: 'Digital products' },
  { id: 'events-and-weddings', title: 'Events and weddings' },
  { id: 'family-and-home-life', title: 'Family and home life' },
  {
    id: 'fashion-and-style',
    title: 'Fashion and style',
    aliases: ['fashion'],
  },
  {
    id: 'fitness-and-movement',
    title: 'Fitness and movement',
    aliases: ['fitness'],
  },
  { id: 'food-and-drink', title: 'Food and drink', aliases: ['food'] },
  { id: 'games-and-hobbies', title: 'Games and hobbies' },
  { id: 'garden-and-outdoors', title: 'Garden and outdoors' },
  { id: 'home-and-interiors', title: 'Home and interiors' },
  { id: 'home-services-and-trades', title: 'Home services and trades' },
  {
    id: 'local-shops-and-professionals',
    title: 'Local shops and professionals',
  },
  { id: 'money', title: 'Money', aliases: ['finance'] },
  { id: 'music', title: 'Music' },
  { id: 'pets-and-animals', title: 'Pets and animals' },
  { id: 'photography', title: 'Photography' },
  { id: 'podcasts-and-audio', title: 'Podcasts and audio' },
  { id: 'sport-and-fans', title: 'Sport and fans' },
  {
    id: 'teaching-and-learning',
    title: 'Teaching and learning',
    aliases: ['teaching'],
  },
  { id: 'tech-and-code', title: 'Tech and code', aliases: ['coding'] },
  {
    id: 'travel-and-places',
    title: 'Travel and places',
    aliases: ['travel'],
  },
  { id: 'video-and-film', title: 'Video and film' },
  { id: 'wellness-and-mind', title: 'Wellness and mind' },
  { id: 'writing-and-books', title: 'Writing and books' },
];

const BY_ID = new Map(SHOWCASE_CATEGORIES.map((one) => [one.id, one]));
const BY_TITLE = new Map(
  SHOWCASE_CATEGORIES.map((one) => [filterKey(one.title), one])
);
const BY_ALIAS = new Map(
  SHOWCASE_CATEGORIES.flatMap((one) =>
    (one.aliases ?? []).map((alias) => [alias, one] as const)
  )
);

/** Showcases a list shows at a time; the rest are on the next pages. */
export const SHOWCASES_PER_PAGE = 24;

/**
 * A category's own page is offered to search engines from this many
 * showcases: with fewer it says little that the stories don't.
 */
export const MIN_INDEXED = 3;

export const showcaseCategory = (id: string) => BY_ID.get(id) ?? null;

export const categoryPath = (id: string) => `/showcases/category/${id}`;

/** A story's category, or null: a tag that is a title wins over an alias. */
export function categoryOf(
  item: Pick<Showcase, 'tags'>
): ShowcaseCategory | null {
  const keys = item.tags.map(filterKey);
  for (const known of [BY_TITLE, BY_ALIAS])
    for (const key of keys) {
      const found = known.get(key);
      if (found) return found;
    }
  return null;
}

export interface NicheCount {
  label: string;
  key: string;
  count: number;
  /** The one story it stands for, when there is only one. */
  slug: string | null;
}

export interface CategoryCount {
  id: string;
  title: string;
  count: number;
  niches: NicheCount[];
}

/** The categories in use, in order, each with its niches from A to Z. */
export function categoryCounts(
  list: Pick<Showcase, 'tags' | 'niche' | 'slug'>[]
): CategoryCount[] {
  const found = new Map<
    string,
    { count: number; niches: Map<string, NicheCount> }
  >();
  for (const item of list) {
    const category = categoryOf(item);
    if (!category) continue;
    const entry = found.get(category.id) ?? { count: 0, niches: new Map() };
    found.set(category.id, entry);
    entry.count += 1;
    if (!item.niche) continue;
    const key = filterKey(item.niche);
    const seen = entry.niches.get(key);
    entry.niches.set(key, {
      // The first stories write their niche in small letters.
      label:
        seen?.label ?? item.niche.charAt(0).toUpperCase() + item.niche.slice(1),
      key,
      count: (seen?.count ?? 0) + 1,
      slug: seen ? null : item.slug,
    });
  }
  return SHOWCASE_CATEGORIES.flatMap(({ id, title }) => {
    const entry = found.get(id);
    if (!entry) return [];
    const niches = [...entry.niches.values()].sort((a, b) =>
      a.label.localeCompare(b.label)
    );
    return [{ id, title, count: entry.count, niches }];
  });
}

/**
 * A category page's one line, from what it holds: "3 sample Levuche pages
 * for pets and animals, such as Beekeeper, Dog groomer and Farrier. ...".
 */
export function categoryLine(category: CategoryCount): string {
  const names = category.niches.slice(0, 3).map(({ label }) => label);
  const such =
    names.length > 1
      ? `, such as ${names.slice(0, -1).join(', ')} and ${names.at(-1)}`
      : names.length
        ? `, such as ${names[0]}`
        : '';
  const pages = category.count === 1 ? 'page' : 'pages';
  return `${category.count} sample Levuche ${pages} for ${category.title.toLowerCase()}${such}. Read how each was made, open it and start with a copy.`;
}
