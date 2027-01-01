'use client';

import { SearchIcon, XIcon } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { SideGroup } from '@/components/side-list';
import { Button } from '@/components/ui/button';
import {
  NativeSelect,
  NativeSelectOption,
} from '@/components/ui/native-select';
import type { ExampleCardData } from '@/lib/examples/cards';
import { LAYOUTS } from '@/lib/examples/side-words';
import { GOALS, type Goal } from '@/lib/gallery-guide';
import { ExampleCard } from './example-card';
import { ExamplePreviews } from './example-preview';
import { EXAMPLE_GRID, ExamplesFrame } from './examples-frame';

/*
 * The examples to look through, on /examples and on each category's page:
 * a search and two menus (goal, light or dark) over the side list and the
 * cards. The filters live in the address (?goal=sell&style=dark&q=bread),
 * so a view can be shared and Back brings the last one back, and the side
 * list's links keep them. Older links to /examples?category=food still
 * work. A card opens its example in the preview window (example-preview.tsx).
 */

type Style = 'light' | 'dark';

/** The filters in the address, with anything unknown dropped. */
function readFilters(params: URLSearchParams, categories: string[]) {
  const category = params.get('category');
  const goal = params.get('goal');
  const style = params.get('style');
  return {
    category: category && categories.includes(category) ? category : null,
    goal: GOALS.some((item) => item.id === goal) ? (goal as Goal) : null,
    style: style === 'light' || style === 'dark' ? (style as Style) : null,
    q: (params.get('q') ?? '').slice(0, 80),
  };
}

type Filters = ReturnType<typeof readFilters>;

const words = (text: string) =>
  text.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');

function matches(card: ExampleCardData, text: string, filters: Filters) {
  if (filters.category && card.category !== filters.category) return false;
  if (filters.goal && !card.goals.includes(filters.goal)) return false;
  if (filters.style && card.scheme !== filters.style) return false;
  const query = words(filters.q).split(/\s+/).filter(Boolean);
  return query.every((word) => text.includes(word));
}

