'use client';

/*
 * Word Rotate from Magic UI (magicui.design, MIT licence), added from its
 * shadcn registry. Changed for the home hero: it renders spans, since it
 * sits inside a sentence; it takes `paused`; it doesn't animate the first
 * word in on load; and a hidden copy of the longest word holds its width,
 * so whatever follows it doesn't move.
 */
import { useEffect, useState } from 'react';
import {
  AnimatePresence,
  motion,
  MotionConfig,
  type MotionProps,
} from 'motion/react';

import { cn } from '@/lib/utils';

interface WordRotateProps {
  words: readonly string[];
  duration?: number;
  paused?: boolean;
  motionProps?: MotionProps;
  className?: string;
}

export function WordRotate({
  words,
  duration = 2500,
  paused = false,
  motionProps = {
    initial: { opacity: 0, y: -50 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: 50 },
    transition: { duration: 0.25, ease: 'easeOut' },
  },
  className,
}: WordRotateProps) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (paused) return;
    const interval = setInterval(() => {
      setIndex((prevIndex) => (prevIndex + 1) % words.length);
    }, duration);
    return () => clearInterval(interval);
  }, [words, duration, paused]);

  const longest = words.reduce((a, b) => (b.length > a.length ? b : a), '');
  return (
    <span className="lv-word-rotate">
      <span className="lv-word-rotate-sizer" aria-hidden="true">
        {longest}
      </span>
      <MotionConfig reducedMotion="user">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={words[index]}
            className={cn('lv-word-rotate-word', className)}
            data-testid="word-rotate-word"
            {...motionProps}
          >
            {words[index]}
          </motion.span>
        </AnimatePresence>
      </MotionConfig>
    </span>
  );
}
