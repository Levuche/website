'use client';

import { MonitorIcon, SmartphoneIcon, TabletIcon } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { ExampleCardData } from '@/lib/examples/cards';
import { cn } from '@/lib/utils';
import { ExampleDrawn } from './example-drawn';

/*
 * An example drawn as it is on a phone, a tablet or a desktop: at that
 * screen's own width, then shrunk to fit the space it has. Drawn at the real
 * width, the page picks the same arrangement a visitor's screen would (the
 * grid measures the page itself, not the window), so Desktop shows the
 * desktop layout even in a frame narrower than a desktop.
 */

export const SCREENS = [
  { id: 'phone', label: 'Phone', width: 390, icon: SmartphoneIcon },
  { id: 'tablet', label: 'Tablet', width: 820, icon: TabletIcon },
  { id: 'desktop', label: 'Desktop', width: 1280, icon: MonitorIcon },
] as const;

export type Screen = (typeof SCREENS)[number]['id'];

export const screenById = (id: Screen) =>
  SCREENS.find((screen) => screen.id === id) ?? SCREENS[0];

/** How much to shrink something `width` px wide to fit the box, at most 1. */
export function useFit<T extends HTMLElement>(width: number) {
  const ref = useRef<T>(null);
  const [scale, setScale] = useState(1);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const measure = () => setScale(Math.min(1, node.clientWidth / width) || 1);
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(measure);
    observer.observe(node);
    return () => observer.disconnect();
  }, [width]);
  return [ref, scale] as const;
}

/** Phone, Tablet and Desktop buttons; the pressed one is the screen shown. */
export function ScreenSwitch({
  screen,
  onChange,
  compact = false,
  className,
}: {
  screen: Screen;
  onChange: (screen: Screen) => void;
  /** Icons only on a narrow window, the name kept for screen readers. */
  compact?: boolean;
  className?: string;
}) {
  return (
    <div
      role="group"
      aria-label="Screen size"
      className={cn('flex gap-1', className)}
    >
      {SCREENS.map((item) => (
        <button
          key={item.id}
          type="button"
          aria-pressed={screen === item.id}
          onClick={() => onChange(item.id)}
          className={cn(
            'text-small focus-visible:outline-lv-focus inline-flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-full border-2 px-3 font-semibold focus-visible:outline-2 focus-visible:outline-offset-2',
            !compact && 'sm:px-4',
            screen === item.id
              ? 'border-lv-brand bg-lv-brand text-lv-on-brand'
              : 'border-lv-border text-lv-text hover:border-lv-link'
          )}
        >
          <item.icon aria-hidden className="size-4" />
          <span className={cn(compact && 'sr-only sm:not-sr-only')}>
            {item.label}
          </span>
        </button>
      ))}
    </div>
  );
}

/**
 * An example in a frame shaped like the screen: rounded with a thick edge
 * for a phone or a tablet, a window with a title bar for a desktop. The
 * frame is never wider than the screen it stands for; the page inside
 * scrolls on its own, so a long page doesn't push what's under it away.
 * Its height comes from `className` (a fixed or a filling height).
 */
export function ExampleScreen({
  example,
  screen,
  className,
}: {
  example: Pick<ExampleCardData, 'theme' | 'blocks' | 'slug' | 'grid' | 'name'>;
  screen: Screen;
  className?: string;
}) {
  const { width, label } = screenById(screen);
  const [ref, scale] = useFit<HTMLDivElement>(width);
  const desktop = screen === 'desktop';
  return (
    <figure
      aria-label={`Preview of ${example.name}, as on a ${label.toLowerCase()}`}
      data-width={screen}
      data-scale={scale.toFixed(2)}
      className={cn(
        'border-lv-border bg-lv-surface m-0 flex w-full flex-col overflow-hidden shadow-xl transition-[max-width] duration-300 motion-reduce:transition-none',
        screen === 'phone' && 'max-w-[402px] rounded-[2.25rem] border-[6px]',
        screen === 'tablet' && 'max-w-[832px] rounded-[1.75rem] border-[6px]',
        desktop && 'rounded-card max-w-[1282px] border',
        className
      )}
    >
      {desktop ? (
        <div
          aria-hidden
          className="bg-lv-surface border-lv-border flex shrink-0 items-center gap-1.5 border-b px-4 py-2.5"
        >
          <span className="bg-lv-border size-2.5 rounded-full" />
          <span className="bg-lv-border size-2.5 rounded-full" />
          <span className="bg-lv-border size-2.5 rounded-full" />
        </div>
      ) : null}
      <div ref={ref} className="relative min-h-0 flex-1 overflow-hidden">
        <div
          data-example-screen
          className="absolute top-0 left-0 origin-top-left overflow-y-auto overscroll-contain"
          style={{
            width,
            height: `${100 / scale}%`,
            transform: scale < 1 ? `scale(${scale})` : undefined,
          }}
        >
          <ExampleDrawn example={example} />
        </div>
      </div>
    </figure>
  );
}
