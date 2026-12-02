'use client';

import { Menu, X } from 'lucide-react';
import Link from 'next/link';
import { useEffect, useId, useRef, useState } from 'react';
import { cn } from '@/lib/utils';

export type HeaderLink = {
  href: string;
  label: string;
  /** The page this link is for, to mark it as the one open. */
  id?: 'pricing' | 'components' | 'examples' | 'agents';
};

/**
 * The header's Menu on narrower screens: the links that don't fit on the
 * row (all but Pricing, which stays there), in a panel under the header.
 * Escape, a click outside or choosing a link closes it.
 */
export function HeaderMenu({
  links,
  current,
  className,
}: {
  links: HeaderLink[];
  current: HeaderLink['id'] | null;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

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
        className="text-lv-text-2 hover:text-lv-text rounded-tile min-h-control-md inline-flex items-center gap-1.5 px-1 font-semibold"
      >
        {open ? (
          <X aria-hidden className="size-5" />
        ) : (
          <Menu aria-hidden className="size-5" />
        )}
        Menu
      </button>
      {open ? (
        <ul
          id={panelId}
          className="bg-lv-card border-lv-border rounded-card absolute top-full right-[var(--spacing-gutter,16px)] z-40 m-0 flex min-w-56 list-none flex-col gap-1 border p-2 shadow-lg"
        >
          {links
            .filter((item) => item.id !== 'pricing')
            .map((item) => {
              const isHere = item.id !== undefined && item.id === current;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isHere ? 'page' : undefined}
                    onClick={() => setOpen(false)}
                    className={cn(
                      'text-lv-text hover:bg-lv-bg rounded-tile block px-3 py-2.5 no-underline',
                      isHere && 'font-semibold'
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
        </ul>
      ) : null}
    </div>
  );
}
