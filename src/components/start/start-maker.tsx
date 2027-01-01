'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from 'react';
import {
  Getting,
  usePagesAwake,
  wakePages,
} from '@/components/home/creator-page';
import { prefersStill, tabPlace, useHome } from '@/components/home/home-demo';
import { LevucheIcon } from '@/components/logo';
import { useReferralHref } from '@/components/referral-capture';
import { toRead, toShow } from '@/components/start/pictures';
import { goodsOf, StartView } from '@/components/start/start-view';
import { goal } from '@/lib/goals';
import { pictureFile } from '@/lib/home/blocks';
import { demoWords, type Demo } from '@/lib/home/demo';
import { personOf } from '@/lib/home/everyone';
import { keepHref } from '@/lib/home/hand-off';
import { lookOf } from '@/lib/home/looks';
import { toSave } from '@/lib/home/saved';
import { fill } from '@/lib/home/words';
import {
  line as tidy,
  MOST_ITEMS,
  type Item,
  type Own,
  type Reach,
} from '@/lib/start/own';
import { readLine } from '@/lib/start/prices';
import { callHref, chatHref, readLink, readNumber } from '@/lib/start/reach';
import { seePath } from '@/lib/start/see-path';
import { isName } from '@/lib/start/shared';
import type { Told } from '@/lib/start/ask-ai';
import type { StartWords } from '@/lib/start/words';

/*
 * /start: the page an ad opens is the page maker. A finished page fills the
 * window, a card under it asks four short questions, and each answer lands on
 * the page. No account and no email: those come when it goes online, in the
 * app. What is on it stays in this tab until its owner asks for a private
 * link or the editor.
 */

/** The four questions, then what to do with the page. */
const QUESTIONS = 4;
const READY = 4;
const LOOKS = ['own', 'clean', 'soft', 'bold', 'night', 'paper', 'terminal'];

type Filling =
  | { kind: 'ask' }
  | { kind: 'photo'; wrong?: string }
  | { kind: 'link'; wrong?: string }
  | { kind: 'shot'; site: string }
  | { kind: 'site'; href: string; site: string }
  | { kind: 'line'; why?: string }
  | { kind: 'reading'; say: string }
  | { kind: 'check'; back: Demo };

/** What a photo, a line or a website had on it. */
type Found = Partial<Told> & { items: Item[]; chat?: string };

type Link = { id: string; key: string; page: string };
type Trip = { step: number; link?: Link };

const tripPlace = () => `lv-start ${tabPlace()}`;
function readTrip(): Trip | null {
  try {
    const trip = JSON.parse(
      window.sessionStorage.getItem(tripPlace()) ?? 'null'
    ) as Trip | null;
    if (!trip || !(trip.step >= 0 && trip.step <= READY)) return null;
    const { link } = trip;
    return link && isName(link.id) && isName(link.key)
      ? trip
      : { step: trip.step };
  } catch {
    return null;
  }
}
function saveTrip(trip: Trip) {
  try {
    window.sessionStorage.setItem(tripPlace(), JSON.stringify(trip));
  } catch {
    // Full, or not allowed: a reload starts at the first question.
  }
}

const post = async (path: string, body: object) => {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const said = (await response.json().catch(() => ({}))) as Record<
    string,
    unknown
  >;
  return { ok: response.ok, status: response.status, said };
};

/** How much of the window's bottom a phone's keyboard covers. */
function useKeyboard(): number {
  return useSyncExternalStore(
    (tell) => {
      const view = window.visualViewport;
      view?.addEventListener('resize', tell);
      view?.addEventListener('scroll', tell);
      return () => {
        view?.removeEventListener('resize', tell);
        view?.removeEventListener('scroll', tell);
      };
    },
    () => {
      const view = window.visualViewport;
      if (!view || view.scale > 1.01) return 0;
      const under = Math.round(
        window.innerHeight - view.height - view.offsetTop
      );
      return under > 80 ? under : 0;
    },
    () => 0
  );
}

