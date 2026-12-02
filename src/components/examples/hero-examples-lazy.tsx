'use client';

import dynamic from 'next/dynamic';

/**
 * The hero's example pages, loaded in the browser only, as the home page's
 * other example rows are. Until they load, an empty space of the same size
 * keeps the hero from moving.
 */
export const HeroExamplesLazy = dynamic(
  () => import('./hero-examples').then((module) => module.HeroExamples),
  {
    ssr: false,
    loading: () => (
      <div aria-hidden className="mx-auto w-full max-w-[480px]">
        <div className="aspect-[480/560] w-full" />
        <div className="min-h-[76px]" />
      </div>
    ),
  }
);
