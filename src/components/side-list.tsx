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
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

/** A row inside a group: a niche, a layout, a section. */
export interface SideItem {
  label: string;
  href: string;
  current: boolean;
}

/** A row of the list: a category, a topic, a kind of section. */
export interface SideGroup {
  id: string;
  title: string;
  href: string;
  count: number;
  /** What it holds, shown while it is the open one. */
  items: SideItem[];
}

/** What a page calls its groups and what is in them. */
export interface SideWords {
  /** The groups: the list's name and the phone button's ("Categories"). */
  groups: string;
  /** What a group holds ("Niches", as in "Niches in Food and drink"). */
  items: string;
  /** The row that shows everything ("All showcases"). */
  all: string;
  /** The find box ("Find a category or niche"). */
  find: string;
  /** When the find box finds nothing. */
  none: string;
}

type Pick = (id: string | null) => void;

/** Items shown under the open group before "Show all". */
const FIRST_ITEMS = 8;
/** Items a search in the list shows at most. */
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

/**
 * Turns the site's smooth scrolling off for the jump a press is about to
 * make. A slow scroll past sections that are drawn as they come near makes
 * them grow on the way, and ends far from the place asked for.
 */
function jumpAtOnce() {
  const root = document.documentElement;
  const before = root.style.scrollBehavior;
  root.style.scrollBehavior = 'auto';
  setTimeout(() => {
    root.style.scrollBehavior = before;
  }, 200);
}

function RowLink({
  href,
  current,
  count,
  onPick,
  children,
}: {
  href: string;
  current: boolean;
  count?: number;
  onPick?: () => void;
  children: ReactNode;
}) {
  const className = cn(row, current && 'bg-lv-brand-soft font-semibold');
  const inside = (
    <>
      {current ? <CheckIcon aria-hidden className="size-4 shrink-0" /> : null}
      <span className="min-w-0 break-words">{children}</span>{' '}
      {count === undefined ? null : <Count>{count}</Count>}
    </>
  );
  // A place on this same page: the browser's own jump, at once (jumpAtOnce).
  return href.startsWith('#') ? (
    <a
      href={href}
      aria-current={current ? 'true' : undefined}
      onClick={() => {
        jumpAtOnce();
        onPick?.();
      }}
      className={className}
    >
      {inside}
    </a>
  ) : (
    <Link
      href={href}
      prefetch={false}
      aria-current={current ? 'page' : undefined}
      onClick={onPick}
      className={className}
    >
      {inside}
    </Link>
  );
}

function FindBox({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="relative block shrink-0">
      <span className="sr-only">{label}</span>
      <SearchIcon
        aria-hidden
        className="text-lv-text-3 pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
      />
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={label}
        className="bg-lv-surface border-lv-line-strong text-lv-text placeholder:text-lv-text-3 focus-visible:outline-lv-focus min-h-control sm:text-ui w-full rounded-full border-2 pr-3 pl-10 text-base focus-visible:outline-2"
      />
    </label>
  );
}

/** What the find box finds: groups first, then items in any of them. */
function Found({
  groups,
  find,
  none,
  onPick,
}: {
  groups: SideGroup[];
  find: string;
  none: string;
  onPick?: Pick;
}) {
  const asked = plain(find).split(/\s+/);
  const has = (text: string) => {
    const hay = plain(text);
    return asked.every((word) => hay.includes(word));
  };
  const foundGroups = groups.filter((group) => has(group.title));
  const foundItems = groups.flatMap((group) =>
    group.items.filter((item) => has(item.label))
  );
  if (!foundGroups.length && !foundItems.length)
    return (
      <p role="status" className="text-ui text-lv-text-2 m-0 px-2.5 py-2">
        {none}
      </p>
    );
  return (
    <ul className="m-0 flex list-none flex-col p-0">
      {foundGroups.map((group) => (
        <li key={group.id}>
          <RowLink
            href={group.href}
            current={false}
            count={group.count}
            onPick={() => onPick?.(group.id)}
          >
            {group.title}
          </RowLink>
        </li>
      ))}
      {foundItems.slice(0, MOST_FOUND).map((item) => (
        <li key={item.href}>
          <RowLink href={item.href} current={item.current}>
            {item.label}
          </RowLink>
        </li>
      ))}
    </ul>
  );
}

interface SideListProps {
  groups: SideGroup[];
  words: SideWords;
  /** The group whose page this is, or that holds the current item. */
  open: string | null;
  /** Where the row that shows everything leads. */
  allHref: string;
  total: number;
  /** Told which group a visitor picks, on a page that holds them all. */
  onPick?: Pick;
}

/**
 * The side list (from `lg`) of the pages whose choices grow: /showcases,
 * /examples, /components and /blog. Every group with how many it holds, and
 * the open one's items under it. Everything is a link drawn on the server,
 * so it works with no script and search engines can follow it; a script
 * adds the find box and "Show all". It stays beside the content and scrolls
 * by itself. A page with a bar that sticks above it sets `--side-list-top`
 * to the bar's height.
 *
 * On narrower screens a button opens the same list as a full screen (a
 * modal <dialog>: Close or Escape leaves it): a group first, then its
 * items. With no script, a plain list takes the button's place.
 */