export function StartMaker({
  headline,
  words,
  people,
  asked,
  india,
  price,
  page,
}: {
  headline: string;
  words: StartWords;
  /** Whose pages there are to press, in order. */
  people: readonly string[];
  /** An ad said who it's for: the page stays on them. */
  asked: boolean;
  india: boolean;
  /** What one page costs: "₹900". */
  price: string;
  /** This page's address, for the counts. */
  page: string;
}) {
  const { demo, change } = useHome();
  const awake = usePagesAwake();
  const keyboard = useKeyboard();
  const money = india ? '₹' : '$';
  const [touched, setTouched] = useState(false);
  const [step, setStep] = useState(0);
  const [filling, setFilling] = useState<Filling>({ kind: 'ask' });
  const [link, setLink] = useState<Link | null>(null);
  const [sheet, setSheet] = useState<'link' | 'online' | null>(null);
  const [colors, setColors] = useState(false);
  const [nudge, setNudge] = useState(false);
  const [fresh, setFresh] = useState(false);
  const own = demo.own ?? {};
  // The step they were on before a reload or a Back; HomeDemo has the page.
  useEffect(() => {
    const trip = readTrip();
    if (!trip) return;
    const timer = setTimeout(() => {
      setTouched(true);
      setStep(trip.step);
      if (trip.link) setLink(trip.link);
    });
    return () => clearTimeout(timer);
  }, []);
  useEffect(() => {
    if (touched) saveTrip({ step, ...(link ? { link } : {}) });
  }, [touched, step, link]);

  const touch = useCallback(() => {
    wakePages();
    setTouched((was) => {
      if (!was) goal('start_touched', { page });
      return true;
    });
  }, [page]);

  // Until the first press the page goes from one kind of work to the next, so
  // people see it could be theirs. An ad for one kind of work stays on it.
  // So does one somebody has begun to read.
  const [reading, setReading] = useState(false);
  useEffect(() => {
    const read = () => setReading(true);
    window.addEventListener('scroll', read, { once: true, passive: true });
    return () => window.removeEventListener('scroll', read);
  }, []);
  const turning = awake && !touched && !asked && !reading;
  useEffect(() => {
    if (!turning || prefersStill()) return;
    const timer = setInterval(() => {
      if (document.hidden) return;
      const at = people.indexOf(demo.person);
      change({ type: 'person', person: people[(at + 1) % people.length] });
    }, 3400);
    return () => clearInterval(timer);
  }, [turning, people, demo.person, change]);

  /** On a computer the next box is ready to type in; a phone's stays shut. */
  const ready = () =>
    requestAnimationFrame(() => {
      if (window.matchMedia('(pointer: fine)').matches)
        document
          .querySelector<HTMLElement>('.st-ask :is(input, textarea)')
          ?.focus({ preventScroll: true });
    });
  const go = (to: number) => {
    setStep(to);
    setFilling({ kind: 'ask' });
    setColors(false);
    if (to !== 1) setNudge(false);
    ready();
  };
  const look = (section: string) =>
    requestAnimationFrame(() =>
      document.querySelector(`.st-view [data-s='${section}']`)?.scrollIntoView({
        block: 'center',
        behavior: prefersStill() ? 'auto' : 'smooth',
      })
    );
  const top = () =>
    window.scrollTo({ top: 0, behavior: prefersStill() ? 'auto' : 'smooth' });

  /* ---------- 1: what they do ---------- */

  const mine = (): Own['goods'] =>
    own.goods && !own.goods.items.every((item) => item.sample)
      ? own.goods
      : undefined;
  const become = (person: string) => {
    change({ type: 'own', own: { as: undefined, goods: mine() } });
    change({ type: 'person', person });
  };
  /** Work with no page of its own: their word, and a list to fill in. */
  const becomeLike = (typed: string, person: string) => {
    const said = tidy(typed, 60);
    change({
      type: 'own',
      own: {
        as: {
          name: words.ownName,
          tagline: said.replace(/^\p{Ll}/u, (letter) => letter.toUpperCase()),
        },
        goods: mine() ?? {
          title: words.ownList,
          items: words.ownItems.map((title, at) => ({
            title,
            text: '',
            price: `${money}${[100, 250, 500][at]}`,
            sample: true as const,
          })),
        },
      },
    });
    change({ type: 'person', person });
  };

  /* ---------- 3: prices ---------- */

  const reachOf = (typed: string): Reach | undefined => {
    const number = readNumber(typed, india);
    return number
      ? {
          title: words.reachTitle,
          detail: number.shown,
          button: words.reachButton,
          href: india ? chatHref(number.digits) : callHref(number.digits),
        }
      : undefined;
  };

  /** Puts what was read on the page, and keeps what was there to go back. */
  const put = (found: Found, by: string) => {
    const { items } = found;
    const reach =
      (found.chat ? reachOf(`+${found.chat}`) : undefined) ??
      (found.phone ? reachOf(found.phone) : undefined);
    change({
      type: 'found',
      name: found.name ?? '',
      tagline: found.tagline ?? '',
      own: {
        ...(reach ? { reach } : {}),
        ...(items.length
          ? {
              goods: { title: found.listTitle || goodsOf(demo).title, items },
            }
          : {}),
      },
    });
    // A name or a number and no prices: the examples aren't theirs to check.
    if (!items.length) {
      setFilling({ kind: 'line', why: words.noPrices });
      ready();
      return;
    }
    goal('start_filled', { page, by });
    setFilling({ kind: 'check', back: demo });
    setFresh(true);
    setTimeout(() => setFresh(false), 1600);
    look('list');
  };

  const readWith = async (
    path: 'read' | 'site',
    asking: Record<string, string>,
    say: string,
    by: string,
    /** What was read here already, for when nobody better answers. */
    spare?: Found
  ) => {
    setFilling({ kind: 'reading', say });
    try {
      const { ok, status, said } = await post(`/api/start/${path}`, asking);
      const found = (said.checks ?? said) as unknown as Found;
      if (ok && Array.isArray(found.items)) return put(found, by);
      if (spare?.items.length) return put(spare, by);
      setFilling({
        kind: 'line',
        why:
          status === 429 || said.error === 'busy' || said.error === 'away'
            ? words.busy
            : by === 'site'
              ? words.noSite
              : words.noPrices,
      });
    } catch {
      if (spare?.items.length) return put(spare, by);
      setFilling({ kind: 'line', why: words.noPrices });
    }
    ready();
  };

  const readPhoto = async (file: File) => {
    setFilling({ kind: 'reading', say: words.readingPhoto });
    let photo: string;
    try {
      photo = await toRead(file);
    } catch {
      setFilling({ kind: 'photo', wrong: words.badPhoto });
      return;
    }
    await readWith('read', { photo, money }, words.readingPhoto, 'photo');
  };

  const showPhoto = async (file: File) => {
    try {
      change({ type: 'own', own: { photo: await toShow(file) } });
      top();
    } catch {
      setFilling({ kind: 'photo', wrong: words.badPhoto });
      setStep(2);
    }
  };

  const pick = (why: 'show' | 'read') => {
    touch();
    const input = document.querySelector<HTMLInputElement>('.st-pick');
    if (!input) return;
    input.dataset.why = why;
    input.click();
  };

  const readWords = (typed: string) => {
    const read = readLine(typed, money);
    const spare = { items: read.items };
    if (read.sure) put(spare, 'line');
    else
      void readWith(
        'read',
        { words: typed, money },
        words.readingLine,
        'line',
        spare
      );
  };

  const addLink = (typed: string): boolean => {
    const found = readLink(typed);
    if (!found) return false;
    const others = (own.links ?? []).filter(({ href }) => href !== found.href);
    if (found.site) {
      setFilling({ kind: 'site', href: found.href, site: found.label });
      return true;
    }
    change({
      type: 'own',
      own: {
        links: [...others, { label: found.label, href: found.href }].slice(-4),
      },
    });
    look('links');
    setFilling({ kind: 'shot', site: found.label });
    return true;
  };

  /* ---------- the end ---------- */

  const online = () => {
    touch();
    if (!demo.name.trim()) {
      go(1);
      setNudge(true);
      return;
    }
    setSheet('online');
  };

  const examples =
    !demo.name.trim() ||
    !(demo.tagline.trim() || own.as?.tagline) ||
    goodsOf(demo).items.some((item) => item.sample) ||
    !own.reach?.href;

  const skipTo = (to: number) => ({ label: words.skip, act: () => go(to) });
  const back = { label: words.back, act: () => setFilling({ kind: 'ask' }) };

  return (
    <div
      className="st"
      data-touched={touched || undefined}
      style={{ '--st-kb': `${keyboard}px` } as CSSProperties}
    >
      <div className="st-side">
        <div className="st-top">
          <LevucheIcon size={30} title="Levuche" />
          {touched ? (
            <>
              <p className="st-address" translate="no">
                <Address demo={demo} />
              </p>
              <button type="button" className="st-go" onClick={online}>
                {words.online}
              </button>
            </>
          ) : (
            <span className="st-mark" translate="no">
              levuche
            </span>
          )}
        </div>
        <div className="st-head">
          <h1>{headline}</h1>
          <p>{words.sub}</p>
        </div>
        <section className="st-ask" aria-live="polite">
          {step < READY ? (
            <p className="st-dots">
              <span className="sr-only">
                {fill(words.step, {
                  n: String(step + 1),
                  of: String(QUESTIONS),
                })}
              </span>
              {Array.from({ length: QUESTIONS }, (_, at) => (
                <i key={at} data-on={at <= step || undefined} aria-hidden />
              ))}
            </p>
          ) : null}
          {step === 0 ? (
            <Work
              words={words}
              people={people}
              india={india}
              picked={touched && !own.as ? demo.person : ''}
              onTouch={touch}
              onPick={(person) => {
                become(person);
                top();
                go(1);
              }}
              onLike={(typed, person) => {
                becomeLike(typed, person);
                top();
                go(1);
              }}
              onSkip={touched ? () => go(1) : undefined}
            />
          ) : null}
          {step === 1
            ? question(
                words.name,
                <>
                  <form
                    className="st-form"
                    onSubmit={(event) => {
                      event.preventDefault();
                      go(2);
                    }}
                  >
                    <input
                      aria-label={words.nameLabel}
                      placeholder={demoWords({ ...demo, name: '' }).name}
                      value={demo.name}
                      maxLength={60}
                      autoComplete="organization"
                      enterKeyHint="next"
                      onChange={({ target }) =>
                        change({
                          type: 'type',
                          field: 'name',
                          text: target.value,
                        })
                      }
                    />
                    <button type="submit" className="st-main">
                      {words.next}
                    </button>
                  </form>
                  {nudge ? <p className="st-note">{words.nameFirst}</p> : null}
                </>,
                nudge ? undefined : skipTo(2)
              )
            : null}
          {step === 2 ? prices() : null}
          {step === 3
            ? question(
                words.number,
                <NumberForm
                  words={words}
                  start={own.reach?.href ? own.reach.detail : ''}
                  onNumber={(typed) => {
                    const reach = reachOf(typed);
                    if (!reach) return false;
                    change({ type: 'own', own: { reach } });
                    goal('start_number', { page });
                    go(READY);
                    look('tips');
                    return true;
                  }}
                />,
                skipTo(READY)
              )
            : null}
          {step === READY ? finish() : null}
        </section>
      </div>
      <div className="st-view" data-fresh={fresh || undefined}>
        <StartView
          words={words}
          onTouch={touch}
          onPhoto={() => pick('show')}
          onReach={() => {
            touch();
            go(3);
          }}
        />
      </div>
      <input
        className="st-pick"
        type="file"
        accept="image/*"
        hidden
        data-testid="start-photo"
        onChange={({ target }) => {
          const file = target.files?.[0];
          target.value = '';
          if (file)
            void (target.dataset.why === 'read' ? readPhoto : showPhoto)(file);
        }}
      />
      <LinkSheet
        open={sheet === 'link'}
        words={words}
        demo={demo}
        language={personOf(demo.person).language ?? (india ? 'en' : '')}
        link={link}
        onLink={(next) => {
          if (next && !link) goal('start_link', { page });
          setLink(next);
        }}
        onClose={() => setSheet(null)}
      />
      <OnlineSheet
        open={sheet === 'online'}
        words={words}
        demo={demo}
        price={price}
        page={page}
        onClose={() => setSheet(null)}
      />
    </div>
  );

  function prices() {
    switch (filling.kind) {
      case 'ask':
        return question(
          words.prices,
          <>
            <p className="st-say">{words.pricesText}</p>
            <div className="st-three">
              <button
                type="button"
                onClick={() => setFilling({ kind: 'photo' })}
              >
                <Icon name="photo" />
                {words.byPhoto}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFilling({ kind: 'link' });
                  ready();
                }}
              >
                <Icon name="link" />
                {words.byLink}
              </button>
              <button
                type="button"
                onClick={() => {
                  setFilling({ kind: 'line' });
                  ready();
                }}
              >
                <Icon name="line" />
                {words.byLine}
              </button>
            </div>
          </>,
          skipTo(3)
        );
      case 'photo':
        return question(
          words.photo,
          <>
            <p className="st-say">{words.photoText}</p>
            {filling.wrong ? <p className="st-wrong">{filling.wrong}</p> : null}
            <button
              type="button"
              className="st-main st-wide"
              onClick={() => pick('read')}
            >
              {words.photoPick}
            </button>
          </>,
          back
        );
      case 'link':
        return question(
          words.link,
          <>
            <form
              className="st-form"
              onSubmit={(event) => {
                event.preventDefault();
                if (!addLink(valueIn(event)))
                  setFilling({ kind: 'link', wrong: words.linkBad });
              }}
            >
              <input
                name="typed"
                aria-label={words.linkLabel}
                aria-invalid={filling.wrong ? true : undefined}
                placeholder="instagram.com/yourname"
                inputMode="url"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                maxLength={300}
              />
              <button type="submit" className="st-main">
                {words.linkAdd}
              </button>
            </form>
            {filling.wrong ? <p className="st-wrong">{filling.wrong}</p> : null}
          </>,
          back
        );
      case 'shot':
        return question(
          fill(words.linkOn, { site: filling.site }),
          <>
            <p className="st-say">
              {fill(words.linkOnText, { site: filling.site })}
            </p>
            <button
              type="button"
              className="st-main st-wide"
              onClick={() => pick('read')}
            >
              {words.shotPick}
            </button>
          </>,
          skipTo(3)
        );
      case 'site': {
        const { href, site } = filling;
        const onlyLink = () =>
          change({
            type: 'own',
            own: {
              links: [
                ...(own.links ?? []).filter((one) => one.href !== href),
                { label: site, href },
              ].slice(-4),
            },
          });
        return question(
          fill(words.site, { site }),
          <>
            <p className="st-say">{words.siteText}</p>
            <div className="st-two">
              <button
                type="button"
                className="st-main"
                onClick={() => {
                  onlyLink();
                  void readWith(
                    'site',
                    { address: href },
                    fill(words.readingSite, { site }),
                    'site'
                  );
                }}
              >
                {words.siteYes}
              </button>
              <button
                type="button"
                className="st-line"
                onClick={() => {
                  onlyLink();
                  look('links');
                  setFilling({ kind: 'ask' });
                }}
              >
                {words.siteNo}
              </button>
            </div>
          </>,
          back
        );
      }
      case 'line':
        return question(
          words.line,
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const typed = valueIn(event);
              if (typed.trim()) readWords(typed);
            }}
          >
            {filling.why ? <p className="st-wrong">{filling.why}</p> : null}
            <textarea
              name="typed"
              aria-label={words.lineLabel}
              placeholder={words.lineHint}
              maxLength={1200}
              rows={2}
              required
            />
            <button type="submit" className="st-main st-wide">
              {words.lineGo}
            </button>
          </form>,
          back
        );
      case 'reading':
        return (
          <p className="st-wait" role="status">
            <Getting /> {filling.say}
          </p>
        );
      case 'check':
        return question(
          words.right,
          <>
            <p className="st-say">{words.rightText}</p>
            <Rows
              words={words}
              items={goodsOf(demo).items}
              onItems={(items) =>
                change({
                  type: 'own',
                  own: { goods: { ...goodsOf(demo), items } },
                })
              }
            />
            <div className="st-two">
              <button type="button" className="st-main" onClick={() => go(3)}>
                {words.keep}
              </button>
              <button
                type="button"
                className="st-line"
                onClick={() => {
                  change({ type: 'back', to: filling.back });
                  setFilling({ kind: 'ask' });
                }}
              >
                {words.undo}
              </button>
            </div>
          </>
        );
    }
  }

  function finish() {
    if (colors)
      return question(
        words.colors,
        <div className="st-colors">
          {LOOKS.map((id, at) => {
            const { theme } = id === 'own' ? personOf(demo.person) : lookOf(id);
            return (
              <button
                key={id}
                type="button"
                aria-label={fill(words.color, { n: String(at + 1) })}
                aria-pressed={demo.look === id}
                onClick={() => change({ type: 'look', look: id })}
                style={{
                  background: `linear-gradient(135deg, ${theme.background} 50%, ${theme.accent} 50%)`,
                }}
              />
            );
          })}
        </div>,
        { label: words.done, act: () => setColors(false) }
      );
    return question(
      words.ready,
      <>
        <p className="st-say">{examples ? words.readyText : words.readyAll}</p>
        <div className="st-two">
          <button type="button" className="st-main" onClick={online}>
            {words.online}
          </button>
          <button
            type="button"
            className="st-line"
            onClick={() => setSheet('link')}
          >
            {words.private}
          </button>
        </div>
      </>,
      { label: words.colors, act: () => setColors(true) }
    );
  }
}

