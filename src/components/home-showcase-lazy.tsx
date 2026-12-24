'use client';

import { lazy, type ReactNode } from 'react';
import { BrowserOnly } from '@/components/browser-only';

const HomeShowcase = lazy(() =>
  import('./home-showcase').then((module) => ({
    default: module.HomeShowcase,
  }))
);

/**
 * The home page's sections showcase, loaded in the browser only, once the
 * visitor comes near it. The home
 * page is built on every request, so it keeps the previews out of its
 * server work: they only draw in the browser anyway (drawn on the server,
 * they made the Worker fail with error 1102). Until then it shows
 * `children`, the plain list the server drew (HomeShowcaseList), so the
 * names and links are in the page's HTML (website#330).
 */
export function HomeShowcaseLazy({ children }: { children: ReactNode }) {
  return (
    <BrowserOnly fallback={<div className="min-h-[640px]">{children}</div>}>
      <HomeShowcase />
    </BrowserOnly>
  );
}
