import { LegalNav } from '@/components/legal-nav';
import { SiteShell } from '@/components/site-shell';
import Link from 'next/link';
import { contact } from '@/lib/contact';

/**
 * Sidebar layout for the legal and trust pages (MarketingPages board).
 * The page draws it itself, after it knows the page exists, so an unknown
 * address gets the plain not-found page (one header, one footer, no legal
 * menu) rather than not-found inside this layout (#165). `slug` is the page
 * it's on: the box about security issues has no link to the page it's on.
 */
export function LegalShell({
  slug,
  children,
}: {
  slug: string;
  children: React.ReactNode;
}) {
  const security = contact.security;
  return (
    <SiteShell>
      <div className="max-w-layout px-gutter mx-auto grid grid-cols-1 items-start gap-10 pt-7 pb-16 md:grid-cols-[240px_minmax(0,1fr)] md:gap-14">
        <aside className="max-md:border-lv-line flex flex-col gap-5 max-md:order-last max-md:border-t max-md:pt-8">
          <LegalNav />
          <div className="border-lv-line rounded-card flex flex-col gap-2 border p-4">
            <p className="text-ui m-0 font-bold">Found a security issue?</p>
            <p className="text-lv-text-2 text-caption m-0">
              Tell us privately at{' '}
              <a href={`mailto:${security}`} className="text-lv-link">
                {security}
              </a>
              .{' '}
              {slug === 'security' ? (
                'This page says how we handle reports.'
              ) : (
                <>
                  See{' '}
                  <Link href="/security" className="text-lv-link">
                    Security
                  </Link>{' '}
                  for how we handle reports.
                </>
              )}
            </p>
          </div>
        </aside>
        {children}
      </div>
    </SiteShell>
  );
}