/** A question, what answers it, and the way past it. */
const question = (
  title: string,
  body: ReactNode,
  skip?: { label: string; act: () => void }
) => (
  <>
    <div className="st-q">
      <h2>{title}</h2>
      {skip ? (
        <button type="button" className="st-skip" onClick={skip.act}>
          {skip.label}
        </button>
      ) : null}
    </div>
    {body}
  </>
);

const valueIn = (event: FormEvent<HTMLFormElement>) =>
  String(new FormData(event.currentTarget).get('typed') ?? '');

/** The address their name would get, letter by letter as they type. */
function Address({ demo }: { demo: Demo }) {
  const { address } = useHome();
  return demo.name.trim() ? address : 'yourname.levuche.page';
}

const ICONS = {
  photo: (
    <>
      <path d="M4 10h6l3-4h8l3 4h6v18H4z" fill="#ffb627" />
      <circle cx="17" cy="18.5" r="5.5" fill="#fff" />
    </>
  ),
  link: (
    <>
      <rect x="3" y="11" width="16" height="12" rx="6" fill="#ffb627" />
      <rect x="15" y="11" width="16" height="12" rx="6" />
      <path d="M12 17h10" />
    </>
  ),
  line: (
    <>
      <path d="M4 6h26v18H16l-7 6v-6H4z" fill="#ffb627" />
      <path d="M10 12h14M10 18h8" />
    </>
  ),
};
const Icon = ({ name }: { name: keyof typeof ICONS }) => (
  <svg
    viewBox="0 0 34 34"
    width="34"
    height="34"
    fill="none"
    stroke="#14154a"
    strokeWidth="2.4"
    strokeLinejoin="round"
    strokeLinecap="round"
    aria-hidden
  >
    {ICONS[name]}
  </svg>
);

