'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { ExampleCardData } from '@/lib/examples/cards';
import { cn } from '@/lib/utils';
import { ExampleDrawn } from './example-drawn';
import { useExamplePreview } from './example-preview';

/*
 * One example as a card: the top of its page, drawn small in a phone's
 * shape, with its name, category, layout and theme under it. The whole
 * card opens the example's page, or, in a gallery, the preview window (see
 * ExamplePreviews). The small page is drawn only when the card
 * comes near the screen, so a row or grid of dozens stays light; until
 * then it shows the theme's background.
 */

/** The width the small page is drawn at before it is scaled down. */
export const PHONE = 390;

/** True once the element has come within a screen of being seen. */
function useNear<T extends Element>() {
  const ref = useRef<T>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node || near) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setNear(true);
          observer.disconnect();
        }
      },
      { rootMargin: '600px' }
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [near]);
  return [ref, near] as const;
}

/** How much to shrink a 390px page to fit the box's width. */
export function useScale<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [scale, setScale] = useState(0.6);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => setScale(node.clientWidth / PHONE || 0.6);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, scale] as const;
}

export function ExampleCard({
  example,
  headingLevel = 3,
  className,
}: {
  example: ExampleCardData;
  /** The level of the card's name in the page's outline. */
  headingLevel?: 2 | 3 | 4;
  className?: string;
}) {
  const [nearRef, near] = useNear<HTMLDivElement>();
  const [boxRef, scale] = useScale<HTMLDivElement>();
  const Heading = `h${headingLevel}` as const;
  const preview = useExamplePreview();
  return (
    <article
      data-testid={`example-${example.category}-${example.slug}`}
      data-example-card={example.slug}
      className={cn(
        'group bg-lv-surface border-lv-line rounded-card relative flex min-w-0 flex-col overflow-hidden border shadow-sm transition-shadow hover:shadow-lg',
        className
      )}
    >
      <div ref={nearRef} className="bg-lv-surface-2 p-3 pb-0">
        <div
          ref={boxRef}
          aria-hidden
          inert
          className="border-lv-line relative aspect-[9/14] overflow-hidden rounded-t-[1.5rem] border border-b-0"
        >
          <div
            className="absolute top-0 left-0 origin-top-left"
            style={{
              width: PHONE,
              height: `${100 / scale}%`,
              transform: `scale(${scale})`,
            }}
          >
            {near ? (
              <ExampleDrawn example={example} className="h-full" />
            ) : (
              <ExampleDrawn
                example={{ ...example, blocks: [] }}
                className="h-full"
              />
            )}
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-1 p-4">
        <Heading className="text-body m-0 font-bold">
          <Link
            href={example.href}
            aria-haspopup={preview ? 'dialog' : undefined}
            onClick={(event) => {
              // A plain click opens the preview window; with a modifier key
              // or the middle button the link opens the page as usual.
              if (
                !preview ||
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              )
                return;
              event.preventDefault();
              preview(example);
            }}
            className="text-lv-text focus-visible:outline-lv-focus after:rounded-card after:absolute after:inset-0 hover:underline focus-visible:outline-2"
          >
            {example.name}
          </Link>
        </Heading>
        <p className="text-small text-lv-text-2 m-0 line-clamp-2">
          {example.tagline}
        </p>
        <p className="text-small text-lv-text-2 m-0 mt-1">
          {example.categoryTitle} · {example.layout} layout ·{' '}
          {example.themeName} theme
        </p>
      </div>
    </article>
  );
}
