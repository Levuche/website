'use client';

import {
  blockGridSize,
  blockInfo,
  CreatorTheme,
  PreviewMode,
  SiteGrid,
  SitePage,
} from '@levuche/ui';
import { MonitorIcon, SmartphoneIcon } from 'lucide-react';
import { useState } from 'react';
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
          // grid picks its screen from its own width, so the phone frame
          // shows the phone's arrangement and the wide one the computer's.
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

const WIDTHS = [
  { id: 'phone', label: 'Phone', icon: SmartphoneIcon },
  { id: 'wide', label: 'Desktop', icon: MonitorIcon },
] as const;

type Width = (typeof WIDTHS)[number]['id'];

/**
 * An example in a frame, as wide as a phone or a desktop window, with
 * buttons to switch. The frame scrolls on its own, so a long page doesn't
 * push the words under it away.
 */
export function ExamplePage({
  example,
  width: initial = 'phone',
  className,
}: {
  example: ExampleCardData;
  width?: Width;
  className?: string;
}) {
  const [width, setWidth] = useState<Width>(initial);
  return (
    <div
      data-testid="example-page"
      className={cn('flex flex-col items-center gap-4', className)}
    >
      <div
        role="group"
        aria-label="Preview width"
        className="flex gap-1 self-center"
      >
        {WIDTHS.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={width === item.id}
            onClick={() => setWidth(item.id)}
            className={cn(
              'text-small inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 px-4 font-semibold',
              width === item.id
                ? 'border-lv-brand bg-lv-brand text-lv-on-brand'
                : 'border-lv-border text-lv-text hover:border-lv-link'
            )}
          >
            <item.icon aria-hidden className="size-4" />
            {item.label}
          </button>
        ))}
      </div>
      <figure
        aria-label={`Preview of ${example.name}, ${width === 'phone' ? 'as on a phone' : 'as on a desktop'}`}
        data-width={width}
        className={cn(
          'border-lv-border m-0 w-full overflow-hidden border shadow-xl transition-[max-width] duration-300 motion-reduce:transition-none',
          width === 'phone'
            ? 'max-w-[400px] rounded-[2.25rem] border-[6px]'
            : 'rounded-card max-w-[1100px]'
        )}
      >
        {width === 'wide' ? (
          <div
            aria-hidden
            className="bg-lv-surface border-lv-border flex items-center gap-1.5 border-b px-4 py-2.5"
          >
            <span className="bg-lv-border size-2.5 rounded-full" />
            <span className="bg-lv-border size-2.5 rounded-full" />
            <span className="bg-lv-border size-2.5 rounded-full" />
          </div>
        ) : null}
        <div className="h-[min(760px,75dvh)] overflow-y-auto overscroll-contain">
          <ExampleDrawn example={example} />
        </div>
      </figure>
    </div>
  );
}
