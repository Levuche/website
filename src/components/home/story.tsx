'use client';

import Link from 'next/link';
import {
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { CreatorPage } from '@/components/home/creator-page';
import { prefersStill, useDrawn, useHome } from '@/components/home/home-demo';
import { KeepButton } from '@/components/home/keep-page';
import { PhonePage } from '@/components/home/phone-page';
import {
  BioScreen,
  BuyerScreen,
  CardScreen,
  FileScreen,
  MoneyScreen,
} from '@/components/home/phone-screens';
import { HERO_HEADLINE, HERO_LINE, HERO_PRICE_LINE } from '@/lib/hero-copy';
import {
  demoStyle,
  dollars,
  saleOf,
  startDemo,
  type Demo,
} from '@/lib/home/demo';
import { seeded } from '@/components/home/drawings';
import { LAYOUT_IDS, LAYOUTS } from '@/lib/home/layouts';
import {
  LOOK_IDS,
  LOOKS,
  PEOPLE,
  PERSON_IDS,
  WANT_IDS,
  WANTS,
  type PersonId,
  type WantId,
} from '@/lib/home/people';

/** What the phone shows, in the order the evening goes. */
const SCREENS = ['bio', 'home', 'buyer', 'card', 'file', 'money'] as const;
type Screen = (typeof SCREENS)[number];

/** All but their own page, which is there from the start. */
const LATER = ['bio', 'buyer', 'card', 'file', 'money'] as const;
type LaterScreen = (typeof LATER)[number];

/** Each step's screen and the time on the phone. Step 0 is the first screen. */
const STEPS: { screen: Screen; clock: string }[] = [
  { screen: 'home', clock: '7:12' },
  { screen: 'bio', clock: '7:40' },
  { screen: 'home', clock: '11:42' },
  { screen: 'buyer', clock: '11:44' },
  { screen: 'file', clock: '11:45' },
  { screen: 'money', clock: '7:10' },
  { screen: 'home', clock: '8:00' },
];

/** Below this the phone sits above the words and not beside them. */
const NARROW = 900;

type Spot = { step: number; card: boolean };

/**
 * The first screen and the evening after it: one phone all the way down,
 * showing the visitor's own page being made, tapped, bought and paid for.
 */
export function Story({ examples }: { examples: number }) {
  const { demo, change, root } = useHome();
  const story = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const tap = useRef<HTMLSpanElement>(null);
  const [{ step, card }, setSpot] = useState<Spot>({ step: 0, card: false });
  const [touched, setTouched] = useState(false);
  const drawn = useDrawn(LATER.length + TILES);
  const screen: Screen = card ? 'card' : STEPS[step].screen;
  const { theme } = demoStyle(demo);
  const sale = saleOf(demo.price);

  // Which step is on screen. The words pass a line; the last one above it
  // is the step. Step 3 has two screens: the buyer's details, then the card.
  useEffect(() => {
    const parts = [
      ...(story.current?.querySelectorAll<HTMLElement>('[data-step]') ?? []),
    ];
    const header = document.querySelector('header');
    let frame = 0;
    const look = () => {
      frame = 0;
      const narrow = window.innerWidth <= NARROW;
      const line = window.innerHeight * (narrow ? 0.8 : 0.55);
      let at = 0;
      let through = 0;
      for (const part of parts) {
        const r = part.getBoundingClientRect();
        if (r.top >= line) continue;
        at = Number(part.dataset.step);
        through = (line - r.top) / r.height;
      }
      const next = {
        step: at,
        card: at === 3 && through > (narrow ? 0.62 : 0.75),
      };
      setSpot((was) =>
        was.step === next.step && was.card === next.card ? was : next
      );
      // The header is white again once the story has gone by.
      const end = story.current?.getBoundingClientRect().bottom ?? 0;
      const past = end < (header?.offsetHeight ?? 0);
      root.current?.toggleAttribute('data-past', past);
      const night = !past && at >= 2 && at <= 4;
      header?.setAttribute('data-lv', night ? 'dark' : 'light');
    };
    const soon = () => {
      if (!frame) frame = requestAnimationFrame(look);
    };
    look();
    window.addEventListener('scroll', soon, { passive: true });
    window.addEventListener('resize', soon);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', soon);
      window.removeEventListener('resize', soon);
    };
  }, [root]);

  // The finger: a ring over what the buyer presses next.
  const aim = useCallback(() => {
    const ring = tap.current;
    const box = glass.current;
    if (!ring || !box) return;
    const view = box.querySelector<HTMLElement>(`[data-screen="${screen}"]`);
    const target =
      step === 2
        ? view?.querySelector('.prod .b')
        : step > 0 && step < 5
          ? view?.querySelector('[data-tap]')
          : null;
    ring.style.opacity = target ? '1' : '0';
    if (!view || !target) return;
    const o = box.getBoundingClientRect();
    const v = view.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    // Its screen may still be sliding in: measure from the screen's side.
    ring.style.left = `${r.left - v.left + r.width / 2}px`;
    ring.style.top = `${Math.min(o.height - 30, r.top - o.top + r.height / 2)}px`;
  }, [screen, step]);

  useEffect(() => {
    root.current?.setAttribute('data-n', String(step));
    const home = glass.current?.querySelector<HTMLElement>(
      '[data-screen="home"]'
    );
    const product = home?.querySelector<HTMLElement>('.prod');
    if (home && STEPS[step].screen === 'home') {
      // The tap at 11:42 needs what they sell in view, button and all.
      const room = home.clientHeight;
      const top =
        step === 2 && product
          ? Math.max(
              product.offsetTop - 24,
              window.innerWidth <= NARROW
                ? product.offsetTop + product.offsetHeight + 76 - room
                : 0
            )
          : 0;
      home.scrollTo({ top, behavior: prefersStill() ? 'auto' : 'smooth' });
    }
  }, [step, root, demo.person, demo.layout]);

  useEffect(() => {
    aim();
    const later = setTimeout(aim, 640);
    window.addEventListener('resize', aim);
    return () => {
      clearTimeout(later);
      window.removeEventListener('resize', aim);
    };
  }, [aim, demo]);

  const go = (to: number) => {
    const part = story.current?.querySelector(`[data-step="${to}"]`);
    if (!part) return;
    const stage = story.current?.querySelector('.stage');
    const cover =
      window.innerWidth <= NARROW && stage
        ? stage.getBoundingClientRect().height
        : 0;
    window.scrollTo({
      top: part.getBoundingClientRect().top + window.scrollY - cover,
      behavior: prefersStill() ? 'auto' : 'smooth',
    });
  };

  const view = (name: Screen, children: ReactNode) => (
    <div
      key={name}
      data-screen={name}
      className={name === 'home' ? 'vw home' : 'vw'}
      data-on={screen === name || undefined}
      data-was={
        SCREENS.indexOf(name) < SCREENS.indexOf(screen) ? '' : undefined
      }
      inert={screen !== name}
      onScroll={step === 2 ? aim : undefined}
    >
      {children}
    </div>
  );

  const later: Record<LaterScreen, ReactNode> = {
    bio: <BioScreen demo={demo} />,
    buyer: (
      <BuyerScreen
        demo={demo}
        onNext={() =>
          window.scrollBy({
            top: window.innerHeight * 0.32,
            behavior: prefersStill() ? 'auto' : 'smooth',
          })
        }
      />
    ),
    card: <CardScreen demo={demo} onNext={() => go(4)} />,
    file: <FileScreen demo={demo} onNext={() => go(5)} />,
    money: <MoneyScreen demo={demo} />,
  };

  const [barColor, barText] =
    screen === 'bio'
      ? ['#fff', '#14154a']
      : screen === 'card'
        ? ['#f1f3f6', '#30313d']
        : screen === 'money'
          ? ['#ffb627', '#14154a']
          : [theme.background, theme.text];

  return (
    <div ref={story} className="story">
      <section className="sec s0" data-step="0">
        <h1>{HERO_HEADLINE}</h1>
        <p className="sub">{HERO_LINE} Start with yours:</p>
        <Sentence demo={demo} />
      </section>

      <div className="hold">
        <div className="stage" data-testid="home-stage">
          <Stars />
          <span className="sun" data-layout-ignore="The sun, cut at the edge" />
          <span
            className="moon"
            data-layout-ignore="The moon, cut at the edge"
          />
          {drawn > LATER.length ? (
            <Wall
              drawn={drawn - LATER.length}
              person={demo.person}
              hidden={step > 0 && step < 6}
              onPick={(person, want) =>
                change({ type: 'person', person, want })
              }
            />
          ) : null}
          <div
            className="ph"
            role="group"
            aria-label="Your page on a phone"
            data-layout-ignore="A picture of a phone, with its page cut at the glass"
          >
            <div ref={glass} className="in">
              <div
                className="bar"
                aria-hidden
                style={{ background: barColor, color: barText }}
              >
                <span>{STEPS[step].clock}</span>
                <span className="cell" />
              </div>
              {view(
                'home',
                <PhonePage
                  editable={step === 0}
                  onBuy={() => go(3)}
                  onTouch={() => setTouched(true)}
                />
              )}
              {LATER.slice(0, drawn).map((name) => view(name, later[name]))}
              <span ref={tap} className="tap" />
            </div>
          </div>
          <span className="tip" aria-hidden data-off={touched || undefined}>
            Type on it<span>, and drag things around</span>
          </span>
        </div>
      </div>

      <section className="sec s0b" data-step="0" aria-label="Your look">
        <Looks demo={demo} />
        <Layouts demo={demo} />
        <div className="act">
          <KeepButton />
          <a className="btn line" href="#how">
            See it make a sale
          </a>
        </div>
        <p className="small">
          {HERO_PRICE_LINE} You can also{' '}
          <a href="#ask" className="more">
            ask Claude or ChatGPT to build it
          </a>
          .
        </p>
      </section>

      <section className="sec" data-step="1" id="how">
        <h2>
          <time>7:40 PM</time> You put one link in your bio.
        </h2>
        <p className="lead">
          It goes in Instagram, TikTok, YouTube, an email or a printed QR code.
          Change the page as often as you like. The link stays the same.
        </p>
      </section>
      <section className="sec" data-step="2">
        <h2>
          <time>11:42 PM</time> Someone taps it and finds what you made.
        </h2>
        <p className="lead">
          One picture, one price, one button. It’s the page you just made, and
          you decide what it costs.
        </p>
        <div className="set">
          <label htmlFor="home-price">
            Your price: ${demo.price}. You’d get about {dollars(sale.kept)}.
          </label>
          <input
            id="home-price"
            type="range"
            min={3}
            max={99}
            value={demo.price}
            onChange={(event) =>
              change({ type: 'price', price: Number(event.target.value) })
            }
          />
        </div>
      </section>
      <section className="sec" data-step="3">
        <h2>
          <time>11:44 PM</time> They pay by card.
        </h2>
        <p className="lead">
          They type a name and an email, and they don’t need an account. Stripe
          takes the card on its own page.
        </p>
      </section>
      <section className="sec" data-step="4">
        <h2>
          <time>11:45 PM</time> The file goes out by itself.
        </h2>
        <p className="lead">
          They get a download button right away, and the same link by email.
          You’re asleep.
        </p>
      </section>
      <section className="sec" data-step="5">
        <h2>
          <time>7:10 AM</time> You get about {dollars(sale.kept)} of a $
          {demo.price} sale.
        </h2>
        <p className="lead">
          It goes to your own Stripe account. Levuche keeps 5%, Stripe takes its
          card fee, and there’s no monthly fee.
        </p>
        <p className="small">
          An example sale to a US card. The buyer, pages and prices here are
          made up.
        </p>
      </section>
      <section className="sec" data-step="6" id="examples">
        <h2>Yours won’t look like anyone else’s.</h2>
        <p className="lead">
          Press a page beside yours to start from that one, or pick what you do.
        </p>
        <div
          className="chips"
          role="group"
          aria-label="Whose page to start from"
        >
          {PERSON_IDS.map((id) => (
            <button
              key={id}
              type="button"
              className="chip"
              aria-pressed={demo.person === id}
              onClick={() => change({ type: 'person', person: id })}
            >
              {PEOPLE[id].label}
            </button>
          ))}
        </div>
        <p>
          <Link href="/examples" className="more">
            See all {examples} example pages
          </Link>
        </p>
      </section>
      {/* The page's words, for someone who can't see the phone change. */}
      <p className="sr-only" aria-live="polite">
        Showing a page for {PEOPLE[demo.person].sentence}.
      </p>
    </div>
  );
}

