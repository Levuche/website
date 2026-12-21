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

/**
 * Footer with the ownership line from the brand rollout checklist and,
 * under it, the tracked Built with BuildBase badge (outside the Footer nav,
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
            . Levuche is a product managed by {site.owner.name}.
          </p>
          <BuildbaseBadge />
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-1">
          <Link href="/blog" className={LINK}>
            Blog
          </Link>
          <Link href="/docs" className={LINK}>
            Docs
          </Link>
          <Link href="/components" className={LINK}>
            Components
          </Link>
          <Link href="/examples" className={LINK}>
            Examples
          </Link>
          <Link href="/showcases" className={LINK}>
            Showcases
          </Link>
          <Link href="/agents" className={LINK}>
            AI agents
          </Link>
          <Link href="/affiliates" className={LINK}>
            Affiliates
          </Link>
          <Link href="/terms" className={LINK}>
            Terms
          </Link>
          <Link href="/privacy" className={LINK}>
            Privacy
          </Link>
          <Link href="/seller-terms" className={LINK}>
            Seller terms
          </Link>
          <Link href="/fees" className={LINK}>
            Fees
          </Link>
          <Link href="/buying-from-a-creator" className={LINK}>
            Buying from a creator
          </Link>
          <Link href="/security" className={LINK}>
            Security
          </Link>
          <Link href="/accessibility" className={LINK}>
            Accessibility
          </Link>
          <Link href="/contact" className={LINK}>
            Contact
          </Link>
          <a href={statusUrl} className={LINK}>
            Status
          </a>
          <a href={youtubeUrl} className={LINK}>
            YouTube
          </a>
          <ChatButton />
          <CookieSettings />
        </nav>
      </div>
    </footer>
  );
}
