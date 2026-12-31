import { galleryEntry } from '@/lib/gallery';
import { fitSentences, PUBLISHER } from '@/lib/gallery-seo';
import { absoluteUrl, site } from '@/lib/site';
import { CATEGORY_WORDS } from './category-words';
import {
  CATEGORIES,
  EXAMPLES,
  examplePath,
  examplesIn,
  examplesWith,
} from './index';
import { layoutPath, LAYOUT_WORDS } from './layout-words';
import { newestFirst } from './newest';
import { RECIPES } from './recipes';
import { themeById } from './themes';
import type { CategoryContent, Example, RecipeId } from './types';

/*
 * What search engines and AI tools read about the example pages: the
 * gallery's description and its structured data (schema.org).
 */

export const EXAMPLES_DESCRIPTION = fitSentences([
  `${EXAMPLES.length} example link in bio pages for creators, in ${CATEGORIES.length} categories from food and fitness to music and coaching.`,
  'See how each is built, then make yours.',
]);

/**
 * How long a title may be before " | Levuche" is added, so the whole title
 * fits in a search result (about 60 characters, website#508).
 */
export const TITLE_MAX = 60 - ` | ${site.name}`.length;

/** The first title that fits in TITLE_MAX, else the shortest. */
function fitTitle(...titles: string[]): string {
  return (
    titles.find((title) => title.length <= TITLE_MAX) ??
    titles.reduce((a, b) => (b.length < a.length ? b : a))
  );
}

/** The gallery at /examples: a collection of its categories' pages. */
export function examplesJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': absoluteUrl('/examples'),
        url: absoluteUrl('/examples'),
        name: 'Link in bio examples',
        description: EXAMPLES_DESCRIPTION,
        image: absoluteUrl('/og/examples.png'),
        inLanguage: 'en',
        isPartOf: {
          '@type': 'WebSite',
          name: site.name,
          url: absoluteUrl('/'),
        },
        publisher: PUBLISHER,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: CATEGORIES.length,
          itemListElement: CATEGORIES.map((category, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: `${category.title} example pages`,
            description: category.summary,
            url: absoluteUrl(`/examples/${category.id}`),
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: site.name,
            item: absoluteUrl('/'),
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: 'Example pages',
            item: absoluteUrl('/examples'),
          },
        ],
      },
    ],
  };
}

/** A category's page title and description. */
export function categoryMeta(category: CategoryContent) {
  const count = examplesIn(category.id).length;
  // The words people search for (website#447), else the category's own.
  const heading =
    CATEGORY_WORDS[category.id]?.heading ??
    `${category.title} link in bio templates`;
  return {
    title: fitTitle(heading, `${category.title} examples`),
    heading,
    // Whole sentences up to about 155 characters (website#508).
    description: fitSentences([
      `${count} link in bio templates for ${category.people}.`,
      category.summary,
      'See the layout, theme and sections of each, then build yours with Levuche.',
    ]),
  };
}

/** A category's page: breadcrumbs and the list of its examples. */
export function categoryJsonLd(category: CategoryContent) {
  const meta = categoryMeta(category);
  const url = absoluteUrl(`/examples/${category.id}`);
  const examples = newestFirst(examplesIn(category.id));
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': url,
        url,
        name: meta.heading,
        description: meta.description,
        image: absoluteUrl(`/og/examples-${category.id}.png`),
        inLanguage: 'en',
        isPartOf: { '@id': absoluteUrl('/examples') },
        publisher: PUBLISHER,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: examples.length,
          itemListElement: examples.map((example, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: example.name,
            url: absoluteUrl(examplePath(example)),
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Example pages',
            item: absoluteUrl('/examples'),
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: category.title,
            item: url,
          },
        ],
      },
    ],
  };
}