/** "I'm a baker called … and I want to …": it makes the page. */
function Sentence({ demo }: { demo: Demo }) {
  const { change } = useHome();
  return (
    <p className="sen">
      <label>
        I’m{' '}
        <select
          aria-label="What you do"
          value={demo.person}
          onChange={(event) =>
            change({ type: 'person', person: event.target.value as PersonId })
          }
        >
          {PERSON_IDS.map((id) => (
            <option key={id} value={id}>
              {PEOPLE[id].sentence}
            </option>
          ))}
        </select>
      </label>{' '}
      <label>
        called{' '}
        <input
          aria-label="Your name or brand"
          value={demo.name}
          placeholder={PEOPLE[demo.person].name}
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

/** Ways to put the page together, each drawn as its own little page. */
function Layouts({ demo }: { demo: Demo }) {
  const { change } = useHome();
  return (
    <div className="looks lay" role="group" aria-label="Layout">
      <span aria-hidden>Layout</span>
      {LAYOUT_IDS.map((id) => {
        const { label, sections } = LAYOUTS[id];
        return (
          <button
            key={id}
            type="button"
            aria-pressed={demo.layout === id}
            onClick={() => change({ type: 'layout', layout: id })}
          >
            <i aria-hidden data-l={id}>
              {sections.slice(0, 4).map((section) => (
                <i key={section} data-s={section} />
              ))}
            </i>
            {label}
          </button>
        );
      })}
    </div>
  );
}

/** Their own look, then the six in the editor. */
function Looks({ demo }: { demo: Demo }) {
  const { change } = useHome();
  return (
    <div className="looks" role="group" aria-label="Look">
      <span aria-hidden>Look</span>
      {LOOK_IDS.map((id) => {
        const { theme } = demoStyle({ person: demo.person, look: id });
        const label = id === 'own' ? 'Made for them' : LOOKS[id].label;
        return (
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
      })}
    </div>
  );
}

const STARS = (() => {
  const next = seeded(42);
  return Array.from({ length: 46 }, () => ({
    cx: Math.round(next() * 1000),
    cy: Math.round(next() * 720),
    r: Math.round((next() * 1.8 + 0.8) * 10) / 10,
    opacity: Math.round((0.35 + next() * 0.6) * 100) / 100,
  }));
})();

function Stars() {
  return (
    <div className="stars" aria-hidden>
      <svg viewBox="0 0 1000 1000" preserveAspectRatio="xMidYMid slice">
        {STARS.map((star, i) => (
          <circle key={i} {...star} fill="#fff" />
        ))}
      </svg>
    </div>
  );
}

type Tile = { person: PersonId; want: WantId };

/** Three columns of other people's pages, going past the phone as you scroll. */
const COLUMNS: { name: string; tiles: Tile[] }[] = (
  [
    ['a', 1, 1],
    ['b', 3, 1],
    ['c', 5, 5],
  ] as const
).map(([name, from, by]) => ({
  name,
  tiles: [0, 1, 2, 3].map((i) => ({
    person: PERSON_IDS[(from + i * by) % PERSON_IDS.length],
    want: WANT_IDS[(from + i * 2) % WANT_IDS.length],
  })),
}));

const TILES = COLUMNS.reduce((sum, { tiles }) => sum + tiles.length, 0);

const Wall = memo(function Wall({
  drawn,
  person,
  hidden,
  onPick,
}: {
  /** How many pages to draw so far: the top one of each column first. */
  drawn: number;
  person: PersonId;
  hidden: boolean;
  onPick: (person: PersonId, want: WantId) => void;
}) {
  return COLUMNS.map((column, at) => (
    <div
      key={column.name}
      className={`strip ${column.name}`}
      inert={hidden}
      data-layout-ignore="A wall of pages that moves past, cut at the edges"
    >
      <div>
        {column.tiles.map((tile, down) =>
          // Theirs is the one in the phone.
          tile.person === person ? null : (
            // The page is a picture; the button lies over it. Its place is
            // held until it's drawn, so nothing moves under a press.
            <div key={tile.person} className="mini">
              {down * COLUMNS.length + at < drawn ? (
                <>
                  <div inert aria-hidden>
                    <MiniPage {...tile} />
                  </div>
                  <button
                    type="button"
                    aria-label={`Start from ${PEOPLE[tile.person].name}`}
                    onClick={() => onPick(tile.person, tile.want)}
                  />
                </>
              ) : null}
            </div>
          )
        )}
      </div>
    </div>
  ));
});

const MiniPage = memo(function MiniPage({ person, want }: Tile) {
  const demo = startDemo(person, want);
  return <CreatorPage demo={demo} sections={demo.sections.slice(0, 4)} />;
});
