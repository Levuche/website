'use client';

import { Menu, X } from 'lucide-react';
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
  /** Only in Menu and the footer, never on the header's row. */
  menuOnly?: boolean;
};

/**
 * The header's Menu on narrower screens: the links that don't fit on the
 * row (all but Pricing, which stays there from `sm`), in a panel under the
 * header, then `logIn` (an item of its own that phones only show, as Log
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
  className,
  logIn,
}: {
  links: HeaderLink[];
  current: HeaderLink['id'] | null;
  className?: string;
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
    const keep = () =>
      html.style.setProperty('--lv-header-h', `${header.offsetHeight}px`);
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
    <div ref={root} className={cn('flex items-center', className)}>
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((was) => !was)}
        className="text-lv-text-2 hover:text-lv-text rounded-tile min-h-control-md min-w-control-md inline-flex items-center justify-center gap-1.5 px-1 font-semibold"
      >
        {open ? (
          <X aria-hidden className="size-5" />
        ) : (
          <Menu aria-hidden className="size-5" />
        )}
        <span className="max-sm:sr-only">Menu</span>
      </button>
      {open ? (
        <ul
          id={panelId}
          className="bg-lv-surface border-lv-line rounded-card absolute top-full right-[var(--spacing-gutter,16px)] z-40 m-0 flex min-w-56 list-none flex-col gap-1 border p-2 shadow-lg"
        >
          {links.map((item) => {
            const isHere = item.id !== undefined && item.id === current;
            return (
              <li
                key={item.href}
                className={item.id === 'pricing' ? 'sm:hidden' : undefined}
              >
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
