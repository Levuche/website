'use client';

import { useMemo } from 'react';
import type { SideGroup } from '@/components/side-list';
import { EXAMPLES } from '@/lib/examples';
import { exampleCardWhenDrawn } from '@/lib/examples/cards';
import { newestFirst } from '@/lib/examples/newest';
import { ExamplesBrowser } from './examples-browser';

/**
 * Every example at /examples, the newest first, 24 at a time. The cards are
 * worked out in the browser, from the catalog's code: as data in the page,
 * they would make it many times heavier. A category's page passes its own
 * few to ExamplesBrowser instead.
 */
export function ExamplesGallery({ groups }: { groups: SideGroup[] }) {
  const examples = useMemo(
    () => newestFirst(EXAMPLES).map(exampleCardWhenDrawn),
    []
  );
  return (
    <ExamplesBrowser
      examples={examples}
      groups={groups}
      total={examples.length}
      from="gallery"
      perPage={24}
      headingLevel={2}
    />
  );
}
