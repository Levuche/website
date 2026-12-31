'use client';

import {
  createContext,
  useCallback,
  useContext,
  useDeferredValue,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type CSSProperties,
  type Dispatch,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  addressFor,
  changeDemo,
  demoWords,
  startDemo,
  withTheirs,
  type Demo,
  type DemoAction,
} from '@/lib/home/demo';
import { usePagesAwake, wakePages } from '@/components/home/creator-page';
import { Finder, fetchPicker } from '@/components/home/finder';
import { isKnown } from '@/lib/home/everyone';
import type { GroupId } from '@/lib/home/niches/index';
import type { PersonId, WantId } from '@/lib/home/people';
import { fromSaved, savedAs, toSave } from '@/lib/home/saved';
import { HOME_WORDS, type HomeWords } from '@/lib/home/words';
import type { Own } from '@/lib/start/own';
import { whenNear } from '@/lib/when-near';

/** Who a visitor picked, while that page is on its way. */
export type Coming = {
  person: PersonId;
  /** "a dog trainer": shown at once where the choice is. Unknown from an ad. */
  who?: string;
  want?: WantId;
  /** Where their page is, for someone who isn't here yet. */
  group?: GroupId;
  failed?: boolean;
};

type Home = {
  /** What the first screen says itself, in the page's language. */
  say: HomeWords;
  demo: Demo;
  change: Dispatch<DemoAction>;
  /** The address their page would get. */
  address: string;
  root: RefObject<HTMLDivElement | null>;
  /**
   * Starts from someone else's page. The choice shows at once, and the phone
   * says the page is on its way until it is drawn.
   */
  become: (next: Coming) => void;
  coming: Coming | null;
  /** Stays with the page that is there. */
  stay: () => void;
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
  start,
  say = HOME_WORDS,
  sky,
  own,
  children,
}: {
  className?: string;
  say?: HomeWords;
  /** Another color for the first screen (home.css has the home page's). */
  sky?: string;
  /**
   * Whose page it opens on, for a page with people of its own (/india). Its
   * server reads the address, so nothing is looked up here.
   */
  start?: PersonId;
  /** What /start has on every page from the first draw. */
  own?: Own;
  children: ReactNode;
}) {
  const [demo, change] = useReducer(changeDemo, null, () =>
    withTheirs(startDemo(start ?? 'baker', 'sell'), own)
  );
  const [first] = useState(demo);
  const [asking, setAsking] = useState(false);
  const [finding, setFinding] = useState(false);
  const [coming, setComing] = useState<Coming | null>(null);
  const asked = useRef<Coming | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const awake = usePagesAwake();
  const started = useStarted();
  useEffect(() => {
    if (started !== 'no') return whenIdle(started, wakePages);
  }, [started]);
  // Next, the list of everyone, so it opens on the first press.
  useEffect(() => {
    if (awake && !start) return whenIdle('idle', () => void fetchPicker());
  }, [awake, start]);
  const stay = useCallback(() => {
    asked.current = null;
    setComing(null);
  }, []);
  const become = useCallback(async (next: Coming) => {
    const mine = { ...next, failed: false };
    asked.current = mine;
    setComing(mine);
    try {
      if (!isKnown(mine.person) && mine.group) {
        const { fetchPage } = await import('@/lib/home/niches/load');
        await fetchPage(mine.group, mine.person);
      }
      // Drawing a page is long work: what they pressed is on screen first.
      await painted();
      // They have picked someone else since.
      if (asked.current !== mine) return;
      change({ type: 'person', person: mine.person, want: mine.want });
      setComing(null);
    } catch {
      if (asked.current === mine) setComing({ ...mine, failed: true });
    }
  }, []);
  // The page they made here before a reload or a Back (src/lib/home/saved.ts),
  // or an ad that says who it's for in its address (src/lib/home/arrive.ts).
  useEffect(() => {
    const { search } = window.location;
    const saved = readTab();
    if (!saved && (start || !new URLSearchParams(search).has('for'))) return;
    const mine: Coming = { person: '' };
    asked.current = mine;
    // Unless it is here before the browser has drawn anything.
    void painted().then(() => {
      if (asked.current === mine) setComing(mine);
    });
    wakePages();
    const came = async (): Promise<DemoAction[]> => {
      const to = saved ? await fromSaved(saved) : null;
      if (to) return [{ type: 'back', to }];
      if (start) return [];
      const { arrive } = await import('@/lib/home/arrive');
      return arrive(search);
    };
    came()
      // The page it starts with is still a good one.
      .catch((): DemoAction[] => [])
      .then((actions) => {
        // They have picked someone themselves since.
        if (asked.current !== mine) return;
        asked.current = null;
        actions.forEach(change);
        setComing(null);
      });
    return () => {
      if (asked.current === mine) asked.current = null;
    };
  }, [start]);
  // Only once they have changed something.
  useEffect(() => {
    if (demo !== first) saveInTab(toSave(demo));
  }, [demo, first]);
  const value = useMemo<Home>(
    () => ({
      say,
      demo,
      change,
      address: addressFor(demoWords(demo).name),
      root,
      become,
      coming,
      stay,
      keep: () => setAsking(true),
      asking,
      stopAsking: () => setAsking(false),
      find: () => setFinding(true),
      finding,
      stopFinding: () => setFinding(false),
    }),
    [say, demo, asking, finding, coming, become, stay]
  );
  return (
    <HomeContext value={value}>
      <div
        ref={root}
        data-lv="light"
        data-n="0"
        className={className}
        style={sky ? ({ '--sky': sky } as CSSProperties) : undefined}
      >
        {children}
        {finding ? <Finder /> : null}
      </div>
    </HomeContext>
  );
}

/** Where this tab keeps the page of the address it is on. */
export const tabPlace = () =>
  savedAs(window.location.pathname, window.location.search);

/** A browser can be set to keep nothing: then the page is only on screen. */
function readTab(): string | null {
  try {
    return window.sessionStorage.getItem(tabPlace());
  } catch {
    return null;
  }
}

function saveInTab(text: string) {
  try {
    window.sessionStorage.setItem(tabPlace(), text);
  } catch {
    // Full, or not allowed.
  }
}

/** Once the browser has shown what was just changed. */
const painted = () =>
  new Promise<void>((done) => {
    // A tab in the background draws no frames.
    const late = setTimeout(done, 100);
    requestAnimationFrame(() =>
      setTimeout(() => {
        clearTimeout(late);
        done();
      })
    );
  });

/**
 * 'no' until the page has loaded, then 'idle'; 'now' from the first scroll,
 * press or key.
 */
function useStarted() {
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
  return started;
}

/** Runs `act` when the browser has time to spare; at once for 'now'. */
function whenIdle(started: 'idle' | 'now', act: () => void) {
  // Safari has no requestIdleCallback.
  if (started === 'idle' && typeof window.requestIdleCallback === 'function') {
    const idle = window.requestIdleCallback(act, { timeout: 1000 });
    return () => window.cancelIdleCallback(idle);
  }
  const timer = setTimeout(act, started === 'idle' ? 60 : 0);
  return () => clearTimeout(timer);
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
  const started = useStarted();
  useEffect(() => {
    if (started === 'no' || drawn >= parts) return;
    return whenIdle(started, () => setDrawn((was) => was + 1));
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
 * The visitor's page for the pictures of it further down. They are drawn
 * after the one in the phone, and never hold up a press or a letter.
 */
export const useLaterDemo = () => useDeferredValue(useHome().demo);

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
    const blocks = [...page.querySelectorAll<HTMLElement>('[data-s]')];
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
