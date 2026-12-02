'use client';

import { componentLink } from '@levuche/ui';
import Link from 'next/link';
import {
  GALLERY,
  GALLERY_GROUPS,
  galleryInfo,
  variations,
} from '@/lib/gallery';
import { siteUrl } from '@/lib/site';
import { CopyLink } from './copy-link';
import { BlockPreview } from './draw-block';
import { galleryTheme } from './theme';
import { ThemeBar } from './theme-bar';
import { useGalleryLook } from './use-gallery-look';

/**
 * Every section a page can hold, in groups, each drawn in the theme picked
 * above them, with a link to its variations and a link to copy into the
 * editor.
 */
export function GalleryIndex() {
  const [look, change, reset] = useGalleryLook();
  const theme = galleryTheme(look);
  return (
    <div className="flex flex-col gap-10">
      <ThemeBar look={look} onChange={change} onReset={reset} />
      <nav aria-label="Kinds of section">
        <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0">
          {GALLERY_GROUPS.map((group) => (
            <li key={group.id}>
              <a href={`#${group.id}`} className="text-lv-link font-semibold">
                {group.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      {GALLERY_GROUPS.map((group) => (
        <section
          key={group.id}
          id={group.id}
          aria-labelledby={`${group.id}-title`}
          className="flex scroll-mt-4 flex-col gap-5"
        >
          <h2 id={`${group.id}-title`} className="text-title m-0">
            {group.title}
          </h2>
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,340px),1fr))] gap-6 p-0">
            {GALLERY.filter((entry) => entry.group === group.id).map(
              (entry) => {
                const count = variations(entry.id).reduce(
                  (sum, variation) => sum + variation.options.length,
                  0
                );
                return (
                  <li
                    key={entry.id}
                    data-testid={`gallery-${entry.id}`}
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
                      </p>
                    </div>
                    <BlockPreview
                      id={entry.id}
                      settings={entry.sample}
                      theme={theme}
                      label={`${entry.name}, an example`}
                      className="flex-1"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <CopyLink
                        link={componentLink(siteUrl, entry.id, entry.sample)}
                        name={entry.name}
                      />
                      <Link
                        href={`/components/${entry.id}`}
                        prefetch={false}
                        className="text-lv-link text-small font-semibold"
                      >
                        {count} variations
                        <span className="sr-only"> of {entry.name}</span>
                      </Link>
                    </div>
                  </li>
                );
              }
            )}
          </ul>
        </section>
      ))}
    </div>
  );
}
