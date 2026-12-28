'use client';

import Link from 'next/link';
import { BlockPreview } from '@/components/gallery/draw-block';
import { DEFAULT_LOOK, galleryTheme } from '@/components/gallery/theme';
import { buttonVariants } from '@/components/ui/button';
import {
  GALLERY,
  HOME_SECTIONS,
  galleryEntry,
  galleryInfo,
} from '@/lib/gallery';
import { goalTitle, guideFor } from '@/lib/gallery-guide';
import { site } from '@/lib/site';
import { cn } from '@/lib/utils';

/** The gallery's plain look with Levuche's own navy for its buttons (#373). */
const HOME_THEME = galleryTheme({ ...DEFAULT_LOOK, accent: site.themeColor });

/**
 * A few real sections on the home page, drawn as a creator's page shows
 * them, each linking to its page in the gallery. Drawn in the browser
 * only, as in the gallery, so the page stays light on the server.
 */
export function HomeShowcase() {
  const entries = HOME_SECTIONS.flatMap((id) => {
    const entry = galleryEntry(id);
    return entry ? [entry] : [];
  });
  return (
    <div className="flex flex-col gap-8">
      <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-6 p-0">
        {entries.map((entry) => {
          const goals = guideFor(entry.id).goals;
          return (
            <li
              key={entry.id}
              data-testid={`showcase-${entry.id}`}
              className="flex min-w-0 flex-col gap-3"
            >
              <div className="flex flex-col gap-1">
                <h3 className="text-lead m-0 font-bold">
                  <Link
                    href={`/components/${entry.id}`}
                    prefetch={false}
                    className="text-lv-text underline-offset-4 hover:underline"
                  >
                    {entry.name}
                  </Link>
                </h3>
                <p className="text-lv-text-2 text-small m-0">
                  {galleryInfo(entry.id)?.summary}
                  {goals.length ? (
                    <>
                      {' '}
                      <span aria-hidden>·</span>{' '}
                      <span className="sr-only">Helps you: </span>
                      {goalTitle(goals[0])}
                    </>
                  ) : null}
                </p>
              </div>
              <BlockPreview
                id={entry.id}
                settings={entry.sample}
                theme={HOME_THEME}
                label={`${entry.name}, an example`}
                className="flex-1"
                decorative
                // The whole row waited until it was near (HomeShowcaseLazy).
                eager
              />
            </li>
          );
        })}
      </ul>
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <Link
          href="/components"
          prefetch={false}
          className={cn(buttonVariants({ variant: 'outline' }), 'no-underline')}
        >
          See all {GALLERY.length} sections
        </Link>
        <Link href="/agents" className="text-lv-link font-semibold">
          Or have your AI assistant build your page
        </Link>
      </div>
    </div>
  );
}
