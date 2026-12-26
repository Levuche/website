import { absoluteUrl, site } from '@/lib/site';
import type { Showcase } from '@/lib/showcase-data';

/**
 * Structured data for a list of showcases (/showcases and each category):
 * the page, the stories on it in order, and, for a category, the way back.
 */
export function showcaseListJsonLd({
  path,
  name,
  description,
  items,
  first,
  total,
  category,
}: {
  /** The page's own address, `?page=` included. */
  path: string;
  name: string;
  description: string;
  items: Showcase[];
  /** The first story's place in the whole list, from 1. */
  first: number;
  total: number;
  category?: { title: string; path: string };
}) {
  const url = absoluteUrl(path);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        '@id': url,
        url,
        name,
        description,
        inLanguage: 'en',
        ...(category ? { isPartOf: { '@id': absoluteUrl('/showcases') } } : {}),
        publisher: {
          '@type': 'Organization',
          name: site.name,
          url: absoluteUrl('/'),
        },
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: total,
          itemListElement: items.map((item, i) => ({
            '@type': 'ListItem',
            position: first + i,
            name: item.title,
            url: absoluteUrl(`/showcases/${item.slug}`),
          })),
        },
      },
      ...(category
        ? [
            {
              '@type': 'BreadcrumbList',
              itemListElement: [
                {
                  '@type': 'ListItem',
                  position: 1,
                  name: 'Showcases',
                  item: absoluteUrl('/showcases'),
                },
                {
                  '@type': 'ListItem',
                  position: 2,
                  name: category.title,
                  item: absoluteUrl(category.path),
                },
              ],
            },
          ]
        : []),
    ],
  };
}
