'use client';

import type { PageWordsInput } from '@levuche/ui';
import {
  createContext,
  lazy,
  memo,
  useSyncExternalStore,
  type ComponentType,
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

/**
 * What the editor's sections say themselves ("Get directions"), in a page's
 * language. English where nobody gives any.
 */
export const SectionWords = createContext<PageWordsInput | undefined>(
  undefined
);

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
 * The editor's sections are a lot of script, and the page in the phone is in
 * the HTML already. So their script waits until the page has loaded and the
 * browser has time to spare, or someone scrolls, presses or types (HomeDemo
 * calls `wakePages`).
 */
type Pages = 'asleep' | 'waking' | 'awake' | 'failed';
let pages: Pages = 'asleep';
let RealPage: ComponentType<PageProps> | null = null;
const listeners = new Set<() => void>();
const now = (next: Pages) => {
  pages = next;
  for (const tell of listeners) tell();
};

/** For made-page.tsx, whose person the server has to fetch first. */
export const loadRealPage = () => import('@/components/home/real-page');
const load = loadRealPage;

/** Fetches the script that draws pages: once, or again after it failed. */
export function wakePages() {
  if (pages === 'waking' || pages === 'awake') return;
  now('waking');
  load().then(
    (loaded) => {
      RealPage = memo(loaded.default);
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
 * it is what the app makes when a visitor keeps it. `inHtml` is for the one
 * on the first screen, which the server draws.
 */
export function CreatorPage({
  inHtml = false,
  ...props
}: PageProps & { inHtml?: boolean }) {
  const ready = usePagesAwake();
  if (ready && RealPage) return <RealPage {...props} />;
  return inHtml ? <InHtml {...props} /> : <Getting />;
}

/**
 * The server draws the page; the browser leaves that HTML as it came, since
 * React never looks inside an element with HTML of its own. No Suspense
 * around it: React would send it after everything else, for a script to put
 * in its place, and the phone would start empty.
 */
const OnServer = typeof window === 'undefined' ? lazy(load) : null;
const InHtml = (props: PageProps) =>
  OnServer ? (
    <div className="contents">
      <OnServer {...props} />
    </div>
  ) : (
    <div
      className="contents"
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: '' }}
    />
  );
