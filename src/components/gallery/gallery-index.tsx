'use client';

import { componentLink } from '@levuche/ui';
import { SearchIcon, XIcon } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { SideList } from '@/components/side-list';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import {
  GALLERY,
  GALLERY_GROUPS,
  galleryInfo,
  sectionTitle,
  variations,
  type GalleryEntry,
  type GalleryGroup,
} from '@/lib/gallery';
import { GOALS, guideFor, goalTitle, type Goal } from '@/lib/gallery-guide';
import { sectionMatches, sectionSearchWords } from '@/lib/gallery-search';
import { isLinkSection } from '@/lib/link-sections';
import { absoluteUrl, siteUrl } from '@/lib/site';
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

const SIDE_WORDS = {
  groups: 'Kinds of section',
  items: 'Sections',
  all: 'All sections',
  find: 'Find a section',
  none: 'No section here has that name.',
};

/**
 * Every section a page can hold: a search and a menu of goals to narrow
 * them, the kinds of section down the side (SideList), then the sections in
 * groups, each drawn in the theme picked above them, with a link to its page
 * and a link to copy into the editor.
 */
export function GalleryIndex() {
  const [look, change, reset] = useGalleryLook();
  const theme = galleryTheme(look);
  const [query, setQuery] = useState('');
  const [goal, setGoal] = useState<Goal | null>(null);
  // The kind open in the side list: the one a visitor went to last.
  const [kind, setKind] = useState<GalleryGroup | null>(null);
  const searchId = useId();
  const goalId = useId();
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
  const side = groups.map((group) => {
    const entries = shown.filter((entry) => entry.group === group.id);
    return {
      id: group.id,
      title: group.title,
      href: `#${group.id}`,
      count: entries.length,
      items: entries.map((entry) => ({
        label: sectionTitle(entry),
        href: `/components/${entry.id}`,
        current: false,
      })),
    };
  });
  const countFor = (id: Goal) =>
    found.filter((entry) => guideFor(entry.id).goals.includes(id)).length;
  const filtering = words.length > 0 || goal !== null;
  const clear = () => {
    setQuery('');
    setGoal(null);
    search.current?.focus();
  };
  const ask = `I’m building a Levuche page. Which of the sections listed at ${absoluteUrl('/llms.txt')} fits this best, and why: ${query.trim() || 'my page'}?`;

  return (
    // Only the search field stays in view while the page scrolls (from lg,
    // under the site header); the hint, the goal and the count scroll away
    // with the rest, so the bar covers little (website#383). It is a child
    // of the outer div, which holds every section, so it sticks all the way
    // down. The sections' lg:scroll-mt is this bar's height and a little,
    // and --side-list-top keeps the side list below it.
    <div className="flex flex-col [--side-list-top:6.5rem]">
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
      <div className="flex flex-col gap-4 pt-2 lg:flex-row lg:items-start lg:gap-7 lg:pt-4">
        <SideList
          groups={side}
          words={SIDE_WORDS}
          open={kind}
          allHref="#all-sections"
          total={shown.length}
          onPick={(id) => setKind(id as GalleryGroup | null)}
        />
        <div
          id="all-sections"
          className="flex min-w-0 flex-1 scroll-mt-4 flex-col gap-10 lg:scroll-mt-32"
        >
          <div className="flex flex-col gap-4">
            <p id={hintId} className="text-lv-text-2 text-small m-0">
              By name, what it does or a service, like YouTube or Calendly.
              Press / to search from anywhere on the page.
            </p>
            <div className="flex max-w-xs flex-col gap-1.5">
              <label htmlFor={goalId} className="text-small font-semibold">
                What should your page do?
              </label>
              <NativeSelect
                id={goalId}
                value={goal ?? ''}
                onChange={(event) =>
                  setGoal((event.target.value || null) as Goal | null)
                }
              >
                <NativeSelectOption value="">
                  {`Everything (${found.length})`}
                </NativeSelectOption>
                {GOALS.map((item) => (
                  <NativeSelectOption key={item.id} value={item.id}>
                    {`${item.title} (${countFor(item.id)})`}
                  </NativeSelectOption>
                ))}
              </NativeSelect>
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
                No section fits {query.trim() ? `“${query.trim()}”` : 'that'}{' '}
                yet
              </h2>
              <p className="text-lv-text-2 text-body m-0">
                Try fewer or other words, or a goal on its own. You can also ask
                an AI app which section would fit.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={clear}
                  className="border-lv-line bg-lv-surface text-lv-text hover:border-lv-link text-small min-h-control-md inline-flex items-center gap-2 rounded-full border-2 px-3 py-1.5 font-semibold"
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
