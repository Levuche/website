import Link from 'next/link';
import { LevucheLogo } from '@/components/logo';
import { AuthButtons } from '@/components/auth-buttons';
import { cn } from '@/lib/utils';

type Current = 'pricing' | null;

/** The levuche.com header from the Main and MarketingPages boards. */
export function SiteHeader({
  current = null,
  getStarted = true,
}: {
  current?: Current;
  /** False when the page's own Get started is right below (home hero). */
  getStarted?: boolean;
}) {
  const link = 'text-lv-text-2 no-underline hover:text-lv-text';
  return (
    <header className="max-w-layout px-gutter mx-auto flex w-full flex-wrap items-center justify-between gap-4 py-3.5">
      <LevucheLogo />
      <nav
        aria-label="Main"
        className="text-body flex flex-wrap items-center gap-x-[clamp(12px,2vw,24px)] gap-y-2"
      >
        {/* Phones get Pricing and the one action on one row; the
            home page's own sections are a scroll away. */}
        <Link href="/#how" className={cn(link, 'max-sm:hidden')}>
          How it works
        </Link>
        <Link href="/#features" className={cn(link, 'max-sm:hidden')}>
          Features
        </Link>
        <Link
          href="/pricing"
          aria-current={current === 'pricing' ? 'page' : undefined}
          className={cn(
            link,
            current === 'pricing' &&
              'text-lv-text font-semibold underline decoration-2 underline-offset-[6px]'
          )}
        >
          Pricing
        </Link>
        <AuthButtons signedOut={getStarted} />
      </nav>
    </header>
  );
}
