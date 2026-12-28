'use client';

import { useEffect, useRef } from 'react';
import { CreatorPage, Getting } from '@/components/home/creator-page';
import { useLaterDemo, useNear } from '@/components/home/home-demo';
import { demoWords } from '@/lib/home/demo';
import { personOf } from '@/lib/home/everyone';
import type { SectionId } from '@/lib/home/people';

const SHOWN: SectionId[] = ['profile', 'product', 'booking'];

/** A plain list of buttons under the visitor's page, and a line to drag. */
export function Compare() {
  const demo = useLaterDemo();
  const box = useRef<HTMLDivElement>(null);
  const near = useNear(box);
  const range = useRef<HTMLInputElement>(null);
  const words = demoWords(demo);
  useEffect(() => {
    // The line starts further left on wide screens (home.css).
    if (!box.current || !range.current) return;
    range.current.value = String(
      parseFloat(getComputedStyle(box.current).getPropertyValue('--x')) || 46
    );
  }, []);
  return (
    <div
      ref={box}
      className="dl"
      data-layout-ignore="Two pictures of a page, one over the other"
    >
      <div className="plain" aria-hidden>
        <ul>
          {[
            words.name,
            words.title,
            personOf(demo.person).booking.title,
            'Instagram',
            'YouTube',
            'Newsletter',
          ].map((line, i) => (
            <li key={i}>{line}</li>
          ))}
        </ul>
      </div>
      <div className="aft" inert aria-hidden>
        {near ? <CreatorPage demo={demo} sections={SHOWN} /> : <Getting />}
      </div>
      <input
        ref={range}
        type="range"
        min={4}
        max={96}
        defaultValue={46}
        aria-label="Compare a plain list with your page"
        onChange={(event) =>
          box.current?.style.setProperty('--x', `${event.target.value}%`)
        }
      />
      <span className="kn" aria-hidden>
        ↔
      </span>
    </div>
  );
}
