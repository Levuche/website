'use client';

import {
  CheckIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ListFilterIcon,
  SearchIcon,
  XIcon,
} from 'lucide-react';
import Link from 'next/link';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export interface SideNiche {
  label: string;
  href: string;
  count: number;
  current: boolean;
}

export interface SideCategory {
  id: string;
  title: string;
  href: string;
  count: number;
  niches: SideNiche[];
}

/** Niches shown under the open category before "Show all". */
const FIRST_NICHES = 8;
/** Niches a search in the list shows at most. */
const MOST_FOUND = 40;

const number = (value: number) => value.toLocaleString('en-US');

/** Lower case, no accents, so "resume" finds "Résumé writer". */
const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

const row =
  'text-ui text-lv-text hover:bg-lv-surface-2 focus-visible:outline-lv-focus rounded-tile flex min-h-10 w-full items-center gap-2 px-2.5 py-1.5 text-left no-underline focus-visible:outline-2 focus-visible:-outline-offset-2 pointer-coarse:min-h-11';

function Count({ children }: { children: number }) {
  return (
    <span className="text-caption text-lv-text-3 ml-auto shrink-0">
      {number(children)}
    </span>
  );
}

function RowLink({
  href,
  current,
  count,
  children,
}: {
  href: string;
  current: boolean;
  count?: number;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      prefetch={false}
      aria-current={current ? 'page' : undefined}
      className={cn(row, current && 'bg-lv-brand-soft font-semibold')}
    >
      {current ? <CheckIcon aria-hidden className="size-4 shrink-0" /> : null}
      <span className="min-w-0 break-words">{children}</span>{' '}
      {count === undefined ? null : <Count>{count}</Count>}
    </Link>
  );
}

function FindBox({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="relative block shrink-0">
      <span className="sr-only">Find a category or niche</span>
      <SearchIcon
        aria-hidden
        className="text-lv-text-3 pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder="Find a category or niche"
        className="bg-lv-surface border-lv-line-strong text-lv-text placeholder:text-lv-text-3 focus-visible:outline-lv-focus min-h-control sm:text-ui w-full rounded-full border-2 pr-3 pl-10 text-base focus-visible:outline-2"
      />
    </label>
  );
}

/** What the find box finds: categories first, then niches in any of them. */
function Found({
  categories,
  find,
}: {
  categories: SideCategory[];
  find: string;
}) {
  const words = plain(find).split(/\s+/);
  const has = (text: string) => {
    const hay = plain(text);
    return words.every((word) => hay.includes(word));
  };
  const groups = categories.filter((one) => has(one.title));
  const niches = categories.flatMap((one) =>
    one.niches.filter((niche) => has(niche.label))
  );
  if (!groups.length && !niches.length)
    return (
      <p role="status" className="text-ui text-lv-text-2 m-0 px-2.5 py-2">
        No category or niche has that name yet.
      </p>
    );
  return (
    <ul className="m-0 flex list-none flex-col p-0">
      {groups.map((one) => (
        <li key={one.id}>
          <RowLink href={one.href} current={false} count={one.count}>
            {one.title}
          </RowLink>
        </li>
      ))}
      {niches.slice(0, MOST_FOUND).map((niche) => (
        <li key={niche.href}>
          <RowLink href={niche.href} current={niche.current}>
            {niche.label}
          </RowLink>
        </li>
      ))}
    </ul>
  );
}

/**
 * The side list of /showcases (from `lg`): every category with how many
 * showcases it has, and the open one's niches under it. Everything is a
 * link drawn on the server, so it works with no script and search engines
 * can follow it; a script adds the find box and "Show all". It stays beside
 * the showcases and scrolls by itself.
 *
 * On narrower screens a Categories button opens the same list as a full
 * screen (a modal <dialog>: Close or Escape leaves it): a category first,
 * then its niches. With no script, a plain list takes the button's place.
 */
