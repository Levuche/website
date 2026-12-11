'use client';

import { useEffect, useRef, useState } from 'react';
import {
  HERO_PLATFORM_LEAD,
  HERO_PLATFORM_LINE,
  HERO_PLATFORMS_END,
  heroTypingFrames,
} from '@/lib/hero-copy';

const END = `${HERO_PLATFORMS_END}.`;

/**
 * The line under the home headline: "Your link in bio for", then Instagram,
 * TikTok, YouTube and your newsletter typed one at a time, each taken back,
 * and "anywhere you post." typed last, where it stops.
 *
 * The whole sentence (`HERO_PLATFORM_LINE`) is the text in the HTML that
 * search engines and screen readers read; the typed words are
 * `aria-hidden`. Typing starts when the line is on screen and lasts under
 * five seconds (WCAG 2.2.2, so no pause button); the caret goes with it.
 * With no script the line reads "…for anywhere you post." With reduced
 * motion, or a browser that can't tell, the whole sentence shows and
 * nothing moves (`.lv-hero-platforms` in globals.css).
 */
export function HeroPlatforms({ className }: { className?: string }) {
  const [text, setText] = useState(END);
  const [typing, setTyping] = useState(false);
  const slot = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = slot.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const frames = heroTypingFrames();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let stopped = false;
    const play = (i: number) => {
      if (stopped) return;
      if (i >= frames.length) {
        setTyping(false);
        return;
      }
      setText(frames[i].text);
      timer = setTimeout(() => play(i + 1), frames[i].ms);
    };
    const seen = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      seen.disconnect();
      setTyping(true);
      setText('');
      timer = setTimeout(() => play(0), 250);
    });
    seen.observe(el);
    return () => {
      stopped = true;
      seen.disconnect();
      if (timer) clearTimeout(timer);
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
        data-typing={typing ? 'true' : 'false'}
      >
        {/* Holds the width of the longest place, so nothing moves. */}
        <span className="lv-hero-platform-sizer">{END}</span>
        <span className="lv-hero-platform" data-testid="hero-platform-typed">
          {text}
          <span className="lv-hero-caret" />
        </span>
      </span>
    </p>
  );
}
