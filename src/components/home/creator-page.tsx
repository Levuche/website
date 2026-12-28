'use client';

import {
  lazy,
  memo,
  Suspense,
  useMemo,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type ReactNode,
} from 'react';
import type { demoWords, Demo } from '@/lib/home/demo';
import type { SectionId, Theme } from '@/lib/home/people';

/** A person's colours and type, as the variables home.css draws with. */
export function themeStyle(theme: Theme): CSSProperties {
  return {
    '--bg': theme.background,
    '--sf': theme.surface,
    '--s2': theme.surface2,
    '--bd': theme.border,
    '--tx': theme.text,
    '--t2': theme.text2,
    '--ac': theme.accent,
    '--oa': theme.onAccent,
    '--hf': theme.headingFont,
    '--bf': theme.bodyFont,
    '--hw': theme.headingWeight ?? 700,
    '--r': theme.radius ?? '16px',
    '--br': theme.buttonRadius ?? '99px',
  } as CSSProperties;
}

/** What the phone changes in the plain page. */
export type Parts = {
  /** The words as they were when someone began to type on them. */
  words?: Partial<ReturnType<typeof demoWords>>;
  /** Drawn over a section: its arrows. */
  over?: (section: SectionId) => ReactNode;
};

export type PageProps = {
  demo: Demo;
  sections?: SectionId[];
  wide?: boolean;
  parts?: Parts;
};

/*
 * The editor's sections are a lot of script, and the page is in the HTML
 * already. So their script waits until the page has loaded and the browser
 * has time to spare, or someone scrolls, presses or types (HomeDemo calls
 * `wakePages`). Until then the HTML stays as it came.
 */
type Pages = 'asleep' | 'waking' | 'awake' | 'failed';
let pages: Pages = 'asleep';
type Loaded = typeof import('@/components/home/real-page');
let arrive: (loaded: Loaded) => void = () => {};
const arrived = new Promise<Loaded>((resolve) => (arrive = resolve));
const listeners = new Set<() => void>();
const now = (next: Pages) => {
  pages = next;
  for (const tell of listeners) tell();
};

const load = () => import('@/components/home/real-page');
const RealPage = memo(
  lazy(typeof window === 'undefined' ? load : () => arrived)
);

/** Fetches the script that draws pages: once, or again after it failed. */
export function wakePages() {
  if (pages === 'waking' || pages === 'awake') return;
  now('waking');
  load().then(
    (loaded) => {
      arrive(loaded);
      now('awake');
    },
    () => now('failed')
  );
}

const subscribe = (tell: () => void) => {
  listeners.add(tell);
  return () => listeners.delete(tell);
};

/** How far the script that draws pages is. */
export const usePages = () =>
  useSyncExternalStore(
    subscribe,
    () => pages,
    (): Pages => 'asleep'
  );

/** Whether a page can be drawn again, and typed on. */
export const usePagesAwake = () => usePages() === 'awake';

/** Turns where something is on its way, so nobody takes it for empty. */
export const Getting = () => <span className="gt" aria-hidden />;

/**
 * A creator's page, drawn with the editor's own sections (real-page.tsx), so
 * it is what the app makes when a visitor keeps it.
 */
export function CreatorPage(props: PageProps) {
  const ready = usePagesAwake();
  // React keeps the HTML only while it is handed the very same element.
  const [first] = useState(props);
  const still = useMemo(
    () => (
      <Suspense fallback={<Getting />}>
        <RealPage {...first} />
      </Suspense>
    ),
    [first]
  );
  return ready ? (
    <Suspense fallback={<Getting />}>
      <RealPage {...props} />
    </Suspense>
  ) : (
    still
  );
}