export function ShowcaseSideList({
  categories,
  open,
  allHref,
  total,
}: {
  categories: SideCategory[];
  /** The category whose page this is, or that holds the chosen niche. */
  open: string | null;
  allHref: string;
  total: number;
}) {
  const [find, setFind] = useState('');
  const [everyNiche, setEveryNiche] = useState(false);
  const [dialog, setDialog] = useState(false);
  const chosen = categories.find((one) => one.id === open) ?? null;
  const onNiche = chosen?.niches.some((niche) => niche.current) ?? false;

  return (
    <>
      <aside
        data-testid="showcase-side-list"
        className="hidden w-64 shrink-0 flex-col gap-2.5 lg:sticky lg:top-[calc(var(--lv-header-h)+1rem)] lg:flex lg:max-h-[calc(100dvh-var(--lv-header-h)-2rem)]"
      >
        <FindBox value={find} onChange={setFind} />
        <nav
          aria-label="Categories"
          className="-mx-1 min-h-0 overflow-y-auto overscroll-contain px-1 pb-1"
        >
          {find.trim() ? (
            <Found categories={categories} find={find} />
          ) : (
            <ul className="m-0 flex list-none flex-col p-0">
              <li>
                <RowLink href={allHref} current={!chosen} count={total}>
                  All showcases
                </RowLink>
              </li>
              {categories.map((one) => (
                <li key={one.id}>
                  <RowLink
                    href={one.href}
                    current={one.id === open && !onNiche}
                    count={one.count}
                  >
                    {one.title}
                  </RowLink>
                  {one.id === open && one.niches.length ? (
                    <div className="border-lv-line ml-4 border-l-2 pl-2">
                      <ul
                        aria-label={`Niches in ${one.title}`}
                        className="m-0 flex list-none flex-col p-0"
                      >
                        {one.niches.map((niche, i) => (
                          <li
                            key={niche.href}
                            hidden={
                              i >= FIRST_NICHES && !everyNiche && !niche.current
                            }
                          >
                            <RowLink href={niche.href} current={niche.current}>
                              {niche.label}
                            </RowLink>
                          </li>
                        ))}
                      </ul>
                      {one.niches.length > FIRST_NICHES && !everyNiche ? (
                        <button
                          type="button"
                          onClick={() => setEveryNiche(true)}
                          className={cn(row, 'text-lv-link font-semibold')}
                        >
                          Show all {number(one.niches.length)}
                        </button>
                      ) : null}
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </nav>
      </aside>

      <div className="lg:hidden">
        <button
          type="button"
          data-testid="showcase-categories-button"
          aria-haspopup="dialog"
          onClick={() => setDialog(true)}
          className={cn(
            'text-ui text-lv-text hover:border-lv-link focus-visible:outline-lv-focus min-h-control-md inline-flex max-w-full items-center gap-2 rounded-full border-2 px-4 text-left font-semibold focus-visible:outline-2 focus-visible:outline-offset-2',
            chosen ? 'bg-lv-brand-soft border-lv-link' : 'border-lv-line-strong'
          )}
        >
          <ListFilterIcon aria-hidden className="size-4.5 shrink-0" />
          <span className="min-w-0 break-words">
            {chosen ? (
              <>
                <span className="sr-only">Category: </span>
                {chosen.title}
              </>
            ) : (
              'Categories'
            )}
          </span>
        </button>
        <noscript>
          <ul className="text-ui m-0 mt-3 flex list-none flex-wrap gap-x-4 gap-y-2 p-0">
            {categories.map((one) => (
              <li key={one.id}>
                <a href={one.href} className="text-lv-link font-semibold">
                  {one.title}
                </a>
              </li>
            ))}
          </ul>
        </noscript>
        {dialog ? (
          <PhoneList
            categories={categories}
            start={open}
            allHref={allHref}
            atAll={!chosen}
            onNiche={onNiche}
            total={total}
            onClose={() => setDialog(false)}
          />
        ) : null}
      </div>
    </>
  );
}

const iconButton =
  'text-lv-text-2 hover:text-lv-text hover:bg-lv-surface-2 focus-visible:outline-lv-focus inline-flex size-11 shrink-0 items-center justify-center rounded-full focus-visible:outline-2';

function PhoneList({
  categories,
  start,
  allHref,
  atAll,
  onNiche,
  total,
  onClose,
}: {
  categories: SideCategory[];
  start: string | null;
  allHref: string;
  /** Every showcase is shown now. */
  atAll: boolean;
  /** A niche is chosen, rather than a whole category. */
  onNiche: boolean;
  total: number;
  onClose: () => void;
}) {
  const [find, setFind] = useState('');
  const [inside, setInside] = useState(start);
  const dialog = useRef<HTMLDialogElement>(null);
  const top = useRef<HTMLHeadingElement>(null);
  const shown = categories.find((one) => one.id === inside) ?? null;

  useEffect(() => {
    const node = dialog.current;
    if (!node) return;
    node.showModal();
    top.current?.focus();
    const root = document.documentElement;
    const overflow = root.style.overflow;
    root.style.overflow = 'hidden';
    return () => {
      root.style.overflow = overflow;
      if (node.open) node.close();
    };
  }, []);

  /** Goes into a category, or back to them all (null). */
  const go = (id: string | null) => {
    setInside(id);
    setFind('');
    // The row pressed is gone: start again at the top of the new list.
    top.current?.focus();
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby="showcase-categories-title"
      // Late in development, where React runs the effect twice
      // (screenshot.tsx has the same check).
      onClose={(event) => {
        if (!event.currentTarget.open) onClose();
      }}
      // A link leads to another list: the dialog's work is done.
      onClick={(event) => {
        if ((event.target as Element).closest('a')) dialog.current?.close();
      }}
      className="bg-lv-surface text-lv-text m-0 h-dvh max-h-none w-full max-w-none border-0 p-0 lg:hidden"
    >
      <div className="px-gutter flex h-full flex-col gap-3 pt-3">
        <div className="flex items-center gap-1">
          {shown ? (
            <button
              type="button"
              aria-label="Back to all categories"
              onClick={() => go(null)}
              className={cn(iconButton, '-ml-3')}
            >
              <ChevronLeftIcon aria-hidden className="size-5" />
            </button>
          ) : null}
          <h2
            ref={top}
            id="showcase-categories-title"
            tabIndex={-1}
            className="text-h4 m-0 min-w-0 flex-1 break-words outline-none"
          >
            {shown ? shown.title : 'Categories'}
          </h2>
          <button
            type="button"
            aria-label="Close"
            onClick={() => dialog.current?.close()}
            className={cn(iconButton, '-mr-3')}
          >
            <XIcon aria-hidden className="size-5" />
          </button>
        </div>
        <FindBox value={find} onChange={setFind} />
        <nav
          aria-label="Categories"
          className="-mx-1 min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 pb-6"
        >
          {find.trim() ? (
            <Found categories={categories} find={find} />
          ) : shown ? (
            <ul className="m-0 flex list-none flex-col p-0">
              <li>
                <RowLink
                  href={shown.href}
                  current={shown.id === start && !onNiche}
                  count={shown.count}
                >
                  All of {shown.title}
                </RowLink>
              </li>
              {shown.niches.map((niche) => (
                <li key={niche.href}>
                  <RowLink href={niche.href} current={niche.current}>
                    {niche.label}
                  </RowLink>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="m-0 flex list-none flex-col p-0">
              <li>
                <RowLink href={allHref} current={atAll} count={total}>
                  All showcases
                </RowLink>
              </li>
              {categories.map((one) => (
                <li key={one.id}>
                  <button
                    type="button"
                    onClick={() => go(one.id)}
                    className={row}
                  >
                    <span className="min-w-0 break-words">{one.title}</span>{' '}
                    <Count>{one.count}</Count>
                    <ChevronRightIcon
                      aria-hidden
                      className="text-lv-text-3 size-4 shrink-0"
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </nav>
      </div>
    </dialog>
  );
}
