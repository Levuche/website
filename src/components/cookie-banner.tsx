'use client';

import {
  CookieBanner as BuildbaseCookieBanner,
  type CookieBannerCategory,
} from '@buildbase/sdk/react';
import { useEffect, useRef } from 'react';

/** How much room the pinned banner takes at the bottom of the window. */
const SPACE = '--lv-cookie-banner-space';

/**
 * Buildbase's cookie banner in Levuche's look (Levuche/design#6). The SDK
 * draws it, keeps the answer in the bb_consent cookie and tells the tags;
 * globals.css ("Cookie banner") turns it into a small card in the --lv-*
 * tokens, light and dark. Accept all and Reject all look the same
 * (`buttons="equal"`), so neither is the easier answer.
 *
 * Pinned (the default) it sits at the bottom of the window, and the page gets
 * that much room at its end and when the keyboard moves focus, so the banner
 * never hides the footer or the focused link. The gallery at /ui shows it in
 * place with `pinned={false}`.
 */
export function CookieBanner({
  categories,
  pinned = true,
}: {
  categories: CookieBannerCategory[];
  pinned?: boolean;
}) {
  const slot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = slot.current;
    if (!pinned || !el || typeof ResizeObserver === 'undefined') return;
    const root = document.documentElement;
    let banner: HTMLElement | null = null;

    const measure = () => {
      if (!banner) {
        root.style.removeProperty(SPACE);
        return;
      }
      // offsetHeight ignores the entrance animation's transform.
      const bottom = parseFloat(getComputedStyle(banner).bottom) || 0;
      root.style.setProperty(
        SPACE,
        `${Math.ceil(banner.offsetHeight + bottom + 8)}px`
      );
    };
    const sizes = new ResizeObserver(measure);
    // The SDK mounts the banner after hydration and removes it once the
    // visitor answers; openCookieBanner() brings it back.
    const watch = () => {
      const next = el.querySelector<HTMLElement>('.lv-cookie-banner');
      if (next !== banner) {
        sizes.disconnect();
        banner = next;
        if (banner) sizes.observe(banner);
      }
      measure();
    };
    const changes = new MutationObserver(watch);
    changes.observe(el, { childList: true, subtree: true });
    window.addEventListener('resize', measure);
    watch();
    return () => {
      changes.disconnect();
      sizes.disconnect();
      window.removeEventListener('resize', measure);
      root.style.removeProperty(SPACE);
    };
  }, [pinned]);

  return (
    <div ref={slot} className="contents">
      <BuildbaseCookieBanner
        // The Cookie policy, not Privacy: it names every cookie and who sets
        // it (website#317). saas-provider.tsx gives the link its words.
        privacyHref="/cookies"
        categories={categories}
        buttons="equal"
        fixed={pinned}
        className={
          pinned
            ? 'lv-cookie-banner lv-cookie-banner--pinned'
            : 'lv-cookie-banner'
        }
      />
    </div>
  );
}
