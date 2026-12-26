'use client';

import { PauseIcon, PlayIcon } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import type { ExampleCardData } from '@/lib/examples/cards';
import { cn } from '@/lib/utils';
import { PHONE, useScale } from './example-card';
import { useInBrowser } from '@/components/gallery/draw-block';
import { ExampleDrawn } from './example-drawn';

/*
 * The home page hero's example pages: a fan of phones, each showing a whole
 * example page. The phone in front scrolls its page slowly from top to
 * bottom, as a visitor would, then steps back and the next one comes
 * forward. It pauses while the pointer or focus is on it, while it is off
 * the screen or the tab is hidden, and when the visitor presses pause. With
 * reduced motion nothing moves by itself: the dots change the page with no
 * movement. The examples come from the server as plain data
 * (src/lib/examples/hero.ts), and the page's HTML already holds the fan at
 * rest: the front phone's and its neighbours' first sections, sized with CSS
 * alone (lv-hero-screen in globals.css), so the hero is there on first paint
 * (website#365). The script then draws the rest and starts it moving.
 */

/** Sections each phone has in the page's HTML, by its place in the fan. */
const IN_HTML: Record<number, number> = { 0: 4, 1: 3 };

const reduceQuery = '(prefers-reduced-motion: reduce)';

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (change) => {
      const query = window.matchMedia(reduceQuery);
      query.addEventListener('change', change);
      return () => query.removeEventListener('change', change);
    },
    () => window.matchMedia(reduceQuery).matches,
    () => true
  );
}

/** True while the element is at least partly on the screen. */
function useOnScreen<T extends Element>() {
  const ref = useRef<T>(null);
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) =>
      setOnScreen(entries.some((entry) => entry.isIntersecting))
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);
  return [ref, onScreen] as const;
}

/** True while the tab is shown. */
function usePageShown(): boolean {
  return useSyncExternalStore(
    (change) => {
      document.addEventListener('visibilitychange', change);
      return () => document.removeEventListener('visibilitychange', change);
    },
    () => document.visibilityState !== 'hidden',
    () => true
  );
}

/** Where a phone sits: 0 in front, 1 and -1 beside it, 2 and -2 hidden. */
function placeOf(index: number, active: number, count: number) {
  const half = Math.floor(count / 2);
  return ((index - active + count + half) % count) - half;
}

const PLACES: Record<number, { x: number; scale: number; turn: number }> = {
  0: { x: 0, scale: 1, turn: 0 },
  1: { x: 62, scale: 0.8, turn: 7 },
  2: { x: 96, scale: 0.64, turn: 12 },
};

