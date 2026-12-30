'use client';

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { useHome } from '@/components/home/home-demo';
import { demoStyle, type Demo } from '@/lib/home/demo';
import { personOf } from '@/lib/home/everyone';
import { LAYOUT_IDS, LAYOUTS, type LayoutId } from '@/lib/home/layouts';
import {
  addLooks,
  moreLooks,
  headingOf,
  HEADINGS,
  lookOf,
  MORE_LOOK_COUNT,
  type Heading,
  type Yours,
} from '@/lib/home/looks';
import { fill, type HomeWords } from '@/lib/home/words';
import {
  LOOK_IDS,
  WANT_IDS,
  WANTS,
  type LookId,
  type PersonId,
  type Theme,
  type WantId,
} from '@/lib/home/people';

/*
 * What a visitor makes their page with on the first screen: one sentence
 * that holds every choice. Its rules (the owner's, 28 Dec 2026) are in the
 * website-pages skill: the page stays in view, a closed choice says what is
 * picked, and what opens lies on top and never pushes anything down.
 */

type Opened = 'look' | 'layout';

/** "I'm a baker called … and I want to …", its look and its layout. */
export function MakeIt({
  demo,
  people,
}: {
  demo: Demo;
  /**
   * The only people to pick from, in a list of their own (/india). What they
   * want and the layout are left out there, so three choices are left.
   */
  people?: readonly PersonId[];
}) {
  const { say, change, coming, find } = useHome();
  const { sentence, name } = personOf(demo.person);
  // Who they picked shows at once, while the page is on its way.
  const next = coming && !coming.failed ? (coming.who ?? null) : null;
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState<Opened | null>(null);
  useAway(box, open, () => setOpen(null));
  const { theme } = demoStyle(demo);

  const choice = (id: Opened, label: string, picture: ReactNode) => (
    <button
      type="button"
      className="pick pc"
      aria-expanded={open === id}
      aria-controls={open === id ? 'home-choices' : undefined}
      aria-label={`${id === 'look' ? say.look : say.layout}: ${label}`}
      onClick={() => setOpen(open === id ? null : id)}
    >
      {picture}
      <span>{label}</span>
    </button>
  );

  const named = (
    <input
      aria-label={say.yourName}
      value={demo.name}
      placeholder={name}
      maxLength={28}
      style={{ '--long': `${wide(name)}em` } as CSSProperties}
      autoComplete="off"
      spellCheck={false}
      onChange={(event) =>
        change({ type: 'type', field: 'name', text: event.target.value })
      }
    />
  );

  return (
    <div ref={box} className="mk">
      <div className="sen">
        {people ? (
          <>
            <p>
              <span>{say.im} </span>
              <select
                aria-label={say.whatYouDo}
                value={demo.person}
                onChange={(event) =>
                  change({ type: 'person', person: event.target.value })
                }
              >
                {people.map((id) => (
                  <option key={id} value={id}>
                    {personOf(id).sentence}
                  </option>
                ))}
              </select>
            </p>
            <p>
              <span>{say.called} </span>
              {named}
            </p>
          </>
        ) : (
          <p>
            <span>I’m </span>
            <button
              type="button"
              className="pick"
              aria-haspopup="dialog"
              aria-busy={next !== null || undefined}
              onClick={() => {
                setOpen(null);
                find();
              }}
            >
              <span className="sr-only">What you do: </span>
              {next ?? sentence}
            </button>
            <span> called </span>
            {named}
          </p>
        )}
        {people ? null : (
          <p>
            <span>and I want to </span>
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
            <span className="w">.</span>
          </p>
        )}
        <p>
          <span className="duo">
            <span className="w" aria-hidden>
              {say.look}{' '}
            </span>
            {choice(
              'look',
              demo.look === 'own'
                ? say.original
                : demo.look === 'yours'
                  ? say.yourColors
                  : lookName(say, demo.look),
              <Swatch theme={theme} />
            )}
          </span>
          {people ? null : (
            <>
              {' '}
              <span className="duo">
                <span className="w" aria-hidden>
                  Layout{' '}
                </span>
                {choice(
                  'layout',
                  LAYOUTS[demo.layout].label,
                  <Thumb id={demo.layout} />
                )}
              </span>
            </>
          )}
        </p>
      </div>
      {open ? (
        <div
          id="home-choices"
          className="pop"
          role="group"
          aria-label={open === 'look' ? say.look : say.layout}
        >
          <p className="ttl" aria-hidden>
            {open === 'look' ? say.look : say.layout}
          </p>
          {open === 'look' ? <Looks demo={demo} /> : <Layouts demo={demo} />}
          <button
            type="button"
            className="x"
            aria-label={say.close}
            onClick={() => {
              box.current
                ?.querySelector<HTMLElement>('[aria-expanded="true"]')
                ?.focus();
              setOpen(null);
            }}
          >
            ×
          </button>
        </div>
      ) : null}
    </div>
  );
}

