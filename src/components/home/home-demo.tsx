'use client';

import dynamic from 'next/dynamic';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type Dispatch,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  addressFor,
  changeDemo,
  demoWords,
  startDemo,
  type Demo,
  type DemoAction,
} from '@/lib/home/demo';
import { whenNear } from '@/lib/when-near';

/** Everyone else a visitor can be: fetched when they look. */
const PeoplePicker = dynamic(() => import('@/components/home/people-picker'), {
  ssr: false,
});

type Home = {
  demo: Demo;
  change: Dispatch<DemoAction>;
  /** The address their page would get. */
  address: string;
  root: RefObject<HTMLDivElement | null>;
  /** Opens "Ready to keep it?" (keep-page.tsx). */
  keep: () => void;
  asking: boolean;
  stopAsking: () => void;
  /** Opens the search for what they do (people-picker.tsx). */
  find: () => void;
  finding: boolean;
  stopFinding: () => void;
};

const HomeContext = createContext<Home | null>(null);

export function useHome(): Home {
  const home = useContext(HomeContext);
  if (!home) throw new Error('useHome needs HomeDemo around it');
  return home;
}

/**
 * Holds the one page a visitor makes on the home page, so the phone, the
 * sections, the comparison and the price all show the same one. `data-n` on
 * its element is the step of the evening on screen (story.tsx), which sets
 * the sky's colours in home.css.
 */
export function HomeDemo({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  const [demo, change] = useReducer(changeDemo, null, () =>
    startDemo('baker', 'sell')
  );
  const [asking, setAsking] = useState(false);
  const [finding, setFinding] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  // An ad says who it's for in its address (src/lib/home/arrive.ts).
  useEffect(() => {
    const { search } = window.location;
    if (!new URLSearchParams(search).has('for')) return;
    let left = false;
    import('@/lib/home/arrive')
      .then(({ arrive }) => arrive(search))
      .then((actions) => {
        if (!left) actions.forEach(change);
      })
      // The page it starts with is still a good one.
      .catch(() => {});
    return () => {
      left = true;
    };
  }, []);
  const value = useMemo<Home>(
    () => ({
      demo,
      change,
      address: addressFor(demoWords(demo).name),
      root,
      keep: () => setAsking(true),
      asking,
      stopAsking: () => setAsking(false),
      find: () => setFinding(true),
      finding,
      stopFinding: () => setFinding(false),
    }),
    [demo, asking, finding]
  );
  return (
    <HomeContext value={value}>
      <div ref={root} data-lv="light" data-n="0" className={className}>
        {children}
        {finding ? <PeoplePicker /> : null}
      </div>
    </HomeContext>
  );
}

/**
 * How many of `parts` to draw: none on the server and until the page has
 * loaded, then one more each time the browser has time to spare. The first
 * scroll, press or key starts it at once and draws one each frame. What waits
 * for it (the other pages and their fonts, the later screens) never makes the
 * first screen wait, and is never drawn in one long go that would hold up a
 * press.
 */
export function useDrawn(parts: number) {
  const [drawn, setDrawn] = useState(0);
  const [started, setStarted] = useState<'no' | 'idle' | 'now'>('no');
  useEffect(() => {
    if (started === 'now') return;
    const stop = new AbortController();
    const once = { once: true, passive: true, signal: stop.signal };
    if (started === 'no') {
      const loaded = () => setStarted('idle');
      if (document.readyState === 'complete') {
        const soon = setTimeout(loaded);
        stop.signal.addEventListener('abort', () => clearTimeout(soon));
      } else window.addEventListener('load', loaded, once);
    }
    for (const act of ['scroll', 'pointerdown', 'keydown'])
      window.addEventListener(act, () => setStarted('now'), once);
    return () => stop.abort();
  }, [started]);
  useEffect(() => {
    if (started === 'no' || drawn >= parts) return;
    const draw = () => setDrawn((was) => was + 1);
    // Safari has no requestIdleCallback.
    if (
      started === 'idle' &&
      typeof window.requestIdleCallback === 'function'
    ) {
      const idle = window.requestIdleCallback(draw, { timeout: 1000 });
      return () => window.cancelIdleCallback(idle);
    }
    const timer = setTimeout(draw, started === 'idle' ? 60 : 0);
    return () => clearTimeout(timer);
  }, [started, drawn, parts]);
  return drawn;
}

export function prefersStill() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * True once `box` is about a screen away, so what is drawn there waits
 * until someone is on the way to it (src/lib/when-near.ts).
 */
export function useNear(box: RefObject<HTMLElement | null>) {
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (near || !box.current) return;
    return whenNear(box.current, () => setNear(true));
  }, [near, box]);
  return near;
}

/**
 * Glides a page's sections from where they were to where they are, when
 * their order or number changes. `order` is what to watch.
 */
export function useGlide(box: RefObject<HTMLElement | null>, order: string) {
  const places = useRef<{ order: string; at: Map<string, DOMRect> } | null>(
    null
  );
  useEffect(() => {
    const page = box.current?.querySelector('.pg');
    if (!page) return;
    const blocks = [...page.querySelectorAll<HTMLElement>(':scope > [data-s]')];
    const from = page.getBoundingClientRect();
    const at = new Map(
      blocks.map((block) => {
        const r = block.getBoundingClientRect();
        return [
          block.dataset.s ?? '',
          new DOMRect(r.x - from.x, r.y - from.y, r.width, r.height),
        ];
      })
    );
    const was = places.current;
    places.current = { order, at };
    if (!was || was.order === order || prefersStill()) return;
    for (const block of blocks) {
      const before = was.at.get(block.dataset.s ?? '');
      const now = at.get(block.dataset.s ?? '');
      if (!now) continue;
      if (!before) {
        block.animate(
          [{ opacity: 0, transform: 'scale(.92)' }, { opacity: 1 }],
          { duration: 320, easing: 'ease-out' }
        );
        continue;
      }
      const x = before.x - now.x;
      const y = before.y - now.y;
      if (x || y)
        block.animate(
          [{ transform: `translate(${x}px, ${y}px)` }, { transform: 'none' }],
          { duration: 420, easing: 'cubic-bezier(.2,.8,.2,1)' }
        );
    }
  });
}
