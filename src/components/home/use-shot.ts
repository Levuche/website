'use client';

import { useEffect, type RefObject } from 'react';

/** Below this the phone sits above the words and not beside them. */
export const NARROW = 900;
/** The stage on a phone is drawn at this height, then made to fit. */
const SHOT = 548;

/**
 * A phone's screen shows the stage (home.css, .shot) smaller, so the whole
 * phone is in sight.
 */
export function useShot(shot: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = shot.current;
    const stage = el?.parentElement;
    if (!el || !stage) return;
    const watch = new ResizeObserver(() => {
      if (window.innerWidth > NARROW) el.style.removeProperty('--k');
      else
        el.style.setProperty(
          '--k',
          String(Math.min(1, stage.clientHeight / SHOT))
        );
    });
    watch.observe(stage);
    return () => watch.disconnect();
  }, [shot]);
}
