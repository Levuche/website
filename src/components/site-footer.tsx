import Link from 'next/link';
import { ChatButton } from '@/components/chat-button';
import { BuildbaseBadge } from '@/components/buildbase-badge';
import { CookieSettings } from '@/components/cookie-settings';
import { site, statusUrl, youtubeUrl } from '@/lib/site';

/**
 * A footer link: at least 24 px tall, so it's a target a finger or a
 * pointer can hit (WCAG 2.5.8), however small its words (app#1241).
 */
const LINK = 'text-lv-link inline-flex min-h-6 items-center';

const ROW = 'flex flex-wrap gap-x-5 gap-y-1';

/** The site's own pages. */
const SITE_LINKS = [
  ['/blog', 'Blog'],
  ['/docs', 'Docs'],
  ['/components', 'Sections'],
  ['/examples', 'Examples'],
  ['/showcases', 'Showcases'],
  ['/agents', 'AI assistants'],
  ['/pricing', 'Pricing'],
  ['/get-found', 'Your own domain'],
  ['/affiliates', 'Affiliates'],
  ['/contact', 'Contact'],
] as const;

/** Every legal and trust page (src/lib/legal.ts), by its short name. */
const LEGAL_LINKS = [
  ['/terms', 'Terms'],
  ['/privacy', 'Privacy'],
  ['/cookies', 'Cookies'],
  ['/refunds', 'Refunds'],
  ['/fees', 'Fees'],
  ['/seller-terms', 'Seller terms'],
  ['/creator-rules', 'Creator rules'],
  ['/buying-from-a-creator', 'Buying from a creator'],
  ['/affiliate-terms', 'Affiliate terms'],
  ['/copyright', 'Copyright'],
  ['/security', 'Security'],
  ['/subprocessors', 'Companies we use'],
  ['/accessibility', 'Accessibility'],
] as const;

/**
 * Footer with the ownership line ("operated by", the legal pages' words,
 * website#295) and, under it, the tracked Built with BuildBase badge (outside the Footer nav,
 * so the nav holds only this site's own pages).
 */
export function SiteFooter() {
  return (
    <footer className="border-lv-line border-t">
      <div className="text-lv-text-3 max-w-layout px-gutter text-small mx-auto flex flex-wrap justify-between gap-5 py-8">
        <div className="flex flex-col items-start gap-3">
          <p className="m-0">
            © 2026{' '}
            <a
              href={site.owner.url}
              className="text-lv-link underline underline-offset-2"
            >
              {site.owner.name}
            </a>
            . Levuche is operated by {site.owner.name}.
          </p>
          <BuildbaseBadge />
        </div>
        {/* Two rows of links in one nav: the site, then every legal page
            (website#327), so refund terms and the copyright address are one
            press from anywhere. */}
        <nav aria-label="Footer" className="flex flex-col gap-3">
          <div className={ROW}>
            {SITE_LINKS.map(([href, name]) => (
              <Link key={href} href={href} className={LINK}>
                {name}
              </Link>
            ))}
            <a href={statusUrl} className={LINK}>
              Status
            </a>
            <a href={youtubeUrl} className={LINK}>
              YouTube
            </a>
            <ChatButton />
          </div>
          <div className={ROW}>
            {LEGAL_LINKS.map(([href, name]) => (
              <Link key={href} href={href} className={LINK}>
                {name}
              </Link>
            ))}
            <CookieSettings />
          </div>
        </nav>
      </div>
    </footer>
  );
}