/** A layout's page title, heading and description. */
export function layoutMeta(id: RecipeId) {
  const layout = RECIPES[id];
  const words = LAYOUT_WORDS[id];
  const count = examplesWith(id).length;
  const heading = words?.heading ?? `${layout.name} link in bio templates`;
  return {
    title: fitTitle(heading, `${layout.name} templates`),
    heading,
    description: fitSentences([
      `${count} link in bio templates with the ${layout.name} layout.`,
      layout.summary,
      'See why it works, open one, then build yours with Levuche.',
    ]),
  };
}

/** A layout's page: breadcrumbs and the list of the examples that use it. */
export function layoutJsonLd(id: RecipeId) {
  const layout = RECIPES[id];
  const meta = layoutMeta(id);
  const url = absoluteUrl(layoutPath(id));
  const examples = newestFirst(examplesWith(id));
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': url,
        url,
        name: meta.heading,
        description: meta.description,
        image: absoluteUrl('/og/examples.png'),
        inLanguage: 'en',
        isPartOf: { '@id': absoluteUrl('/examples') },
        publisher: PUBLISHER,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: examples.length,
          itemListElement: examples.map((example, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: example.name,
            url: absoluteUrl(examplePath(example)),
          })),
        },
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Example pages',
            item: absoluteUrl('/examples'),
          },
          { '@type': 'ListItem', position: 2, name: layout.name, item: url },
        ],
      },
    ],
  };
}

/** An example's own share picture, made by scripts/share-images/examples.py. */
export const exampleImage = (example: Pick<Example, 'category' | 'slug'>) =>
  `/og/examples/${example.category}/${example.slug}.png`;

/** What that picture shows: the page's name and its first sections. */
export function exampleImageAlt(example: Example): string {
  const names = [
    ...new Set(
      example.blocks.map(
        ({ type }) => galleryEntry(type)?.name.toLowerCase() ?? type
      )
    ),
  ].slice(0, 4);
  return `${example.name} link in bio page, drawn on a phone: ${names.join(', ')}`;
}

/** An example's page title and description. */
export function exampleMeta(example: Example, category: CategoryContent) {
  const theme = themeById(example.theme);
  const layout = RECIPES[example.recipe].name;
  return {
    // The category keeps its own capitals (DJs, AI) (website#451). The
    // example's name comes first; the category goes when the whole title
    // wouldn't fit a search result (website#508).
    title: fitTitle(
      `${example.name}: ${category.title} link in bio example`,
      `${example.name}: link in bio example`,
      example.name
    ),
    // The longest second sentence that fits, so a short tagline is never
    // all that search shows.
    description: [
      `An example ${layout.toLowerCase()} page for ${category.people}, in the ${theme.name} theme.`,
      `An example link in bio page with the ${layout} layout, in the ${theme.name} theme.`,
      'An example link in bio page made with Levuche.',
    ]
      .map((more) => fitSentences([example.tagline, more]))
      .reduce((a, b) => (a === example.tagline ? b : a)),
  };
}

/** An example's page: the example as a creative work, and breadcrumbs. */
export function exampleJsonLd(example: Example, category: CategoryContent) {
  const meta = exampleMeta(example, category);
  const url = absoluteUrl(examplePath(example));
  const categoryUrl = absoluteUrl(`/examples/${category.id}`);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CreativeWork',
        '@id': url,
        url,
        name: example.name,
        headline: meta.title,
        description: meta.description,
        genre: category.title,
        inLanguage: 'en',
        image: {
          '@type': 'ImageObject',
          url: absoluteUrl(exampleImage(example)),
          caption: exampleImageAlt(example),
          width: 1200,
          height: 630,
        },
        isPartOf: { '@type': 'CollectionPage', '@id': categoryUrl },
        about: { '@type': 'Thing', name: category.title },
        audience: { '@type': 'Audience', audienceType: category.people },
        publisher: PUBLISHER,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Example pages',
            item: absoluteUrl('/examples'),
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: category.title,
            item: categoryUrl,
          },
          { '@type': 'ListItem', position: 3, name: example.name, item: url },
        ],
      },
    ],
  };
}
