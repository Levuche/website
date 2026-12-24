'use client';

import { lazy, type ReactNode } from 'react';
import { BrowserOnly } from '@/components/browser-only';

const HomeExamples = lazy(() =>
  import('./home-examples').then((module) => ({
    default: module.HomeExamples,
  }))
);

/**
 * The home page's example pages, loaded in the browser only with their
 * catalog, once the visitor comes near them, as HomeShowcaseLazy loads the
 * sections: the home page is built on every request, and the previews only
 * draw in the browser anyway. Until then it shows `children`, the plain list the server drew
 * (HomeExamplesList), so search engines, link previews and visitors
 * without scripts still get every name and link (website#330).
 */
export function HomeExamplesLazy({ children }: { children: ReactNode }) {
  return (
    <BrowserOnly
      fallback={<div className="min-h-[560px]">{children}</div>}
      // The filter buttons take ten lines on a phone and two on a desktop.
      space="min-h-[1050px] sm:min-h-[800px] lg:min-h-[700px]"
    >
      <HomeExamples />
    </BrowserOnly>
  );
}
