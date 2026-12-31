import Link from 'next/link';
import type { ReactNode } from 'react';
import { ChevronRightIcon } from 'lucide-react';
import { ChatButton } from '@/components/chat-button';
import { BuildbaseBadge } from '@/components/buildbase-badge';
import { CookieSettings } from '@/components/cookie-settings';
import { site, statusUrl, youtubeUrl } from '@/lib/site';
import { TOOL_NAMES } from '@/lib/tools/names';
import { toolPath, TOOLS_PATH } from '@/lib/tools/paths';
import { cn } from '@/lib/utils';

/**
 * A footer link: at least 24 px tall, so it's a target a finger or a
 * pointer can hit (WCAG 2.5.8), however small its words (app#1241).
 */
const LINK = 'text-lv-link inline-flex min-h-6 items-center';

type Links = readonly (readonly [href: string, name: string])[];

/** The site's own pages, then where to get help. */
const SITE_LINKS: Links = [
  ['/examples', 'Examples'],
  ['/components', 'Sections'],
  ['/showcases', 'Showcases'],
  ['/agents', 'AI assistants'],
  ['/pricing', 'Pricing'],
  ['/get-found', 'Your own domain'],
  ['/affiliates', 'Affiliates'],
];
const HELP_LINKS: Links = [
  ['/docs', 'Docs'],
  ['/blog', 'Blog'],
  ['/contact', 'Contact'],
];

/** Every free tool, so each has a link from every page (owner, 31 Dec 2026). */
const TOOL_LINKS: Links = TOOL_NAMES.map(
  ([slug, name]) => [toolPath(slug), name] as const
);

/** Every legal and trust page (src/lib/legal.ts), by its short name. */
const LEGAL_LINKS: Links = [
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
];

/** One named group of links; `wide` sets a long one in two columns. */
function Group({
  title,
  links,
  wide,
  children,
}: {
  title: string;
  links: Links;
  wide?: boolean;
  /** Links and buttons that aren't pages of this site, each in its `<li>`. */
  children?: ReactNode;
}) {
  return (
    <div
      className={cn('flex flex-col gap-3', wide && 'col-span-2 lg:col-span-2')}
    >
      <p className="text-lv-text m-0 font-bold">{title}</p>
      <ul
        className={cn(
          'm-0 grid list-none gap-x-6 gap-y-1.5 p-0',
          wide && 'grid-cols-2'
        )}
      >
        {links.map(([href, name]) => (
          <li key={href}>
            <Link href={href} className={LINK}>
              {name}
            </Link>
          </li>
        ))}
        {children}
      </ul>
    </div>
  );
}

/**
 * Footer: three named groups of links in one nav (28 Dec 2026; before it,
 * 27 links in two rows), then every free tool across the whole width (31 Dec),
 * then the ownership line ("operated by", the legal pages' words, website#295) and the tracked Built with BuildBase badge,
 * outside the Footer nav, so the nav holds only this site's own pages.
 * Every legal page is one press from anywhere (website#327).
 */
export function SiteFooter({ night }: { night?: boolean }) {
  return (
    <footer
      data-lv={night ? 'dark' : undefined}
      className="border-lv-line border-t"
    >
      <div className="text-lv-text-3 max-w-layout px-gutter text-small mx-auto flex flex-col gap-8 py-10">
        <nav
          aria-label="Footer"
          className="grid grid-cols-2 gap-x-6 gap-y-8 lg:grid-cols-4"
        >
          <Group title="Levuche" links={SITE_LINKS} />
          <Group title="Help" links={HELP_LINKS}>
            <li>
              <a href={statusUrl} className={LINK}>
                Status
              </a>
            </li>
            <li>
              <a href={youtubeUrl} className={LINK}>
                YouTube
              </a>
            </li>
            <li>
              <ChatButton />
            </li>
          </Group>
          <Group title="Rules and policies" links={LEGAL_LINKS} wide>
            <li>
              <CookieSettings />
            </li>
          </Group>
          <div className="border-lv-line col-span-full flex flex-col gap-4 border-t pt-8">
            <p className="m-0">
              <Link
                href={TOOLS_PATH}
                className="text-lv-text inline-flex min-h-6 items-center gap-1.5 font-bold no-underline hover:underline"
              >
                Free tools
                <ChevronRightIcon aria-hidden className="size-4" />
              </Link>
            </p>
            <ul className="m-0 grid list-none grid-cols-2 gap-x-6 gap-y-1.5 p-0 md:grid-cols-3 lg:grid-cols-4">
              {TOOL_LINKS.map(([href, name]) => (
                <li key={href}>
                  <Link href={href} className={LINK}>
                    {name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
        <div className="border-lv-line flex flex-wrap items-center justify-between gap-4 border-t pt-6">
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
      </div>
    </footer>
  );
}
