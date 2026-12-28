'use client';

import { useState } from 'react';
import { useHome } from '@/components/home/home-demo';
import { demoStyle, type Demo } from '@/lib/home/demo';
import { personOf } from '@/lib/home/everyone';
import { LAYOUT_IDS, LAYOUTS, type LayoutId } from '@/lib/home/layouts';
import {
  addLooks,
  HEADINGS,
  lookOf,
  type Heading,
  type Yours,
} from '@/lib/home/looks';
import {
  LOOK_IDS,
  WANT_IDS,
  WANTS,
  type LookId,
  type Theme,
  type WantId,
} from '@/lib/home/people';

/*
 * What a visitor makes their page with on the first screen: the sentence,
 * the looks and the layouts.
 */

/** "I'm a baker called … and I want to …": it makes the page. */
export function Sentence({ demo }: { demo: Demo }) {
  const { change, find } = useHome();
  const { sentence, name } = personOf(demo.person);
  return (
    <p className="sen">
      <span>
        I’m{' '}
        <button
          type="button"
          className="pick"
          aria-haspopup="dialog"
          onClick={find}
        >
          <span className="sr-only">What you do: </span>
          {sentence}
        </button>
      </span>{' '}
      <label>
        called{' '}
        <input
          aria-label="Your name or brand"
          value={demo.name}
          placeholder={name}
          maxLength={28}
          autoComplete="off"
          spellCheck={false}
          onChange={(event) =>
            change({ type: 'type', field: 'name', text: event.target.value })
          }
        />
      </label>{' '}
      <label>
        and I want to{' '}
        <select
          aria-label="What you want"
          value={demo.want}
          onChange={(event) =>
            change({ type: 'want', want: event.target.value as WantId })
          }
        >
          {WANT_IDS.map((id) => (
            <option key={id} value={id}>
              {WANTS[id].sentence}
            </option>
          ))}
        </select>
      </label>
    </p>
  );
}

/** How many layouts the row shows before "All layouts". */
const FIRST = 8;

/** Ways to put the page together, each drawn as its own little page. */
export function Layouts({ demo }: { demo: Demo }) {
  const { change } = useHome();
  const [all, setAll] = useState(false);
  // Their own is first. One picked from the rest stays in sight.
  const theirs = personOf(demo.person).layout;
  const ids = [theirs, ...LAYOUT_IDS.filter((id) => id !== theirs)];
  const shown = all
    ? ids
    : ids.filter((id, at) => at < FIRST || id === demo.layout);
  return (
    <div
      className="looks lay"
      role="group"
      aria-label="Layout"
      data-all={all || undefined}
    >
      <span aria-hidden>Layout</span>
      {shown.map((id) => (
        <LayoutButton
          key={id}
          id={id}
          on={demo.layout === id}
          onPick={() => change({ type: 'layout', layout: id })}
        />
      ))}
      {all ? null : (
        <button type="button" className="rest" onClick={() => setAll(true)}>
          <i aria-hidden>{LAYOUT_IDS.length}</i>
          All layouts
        </button>
      )}
    </div>
  );
}

function LayoutButton({
  id,
  on,
  onPick,
}: {
  id: LayoutId;
  on: boolean;
  onPick: () => void;
}) {
  const { label, sections } = LAYOUTS[id];
  return (
    <button type="button" aria-pressed={on} onClick={onPick}>
      <i aria-hidden data-l={id}>
        {sections.slice(0, 4).map((section) => (
          <i key={section} data-s={section} />
        ))}
      </i>
      {label}
    </button>
  );
}

/** How many looks the row shows after theirs, and how many there are. */
const FIRST_LOOKS = 5;
export const LOOKS_IN_ALL = 25;

/** Their own look, the editor's, all the others, and the visitor's own. */
export function Looks({ demo }: { demo: Demo }) {
  const { change } = useHome();
  const [more, setMore] = useState<LookId[]>([]);
  const [slow, setSlow] = useState(false);
  const theirs = demoStyle({ person: demo.person, look: 'own', yours: null });
  const all = async () => {
    try {
      const { MORE_LOOKS } = await import('@/lib/home/more-looks');
      addLooks(MORE_LOOKS);
      setSlow(false);
      setMore(Object.keys(MORE_LOOKS));
    } catch {
      setSlow(true);
    }
  };
  const shown = more.length
    ? [...LOOK_IDS, ...more]
    : LOOK_IDS.filter((id, at) => at < FIRST_LOOKS || id === demo.look);
  const swatch = (id: LookId, label: string, theme: Theme) => (
    <button
      key={id}
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={demo.look === id}
      style={{ background: theme.background }}
      onClick={() => change({ type: 'look', look: id })}
    >
      <i style={{ background: theme.accent }} />
    </button>
  );
  const custom = demo.look === 'yours';
  return (
    <>
      <div className="looks" role="group" aria-label="Look">
        <span aria-hidden>Look</span>
        {swatch('own', 'Made for them', theirs.theme)}
        {shown.map((id) => {
          const { label, theme } = lookOf(id);
          return swatch(id, label, theme);
        })}
        {more.length ? null : (
          <button
            type="button"
            className="rest"
            title="All looks"
            onClick={all}
          >
            +{LOOKS_IN_ALL - FIRST_LOOKS}
            <span className="sr-only"> more looks</span>
          </button>
        )}
        <button
          type="button"
          className="any"
          title="Your colors"
          aria-label="Your colors"
          aria-pressed={custom}
          onClick={() =>
            change({
              type: 'yours',
              yours: demo.yours ?? {
                page: demoStyle(demo).theme.background,
                button: demoStyle(demo).theme.accent,
                heading: 'outfit',
              },
            })
          }
        />
      </div>
      {slow ? (
        <p className="small" role="status">
          The other looks didn’t load. Check your connection and press All looks
          again.
        </p>
      ) : null}
      {custom && demo.yours ? <YourColors yours={demo.yours} /> : null}
    </>
  );
}

/** Two colors and a typeface. Words stay readable whatever they pick. */
function YourColors({ yours }: { yours: Yours }) {
  const { change } = useHome();
  const set = (part: Partial<Yours>) =>
    change({ type: 'yours', yours: { ...yours, ...part } });
  return (
    <div className="own" role="group" aria-label="Your colors">
      <label>
        <input
          type="color"
          value={sixDigits(yours.page)}
          onChange={(event) => set({ page: event.target.value })}
        />
        Page
      </label>
      <label>
        <input
          type="color"
          value={sixDigits(yours.button)}
          onChange={(event) => set({ button: event.target.value })}
        />
        Buttons
      </label>
      <label>
        Name in{' '}
        <select
          value={yours.heading}
          onChange={(event) => set({ heading: event.target.value as Heading })}
        >
          {(Object.keys(HEADINGS) as Heading[]).map((id) => (
            <option key={id} value={id}>
              {HEADINGS[id][0]}
            </option>
          ))}
        </select>{' '}
        type
      </label>
    </div>
  );
}

/** A color box takes only #rrggbb. */
const sixDigits = (color: string) =>
  color.length === 4 ? color.replace(/[^#]/g, '$&$&') : color.toLowerCase();