export function ExamplesBrowser({
  examples,
  groups,
  category = null,
  total,
  from,
  perPage,
  headingLevel,
  children,
}: {
  /** The examples of this page, in the order they show. */
  examples: ExampleCardData[];
  /** The side list's. */
  groups: SideGroup[];
  /** The category whose page this is. */
  category?: string | null;
  /** Every example there is. */
  total: number;
  /** For the example_open goal: gallery or category. */
  from: string;
  /** Cards at a time. */
  perPage: number;
  /** Of each card's title: 3 puts an "Examples" heading above them. */
  headingLevel: 2 | 3;
  /** Shown above the cards until something is searched or picked. */
  children?: ReactNode;
}) {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  // While an example's preview window is open the address is the example's
  // own page; keep the gallery's filters as they were until it closes.
  const [home] = useState(pathname);
  const live = readFilters(
    new URLSearchParams(params.toString()),
    category
      ? []
      : groups.map((group) => group.id).filter((id) => id !== LAYOUTS)
  );
  const [kept, setKept] = useState(live);
  const atHome = pathname === home;
  if (atHome && JSON.stringify(live) !== JSON.stringify(kept)) setKept(live);
  const filters = atHome ? live : kept;
  const [shown, setShown] = useState(perPage);
  const [query, setQuery] = useState(filters.q);
  // The address change waiting for typing to pause. Any other change of
  // filters cancels it, so it can't bring back filters from before.
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(typing.current), []);

  const cards = useMemo(
    () =>
      // The card itself, never a copy: a copy would work out its sections.
      examples.map((card) => ({
        card,
        text: words(
          [
            card.name,
            card.tagline,
            card.categoryTitle,
            card.layout,
            card.themeName,
            ...card.sections,
          ].join(' ')
        ),
      })),
    [examples]
  );

  /** The filters as an address's search, empty when nothing is picked. */
  const searchOf = (next: Filters) => {
    const search = new URLSearchParams();
    if (next.category) search.set('category', next.category);
    if (next.goal) search.set('goal', next.goal);
    if (next.style) search.set('style', next.style);
    if (next.q.trim()) search.set('q', next.q.trim());
    return search.size ? `?${search}` : '';
  };

  /** Changes the filters in the address: a new entry, so Back undoes it. */
  const set = (change: Partial<Filters>, replace = false) => {
    const address = `${pathname}${searchOf({ ...filters, ...change })}`;
    clearTimeout(typing.current);
    setShown(perPage);
    if (replace) router.replace(address, { scroll: false });
    else router.push(address, { scroll: false });
  };

  // Typing updates the address after a pause, without a Back step per key.
  const type = (text: string) => {
    setQuery(text);
    clearTimeout(typing.current);
    typing.current = setTimeout(() => set({ q: text }, true), 300);
  };

  // Back or a shared address changes the words: show them in the box.
  const [lastQ, setLastQ] = useState(filters.q);
  if (filters.q !== lastQ) {
    setLastQ(filters.q);
    setQuery(filters.q);
  }

  const found = cards
    .filter(({ card, text }) => matches(card, text, filters))
    .map(({ card }) => card);
  const filtered = filters.goal || filters.style || filters.q;
  // Another category keeps what was searched and picked.
  const keep = searchOf({ ...filters, category: null });
  const side = groups.map((group) =>
    group.id === LAYOUTS ? group : { ...group, href: `${group.href}${keep}` }
  );
  const clear = () => {
    setQuery('');
    set({ goal: null, style: null, q: '' });
  };

  const controls = (
    <div className="flex flex-col gap-3 lg:flex-row">
      <label className="lg:max-w-form relative block w-full">
        <span className="sr-only">Search examples</span>
        <SearchIcon
          aria-hidden
          className="text-lv-text-2 pointer-events-none absolute top-1/2 left-4 size-5 -translate-y-1/2"
        />
        <input
          type="search"
          value={query}
          onChange={(event) => type(event.target.value)}
          placeholder="Search: bakery, yoga, booking, dark…"
          className="bg-lv-surface border-lv-line-strong text-lv-text placeholder:text-lv-text-3 focus-visible:outline-lv-focus min-h-12 w-full rounded-full border-2 pr-4 pl-12 text-base focus-visible:outline-2"
        />
      </label>
      <div className="grid grid-cols-2 gap-3 lg:flex lg:gap-3">
        <div className="min-w-0 lg:w-56">
          <NativeSelect
            aria-label="Goal"
            className="min-h-12 rounded-full pl-4"
            value={filters.goal ?? ''}
            onChange={(event) =>
              set({ goal: (event.target.value || null) as Goal | null })
            }
          >
            <NativeSelectOption value="">Any goal</NativeSelectOption>
            {GOALS.map((goal) => (
              <NativeSelectOption key={goal.id} value={goal.id}>
                {goal.title}
              </NativeSelectOption>
            ))}
          </NativeSelect>
        </div>
        <div className="min-w-0 lg:w-44">
          <NativeSelect
            aria-label="Style"
            className="min-h-12 rounded-full pl-4"
            value={filters.style ?? ''}
            onChange={(event) =>
              set({ style: (event.target.value || null) as Style | null })
            }
          >
            <NativeSelectOption value="">Light or dark</NativeSelectOption>
            <NativeSelectOption value="light">Light</NativeSelectOption>
            <NativeSelectOption value="dark">Dark</NativeSelectOption>
          </NativeSelect>
        </div>
      </div>
    </div>
  );

  return (
    <ExamplePreviews from={from}>
      <div data-testid="examples-browser">
        <ExamplesFrame
          groups={side}
          open={category ?? filters.category}
          allHref={`/examples${keep}`}
          total={total}
          controls={controls}
        >
          {filtered ? null : children}
          {headingLevel === 3 ? (
            <h2 className="text-title m-0">Examples</h2>
          ) : null}
          <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
            <p
              role="status"
              className="text-lv-text-2 text-body m-0"
              data-testid="examples-count"
            >
              {found.length === cards.length
                ? `${found.length} example pages`
                : `${found.length} of ${cards.length} example pages`}
            </p>
            {filtered ? (
              <button
                type="button"
                onClick={clear}
                className="text-lv-link text-small inline-flex min-h-10 items-center gap-1 font-semibold"
              >
                <XIcon aria-hidden className="size-4" />
                Clear filters
              </button>
            ) : null}
          </div>

          {found.length ? (
            <ul className={EXAMPLE_GRID}>
              {found.slice(0, shown).map((card) => (
                <li key={`${card.category}/${card.slug}`} className="min-w-0">
                  <ExampleCard
                    example={card}
                    headingLevel={headingLevel}
                    className="h-full"
                  />
                </li>
              ))}
            </ul>
          ) : (
            <div className="bg-lv-surface-2 rounded-card flex flex-col items-start gap-3 p-6">
              <p className="text-body m-0">No example matches all of these.</p>
              <Button variant="outline" onClick={clear}>
                Clear filters
              </Button>
            </div>
          )}

          {found.length > shown ? (
            <div className="flex justify-center">
              <Button
                variant="outline"
                onClick={() => setShown(shown + perPage)}
              >
                Show more ({found.length - shown} left)
              </Button>
            </div>
          ) : null}
        </ExamplesFrame>
      </div>
    </ExamplePreviews>
  );
}
