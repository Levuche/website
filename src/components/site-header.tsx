import Link from 'next/link';
import type { ReactNode } from 'react';
import { LevucheLogo } from '@/components/logo';
import { AuthButtons, LogInMenuItem } from '@/components/auth-buttons';
import { HeaderMenu, type HeaderLink } from '@/components/header-menu';
import { cn } from '@/lib/utils';

export type Current =
  | 'pricing'
  | 'components'
  | 'examples'
  | 'tools'
  | 'showcases'
  | 'agents'
  | 'blog'
  | 'docs'
  | null;

/**
 * The header's links, in order. `id` marks the page a link is for and `row`
 * is the width it joins the row at; narrower than that, and with none at
 * all, it is in Menu (called More on wide screens). So every page a visitor
 * may look for is in the header at every width, and the row stays one line.
 */
const LINKS: HeaderLink[] = [
  { href: '/examples', label: 'Examples', id: 'examples', row: 'lg' },
  { href: '/tools', label: 'Free tools', id: 'tools', row: 'lg' },
  {
    href: '/components',
    label: 'What you can add',
    id: 'components',
    row: 'lg',
  },
  { href: '/agents', label: 'AI assistants', id: 'agents', row: 'lg' },
  { href: '/showcases', label: 'Showcases', id: 'showcases', row: 'xl' },
  { href: '/pricing', label: 'Pricing', id: 'pricing', row: 'sm' },
  { href: '/#how', label: 'How it sells' },
  { href: '/docs', label: 'Docs', id: 'docs' },
  { href: '/blog', label: 'Blog', id: 'blog' },
  { href: '/get-found', label: 'Your own domain' },
  { href: '/affiliates', label: 'Affiliates' },
  { href: '/contact', label: 'Contact' },
];

/** A header of its own, for a page ads open (/india), in its language. */
export type OwnHeader = {
  /** Where to get help, and nothing that leads away. All in Menu. */
  links: HeaderLink[];
  menu: string;
  logIn: string;
  dashboard: string;
  /** Beside Menu: the page's languages. */
  aside?: ReactNode;
};

/** Hides a link on the row below the width it joins at. */
const JOINS = { sm: 'max-sm:hidden', lg: 'max-lg:hidden', xl: 'max-xl:hidden' };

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
  own,
}: {
  current?: Current;
  /** False when the page's own Get started is right below (home hero). */
  getStarted?: boolean;
  /**
   * With getStarted false: whether the visitor may be signed in (sent a
   * session cookie), so the header holds the Dashboard button's place.
   */
  maybeSignedIn?: boolean;
  own?: OwnHeader;
}) {
  const links = own?.links ?? LINKS;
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
          {/* Wide screens show the row's links and the rest in More.
            Narrower ones keep Pricing, Log in and the one action on the row,
            and the rest in Menu. Phones keep only the action and Menu, so the
            sticky header stays one row. */}
          {links.map((item) => {
            if (!item.row) return null;
            const isHere = item.id !== undefined && item.id === current;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isHere ? 'page' : undefined}
                className={cn(link, JOINS[item.row], isHere && here)}
              >
                {item.label}
              </Link>
            );
          })}
          {own?.aside}
          <HeaderMenu
            links={links}
            current={current}
            label={own?.menu}
            logIn={<LogInMenuItem label={own?.logIn} />}
          />
          <AuthButtons
            signedOut={getStarted}
            maybeSignedIn={maybeSignedIn}
            words={own}
          />
        </nav>
      </div>
    </header>
  );
}