/** How wide the name box is, for the example name in it. */
const wide = (name: string) =>
  Math.min(11, Math.max(6, name.length * 0.6)).toFixed(1);

/** Closes what is open on Escape, a press elsewhere, or a scroll away. */
function useAway(
  box: React.RefObject<HTMLElement | null>,
  open: Opened | null,
  close: () => void
) {
  const latest = useRef(close);
  useEffect(() => {
    latest.current = close;
  });
  useEffect(() => {
    if (!open) return;
    const from = window.scrollY;
    const stop = new AbortController();
    const { signal } = stop;
    window.addEventListener(
      'keydown',
      (event) => {
        if (event.key !== 'Escape') return;
        box.current
          ?.querySelector<HTMLElement>('[aria-expanded="true"]')
          ?.focus();
        latest.current();
      },
      { signal }
    );
    window.addEventListener(
      'pointerdown',
      (event) => {
        if (!box.current?.contains(event.target as Node)) latest.current();
      },
      { signal }
    );
    window.addEventListener(
      'scroll',
      () => {
        if (Math.abs(window.scrollY - from) > 120) latest.current();
      },
      { signal, passive: true }
    );
    return () => stop.abort();
  }, [box, open]);
}

/** A look as its page color and its button color. */
const Swatch = ({ theme }: { theme: Theme }) => (
  <i
    className="swt"
    aria-hidden
    style={{
      background: `linear-gradient(135deg, ${theme.background} 50%, ${theme.accent} 50%)`,
    }}
  />
);

/** A layout as a little page of its own. */
const Thumb = ({ id }: { id: LayoutId }) => (
  <span className="lay thb" aria-hidden>
    <i data-l={id}>
      {LAYOUTS[id].sections.slice(0, 4).map((section) => (
        <i key={section} data-s={section} />
      ))}
    </i>
  </span>
);

/** Every way to put the page together. */
function Layouts({ demo }: { demo: Demo }) {
  const { change } = useHome();
  const box = useRef<HTMLDivElement>(null);
  // On a phone they are in one row: it opens at the one that is picked.
  useEffect(() => {
    const row = box.current;
    const picked = row?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (row && picked)
      row.scrollLeft =
        picked.offsetLeft - (row.clientWidth - picked.offsetWidth) / 2;
  }, []);
  return (
    <div ref={box} className="lys">
      {LAYOUT_IDS.map((id) => (
        <button
          key={id}
          type="button"
          aria-pressed={demo.layout === id}
          onClick={() => change({ type: 'layout', layout: id })}
        >
          <Thumb id={id} />
          {LAYOUTS[id].label}
        </button>
      ))}
    </div>
  );
}

/** A ready-made look's name, or its number where a language has only those. */
const lookName = (say: HomeWords, id: LookId) => {
  if (!say.lookNumber) return lookOf(id).label;
  const ids: readonly LookId[] = [...LOOK_IDS, ...moreLooks()];
  return fill(say.lookNumber, { n: String(ids.indexOf(id) + 1) });
};

