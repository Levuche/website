import { SiteFooter } from '@/components/site-footer';
import { SiteHeader, type Current } from '@/components/site-header';

/** Skip link, header, the page as <main>, footer. */
export function SiteShell({
  children,
  current,
  getStarted,
  maybeSignedIn,
  nightFooter,
  fewLinks,
}: {
  children: React.ReactNode;
  current?: Current;
  /** False leaves Get started out of the header (see SiteHeader). */
  getStarted?: boolean;
  /** With getStarted false: the request carried a session cookie. */
  maybeSignedIn?: boolean;
  /** The home page ends at night: its footer is dark in either theme. */
  nightFooter?: boolean;
  /** A page ads open keeps its header short (see SiteHeader). */
  fewLinks?: boolean;
}) {
  return (
    <div className="bg-lv-canvas text-lv-text flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="focus:bg-lv-surface focus:text-lv-text focus:text-small sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:px-4 focus:py-2 focus:font-semibold"
      >
        Skip to content
      </a>
      <SiteHeader
        current={current}
        getStarted={getStarted}
        maybeSignedIn={maybeSignedIn}
        fewLinks={fewLinks}
      />
      <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
        {children}
      </main>
      <SiteFooter night={nightFooter} />
    </div>
  );
}
