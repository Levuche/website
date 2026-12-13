'use client';

import {
  blockGridSize,
  blockInfo,
  CreatorTheme,
  PreviewMode,
  SiteGrid,
  SitePage,
} from '@levuche/ui';
import { drawBlock, useInBrowser } from '@/components/gallery/draw-block';
import type { ExampleCardData } from '@/lib/examples/cards';
import type { ExamplePlace } from '@/lib/examples/types';
import { cn } from '@/lib/utils';

/*
 * An example page drawn whole, as a visitor would see it on a creator's
 * page: its theme, background and every section, in preview so links and
 * players don't leave the site. Drawn in the browser only, as the gallery's
 * previews are (see useInBrowser); the page around it says in its own HTML
 * what the example is made of, for search and AI tools.
 */

/** A grid arrangement from an example's places, in the order of its sections. */
const placed = (places: ExamplePlace[]) =>
  places.map((place, index) => ({ i: String(index), ...place }));

/** The sections of an example, drawn in its theme. */
export function ExampleDrawn({
  example,
  className,
}: {
  example: Pick<ExampleCardData, 'theme' | 'blocks' | 'slug' | 'grid'>;
  className?: string;
}) {
  const inBrowser = useInBrowser();
  return (
    <CreatorTheme
      theme={example.theme}
      data-example-drawn={example.slug}
      className={cn('min-h-full px-4 py-8 sm:px-6', className)}
    >
      <PreviewMode>
        {example.grid ? (
          // A page of tiles: each section in its place on even rows. The
          // grid picks its screen from its own width, so each frame in
          // ExampleScreen shows that screen's arrangement.
          inBrowser ? (
            <SiteGrid
              as="div"
              rows="even"
              data-example-grid
              blocks={example.blocks.map((block, index) => ({
                id: String(index),
                kind: blockInfo(block.type)?.kind ?? 'card',
                size: blockGridSize(block.type, block.props),
                children: (
                  <div
                    data-example-block={block.type}
                    className="flex min-w-0 grow flex-col *:grow"
                  >
                    {drawBlock(block.type, block.props)}
                  </div>
                ),
              }))}
              layouts={{
                phone: placed(example.grid.phone),
                tablet: placed(example.grid.tablet),
                desktop: placed(example.grid.desktop),
              }}
            />
          ) : null
        ) : (
          <SitePage>
            {inBrowser
              ? example.blocks.map((block, index) => (
                  <div key={index} data-example-block={block.type}>
                    {drawBlock(block.type, block.props)}
                  </div>
                ))
              : null}
          </SitePage>
        )}
      </PreviewMode>
    </CreatorTheme>
  );
}