/** Their own look, the editor's, all the others, and the visitor's own. */
function Looks({ demo }: { demo: Demo }) {
  const { say, change } = useHome();
  const [more, setMore] = useState<LookId[]>([]);
  const [slow, setSlow] = useState(false);
  const [picking, setPicking] = useState(demo.look === 'yours');
  // The looks past the first ones come when someone opens this.
  useEffect(() => {
    let gone = false;
    import('@/lib/home/more-looks').then(
      ({ MORE_LOOKS }) => {
        addLooks(MORE_LOOKS);
        if (!gone) setMore(Object.keys(MORE_LOOKS));
      },
      () => {
        if (!gone) setSlow(true);
      }
    );
    return () => {
      gone = true;
    };
  }, []);
  if (picking && demo.yours)
    return <YourColors yours={demo.yours} onBack={() => setPicking(false)} />;

  const swatch = (id: LookId, label: string, theme: Theme) => (
    <button
      key={id}
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={demo.look === id}
      onClick={() => change({ type: 'look', look: id })}
    >
      <Swatch theme={theme} />
    </button>
  );
  const { theme } = demoStyle(demo);
  return (
    <>
      <div className="lkp">
        {swatch(
          'own',
          say.original,
          demoStyle({ person: demo.person, look: 'own', yours: null }).theme
        )}
        {[...LOOK_IDS, ...more].map((id) =>
          swatch(id, lookName(say, id), lookOf(id).theme)
        )}
        {more.length || slow
          ? null
          : Array.from({ length: MORE_LOOK_COUNT }, (_, i) => (
              // Their places, so nothing moves under a press.
              <span key={i} className="sh" aria-hidden />
            ))}
        <button
          type="button"
          title={say.yourColors}
          aria-label={say.yourColors}
          aria-pressed={demo.look === 'yours'}
          onClick={() => {
            change({
              type: 'yours',
              yours: demo.yours ?? {
                page: theme.background,
                button: theme.accent,
                heading: headingOf(theme.headingFont),
              },
            });
            setPicking(true);
          }}
        >
          <i className="swt any" aria-hidden />
        </button>
      </div>
      {slow ? (
        <p className="small" role="status">
          {say.looksFailed}
        </p>
      ) : null}
    </>
  );
}

/** Two colors and a typeface. Words stay readable whatever they pick. */
function YourColors({ yours, onBack }: { yours: Yours; onBack: () => void }) {
  const { say, change } = useHome();
  const set = (part: Partial<Yours>) =>
    change({ type: 'yours', yours: { ...yours, ...part } });
  return (
    <div className="own" role="group" aria-label={say.yourColors}>
      <button type="button" className="chip" onClick={onBack}>
        {say.allLooks}
      </button>
      <label>
        <input
          type="color"
          value={sixDigits(yours.page)}
          onChange={(event) => set({ page: event.target.value })}
        />
        {say.pageColor}
      </label>
      <label>
        <input
          type="color"
          value={sixDigits(yours.button)}
          onChange={(event) => set({ button: event.target.value })}
        />
        {say.buttonColor}
      </label>
      {/* These typefaces have no letters but Latin ones. */}
      {say.lookNumber ? null : (
        <label>
          Name in{' '}
          <select
            value={yours.heading}
            onChange={(event) =>
              set({ heading: event.target.value as Heading })
            }
          >
            {(Object.keys(HEADINGS) as Heading[]).map((id) => (
              <option key={id} value={id}>
                {HEADINGS[id][0]}
              </option>
            ))}
          </select>{' '}
          type
        </label>
      )}
    </div>
  );
}

/** A color box takes only #rrggbb. */
const sixDigits = (color: string) =>
  color.length === 4 ? color.replace(/[^#]/g, '$&$&') : color.toLowerCase();
