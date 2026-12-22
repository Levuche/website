'use client';

import { SearchIcon, XIcon } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { CATEGORIES, EXAMPLES } from '@/lib/examples';
import { exampleCard, type ExampleCardData } from '@/lib/examples/cards';
import { newestFirst } from '@/lib/examples/newest';
import type { CategoryId } from '@/lib/examples/types';
import { GOALS, type Goal } from '@/lib/gallery-guide';
import { cn } from '@/lib/utils';
import { ExampleCard } from './example-card';
import { ExamplePreviews } from './example-preview';

/*
 * The gallery's grid at /examples: every example page, the newest first,
 * filtered by category, goal, light or dark, and words. The filters live in
 * the address (?category=food&goal=sell&style=dark&q=bread), so a view can
 * be shared and Back brings the last one back. 24 cards at a time. A card
 * opens its example in the preview window (example-preview.tsx).
 */

const PAGE = 24;

type Style = 'light' | 'dark';

/** The filters in the address, with anything unknown dropped. */
function readFilters(params: URLSearchParams) {
  const category = params.get('category');
  const goal = params.get('goal');
  const style = params.get('style');
  return {
    category: CATEGORIES.some((item) => item.id === category)
      ? (category as CategoryId)
      : null,
    goal: GOALS.some((item) => item.id === goal) ? (goal as Goal) : null,
    style: style === 'light' || style === 'dark' ? (style as Style) : null,
    q: (params.get('q') ?? '').slice(0, 80),
  };
}

type Filters = ReturnType<typeof readFilters>;

const words = (text: string) =>
  text.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '');

function matches(card: ExampleCardData & { text: string }, filters: Filters) {
  if (filters.category && card.category !== filters.category) return false;
  if (filters.goal && !card.goals.includes(filters.goal)) return false;
  if (filters.style && card.scheme !== filters.style) return false;
  const query = words(filters.q).split(/\s+/).filter(Boolean);
  return query.every((word) => card.text.includes(word));
}

function Pill({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cn(
        'text-small inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 px-4 font-semibold',
        pressed
          ? 'border-lv-brand bg-lv-brand text-lv-on-brand'
          : 'border-lv-line text-lv-text hover:border-lv-link'
      )}
    >
      {children}
    </button>
  );
}

export function ExamplesBrowser() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  // While an example's preview window is open the address is the example's
  // own page; keep the gallery's filters as they were until it closes.
  const [home] = useState(pathname);
  const live = readFilters(new URLSearchParams(params.toString()));
  const [kept, setKept] = useState(live);
  const atHome = pathname === home;
  if (atHome && JSON.stringify(live) !== JSON.stringify(kept)) setKept(live);
  const filters = atHome ? live : kept;
  const [shown, setShown] = useState(PAGE);
  const [query, setQuery] = useState(filters.q);
  // The address change waiting for typing to pause. Any other change of
  // filters cancels it, so it can't bring back filters from before.
  const typing = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(typing.current), []);

  const cards = useMemo(
    () =>
      newestFirst(EXAMPLES).map((example) => {
        const card = exampleCard(example);
        return {
          ...card,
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
        };
      }),
    []
  );

  /** Changes the filters in the address: a new entry, so Back undoes it. */
  const set = (change: Partial<Filters>, replace = false) => {
    const next = { ...filters, ...change };
    const search = new URLSearchParams();
    if (next.category) search.set('category', next.category);
    if (next.goal) search.set('goal', next.goal);
    if (next.style) search.set('style', next.style);
    if (next.q.trim()) search.set('q', next.q.trim());
    const address = search.size ? `${pathname}?${search}` : pathname;
    clearTimeout(typing.current);
    setShown(PAGE);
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

  const found = cards.filter((card) => matches(card, filters));
  const counts = (category: CategoryId | null) =>
    cards.filter((card) => matches(card, { ...filters, category })).length;
  const filtered =
    filters.category || filters.goal || filters.style || filters.q;
  const clear = () => {
    setQuery('');
    set({ category: null, goal: null, style: null, q: '' });
  };

  return (
    <ExamplePreviews from="gallery">
      <div className="flex flex-col gap-6" data-testid="examples-browser">
        <div className="flex flex-col gap-4">
          <label className="max-w-form relative block">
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
              className="bg-lv-surface border-lv-line text-lv-text focus-visible:outline-lv-focus min-h-12 w-full rounded-full border-2 pr-4 pl-12 text-base focus-visible:outline-2"
            />
          </label>
          <div
            role="group"
            aria-label="Category"
            className="flex flex-wrap gap-2"
          >
            <Pill
              pressed={!filters.category}
              onClick={() => set({ category: null })}
            >
              All categories
              <span className="opacity-75">{counts(null)}</span>
            </Pill>
            {CATEGORIES.map((category) => (
              <Pill
                key={category.id}
                pressed={filters.category === category.id}
                onClick={() =>
                  set({
                    category:
                      filters.category === category.id ? null : category.id,
                  })
                }
              >
                {category.title}
                <span className="opacity-75">{counts(category.id)}</span>
              </Pill>
            ))}
          </div>
          <div className="flex flex-wrap gap-x-6 gap-y-3">
            <div
              role="group"
              aria-label="Goal"
              className="flex flex-wrap gap-2"
            >
              {GOALS.map((goal) => (
                <Pill
                  key={goal.id}
                  pressed={filters.goal === goal.id}
                  onClick={() =>
                    set({ goal: filters.goal === goal.id ? null : goal.id })
                  }
                >
                  {goal.title}
                </Pill>
              ))}
            </div>
            <div
              role="group"
              aria-label="Style"
              className="flex flex-wrap gap-2"
            >
              {(['light', 'dark'] as const).map((style) => (
                <Pill
                  key={style}
                  pressed={filters.style === style}
                  onClick={() =>
                    set({ style: filters.style === style ? null : style })
                  }
                >
                  {style === 'light' ? 'Light' : 'Dark'}
                </Pill>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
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
          <ul className="m-0 grid list-none grid-cols-[repeat(auto-fill,minmax(min(100%,220px),1fr))] gap-5 p-0">
            {found.slice(0, shown).map((card) => (
              <li key={`${card.category}/${card.slug}`} className="min-w-0">
                <ExampleCard
                  example={card}
                  headingLevel={2}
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
            <Button variant="outline" onClick={() => setShown(shown + PAGE)}>
              Show more ({found.length - shown} left)
            </Button>
          </div>
        ) : null}
      </div>
    </ExamplePreviews>
  );
}