/** Question 1: pictures to press, or their own word for it. */
function Work({
  words,
  people,
  india,
  picked,
  onTouch,
  onPick,
  onLike,
  onSkip,
}: {
  words: StartWords;
  people: readonly string[];
  india: boolean;
  picked: string;
  onTouch: () => void;
  onPick: (person: string) => void;
  onLike: (typed: string, person: string) => void;
  onSkip?: () => void;
}) {
  const [typing, setTyping] = useState(false);
  const [state, setState] = useState<'idle' | 'busy'>('idle');

  /** Their page, or the closest one with nothing on it that isn't so. */
  const find = async (typed: string) => {
    setState('busy');
    // Whatever doesn't load, they still get a page.
    let plain = people[0];
    try {
      const { indiaTrade, worldTrade } = await import('@/lib/start/trades');
      if (india) {
        const { person, like } = indiaTrade(typed);
        const of = (kind: string) =>
          people.find((id) => id.endsWith(`-${kind}`)) ?? people[0];
        plain = of('shop');
        if (person && !like) return onPick(of(person));
        if (person) plain = of(person);
      } else {
        const [{ GROUPS }, { fetchPage }] = await Promise.all([
          import('@/lib/home/niches/index'),
          import('@/lib/home/niches/load'),
        ]);
        const { person, group, like } = worldTrade(typed, GROUPS);
        if (person && group) {
          await fetchPage(group, person);
          if (!like) return onPick(person);
          plain = person;
        }
      }
    } catch {
      // The list didn't come: a page with their own word on it.
    }
    onLike(typed, plain);
  };

  return (
    <>
      <div className="st-q">
        <h2>{typing ? words.workType : words.work}</h2>
        {typing ? (
          <button
            type="button"
            className="st-skip"
            onClick={() => setTyping(false)}
          >
            {words.back}
          </button>
        ) : onSkip ? (
          <button type="button" className="st-skip" onClick={onSkip}>
            {words.skip}
          </button>
        ) : null}
      </div>
      {typing ? (
        <form
          className="st-form"
          onSubmit={(event) => {
            event.preventDefault();
            const typed = valueIn(event).trim();
            if (typed && state === 'idle') void find(typed);
          }}
        >
          <input
            name="typed"
            aria-label={words.workType}
            placeholder={words.workHint}
            maxLength={60}
            required
            autoFocus
            enterKeyHint="go"
          />
          <button
            type="submit"
            className="st-main"
            aria-busy={state === 'busy' || undefined}
          >
            {state === 'busy' ? (
              <>
                <Getting /> {words.working}
              </>
            ) : (
              words.workFor
            )}
          </button>
        </form>
      ) : (
        <div className="st-chips">
          {people.map((id) => {
            const person = personOf(id);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={picked === id}
                onClick={() => {
                  onTouch();
                  onPick(id);
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/home/pages/${pictureFile(person.picture)}`}
                  alt=""
                  width="92"
                  height="60"
                  loading="lazy"
                  decoding="async"
                />
                <b>{person.label}</b>
              </button>
            );
          })}
          <button
            type="button"
            className="st-other"
            onClick={() => {
              onTouch();
              setTyping(true);
            }}
          >
            <span aria-hidden>+</span>
            <b>{words.workOther}</b>
          </button>
        </div>
      )}
    </>
  );
}

/** What was read, a box for each word and price, to put right quickly. */
function Rows({
  words,
  items,
  onItems,
}: {
  words: StartWords;
  items: readonly Item[];
  onItems: (items: Item[]) => void;
}) {
  const set = (at: number, part: 'title' | 'price', text: string) =>
    onItems(
      items.map(({ title, text: about, price }, n) =>
        n === at
          ? { title, text: about, price, [part]: text }
          : { title, text: about, price }
      )
    );
  return (
    <ul className="st-rows">
      {items.slice(0, MOST_ITEMS).map((item, at) => (
        <li key={at}>
          <input
            aria-label={fill(words.typeItem, { n: String(at + 1) })}
            value={item.title}
            maxLength={60}
            onChange={({ target }) => set(at, 'title', target.value)}
          />
          <input
            aria-label={fill(words.typePrice, { n: String(at + 1) })}
            value={item.price}
            maxLength={20}
            onChange={({ target }) => set(at, 'price', target.value)}
          />
        </li>
      ))}
    </ul>
  );
}

function NumberForm({
  words,
  start,
  onNumber,
}: {
  words: StartWords;
  start: string;
  /** False for one that can't be a number. */
  onNumber: (typed: string) => boolean;
}) {
  const [wrong, setWrong] = useState(false);
  return (
    <>
      <form
        className="st-form"
        onSubmit={(event) => {
          event.preventDefault();
          setWrong(!onNumber(valueIn(event)));
        }}
      >
        <input
          name="typed"
          type="tel"
          aria-label={words.numberLabel}
          aria-invalid={wrong || undefined}
          placeholder={words.numberHint}
          defaultValue={start}
          maxLength={24}
          autoComplete="tel"
          enterKeyHint="next"
          required
        />
        <button type="submit" className="st-main">
          {words.next}
        </button>
      </form>
      {wrong ? (
        <p className="st-wrong" role="alert">
          {words.numberBad}
        </p>
      ) : null}
    </>
  );
}

function Sheet({
  open,
  title,
  close,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  close: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);
  return (
    <dialog
      ref={dialog}
      className="st-sheet"
      aria-label={title}
      onClose={onClose}
      onClick={(event) => {
        // A press outside the card is on the dialog itself.
        if (event.target === dialog.current) onClose();
      }}
    >
      {open ? (
        <div>
          <h2>{title}</h2>
          {children}
          <button type="button" className="st-skip" onClick={onClose}>
            {close}
          </button>
        </div>
      ) : null}
    </dialog>
  );
}

/** "…agree to the {terms} and {privacy}." with both as links. */
function Fine({ words }: { words: StartWords }) {
  return (
    <p className="st-fine">
      {words.fine.split(/(\{\w+\})/).map((part) =>
        part === '{terms}' || part === '{privacy}' ? (
          <a
            key={part}
            href={part === '{terms}' ? '/terms' : '/privacy'}
            target="_blank"
          >
            {part === '{terms}' ? words.terms : words.privacy}
          </a>
        ) : (
          part
        )
      )}
    </p>
  );
}

function LinkSheet({
  open,
  words,
  demo,
  language,
  link,
  onLink,
  onClose,
}: {
  open: boolean;
  words: StartWords;
  demo: Demo;
  language: string;
  link: Link | null;
  onLink: (link: Link | null) => void;
  onClose: () => void;
}) {
  const [state, setState] = useState<
    'idle' | 'making' | 'taking' | 'gone' | 'failed' | 'copied' | 'updated'
  >('idle');
  const page = toSave(demo);
  const address = link ? `${window.location.origin}${seePath(link.id)}` : '';

  const make = async () => {
    setState('making');
    try {
      const ask = (known: Link | null) =>
        post('/api/start/link', {
          page,
          language,
          ...(known ? { id: known.id, key: known.key } : {}),
        });
      let made = await ask(link);
      // The old one ran out: a new one takes its place.
      if (made.status === 410) made = await ask(null);
      const { id, key } = made.said;
      if (!made.ok || !isName(id) || !isName(key)) throw new Error('no link');
      setState(link ? 'updated' : 'idle');
      onLink({ id, key, page });
    } catch {
      setState('failed');
    }
  };
  const takeDown = async () => {
    if (!link) return;
    setState('taking');
    try {
      const { ok } = await post('/api/start/link', {
        id: link.id,
        key: link.key,
        gone: true,
      });
      if (!ok) throw new Error('still there');
      onLink(null);
      setState('gone');
    } catch {
      setState('failed');
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(address);
    } catch {
      // Some browsers inside apps don't let a page copy: the words are
      // picked, ready to copy by hand.
      const box = document.querySelector<HTMLInputElement>('.st-link');
      box?.select();
      document.execCommand('copy');
    }
    setState('copied');
  };
  const busy = state === 'making' || state === 'taking';
  const wrong =
    state === 'failed' ? (
      <p className="st-wrong" role="alert">
        {words.linkFailed}
      </p>
    ) : null;

  return (
    <Sheet
      open={open}
      title={link ? words.linkReady : words.linkTitle}
      close={words.keepEditing}
      onClose={() => {
        setState('idle');
        onClose();
      }}
    >
      {link ? (
        <>
          <input
            className="st-link"
            readOnly
            aria-label={words.private}
            value={address}
            onFocus={({ target }) => target.select()}
          />
          <p role="status">
            {state === 'updated' ? words.linkUpdated : words.linkReadyText}
          </p>
          {wrong}
          <div className="st-two">
            <button type="button" className="st-main" onClick={copy}>
              {state === 'copied' ? words.copied : words.copy}
            </button>
            <a className="st-line" href={address} target="_blank">
              {words.open}
            </a>
          </div>
          {link.page !== page || state === 'making' ? (
            <button
              type="button"
              className="st-line st-wide"
              aria-busy={state === 'making' || undefined}
              disabled={busy}
              onClick={make}
            >
              {state === 'making' ? (
                <>
                  <Getting /> {words.linkMaking}
                </>
              ) : (
                words.linkUpdate
              )}
            </button>
          ) : null}
          <button
            type="button"
            className="st-skip"
            disabled={busy}
            onClick={takeDown}
          >
            {state === 'taking' ? words.taking : words.takeDown}
          </button>
        </>
      ) : (
        <>
          <p role="status">
            {state === 'gone' ? words.takenDown : words.linkText}
          </p>
          {wrong}
          <button
            type="button"
            className="st-main st-wide"
            aria-busy={busy || undefined}
            disabled={busy}
            onClick={make}
          >
            {busy ? (
              <>
                <Getting /> {words.linkMaking}
              </>
            ) : (
              words.linkGo
            )}
          </button>
          <Fine words={words} />
        </>
      )}
    </Sheet>
  );
}

function OnlineSheet({
  open,
  words,
  demo,
  price,
  page,
  onClose,
}: {
  open: boolean;
  words: StartWords;
  demo: Demo;
  price: string;
  page: string;
  onClose: () => void;
}) {
  const href = useReferralHref(open ? keepHref(demo) : '/dashboard');
  const [leaving, setLeaving] = useState(false);
  // Back from the editor, the browser may show this page as it was left.
  useEffect(() => {
    const back = () => setLeaving(false);
    window.addEventListener('pageshow', back);
    return () => window.removeEventListener('pageshow', back);
  }, []);
  const { address } = useHome();
  return (
    <Sheet
      open={open}
      title={fill(words.onlineTitle, { name: demoWords(demo).name })}
      close={words.keepEditing}
      onClose={onClose}
    >
      <p className="st-adr" translate="no">
        {address}
      </p>
      <p>{words.onlineText}</p>
      <p>{fill(words.onlinePays, { price })}</p>
      {demo.own?.photo ? <p>{words.onlinePhoto}</p> : null}
      <a
        href={href}
        className="st-main st-wide"
        aria-busy={leaving || undefined}
        onClick={(event) => {
          goal('get_started', { page, example: demo.person });
          // In a new tab this page stays as it is.
          if (!(event.metaKey || event.ctrlKey || event.shiftKey))
            setLeaving(true);
        }}
      >
        {leaving ? (
          <>
            <Getting /> {words.opening}
          </>
        ) : (
          words.onlineGo
        )}
      </a>
    </Sheet>
  );
}
