import Link from 'next/link';
import { LevucheLogo } from '@/components/logo';
import { AuthButtons, LogInMenuItem } from '@/components/auth-buttons';
import { HeaderMenu, type HeaderLink } from '@/components/header-menu';
import { cn } from '@/lib/utils';

export type Current =
  | 'pricing'
  | 'components'
  | 'examples'
  | 'showcases'
  | 'agents'
  | 'blog'
  | 'docs'
  | null;

/**
 * The header's links, in order. `id` marks the page a link is for.
 * `menuOnly` links never sit on the row: they are in Menu (below `lg`) and
 * in the footer. The owner moved Blog and Docs there and put AI agents on
 * the row (15 Dec 2026).
 */
const LINKS: HeaderLink[] = [
  { href: '/#how', label: 'How it works' },
  { href: '/#features', label: 'Features' },
  { href: '/components', label: 'Sections', id: 'components' },
  { href: '/examples', label: 'Examples', id: 'examples' },
  { href: '/showcases', label: 'Showcases', id: 'showcases' },
  { href: '/agents', label: 'AI assistants', id: 'agents' },
  { href: '/pricing', label: 'Pricing', id: 'pricing' },
  { href: '/blog', label: 'Blog', id: 'blog', menuOnly: true },
  { href: '/docs', label: 'Docs', id: 'docs', menuOnly: true },
];

/**
 * The levuche.com header from the Main and MarketingPages boards. It stays
 * at the top while the page scrolls (sticky), on the page's own background
 * with a hairline under it. `--lv-header-h` in globals.css is its height:
 * anchors scroll to just below it, and sticky parts of a page sit under it.
 */
export function SiteHeader({
  current = null,
  getStarted = true,
  maybeSignedIn = true,
}: {
  current?: Current;
  /** False when the page's own Get started is right below (home hero). */
  getStarted?: boolean;
  /**
   * With getStarted false: whether the visitor may be signed in (sent a
   * session cookie), so the header holds the Dashboard button's place.
   */
  maybeSignedIn?: boolean;
}) {
  const link = 'text-lv-text-2 no-underline hover:text-lv-text';
  const here =
    'text-lv-text font-semibold underline decoration-2 underline-offset-[6px]';
  return (
    <header className="bg-lv-surface border-lv-line sticky top-0 z-30 border-b">
      <div className="max-w-layout px-gutter relative mx-auto flex w-full flex-wrap items-center justify-between gap-4 py-3.5">
        <LevucheLogo />
        <nav
          aria-label="Main"
          className="text-body min-h-control-md flex flex-wrap items-center gap-x-[clamp(12px,1.6vw,24px)] gap-y-2"
        >
          {/* Wide screens show every link but Blog and Docs. Narrower ones
            keep Pricing, Log in and the one action on the row, and the
            rest in Menu. Phones keep only the action and Menu (Pricing and
            Log in go in Menu too), so the sticky header stays one row. */}
          {LINKS.filter((item) => !item.menuOnly).map((item) => {
            const isHere = item.id !== undefined && item.id === current;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isHere ? 'page' : undefined}
                className={cn(
                  link,
                  item.id === 'pricing'
                    ? 'max-sm:hidden'
                    : // Eight links don't fit one row at 1024 px, so
                      // Showcases joins the row from 1280 px (below lg it
                      // is in Menu; between, in the footer and on home).
                      item.id === 'showcases'
                      ? 'max-xl:hidden'
                      : 'max-lg:hidden',
                  isHere && here
                )}
              >
                {item.label}
              </Link>
            );
          })}
          <HeaderMenu
            links={LINKS}
            current={current}
            className="lg:hidden"
            logIn={<LogInMenuItem />}
          />
          <AuthButtons signedOut={getStarted} maybeSignedIn={maybeSignedIn} />
        </nav>
      </div>
    </header>
  );
}
