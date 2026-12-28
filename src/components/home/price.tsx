'use client';

import { useRef, useState } from 'react';
import { CreatorPage } from '@/components/home/creator-page';
import { useHome, useNear } from '@/components/home/home-demo';
import { KeepButton } from '@/components/home/keep-page';
import { startsFree } from '@/lib/home/demo';

/** The bars' full width: a year at the slider's end. */
const MOST = 50;

/** What they pay a month now, for a year, beside Levuche's one price. */
export function MonthlySlider({ once }: { once: number }) {
  const [monthly, setMonthly] = useState(12);
  const year = monthly * 12;
  const width = (dollars: number) =>
    `${Math.max(1.5, (dollars / (MOST * 12)) * 100)}%`;
  return (
    <div className="mon">
      <label htmlFor="home-monthly">
        Paying ${monthly} a month now? That’s ${year} a year.
      </label>
      <input
        id="home-monthly"
        type="range"
        min={3}
        max={MOST}
        value={monthly}
        onChange={(event) => setMonthly(Number(event.target.value))}
      />
      <div className="barx" aria-hidden>
        <div>
          A year at ${monthly} a month
          <i style={{ width: width(year) }} />
        </div>
        <div>
          Levuche, ${once} once
          <i style={{ width: width(once) }} />
        </div>
      </div>
    </div>
  );
}

/** The page they made, still there beside the price, with what comes next. */
export function StillHere({ steps }: { steps: string[] }) {
  const { demo, address } = useHome();
  const card = useRef<HTMLDivElement>(null);
  const near = useNear(card);
  return (
    <div ref={card} className="tick">
      <h2>Your page is still here.</h2>
      <p className="adr">{address}</p>
      {steps.length > 0 ? (
        <ol>
          {steps.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      ) : null}
      <div>
        <KeepButton className="btn amber" />
      </div>
      <p className="small">
        {startsFree(demo.person)
          ? 'You don’t need an email to start.'
          : 'You start with a free account.'}
      </p>
      <div
        className="v"
        inert
        aria-hidden
        data-layout-ignore="A picture of a page"
      >
        {near ? (
          <CreatorPage demo={demo} sections={['profile', 'product']} />
        ) : null}
      </div>
    </div>
  );
}
