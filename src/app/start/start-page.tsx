import { loadPageWords } from '@levuche/ui';
import type { Metadata } from 'next';
import Link from 'next/link';
import type { CSSProperties } from 'react';
import '@/components/home/home.css';
import '@/components/start/start.css';
import { homeFonts } from '@/app/home-fonts';
import { INDIA_FONTS } from '@/app/india/fonts';
import { StartHome } from '@/components/start/start-home';
import { StartMaker } from '@/components/start/start-maker';
import { getAddOns, pageOnce } from '@/lib/billing';
import { PEOPLE } from '@/lib/home/people';
import { fill } from '@/lib/home/words';
import { packFor } from '@/lib/india';
import { INDIA_PRICE, openOn } from '@/lib/india/pack';
import { pageMetadata } from '@/lib/metadata';
import { site } from '@/lib/site';
import { nicheOf } from '@/lib/start/meet';
import { START_WORDS } from '@/lib/start/words';
import { INDIA_START } from '@/lib/start/words-india';
import { cn } from '@/lib/utils';

/*
 * The page an ad opens is the page maker (components/start/start-maker.tsx).
 * /start is in dollars, with a few kinds of work to press and all the others
 * to type; /start/en, /start/hi and the rest are India's, in rupees, with the
 * businesses and words of /india (src/lib/india). `?for=` is the same as on
 * the home page and /india: an ad for tiffins opens on a tiffin's page.
 */
export type Asked = Promise<Record<string, string | string[] | undefined>>;

const WORLD = [
  'bakery',
  'hair-stylist',
  'math-tutor',
  'florist',
  'cafe',
  'gym',
  'dog-trainer',
  'house-cleaner',
] as const;

const HEADLINE = 'Your business on one page. {price}, once.';

export const startPath = (language: string) =>
  language ? `/start/${language}` : '/start';

/** For ads only, like /india: search engines have the home page. */
export const startMetadata = (language: string): Metadata => {
  const pack = packFor(language);
  return {
    ...pageMetadata({
      path: startPath(language),
      title: pack?.title ?? 'Your business on one page',
      description:
        pack?.line ??
        'Put your prices, photos and number on one page and send the link to anyone. Free to make, with no sign-up.',
    }),
    robots: { index: false, follow: true },
  };
};

const word = (value: unknown) =>
  typeof value === 'string' && /^[a-z][a-z-]{1,40}$/.test(value) ? value : '';

export async function StartPage({
  language = '',
  asked,
}: {
  /** "" outside India. */
  language?: string;
  asked: Asked;
}) {
  const pack = packFor(language);
  const words = pack ? INDIA_START[pack.language] : START_WORDS;
  const wanted = word((await asked).for);
  const addOns = await getAddOns();
  const price = pack
    ? pageOnce(addOns, 'inr') || INDIA_PRICE
    : pageOnce(addOns, 'usd') || '$9';
  const say = (text: string) => fill(text, { price, owner: site.owner.name });

  // Whose pages there are to press, as data the browser can be sent.
  const ids = pack
    ? pack.businesses.map(({ id }) => id)
    : [...new Set([wanted, ...WORLD].filter(Boolean))];
  const niches = pack
    ? pack.businesses
    : (await Promise.all(ids.map((id) => nicheOf(id, '')))).filter(
        (niche) => niche !== undefined
      );
  const known = ids.filter(
    (id) => Object.hasOwn(PEOPLE, id) || niches.some((one) => one.id === id)
  );
  const start = pack ? openOn(pack, wanted) : known[0];
  const people = [start, ...known.filter((id) => id !== start)];
  const named = pack
    ? Boolean(wanted) && start.endsWith(`-${wanted}`)
    : start === wanted;

  const fonts = pack && INDIA_FONTS[pack.language];
  const sections =
    pack && pack.language !== 'en'
      ? (pack.sections ?? (await sectionWords(pack.language)))
      : undefined;
  const footer = pack?.footer;

  return (
    <div
      lang={pack?.language ?? 'en'}
      data-indian={fonts ? '' : undefined}
      className={cn('india', fonts?.className)}
      style={fonts ? ({ '--india': fonts.body } as CSSProperties) : undefined}
    >
      <StartHome
        start={start}
        niches={niches}
        own={{
          reach: {
            title: words.reachTitle,
            detail: words.reachEmpty,
            button: words.reachButton,
            href: '',
          },
        }}
        say={pack?.words}
        sections={sections}
        sky={pack?.sky}
        className={cn('lv-home', homeFonts)}
      >
        <main id="main-content" tabIndex={-1} className="outline-none">
          <StartMaker
            headline={say(pack?.headline ?? HEADLINE)}
            words={words}
            people={people}
            asked={named}
            india={Boolean(pack)}
            price={price}
            page={startPath(language)}
          />
        </main>
        <footer className="st-foot">
          <p>
            {pack
              ? say(pack.small)
              : 'Making it is free. You pay when you put it online. No monthly fee. The businesses here are made up.'}
          </p>
          <nav aria-label={footer?.label ?? 'Footer'}>
            {(
              [
                ['/terms', footer?.terms ?? 'Terms'],
                ['/privacy', footer?.privacy ?? 'Privacy'],
                ['/cookies', footer?.cookies ?? 'Cookies'],
                ['/refunds', footer?.refunds ?? 'Refunds'],
                ['/contact', pack?.header.contact ?? 'Contact'],
              ] as const
            ).map(([href, name]) => (
              <Link key={href} href={href} prefetch={false}>
                {name}
              </Link>
            ))}
          </nav>
          <p>
            © 2026 {say(footer?.owner ?? 'Levuche is operated by {owner}.')}
          </p>
        </footer>
      </StartHome>
    </div>
  );
}

/** What the sections on these pages say themselves, as ui has it. */
async function sectionWords(language: string) {
  const { mapCard, videoTile, collection, eventList, props } =
    await loadPageWords(language);
  return { mapCard, videoTile, collection, eventList, props };
}
