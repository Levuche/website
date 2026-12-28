'use client';

import { useEffect, useRef, useState } from 'react';
import { CreatorPage, Getting } from '@/components/home/creator-page';
import {
  useGlide,
  useHome,
  useLaterDemo,
  useNear,
} from '@/components/home/home-demo';
import { SWITCHES } from '@/lib/home/people';

const WIDE = '(min-width: 821px)';

/**
 * Buttons that put a section on the visitor's own page or take it off,
 * with the page under them as a computer shows it.
 */
export function AddSections() {
  const { demo, change, address } = useHome();
  const [wide, setWide] = useState(true);
  const box = useRef<HTMLDivElement>(null);
  const near = useNear(box);
  const later = useLaterDemo();
  useGlide(box, later.sections.join());
  useEffect(() => {
    const query = window.matchMedia(WIDE);
    const change = () => setWide(query.matches);
    change();
    query.addEventListener('change', change);
    return () => query.removeEventListener('change', change);
  }, []);
  return (
    <>
      <div className="sw" role="group" aria-label="Sections on your page">
        {SWITCHES.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={demo.sections.includes(id)}
            onClick={() => change({ type: 'switch', section: id })}
          >
            {label}
          </button>
        ))}
      </div>
      <div
        className="brow"
        role="img"
        aria-label={`Your page at ${address}`}
        data-layout-ignore="A picture of a page"
      >
        <div className="ur" aria-hidden>
          <i />
          <i />
          <i />
          <span>{address}</span>
        </div>
        <div ref={box} className="wide" inert aria-hidden>
          {near ? <CreatorPage demo={later} wide={wide} /> : <Getting />}
        </div>
      </div>
    </>
  );
}
