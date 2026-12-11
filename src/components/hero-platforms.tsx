'use client';

import { useEffect, useRef, useState } from 'react';
import {
  HERO_PLATFORM_LEAD,
  HERO_PLATFORM_LINE,
  HERO_ROTATE,
  HERO_ROTATE_WORDS,
} from '@/lib/hero-copy';

const LAST = HERO_ROTATE_WORDS.length - 1;

/**
 * The line under the home headline: "Your link in bio for", then a word that
 * rotates up through Instagram, TikTok, YouTube and your newsletter, each
 * sliding in from above as the last slides out below, and stops on
 * "anywhere you post."
 *
 * The whole sentence (`HERO_PLATFORM_LINE`) is the text in the HTML that
 * search engines and screen readers read; the rotating word is
 * `aria-hidden`. The rotation starts when the line is on screen and moves
 * for under five seconds (WCAG 2.2.2, so no pause button). With no script
 * the line reads "…for anywhere you post." With reduced motion, or a
 * browser that can't tell, the whole sentence shows and nothing moves
 * (`.lv-hero-platforms` in globals.css).
 */
export function HeroPlatforms({ className }: { className?: string }) {
  const [word, setWord] = useState(LAST);
  const [leaving, setLeaving] = useState<number | null>(null);
  const [rotating, setRotating] = useState(false);
  const slot = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = slot.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const show = (next: number, from: number) => {
      setLeaving(from);
      setWord(next);
      if (next < LAST) {
        timers.push(setTimeout(() => show(next + 1, next), HERO_ROTATE.step));
      } else {
        timers.push(
          setTimeout(() => {
            setLeaving(null);
            setRotating(false);
          }, HERO_ROTATE.slide)
        );
      }
    };
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      seen.disconnect();
      setRotating(true);
      timers.push(setTimeout(() => show(0, LAST), HERO_ROTATE.delay));
    });
    seen.observe(el);
    return () => {
      seen.disconnect();
      timers.forEach(clearTimeout);
    };
  }, []);

  const rest = HERO_PLATFORM_LINE.slice(HERO_PLATFORM_LEAD.length + 1);
  return (
    <p className={`lv-hero-platforms ${className ?? ''}`}>
      {HERO_PLATFORM_LEAD} <span className="lv-hero-platforms-all">{rest}</span>
      <span
        ref={slot}
        className="lv-hero-platforms-moving"
        aria-hidden="true"
        data-testid="hero-platforms-moving"
        data-rotating={rotating ? 'true' : 'false'}
      >
        {/* Holds the width of the longest word, so nothing moves. */}
        <span className="lv-hero-platform-sizer">
          {HERO_ROTATE_WORDS[LAST]}
        </span>
        {leaving !== null && leaving !== word ? (
          <span
            key={`out-${leaving}`}
            className="lv-hero-platform lv-hero-platform-out"
          >
            {HERO_ROTATE_WORDS[leaving]}
          </span>
        ) : null}
        <span
          key={`in-${word}`}
          className={`lv-hero-platform${rotating ? 'lv-hero-platform-in' : ''}`}
          data-testid="hero-platform-current"
        >
          {HERO_ROTATE_WORDS[word]}
        </span>
      </span>
    </p>
  );
}
