'use client';

import { componentLink } from '@levuche/ui';
import { SearchIcon, XIcon } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import {
  GALLERY,
  GALLERY_GROUPS,
  galleryInfo,
  sectionTitle,
  variations,
  type GalleryEntry,
} from '@/lib/gallery';
import { GOALS, guideFor, goalTitle, type Goal } from '@/lib/gallery-guide';
import { sectionMatches, sectionSearchWords } from '@/lib/gallery-search';
import { isLinkSection } from '@/lib/link-sections';
import { absoluteUrl, siteUrl } from '@/lib/site';
import { cn } from '@/lib/utils';
import { CopyLink } from './copy-link';
import { BlockPreview } from './draw-block';
import { galleryTheme } from './theme';
import { ThemeBar } from './theme-bar';
import { useGalleryLook } from './use-gallery-look';

/** True when the key press was typed into a field, not meant for the page. */
const typing = (target: EventTarget | null) =>
  target instanceof HTMLElement &&
  (target.isContentEditable ||
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName));

const chip =
  'rounded-full border-2 px-3 py-1.5 text-small font-semibold inline-flex items-center gap-2 min-h-control-md';
const chipOff =
  'border-lv-line bg-lv-surface text-lv-text hover:border-lv-link';
const chipOn = 'border-lv-brand bg-lv-brand text-lv-on-brand';

/**
 * Every section a page can hold: a search and goals to narrow them, then
 * the sections in groups, each drawn in the theme picked above them, with a
 * link to its page and a link to copy into the editor.
 */
