import { PUBLISHER } from '@/lib/gallery-seo';
import { absoluteUrl, site } from '@/lib/site';
import { CATEGORIES, EXAMPLES, examplePath, examplesIn } from './index';
import { RECIPES } from './recipes';
import { themeById } from './themes';
import type { CategoryContent, Example } from './types';

/*
 * What search engines and AI tools read about the example pages: the
 * gallery's description and its structured data (schema.org).
 */

export const EXAMPLES_DESCRIPTION = `${EXAMPLES.length} example link in bio pages for creators, in ${CATEGORIES.length} categories: food, fitness, music, art, beauty, coaching and more. See each one's layout, theme and sections, then build yours with Levuche.`;

/** The gallery at /examples: a collection of its categories' pages. */
export function examplesJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': absoluteUrl('/examples'),
        url: absoluteUrl('/examples'),
        name: 'Example pages',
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
  return {
    title: `${category.title} link in bio examples`,
    heading: `Link in bio pages for ${category.people}`,
    description: `${count} example pages for ${category.people}. ${category.summary} See the layout, theme and sections of each, then build yours with Levuche.`,
  };
}

/** A category's page: breadcrumbs and the list of its examples. */
export function categoryJsonLd(category: CategoryContent) {
  const meta = categoryMeta(category);
  const url = absoluteUrl(`/examples/${category.id}`);
  const examples = examplesIn(category.id);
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

/** An example's page title and description. */
export function exampleMeta(example: Example, category: CategoryContent) {
  const theme = themeById(example.theme);
  const layout = RECIPES[example.recipe].name;
  return {
    // The category keeps its own capitals (DJs, AI) (website#451).
    title: `${example.name}: ${category.title} link in bio example`,
    description: `${example.tagline} An example ${layout.toLowerCase()} page for ${category.people}, in the ${theme.name} theme, built from Levuche sections.`,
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
        image: absoluteUrl(`/og/examples-${category.id}.png`),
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
