'use client';

import { ChevronDown, Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type HeaderLink = {
  href: string;
  label: string;
  /** The page this link is for, to mark it as the one open. */
  id?:
    | 'pricing'
    | 'components'
    | 'examples'
    | 'showcases'
    | 'agents'
    | 'blog'
    | 'docs';
  /** The width it is on the header's row from. None: always in the menu. */
  row?: 'sm' | 'lg' | 'xl';
};

/** Leaves a link out of the menu once it is on the row. */
const ON_ROW = { sm: 'sm:hidden', lg: 'lg:hidden', xl: 'xl:hidden' };

/**
 * The header's menu: the links that aren't on the row, in a panel under the
 * header. It is Menu on narrower screens and More from `lg`, where most
 * links are on the row. Then `logIn` (an item of its own that phones only show, as Log
 * in is on the row from `sm`). Escape, a click outside or choosing a link
 * closes it.
 *
 * It also keeps `--lv-header-h` on <html> equal to the sticky header's
 * real height (it can wrap on the narrowest phones), so anchors and sticky
 * parts of a page land below it. globals.css holds the no-script value.
 */
export function HeaderMenu({
  links,
  current,
  logIn,
}: {
  links: HeaderLink[];
  current: HeaderLink['id'] | null;
  /** The Log in item, an `<li>` or nothing (`LogInMenuItem`). */
  logIn?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const header = root.current?.closest('header');
    if (!header || typeof ResizeObserver === 'undefined') return;
    const html = document.documentElement;
    // Rounded up: a part of a pixel less would leave the header over the top
    // of what an anchor scrolls to.
    const keep = () =>
      html.style.setProperty(
        '--lv-header-h',
        `${Math.ceil(header.getBoundingClientRect().height)}px`
      );
    keep();
    const watch = new ResizeObserver(keep);
    watch.observe(header);
    return () => {
      watch.disconnect();
      html.style.removeProperty('--lv-header-h');
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    const onPointer = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onPointer);
    };
  }, [open]);

  return (
    <div ref={root} className="flex items-center">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((was) => !was)}
        className="text-lv-text-2 hover:text-lv-text rounded-tile min-h-control-md min-w-control-md inline-flex items-center justify-center gap-1.5 px-1 font-semibold"
      >
        {open ? (
          <X aria-hidden className="size-5 lg:hidden" />
        ) : (
          <Menu aria-hidden className="size-5 lg:hidden" />
        )}
        <span className="max-sm:sr-only lg:hidden">Menu</span>
        <span className="max-lg:hidden">More</span>
        <ChevronDown
          aria-hidden
          className={cn('size-4 max-lg:hidden', open && 'rotate-180')}
        />
      </button>
      {open ? (
        <ul
          id={panelId}
          className="bg-lv-surface border-lv-line rounded-card absolute top-full right-[var(--spacing-gutter,16px)] z-40 m-0 flex min-w-56 list-none flex-col gap-1 border p-2 shadow-lg"
        >
          {links.map((item) => {
            const isHere = item.id !== undefined && item.id === current;
            return (
              <li key={item.href} className={item.row && ON_ROW[item.row]}>
                <Link
                  href={item.href}
                  aria-current={isHere ? 'page' : undefined}
                  onClick={() => setOpen(false)}
                  className={cn(
                    'text-lv-text hover:bg-lv-surface-2 rounded-tile block px-3 py-2.5 no-underline',
                    isHere && 'font-semibold'
                  )}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
          {logIn}
        </ul>
      ) : null}
    </div>
  );
}