export function GalleryIndex() {
  const [look, change, reset] = useGalleryLook();
  const theme = galleryTheme(look);
  const [query, setQuery] = useState('');
  const [goal, setGoal] = useState<Goal | null>(null);
  const searchId = useId();
  const hintId = useId();
  const search = useRef<HTMLInputElement>(null);

  // "/" anywhere on the page goes to the search, as on many sites.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== '/' || event.metaKey || event.ctrlKey) return;
      if (event.altKey || typing(event.target)) return;
      event.preventDefault();
      search.current?.focus();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const words = sectionSearchWords(query);
  const found = GALLERY.filter((entry) => sectionMatches(entry, words));
  const shown = found.filter(
    (entry) => !goal || guideFor(entry.id).goals.includes(goal)
  );
  const groups = GALLERY_GROUPS.filter((group) =>
    shown.some((entry) => entry.group === group.id)
  );
  const filtering = words.length > 0 || goal !== null;
  const clear = () => {
    setQuery('');
    setGoal(null);
    search.current?.focus();
  };
  const ask = `I’m building a Levuche page. Which of the sections listed at ${absoluteUrl('/llms.txt')} fits this best, and why: ${query.trim() || 'my page'}?`;

  return (
    // Only the search field stays in view while the page scrolls (from lg,
    // under the site header); the hint, the goals and the count scroll away
    // with the rest, so the bar covers little (website#383). It is a child
    // of the outer div, which holds every section, so it sticks all the way
    // down. The sections' lg:scroll-mt is this bar's height and a little.
    <div className="flex flex-col">
      <div
        role="search"
        aria-label="Sections"
        className="bg-lv-canvas border-lv-line z-20 -mx-2 flex flex-col gap-1.5 px-2 py-3 lg:sticky lg:top-(--lv-header-h) lg:border-b"
      >
        <label htmlFor={searchId} className="text-small font-semibold">
          Search sections
        </label>
        <div className="relative">
          <SearchIcon
            aria-hidden
            className="text-lv-text-2 pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2"
          />
          <input
            ref={search}
            id={searchId}
            type="search"
            value={query}
            aria-describedby={hintId}
            autoComplete="off"
            placeholder="Video, booking, Instagram, reviews…"
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && query) {
                event.preventDefault();
                setQuery('');
              }
            }}
            className="border-lv-line-strong bg-lv-surface text-lv-text rounded-tile min-h-control w-full border-2 py-2 pr-12 pl-10 text-base [&::-webkit-search-cancel-button]:hidden"
          />
          <kbd
            aria-hidden
            className="border-lv-line text-lv-text-2 text-small absolute top-1/2 right-3 -translate-y-1/2 rounded border px-1.5 font-mono max-sm:hidden"
          >
            /
          </kbd>
        </div>
      </div>
      <div className="flex flex-col gap-10 pt-2">
        <div className="flex flex-col gap-4">
          <p id={hintId} className="text-lv-text-2 text-small m-0">
            By name, what it does or a service, like YouTube or Calendly. Press
            / to search from anywhere on the page.
          </p>
          <div
            role="group"
            aria-label="What should your page do?"
            className="flex flex-col gap-2"
          >
            <p aria-hidden className="text-small m-0 font-semibold">
              What should your page do?
            </p>
            <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
              <li>
                <button
                  type="button"
                  aria-pressed={goal === null}
                  onClick={() => setGoal(null)}
                  className={cn(chip, goal === null ? chipOn : chipOff)}
                >
                  {/* {' '} keeps the name and its count apart when read as
                      text (website#356). */}
                  Everything <span className="opacity-80">{found.length}</span>
                </button>
              </li>
              {GOALS.map((item) => {
                const count = found.filter((entry) =>
                  guideFor(entry.id).goals.includes(item.id)
                ).length;
                const on = goal === item.id;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setGoal(on ? null : item.id)}
                      className={cn(chip, on ? chipOn : chipOff)}
                    >
                      {item.title}{' '}
                      <span className="opacity-80">
                        {count}
                        <span className="sr-only"> sections</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
          <p
            role="status"
            className="text-lv-text-2 text-small m-0"
            data-testid="section-count"
          >
            {filtering
              ? shown.length === 1
                ? '1 section fits.'
                : `${shown.length} sections fit.`
              : `${GALLERY.length} sections.`}
          </p>
        </div>

        <ThemeBar look={look} onChange={change} onReset={reset} />

        {shown.length === 0 ? (
          <div className="border-lv-line rounded-card flex flex-col items-start gap-3 border-2 border-dashed p-6">
            <h2 className="text-lead m-0 font-bold">
              No section fits {query.trim() ? `“${query.trim()}”` : 'that'} yet
            </h2>
            <p className="text-lv-text-2 text-body m-0">
              Try fewer or other words, or a goal on its own. You can also ask
              an AI app which section would fit.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={clear}
                className={cn(chip, chipOff)}
              >
                <XIcon aria-hidden className="size-4" />
                Clear the search
              </button>
              <a
                href={`https://claude.ai/new?q=${encodeURIComponent(ask)}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-lv-link text-small font-semibold"
              >
                Ask Claude which section fits
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
        ) : null}

        {!filtering ? (
          <nav aria-label="Kinds of section">
            <ul className="m-0 flex list-none flex-wrap gap-x-5 gap-y-2 p-0">
              {GALLERY_GROUPS.map((group) => (
                <li key={group.id}>
                  <a
                    href={`#${group.id}`}
                    className="text-lv-link font-semibold"
                  >
                    {group.title}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        ) : null}

        {groups.map((group) => (
          <section
            key={group.id}
            id={group.id}
            aria-labelledby={`${group.id}-title`}
            className="flex scroll-mt-4 flex-col gap-5 lg:scroll-mt-32"
          >
            <h2 id={`${group.id}-title`} className="text-title m-0">
              {group.title}
            </h2>
            <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,340px),1fr))] gap-6 p-0">
              {shown
                .filter((entry) => entry.group === group.id)
                .map((entry) => (
                  <SectionCard key={entry.id} entry={entry} theme={theme} />
                ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

function SectionCard({
  entry,
  theme,
}: {
  entry: GalleryEntry;
  theme: ReturnType<typeof galleryTheme>;
}) {
  const count = variations(entry.id).reduce(
    (sum, variation) => sum + variation.options.length,
    0
  );
  const guide = guideFor(entry.id);
  return (
    <li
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
            {sectionTitle(entry)}
          </Link>
        </h3>
        {/* Not in the editor's list of sections (website#435). */}
        {isLinkSection(entry.id) ? (
          <p
            className="bg-lv-accent-soft text-lv-on-accent-soft text-small m-0 w-fit rounded-full px-3 py-1 font-semibold"
            data-link-only
          >
            Added by pasting a link
          </p>
        ) : null}
        <p className="text-lv-text-2 text-small m-0">
          {galleryInfo(entry.id)?.summary}
        </p>
        {guide.goals.length ? (
          <p className="text-lv-text-2 text-small m-0">
            <span className="sr-only">Helps you: </span>
            {guide.goals.map(goalTitle).join(' · ')}
          </p>
        ) : null}
      </div>
      <BlockPreview
        id={entry.id}
        settings={entry.sample}
        {...(entry.beside ? { beside: entry.beside } : {})}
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
