import Link from 'next/link';
import { LevucheLogo } from '@/components/logo';
import { AuthButtons } from '@/components/auth-buttons';
import { HeaderMenu, type HeaderLink } from '@/components/header-menu';
import { cn } from '@/lib/utils';

export type Current = 'pricing' | 'components' | 'examples' | 'agents' | null;

/** The header's links, in order. `id` marks the page a link is for. */
const LINKS: HeaderLink[] = [
  { href: '/#how', label: 'How it works' },
  { href: '/#features', label: 'Features' },
  { href: '/components', label: 'Components', id: 'components' },
  { href: '/examples', label: 'Examples', id: 'examples' },
  { href: '/agents', label: 'AI agents', id: 'agents' },
  { href: '/pricing', label: 'Pricing', id: 'pricing' },
];

/** The levuche.com header from the Main and MarketingPages boards. */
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
    <header className="max-w-layout px-gutter relative mx-auto flex w-full flex-wrap items-center justify-between gap-4 py-3.5">
      <LevucheLogo />
      <nav
        aria-label="Main"
        className="text-body min-h-control-md flex flex-wrap items-center gap-x-[clamp(12px,2vw,24px)] gap-y-2"
      >
        {/* Wide screens show every link. Narrower ones keep Pricing and
            the one action on the row, and the rest in Menu. */}
        {LINKS.map((item) => {
          const isHere = item.id !== undefined && item.id === current;
          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isHere ? 'page' : undefined}
              className={cn(
                link,
                item.id !== 'pricing' && 'max-lg:hidden',
                isHere && here
              )}
            >
              {item.label}
            </Link>
          );
        })}
        <HeaderMenu links={LINKS} current={current} className="lg:hidden" />
        <AuthButtons signedOut={getStarted} maybeSignedIn={maybeSignedIn} />
      </nav>
    </header>
  );
}