export function SideList(props: SideListProps) {
  const { groups, words, open, allHref, total, onPick } = props;
  const [find, setFind] = useState('');
  // The group with every item showing: another one starts short again.
  const [every, setEvery] = useState<string | null>(null);
  const [dialog, setDialog] = useState(false);
  const chosen = groups.find((group) => group.id === open) ?? null;
  const onItem = chosen?.items.some((item) => item.current) ?? false;

  return (
    <>
      <aside
        data-testid="side-list"
        className="hidden w-64 shrink-0 flex-col gap-2.5 lg:sticky lg:top-[calc(var(--lv-header-h)+var(--side-list-top,0px)+1rem)] lg:flex lg:max-h-[calc(100dvh-var(--lv-header-h)-var(--side-list-top,0px)-2rem)]"
      >
        <FindBox label={words.find} value={find} onChange={setFind} />
        <nav
          aria-label={words.groups}
          className="-mx-1 min-h-0 overflow-y-auto overscroll-contain px-1 pb-1"
        >
          {find.trim() ? (
            <Found
              groups={groups}
              find={find}
              none={words.none}
              onPick={onPick}
            />
          ) : (
            <ul className="m-0 flex list-none flex-col p-0">
              <li>
                <RowLink
                  href={allHref}
                  current={!chosen}
                  count={total}
                  onPick={() => onPick?.(null)}
                >
                  {words.all}
                </RowLink>
              </li>
              {groups.map((group) => (
                <li key={group.id}>
                  <RowLink
                    href={group.href}
                    current={group.id === open && !onItem}
                    count={group.count}
                    onPick={() => onPick?.(group.id)}
                  >
                    {group.title}
                  </RowLink>
                  {group.id === open && group.items.length ? (
                    <div className="border-lv-line ml-4 border-l-2 pl-2">
                      <ul
                        aria-label={`${words.items} in ${group.title}`}
                        className="m-0 flex list-none flex-col p-0"
                      >
                        {group.items.map((item, i) => (
                          <li
                            key={item.href}
                            hidden={
                              i >= FIRST_ITEMS &&
                              every !== group.id &&
                              !item.current
                            }
                          >
                            <RowLink href={item.href} current={item.current}>
                              {item.label}
                            </RowLink>
                          </li>
                        ))}
                      </ul>
                      {group.items.length > FIRST_ITEMS &&
                      every !== group.id ? (
                        <button
                          type="button"
                          onClick={() => setEvery(group.id)}
                          className={cn(row, 'text-lv-link font-semibold')}
                        >
                          Show all {number(group.items.length)}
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
          data-testid="side-list-button"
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
                <span className="sr-only">{words.groups}: </span>
                {chosen.title}
              </>
            ) : (
              words.groups
            )}
          </span>
        </button>
        <noscript>
          <ul className="text-ui m-0 mt-3 flex list-none flex-wrap gap-x-4 gap-y-2 p-0">
            {groups.map((group) => (
              <li key={group.id}>
                <a href={group.href} className="text-lv-link font-semibold">
                  {group.title}
                </a>
              </li>
            ))}
          </ul>
        </noscript>
        {dialog ? (
          <PhoneList
            {...props}
            onItem={onItem}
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
  groups,
  words,
  open,
  allHref,
  total,
  onPick,
  onItem,
  onClose,
}: SideListProps & {
  /** An item is chosen, rather than a whole group. */
  onItem: boolean;
  onClose: () => void;
}) {
  const [find, setFind] = useState('');
  const [inside, setInside] = useState(open);
  const titleId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const top = useRef<HTMLHeadingElement>(null);
  const shown = groups.find((group) => group.id === inside) ?? null;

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

  /** Goes into a group, or back to them all (null). */
  const go = (id: string | null) => {
    setInside(id);
    setFind('');
    // The row pressed is gone: start again at the top of the new list.
    top.current?.focus();
  };

  return (
    <dialog
      ref={dialog}
      aria-labelledby={titleId}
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
              aria-label={`Back to all ${words.groups.toLowerCase()}`}
              onClick={() => go(null)}
              className={cn(iconButton, '-ml-3')}
            >
              <ChevronLeftIcon aria-hidden className="size-5" />
            </button>
          ) : null}
          <h2
            ref={top}
            id={titleId}
            tabIndex={-1}
            className="text-h4 m-0 min-w-0 flex-1 break-words outline-none"
          >
            {shown ? shown.title : words.groups}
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
        <FindBox label={words.find} value={find} onChange={setFind} />
        <nav
          aria-label={words.groups}
          className="-mx-1 min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 pb-6"
        >
          {find.trim() ? (
            <Found
              groups={groups}
              find={find}
              none={words.none}
              onPick={onPick}
            />
          ) : shown ? (
            <ul className="m-0 flex list-none flex-col p-0">
              <li>
                <RowLink
                  href={shown.href}
                  current={shown.id === open && !onItem}
                  count={shown.count}
                  onPick={() => onPick?.(shown.id)}
                >
                  All of {shown.title}
                </RowLink>
              </li>
              {shown.items.map((item) => (
                <li key={item.href}>
                  <RowLink href={item.href} current={item.current}>
                    {item.label}
                  </RowLink>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="m-0 flex list-none flex-col p-0">
              <li>
                <RowLink
                  href={allHref}
                  current={!groups.some((group) => group.id === open)}
                  count={total}
                  onPick={() => onPick?.(null)}
                >
                  {words.all}
                </RowLink>
              </li>
              {groups.map((group) => (
                <li key={group.id}>
                  {group.items.length ? (
                    <button
                      type="button"
                      onClick={() => go(group.id)}
                      className={row}
                    >
                      <span className="min-w-0 break-words">{group.title}</span>{' '}
                      <Count>{group.count}</Count>
                      <ChevronRightIcon
                        aria-hidden
                        className="text-lv-text-3 size-4 shrink-0"
                      />
                    </button>
                  ) : (
                    // Nothing inside to go into: straight to its page.
                    <RowLink
                      href={group.href}
                      current={group.id === open}
                      count={group.count}
                      onPick={() => onPick?.(group.id)}
                    >
                      {group.title}
                    </RowLink>
                  )}
                </li>
              ))}
            </ul>
          )}
        </nav>
      </div>
    </dialog>
  );
}
