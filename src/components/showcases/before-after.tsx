'use client';

import { useId, useState, useSyncExternalStore, type ReactNode } from 'react';

const noop = () => () => {};

/**
 * Two pictures, Before and After. From `md` up they lie on top of each
 * other with a slider (a range input: arrow keys move it) that shows more
 * of one or the other; on a phone, and with no script, they're stacked,
 * each with its label.
 */
export function BeforeAfterView({
  before,
  after,
  beforeAlt,
  afterAlt,
}: {
  before: ReactNode;
  after: ReactNode;
  beforeAlt: string;
  afterAlt: string;
}) {
  const [at, setAt] = useState(50);
  // True once the script runs (false in the server HTML): the slider needs it.
  const script = useSyncExternalStore(
    noop,
    () => true,
    () => false
  );
  const id = useId();
  return (
    <figure
      data-testid="showcase-before-after"
      className="m-0 flex flex-col gap-3"
    >
      <div
        className={
          script ? 'flex flex-col gap-4 md:hidden' : 'flex flex-col gap-4'
        }
      >
        <Labelled label="Before">{before}</Labelled>
        <Labelled label="After">{after}</Labelled>
      </div>
      {script ? (
        <div className="hidden flex-col gap-3 md:flex">
          <div className="border-lv-line relative overflow-hidden rounded-xl border">
            {after}
            <div
              className="absolute inset-0 overflow-hidden"
              style={{ clipPath: `inset(0 ${100 - at}% 0 0)` }}
            >
              {before}
            </div>
            <div
              aria-hidden
              className="bg-lv-surface pointer-events-none absolute inset-y-0 w-0.5 shadow"
              style={{ left: `${at}%` }}
            />
            <Tag className="left-3">Before</Tag>
            <Tag className="right-3">After</Tag>
          </div>
          <label htmlFor={id} className="sr-only">
            {`Show more of before or after: ${beforeAlt} / ${afterAlt}`}
          </label>
          <input
            id={id}
            type="range"
            min={0}
            max={100}
            value={at}
            onChange={(event) => setAt(Number(event.target.value))}
            className="accent-lv-brand w-full"
            aria-valuetext={`${at}% before`}
          />
        </div>
      ) : null}
    </figure>
  );
}

function Tag({
  children,
  className,
}: {
  children: ReactNode;
  className: string;
}) {
  return (
    <span
      className={`bg-lv-surface text-lv-text text-caption absolute top-3 rounded-full px-3 py-1 font-semibold shadow ${className}`}
    >
      {children}
    </span>
  );
}

function Labelled({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="text-small text-lv-text font-bold">{label}</span>
      <div className="border-lv-line overflow-hidden rounded-xl border">
        {children}
      </div>
    </div>
  );
}
