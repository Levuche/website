'use client';

import type { PageWordsInput } from '@levuche/ui';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { SectionWords } from '@/components/home/creator-page';
import { HomeDemo, useHome } from '@/components/home/home-demo';
import { KeepButton } from '@/components/home/keep-page';
import { MakeIt } from '@/components/home/make-it';
import { OnItsWay } from '@/components/home/on-its-way';
import { PhonePage } from '@/components/home/phone-page';
import { useShot } from '@/components/home/use-shot';
import { demoStyle } from '@/lib/home/demo';
import { meet } from '@/lib/home/everyone';
import { made } from '@/lib/home/niche';
import type { IndiaPack } from '@/lib/india/pack';

/*
 * What /india has of its own on its first screen: twelve businesses in India
 * in place of the home page's people, in the page's language, and no evening
 * sale. The page in the phone, the sentence and Keep this page are the home
 * page's.
 */

/** HomeDemo with only these people and words, open on `start`. */
export function IndiaDemo({
  start,
  businesses,
  words,
  sections,
  sky,
  className,
  children,
}: {
  start: string;
  children: ReactNode;
  className?: string;
  /** Said by the editor's sections themselves (creator-page.tsx). */
  sections?: PageWordsInput;
} & Pick<IndiaPack, 'businesses' | 'words' | 'sky'>) {
  // Before anything is drawn, on the server and in the browser.
  useState(() => meet(businesses.map(made)));
  return (
    <SectionWords value={sections}>
      <HomeDemo start={start} say={words} sky={sky} className={className}>
        {children}
      </HomeDemo>
    </SectionWords>
  );
}

/** The headline, the sentence that makes the page, and the page in a phone. */
export function IndiaStart({
  headline,
  line,
  small,
  people,
}: {
  headline: string;
  line: string;
  small: string;
  /** Everyone there is to pick from. */
  people: readonly string[];
}) {
  const { say, demo, root } = useHome();
  const story = useRef<HTMLDivElement>(null);
  const shot = useRef<HTMLDivElement>(null);
  const [touched, setTouched] = useState(false);
  const { theme } = demoStyle(demo);
  useShot(shot);

  // The header is white once the first screen has gone by (home.css).
  useEffect(() => {
    const el = story.current;
    if (!el) return;
    const top = document.querySelector('header')?.offsetHeight ?? 0;
    const watch = new IntersectionObserver(
      ([entry]) =>
        root.current?.toggleAttribute('data-past', !entry.isIntersecting),
      { rootMargin: `-${top}px 0px 0px 0px` }
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, [root]);

  return (
    <div ref={story} className="story own-row">
      <section className="sec s0">
        <div className="top">
          <h1>{headline}</h1>
          <p className="sub">{line}</p>
        </div>
        <MakeIt demo={demo} people={people} />
        <div className="act">
          <KeepButton />
        </div>
        <p className="small">{small}</p>
      </section>
      <div className="hold">
        <div className="stage" data-testid="home-stage">
          <div ref={shot} className="shot">
            <span
              className="sun"
              data-layout-ignore="The sun, cut at the edge"
            />
            <div
              className="ph"
              role="group"
              aria-label={say.phone}
              data-layout-ignore="A picture of a phone, with its page cut at the glass"
            >
              <div className="in">
                <div
                  className="bar"
                  aria-hidden
                  style={{ background: theme.background, color: theme.text }}
                >
                  <span>9:30</span>
                  <span className="cell" />
                </div>
                <div className="vw home" data-screen="home" data-on>
                  <PhonePage
                    editable
                    onBuy={() => {}}
                    onTouch={() => setTouched(true)}
                  />
                </div>
                <OnItsWay />
              </div>
            </div>
            <span className="tip" aria-hidden data-off={touched || undefined}>
              {say.tip}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
