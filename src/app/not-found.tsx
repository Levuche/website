import type { Metadata } from 'next';
import Link from 'next/link';
import { Container } from '@/components/marketing';
import { SiteShell } from '@/components/site-shell';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { NOT_FOUND_METADATA } from '@/lib/metadata';

export const metadata: Metadata = NOT_FOUND_METADATA;

/** Where a lost visitor most likely meant to go (website#358). */
const PLACES = [
  { href: '/examples', label: 'Example pages', line: 'Pages to copy' },
  {
    href: '/components',
    label: 'Sections',
    line: 'Everything a page can show',
  },
  { href: '/pricing', label: 'Pricing', line: '$9 once for each page' },
  { href: '/blog', label: 'Blog', line: 'Guides and comparisons' },
  { href: '/docs', label: 'Docs', line: 'How to set up your page' },
];

export default function NotFound() {
  return (
    <SiteShell>
      <Container className="flex flex-col gap-6 pt-7 pb-16">
        <div className="max-w-form flex flex-col gap-3">
          <h1 className="text-title m-0">Page not found</h1>
          <p className="text-lv-text-2 text-lead m-0">
            That page isn’t here. It may have moved, or the link may have a
            typo.
          </p>
        </div>
        <form
          action="/docs/search"
          role="search"
          className="max-w-form flex flex-wrap gap-2"
        >
          <label htmlFor="not-found-search" className="sr-only">
            Search the help pages
          </label>
          <Input
            id="not-found-search"
            name="q"
            type="search"
            className="min-w-0 flex-1"
          />
          <Button type="submit">Search</Button>
        </form>
        <nav aria-label="Pages you might want">
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,220px),1fr))] gap-4 p-0">
            {PLACES.map((place) => (
              <li
                key={place.href}
                className="border-lv-border rounded-card flex flex-col gap-1 border p-4"
              >
                <Link
                  href={place.href}
                  className="text-lv-link text-lead font-semibold"
                >
                  {place.label}
                </Link>
                <span className="text-lv-text-2 text-small">{place.line}</span>
              </li>
            ))}
          </ul>
        </nav>
        <p className="m-0">
          <Link href="/" className="text-lv-link font-semibold">
            Go to the home page
          </Link>
        </p>
      </Container>
    </SiteShell>
  );
}
