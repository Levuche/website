'use client';

import Link from 'next/link';
import {
  Fragment,
  memo,
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefObject,
} from 'react';
import {
  CreatorPage,
  Getting,
  usePages,
  wakePages,
} from '@/components/home/creator-page';
import {
  prefersStill,
  useDrawn,
  useHome,
  type Coming,
} from '@/components/home/home-demo';
import { KeepButton } from '@/components/home/keep-page';
import { MakeIt } from '@/components/home/make-it';
import { PhonePage } from '@/components/home/phone-page';
import {
  BioScreen,
  BuyerScreen,
  CardScreen,
  FileScreen,
  MoneyScreen,
} from '@/components/home/phone-screens';
import { HERO_HEADLINE, HERO_LINE } from '@/lib/hero-copy';
import { demoStyle, dollars, saleOf, startDemo } from '@/lib/home/demo';
import { seeded } from '@/components/home/drawings';
import { personOf } from '@/lib/home/everyone';
import { SELLER_FEE, SELLER_FEE_UP_TO } from '@/lib/seller-fee';
import type { GroupId } from '@/lib/home/niches/index';
import {
  PEOPLE,
  PERSON_IDS,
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
/** The stage on a phone is drawn at this height, then made to fit. */
const SHOT = 548;

type Spot = { step: number; card: boolean };

/**
 * The first screen and the evening after it: one phone all the way down,
 * showing the visitor's own page being made, tapped, bought and paid for.
 */
export function Story({
  examples,
  priceLine,
  kinds,
}: {
  /** How many example pages there are. */
  examples: number;
  /** HERO_PRICE_LINE with the price in the visitor's currency. */
  priceLine: string;
  /** Their categories, each with a page of its own. */
  kinds: { href: string; label: string }[];
}) {
  const { demo, change, root, find, become, coming } = useHome();
  const story = useRef<HTMLDivElement>(null);
  const shot = useRef<HTMLDivElement>(null);
  const glass = useRef<HTMLDivElement>(null);
  const tap = useRef<HTMLSpanElement>(null);
  const [{ step, card }, setSpot] = useState<Spot>({ step: 0, card: false });
  const [touched, setTouched] = useState(false);
  const drawn = useDrawn(LATER.length);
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

  // A phone's screen shows the stage smaller, so the whole phone is in sight.
  useEffect(() => {
    const el = shot.current;
    const stage = el?.parentElement;
    if (!el || !stage) return;
    const watch = new ResizeObserver(() => {
      if (window.innerWidth > NARROW) el.style.removeProperty('--k');
      else
        el.style.setProperty(
          '--k',
          String(Math.min(1, stage.clientHeight / SHOT))
        );
    });
    watch.observe(stage);
    return () => watch.disconnect();
  }, []);

  // The finger: a ring over what the buyer presses next.
  const aim = useCallback(() => {
    const ring = tap.current;
    const box = glass.current;
    if (!ring || !box) return;
    const view = box.querySelector<HTMLElement>(`[data-screen="${screen}"]`);
    const target =
      step === 2
        ? view?.querySelector("[data-s='product'] [data-part='button']")
        : step > 0 && step < 5
          ? view?.querySelector('[data-tap]')
          : null;
    ring.style.opacity = target ? '1' : '0';
    if (!view || !target) return;
    const o = box.getBoundingClientRect();
    const v = view.getBoundingClientRect();
    const r = target.getBoundingClientRect();
    // On a phone the whole stage is drawn smaller (home.css, .shot).
    const size = o.width / box.offsetWidth || 1;
    // Its screen may still be sliding in: measure from the screen's side.
    ring.style.left = `${(r.left - v.left + r.width / 2) / size}px`;
    ring.style.top = `${Math.min(box.offsetHeight - 30, (r.top - o.top + r.height / 2) / size)}px`;
  }, [screen, step]);

  useEffect(() => {
    root.current?.setAttribute('data-n', String(step));
    const home = glass.current?.querySelector<HTMLElement>(
      '[data-screen="home"]'
    );
    const product = home?.querySelector<HTMLElement>("[data-s='product']");
    if (home && STEPS[step].screen === 'home') {
      // The tap at 11:42 needs what they sell in view, button and all.
      const room = home.clientHeight;
      const view = home.getBoundingClientRect();
      // On a phone the whole stage is drawn smaller (home.css, .shot).
      const size = view.width / home.offsetWidth || 1;
      const start = product
        ? (product.getBoundingClientRect().top - view.top) / size +
          home.scrollTop
        : 0;
      const top =
        step === 2 && product
          ? Math.max(
              start - 24,
              window.innerWidth <= NARROW
                ? start + product.offsetHeight + 24 - room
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
        <div className="top">
          <h1>{HERO_HEADLINE}</h1>
          <p className="sub">{HERO_LINE}</p>
        </div>
        <MakeIt demo={demo} />
        <div className="act">
          <KeepButton />
          <a className="btn line" href="#how">
            See it make a sale
          </a>
        </div>
        <p className="small">
          {priceLine} You can also{' '}
          <a href="#ask" className="more">
            ask Claude or ChatGPT to build it
          </a>
          .
        </p>
      </section>

      <div className="hold">
        <div className="stage" data-testid="home-stage">
          <div ref={shot} className="shot">
            <Stars />
            <span
              className="sun"
              data-layout-ignore="The sun, cut at the edge"
            />
            <span
              className="moon"
              data-layout-ignore="The moon, cut at the edge"
            />
            {drawn === LATER.length ? (
              <Wall
                person={demo.person}
                hidden={step > 0 && step < 6}
                onPick={become}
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
                <OnItsWay />
              </div>
            </div>
            <span className="tip" aria-hidden data-off={touched || undefined}>
              Type on it, and drag things around
            </span>
          </div>
        </div>
      </div>

      <section className="sec" data-step="1" id="how">
        <h2>
          <time>7:40 PM</time> You put one link in your bio.
        </h2>
        <p className="lead">
          It goes on Instagram, TikTok, YouTube, Facebook, Threads or LinkedIn,
          in an email or on a printed QR code. Change the page as often as you
          like. The link stays the same.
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
          It goes to your own Stripe account. Levuche keeps {SELLER_FEE}
          {SELLER_FEE_UP_TO}, Stripe takes its card fee, and there’s no monthly
          fee.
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
              aria-pressed={
                (coming?.failed ? demo : (coming ?? demo)).person === id
              }
              onClick={() => become({ person: id, who: PEOPLE[id].sentence })}
            >
              {PEOPLE[id].label}
            </button>
          ))}
          <button
            type="button"
            className="chip more"
            aria-haspopup="dialog"
            onClick={find}
          >
            Find what you do
          </button>
        </div>
        {/* One sentence, so each link has the room a finger needs. */}
        <p className="small">
          <Link href="/examples" className="more">
            See all {examples} example pages
          </Link>
          , or the ones for{' '}
          {kinds.map(({ href, label }, i) => (
            <Fragment key={href}>
              {i === 0 ? '' : i === kinds.length - 1 ? ' or ' : ', '}
              <Link href={href} prefetch={false} className="underline">
                {label}
              </Link>
            </Fragment>
          ))}
          .
        </p>
      </section>
      {/* The page's words, for someone who can't see the phone change. */}
      <p className="sr-only" aria-live="polite">
        {coming?.who && !coming.failed
          ? `Getting a page for ${coming.who}…`
          : `Showing a page for ${personOf(demo.person).sentence}.`}
      </p>
    </div>
  );
}

/**
 * Over the phone while a page is on its way there: someone else's, or what
 * they changed before the script that draws pages had come.
 */
function OnItsWay() {
  const { demo, coming, become, stay } = useHome();
  const pages = usePages();
  const [first] = useState(demo);
  const waits = demo !== first && pages !== 'awake';
  const failed = coming?.failed || (waits && pages === 'failed');
  if (!coming && !waits) return null;
  return (
    <div className="wt" role={failed ? 'alert' : undefined}>
      {failed ? (
        <>
          <p>That page didn’t load. Check your connection.</p>
          <button
            type="button"
            className="btn"
            onClick={() => {
              wakePages();
              if (coming) become(coming);
            }}
          >
            Try again
          </button>
          {coming ? (
            <button type="button" className="more" onClick={stay}>
              Keep this one
            </button>
          ) : null}
        </>
      ) : (
        <>
          <Getting />
          <p>
            {coming?.who
              ? `Getting a page for ${coming.who}…`
              : 'Getting your page…'}
          </p>
        </>
      )}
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

type Tile = { person: PersonId; want: WantId; group?: GroupId };

/**
 * Three columns of other people's pages, going past the phone. The ones with
 * a group are from everyone else (niches/), fetched when they come into view.
 */
const COLUMNS: { name: string; tiles: Tile[] }[] = [
  {
    name: 'a',
    tiles: [
      { person: 'coach', want: 'sell' },
      { person: 'teacher', want: 'sell' },
      { person: 'dog-trainer', want: 'sell', group: 'family' },
      { person: 'photographer', want: 'sell', group: 'art' },
    ],
  },
  {
    name: 'b',
    tiles: [
      { person: 'artist', want: 'sell' },
      { person: 'maker', want: 'sell' },
      { person: 'salon', want: 'sell' },
      { person: 'podcaster', want: 'sell', group: 'shows' },
    ],
  },
  {
    name: 'c',
    tiles: [
      { person: 'music', want: 'sell' },
      { person: 'tailor', want: 'sell', group: 'local' },
      { person: 'florist', want: 'sell', group: 'local' },
      { person: 'yoga', want: 'sell', group: 'fitness' },
    ],
  },
];

/** When the browser has time. Safari has no requestIdleCallback. */
const idle = () =>
  new Promise<void>((done) => {
    if (typeof window.requestIdleCallback === 'function')
      window.requestIdleCallback(() => done(), { timeout: 1000 });
    else setTimeout(done, 60);
  });

/**
 * The columns' pages that have come into view, drawn one at a time. A phone
 * shows a few of them and a computer about seven, so the rest, and the
 * people they are from, wait until they move into sight.
 */
function useSeen(box: RefObject<HTMLElement | null>, person: PersonId) {
  const [seen, setSeen] = useState<ReadonlySet<string>>(new Set());
  const line = useRef(Promise.resolve());
  useEffect(() => {
    if (!box.current) return;
    let gone = false;
    const draw = async ({ person: id, group }: Tile) => {
      if (group) {
        const { fetchPage } = await import('@/lib/home/niches/load');
        await fetchPage(group, id);
      }
      await idle();
      if (!gone) setSeen((was) => new Set(was).add(id));
    };
    const watch = new IntersectionObserver((entries) => {
      for (const { isIntersecting, target } of entries) {
        const tile = TILES.find(
          ({ person: id }) => id === (target as HTMLElement).dataset.tile
        );
        if (!isIntersecting || !tile) continue;
        watch.unobserve(target);
        // One that can't be fetched keeps its place, empty.
        line.current = line.current.then(() => draw(tile)).catch(() => {});
      }
    });
    for (const place of box.current.querySelectorAll('[data-tile]'))
      watch.observe(place);
    return () => {
      gone = true;
      watch.disconnect();
    };
    // Theirs has no place of its own, so the places change with it.
  }, [box, person]);
  return seen;
}

const TILES = COLUMNS.flatMap(({ tiles }) => tiles);

const Wall = memo(function Wall({
  person,
  hidden,
  onPick,
}: {
  person: PersonId;
  hidden: boolean;
  onPick: (next: Coming) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const seen = useSeen(box, person);
  const [still, setStill] = useState(false);
  return (
    <div ref={box} className="wall">
      {COLUMNS.map((column) => (
        <div
          key={column.name}
          className={`strip ${column.name}`}
          data-still={still || undefined}
          inert={hidden}
          data-layout-ignore="A wall of pages that moves past, cut at the edges"
        >
          <div>
            {column.tiles.map((tile) =>
              // Theirs is the one in the phone.
              tile.person === person ? null : (
                // The page is a picture; the button lies over it. Its place is
                // held until it's drawn, so nothing moves under a press.
                <div key={tile.person} className="mini" data-tile={tile.person}>
                  {seen.has(tile.person) ? (
                    <>
                      <div inert aria-hidden>
                        <MiniPage person={tile.person} want={tile.want} />
                      </div>
                      <button
                        type="button"
                        aria-label={`Start from ${personOf(tile.person).name}`}
                        onClick={() =>
                          onPick({
                            ...tile,
                            who: personOf(tile.person).sentence,
                          })
                        }
                      />
                    </>
                  ) : null}
                </div>
              )
            )}
          </div>
        </div>
      ))}
      {/* What moves by itself for more than five seconds needs a way to
          stop it (WCAG 2.2.2). */}
      <button
        type="button"
        className="ps"
        inert={hidden}
        aria-label={still ? 'Move the pages again' : 'Stop the moving pages'}
        onClick={() => setStill(!still)}
      >
        <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden>
          <path
            d={still ? 'M4 2l10 6-10 6z' : 'M3 2h4v12H3zM9 2h4v12H9z'}
            fill="currentColor"
          />
        </svg>
      </button>
    </div>
  );
});

const MiniPage = memo(function MiniPage({
  person,
  want,
}: Pick<Tile, 'person' | 'want'>) {
  const demo = startDemo(person, want);
  return <CreatorPage demo={demo} sections={demo.sections.slice(0, 4)} />;
});
