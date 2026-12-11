import type { CSSProperties } from 'react';
import {
  HERO_PLATFORM_LEAD,
  HERO_PLATFORM_LINE,
  HERO_PLATFORMS,
  HERO_PLATFORMS_END,
} from '@/lib/hero-copy';

/**
 * The line under the home headline: "Your link in bio for Instagram…",
 * with the place changing to TikTok, YouTube and your newsletter, then
 * stopping on "anywhere you post." CSS only, so it needs no script.
 *
 * The whole sentence (`HERO_PLATFORM_LINE`) is the text in the HTML that
 * search engines and screen readers read; the moving words are
 * `aria-hidden`. The run lasts under five seconds and stops (WCAG 2.2.2,
 * no pause button needed). With reduced motion, or a browser that can't
 * tell, visitors see the whole sentence and nothing moves
 * (`.lv-hero-platforms` in globals.css).
 */
export function HeroPlatforms({ className }: { className?: string }) {
  const rest = HERO_PLATFORM_LINE.slice(HERO_PLATFORM_LEAD.length + 1);
  return (
    <p className={`lv-hero-platforms ${className ?? ''}`}>
      {HERO_PLATFORM_LEAD} <span className="lv-hero-platforms-all">{rest}</span>
      <span
        className="lv-hero-platforms-moving"
        aria-hidden="true"
        data-testid="hero-platforms-moving"
      >
        {HERO_PLATFORMS.map((place, i) => (
          <span
            key={place}
            className="lv-hero-platform"
            style={{ '--lv-i': i } as CSSProperties}
          >
            {place}
          </span>
        ))}
        <span
          className="lv-hero-platform lv-hero-platform-end"
          style={{ '--lv-i': HERO_PLATFORMS.length } as CSSProperties}
        >
          {HERO_PLATFORMS_END}.
        </span>
      </span>
    </p>
  );
}
