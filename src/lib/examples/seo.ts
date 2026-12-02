import { PUBLISHER } from '@/lib/gallery-seo';
import { absoluteUrl, site } from '@/lib/site';
import { CATEGORIES, EXAMPLES } from './index';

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
