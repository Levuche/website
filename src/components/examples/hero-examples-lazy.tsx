'use client';

import dynamic from 'next/dynamic';

/**
 * The hero's example pages. Their script is a file of its own, so the rest of
 * the page doesn't wait for it, but the server draws them at rest into the
 * page's HTML (see hero-examples.tsx).
 */
export const HeroExamplesLazy = dynamic(() =>
  import('./hero-examples').then((module) => module.HeroExamples)
);
