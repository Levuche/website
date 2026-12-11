'use client';

import { Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';
import { WordRotate } from '@/components/ui/word-rotate';
import {
  HERO_PLATFORM_LEAD,
  HERO_PLATFORM_LINE,
  HERO_ROTATE_MS,
  HERO_ROTATE_WORDS,
} from '@/lib/hero-copy';

/**
 * The line under the home headline: "Your link in bio for", then one word
 * that keeps rotating through Instagram, TikTok, YouTube, your newsletter
 * and anywhere you post, with Magic UI's Word Rotate (ui/word-rotate.tsx).
 *
 * The whole sentence (`HERO_PLATFORM_LINE`) is the text in the HTML that
 * search engines and screen readers read; the rotating word is
 * `aria-hidden`. It moves for more than five seconds, so a pause button
 * sits after it (WCAG 2.2.2). With no script the line reads "…for
 * Instagram". With reduced motion, or a browser that can't tell, the whole
 * sentence shows, nothing moves and there's no button (`.lv-hero-platforms`
 * in globals.css).
 */
/**
 * Word Rotate's own slide moves 50px, sized for a big heading; on this
 * smaller line that throws the word well above the text. Here each word
 * slides its own height, inside the clipped cell.
 */
const HERO_ROTATE_MOTION = {
  initial: { opacity: 0, y: '-100%' },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: '100%' },
  transition: { duration: 0.25, ease: 'easeOut' },
} as const;

export function HeroPlatforms({ className }: { className?: string }) {
  const [motionOk, setMotionOk] = useState(false);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const update = () => setMotionOk(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const rest = HERO_PLATFORM_LINE.slice(HERO_PLATFORM_LEAD.length + 1);
  return (
    <p className={`lv-hero-platforms ${className ?? ''}`}>
      {HERO_PLATFORM_LEAD} <span className="lv-hero-platforms-all">{rest}</span>
      <span
        className="lv-hero-platforms-moving"
        aria-hidden="true"
        data-testid="hero-platforms-moving"
      >
        <WordRotate
          words={HERO_ROTATE_WORDS}
          duration={HERO_ROTATE_MS}
          paused={paused || !motionOk}
          className="lv-hero-platform"
          motionProps={HERO_ROTATE_MOTION}
        />
      </span>
      {motionOk ? (
        <button
          type="button"
          className="lv-hero-pause"
          onClick={() => setPaused((was) => !was)}
          aria-label={
            paused ? 'Play the moving words' : 'Pause the moving words'
          }
          data-testid="hero-platforms-pause"
        >
          {paused ? (
            <Play size={14} aria-hidden="true" />
          ) : (
            <Pause size={14} aria-hidden="true" />
          )}
        </button>
      ) : null}
    </p>
  );
}
