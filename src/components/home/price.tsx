'use client';

import { useRef, useState } from 'react';
import { CreatorPage } from '@/components/home/creator-page';
import { useHome, useLaterDemo, useNear } from '@/components/home/home-demo';
import { KeepButton } from '@/components/home/keep-page';
import { formatMajor } from '@/lib/currency';
import type { SectionId } from '@/lib/home/people';

/** The slider's ends and where it starts, in dollars a month. */
const LEAST = 3;
const MOST = 50;
const START = 12;

/**
 * What they pay a month now, for a year, beside Levuche's one price, both in
 * the visitor's currency. `rate` is how many of it stand for a dollar.
 */
export function MonthlySlider({
  once,
  currency,
  rate,
}: {
  once: number;
  currency: string;
  rate: number;
}) {
  const [monthly, setMonthly] = useState(START * rate);
  const year = monthly * 12;
  const money = (amount: number) => formatMajor(amount, currency);
  // The bars' full width is a year at the slider's end.
  const width = (amount: number) =>
    `${Math.max(1.5, (amount / (MOST * rate * 12)) * 100)}%`;
  return (
    <div className="mon">
      <label htmlFor="home-monthly">
        Paying {money(monthly)} a month now? That’s {money(year)} a year.
      </label>
      <input
        id="home-monthly"
        type="range"
        min={LEAST * rate}
        max={MOST * rate}
        step={rate}
        value={monthly}
        onChange={(event) => setMonthly(Number(event.target.value))}
      />
      <div className="barx" aria-hidden>
        <div>
          A year at {money(monthly)} a month
          <i style={{ width: width(year) }} />
        </div>
        <div>
          Levuche, {money(once)} once
          <i style={{ width: width(once) }} />
        </div>
      </div>
    </div>
  );
}

const SHOWN: SectionId[] = ['profile', 'product'];

/** The page they made, still there beside the price, with what comes next. */
export function StillHere({ steps }: { steps: string[] }) {
  const { address } = useHome();
  const later = useLaterDemo();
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
      <p className="small">You don’t need an email to start.</p>
      <div
        className="v"
        inert
        aria-hidden
        data-layout-ignore="A picture of a page"
      >
        {near ? <CreatorPage demo={later} sections={SHOWN} /> : null}
      </div>
    </div>
  );
}
