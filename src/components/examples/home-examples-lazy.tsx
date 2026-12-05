'use client';

import dynamic from 'next/dynamic';

/**
 * The home page's example pages, loaded in the browser only with their
 * catalog, as HomeShowcaseLazy loads the sections: the home page is built
 * on every request, and the previews only draw in the browser anyway.
 */
export const HomeExamplesLazy = dynamic(
  () => import('./home-examples').then((module) => module.HomeExamples),
  {
    ssr: false,
    loading: () => <div aria-hidden className="min-h-[560px]" />,
  }
);
