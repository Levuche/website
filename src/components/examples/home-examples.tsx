'use client';

import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import Link from 'next/link';
import { useMemo, useRef, useState } from 'react';
import { buttonVariants } from '@/components/ui/button';
import {
  CATEGORIES,
  EXAMPLES,
  examplesIn,
  mixedExamples,
} from '@/lib/examples';
import { exampleCard } from '@/lib/examples/cards';
import type { CategoryId } from '@/lib/examples/types';
import { cn } from '@/lib/utils';
import { ExampleCard } from './example-card';

/*
 * The home page's example pages: a row of 20 that scrolls sideways, two
 * from each category (or one category's 20), with a link to the gallery.
 * Loaded in the browser only (HomeExamplesLazy), with the catalog; until
 * then the page shows the server's plain list (HomeExamplesList).
 */

type Pick = 'all' | CategoryId;

export function HomeExamples() {
  const [picked, setPicked] = useState<Pick>('all');
  const row = useRef<HTMLUListElement>(null);
  const cards = useMemo(
    () =>
      (picked === 'all' ? mixedExamples(2) : examplesIn(picked)).map(
        exampleCard
      ),
    [picked]
  );
  const choose = (next: Pick) => {
    setPicked(next);
    row.current?.scrollTo({ left: 0 });
  };
  const move = (way: 1 | -1) => {
    const node = row.current;
    if (!node) return;
    const reduce = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;
    node.scrollBy({
      left: way * node.clientWidth * 0.8,
      behavior: reduce ? 'auto' : 'smooth',
    });
  };
  const choices: { id: Pick; label: string; count: number }[] = [
    { id: 'all', label: 'All', count: EXAMPLES.length },
    ...CATEGORIES.map((category) => ({
      id: category.id,
      label: category.title,
      count: examplesIn(category.id).length,
    })),
  ];
  return (
    <div className="flex flex-col gap-6" data-testid="home-examples">
      <div
        role="group"
        aria-label="Show examples for"
        className="flex flex-wrap gap-2"
      >
        {choices.map((choice) => (
          <button
            key={choice.id}
            type="button"
            aria-pressed={picked === choice.id}
            onClick={() => choose(choice.id)}
            className={cn(
              'text-small inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 px-4 font-semibold',
              picked === choice.id
                ? 'border-lv-brand bg-lv-brand text-lv-on-brand'
                : 'border-lv-line text-lv-text hover:border-lv-link'
            )}
          >
            {choice.label}{' '}
            <span
              className={picked === choice.id ? 'opacity-80' : 'text-lv-text-2'}
            >
              {choice.count}
            </span>
          </button>
        ))}
      </div>
      {/* The arrows have room of their own beside the row, never over a card
          (website#373). */}
      <div className="relative sm:px-14">
        <ul
          ref={row}
          aria-label={
            picked === 'all'
              ? 'Example pages from every category'
              : `${choices.find((choice) => choice.id === picked)?.label} example pages`
          }
          className="m-0 -mx-1 flex snap-x snap-mandatory scroll-px-1 [scrollbar-width:none] list-none gap-4 overflow-x-auto overscroll-x-contain p-1 [&::-webkit-scrollbar]:hidden"
        >
          {cards.map((card) => (
            <li
              key={`${card.category}/${card.slug}`}
              className="w-[min(78vw,240px)] shrink-0 snap-start"
            >
              <ExampleCard example={card} className="h-full" />
            </li>
          ))}
        </ul>
        <div className="pointer-events-none absolute inset-0 hidden items-center justify-between sm:flex">
          {([-1, 1] as const).map((way) => (
            <button
              key={way}
              type="button"
              aria-label={way < 0 ? 'Previous examples' : 'Next examples'}
              onClick={() => move(way)}
              className="bg-lv-surface text-lv-text border-lv-line hover:bg-lv-surface-2 focus-visible:outline-lv-focus pointer-events-auto inline-flex size-11 items-center justify-center rounded-full border shadow-md focus-visible:outline-2"
            >
              {way < 0 ? (
                <ChevronLeftIcon aria-hidden className="size-5" />
              ) : (
                <ChevronRightIcon aria-hidden className="size-5" />
              )}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link
          href="/examples"
          prefetch={false}
          className={cn(buttonVariants({ variant: 'outline' }), 'no-underline')}
        >
          Browse all {EXAMPLES.length} examples
        </Link>
        <p className="text-lv-text-2 text-small m-0">
          Every example uses the same sections and themes you get in the editor.
        </p>
      </div>
    </div>
  );
}
