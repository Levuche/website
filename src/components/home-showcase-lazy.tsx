'use client';

import dynamic from 'next/dynamic';

/**
 * The home page's sections showcase, loaded in the browser only. The home
 * page is built on every request, so it keeps the gallery's registry and
 * previews out of its server work: the previews only draw in the browser
 * anyway (drawn on the server, they made the Worker fail with error 1102).
 */
export const HomeShowcaseLazy = dynamic(
  () => import('./home-showcase').then((module) => module.HomeShowcase),
  {
    ssr: false,
    loading: () => <div aria-hidden className="min-h-[640px]" />,
  }
);