function Phone({
  example,
  place,
  playing,
  onDone,
  onClick,
}: {
  example: ExampleCardData;
  place: number;
  playing: boolean;
  onDone: () => void;
  onClick: () => void;
}) {
  const [screen, scale, measured] = useScale<HTMLDivElement>();
  const mover = useRef<HTMLDivElement>(null);
  const animation = useRef<Animation | null>(null);
  const done = useRef(onDone);
  const play = useRef(playing);
  useEffect(() => {
    done.current = onDone;
    play.current = playing;
    const current = animation.current;
    if (!current) return;
    if (playing) current.play();
    else current.pause();
  }, [onDone, playing]);

  // In front, the page scrolls from its top to its bottom, holds, and then
  // the next phone comes forward. Anywhere else it waits at its top.
  const front = place === 0;
  useEffect(() => {
    const box = screen.current;
    const page = mover.current;
    if (!front || !box || !page || typeof page.animate !== 'function') return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        const distance = Math.max(
          0,
          page.offsetHeight - box.clientHeight / scale
        );
        const run = page.animate(
          [
            { transform: 'translateY(0)' },
            { transform: `translateY(${-distance}px)` },
          ],
          {
            duration: Math.min(9000, Math.max(3500, distance * 7)),
            delay: 1400,
            endDelay: 1800,
            easing: 'ease-in-out',
            fill: 'forwards',
          }
        );
        run.onfinish = () => done.current();
        if (!play.current) run.pause();
        animation.current = run;
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      animation.current?.cancel();
      animation.current = null;
    };
  }, [front, scale, screen]);

  const side = Math.sign(place);
  const at = PLACES[Math.abs(place)] ?? PLACES[2];
  return (
    <div
      aria-hidden
      // The fan's side phones lean past the edge on purpose (e2e/layout.ts).
      data-layout-ignore="phones fanned past the edge"
      data-hero-phone={example.slug}
      data-place={place}
      onClick={onClick}
      className="absolute top-1/2 left-1/2 w-[58%] cursor-pointer transition-[transform,opacity] duration-700 ease-[cubic-bezier(0.2,0.7,0.2,1)] motion-reduce:transition-none sm:w-[55%]"
      style={{
        transform: `translate(-50%, -50%) translateX(${side * at.x}%) scale(${at.scale}) rotate(${side * at.turn}deg)`,
        opacity: Math.abs(place) > 1 ? 0 : 1,
        zIndex: 30 - Math.abs(place) * 10,
      }}
    >
      <div className="bg-lv-text rounded-[2.4rem] p-[7px] shadow-[0_24px_60px_-20px_rgb(0_0_0/0.45)]">
        <div
          ref={screen}
          inert
          className={cn(
            'relative aspect-[9/17.5] overflow-hidden rounded-[1.95rem]',
            !measured && 'lv-hero-screen'
          )}
        >
          {/* The page passes behind the phone's top, not around its notch
              (website#388). */}
          <span
            data-hero-notch
            className="absolute inset-x-0 top-0 z-[5] h-9"
            style={{
              background: `linear-gradient(${example.theme.colors?.bg ?? 'transparent'} 78%, transparent)`,
            }}
          />
          <span className="bg-lv-text absolute top-2.5 left-1/2 z-10 h-[18px] w-[30%] -translate-x-1/2 rounded-full" />
          <div
            className="absolute top-0 left-0 origin-top-left"
            style={
              measured
                ? {
                    width: PHONE,
                    height: `${100 / scale}%`,
                    transform: `scale(${scale})`,
                  }
                : undefined
            }
          >
            <div ref={mover} className="min-h-full">
              <ExampleDrawn
                example={example}
                className="pt-14"
                inHtml={IN_HTML[Math.abs(place)] ?? 0}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function HeroExamples({ examples }: { examples: ExampleCardData[] }) {
  const router = useRouter();
  const reduce = useReducedMotion();
  const inBrowser = useInBrowser();
  const shown = usePageShown();
  const [root, onScreen] = useOnScreen<HTMLDivElement>();
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [held, setHeld] = useState(false);
  const playing = !reduce && !paused && !held && onScreen && shown;
  const current = examples[active];
  if (!current) return null;
  const next = () => setActive((index) => (index + 1) % examples.length);

  return (
    <div
      ref={root}
      role="region"
      aria-roledescription="carousel"
      aria-label="Example pages with made-up creators"
      data-testid="hero-examples"
      data-playing={playing}
      className="mx-auto flex w-full max-w-[480px] flex-col"
      onFocus={() => setHeld(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setHeld(false);
      }}
    >
      <div
        className="relative aspect-[480/560] w-full"
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') setHeld(true);
        }}
        onPointerLeave={(event) => {
          if (event.pointerType === 'mouse') setHeld(false);
        }}
      >
        <div
          aria-hidden
          className="bg-lv-brand/15 absolute inset-[12%] rounded-full blur-3xl"
        />
        {examples.map((example, index) => {
          const place = placeOf(index, active, examples.length);
          return (
            <Phone
              key={example.slug}
              example={example}
              place={place}
              playing={playing}
              onDone={next}
              onClick={() =>
                place === 0 ? router.push(example.href) : setActive(index)
              }
            />
          );
        })}
      </div>
      <div className="flex min-h-[76px] flex-col items-center gap-2 text-center">
        <p
          className="text-small text-lv-text-2 m-0"
          aria-live={playing ? 'off' : 'polite'}
        >
          <Link
            href={current.href}
            className="text-lv-text font-semibold hover:underline"
          >
            {current.name}
          </Link>{' '}
          · {current.categoryTitle} · {current.layout} layout
        </p>
        <div className="flex items-center gap-1">
          <div
            role="group"
            aria-label="Choose an example"
            className="flex items-center"
          >
            {examples.map((example, index) => (
              <button
                key={example.slug}
                type="button"
                aria-label={`Show ${example.name}`}
                aria-current={index === active ? 'true' : undefined}
                onClick={() => setActive(index)}
                className="focus-visible:outline-lv-focus grid size-11 place-items-center rounded-full focus-visible:outline-2"
              >
                <span
                  className={cn(
                    'h-2 rounded-full transition-[width,background-color] duration-300 motion-reduce:transition-none',
                    index === active ? 'bg-lv-brand w-6' : 'bg-lv-line w-2'
                  )}
                />
              </button>
            ))}
          </div>
          {!inBrowser ? (
            // Keeps the pause button's place until we know it's needed.
            <span aria-hidden className="size-7" />
          ) : reduce ? null : (
            <button
              type="button"
              aria-label={paused ? 'Play the examples' : 'Pause the examples'}
              onClick={() => setPaused((was) => !was)}
              className="text-lv-text-2 hover:text-lv-text focus-visible:outline-lv-focus grid size-7 place-items-center rounded-full focus-visible:outline-2"
            >
              {paused ? (
                <PlayIcon aria-hidden className="size-4" />
              ) : (
                <PauseIcon aria-hidden className="size-4" />
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
