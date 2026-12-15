import Link from 'next/link';
import { ChatButton } from '@/components/chat-button';
import { BuildbaseBadge } from '@/components/buildbase-badge';
import { CookieSettings } from '@/components/cookie-settings';
import { site, statusUrl, youtubeUrl } from '@/lib/site';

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
        <nav aria-label="Footer" className="flex flex-wrap gap-5">
          <Link href="/blog" className="text-lv-link">
            Blog
          </Link>
          <Link href="/docs" className="text-lv-link">
            Docs
          </Link>
          <Link href="/components" className="text-lv-link">
            Components
          </Link>
          <Link href="/examples" className="text-lv-link">
            Examples
          </Link>
          <Link href="/showcases" className="text-lv-link">
            Showcases
          </Link>
          <Link href="/agents" className="text-lv-link">
            AI agents
          </Link>
          <Link href="/affiliates" className="text-lv-link">
            Affiliates
          </Link>
          <Link href="/terms" className="text-lv-link">
            Terms
          </Link>
          <Link href="/privacy" className="text-lv-link">
            Privacy
          </Link>
          <Link href="/seller-terms" className="text-lv-link">
            Seller terms
          </Link>
          <Link href="/fees" className="text-lv-link">
            Fees
          </Link>
          <Link href="/buying-from-a-creator" className="text-lv-link">
            Buying from a creator
          </Link>
          <Link href="/security" className="text-lv-link">
            Security
          </Link>
          <Link href="/accessibility" className="text-lv-link">
            Accessibility
          </Link>
          <Link href="/contact" className="text-lv-link">
            Contact
          </Link>
          <a href={statusUrl} className="text-lv-link">
            Status
          </a>
          <a href={youtubeUrl} className="text-lv-link">
            YouTube
          </a>
          <ChatButton />
          <CookieSettings />
        </nav>
      </div>
    </footer>
  );
}
