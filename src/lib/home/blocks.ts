import type { SocialIcon } from '@/components/home/drawings';
import { light } from './color.ts';
import {
  COLUMN,
  GAP,
  placesOf,
  ROW,
  type LayoutId,
  type Tall,
} from './layouts.ts';
import { demoStyle, demoWords, type Demo, type Made } from './demo.ts';
import { isOwn, moreOf, ownAlt, personOf } from './everyone.ts';
import type { More } from './more.ts';
import type { Person, Picture, SectionId, Theme } from './people.ts';
import { withOwn } from '../start/own.ts';
import type { DrawingName } from '@/components/home/drawings';

/*
 * The page a visitor made, in the editor's own sections: what the
 * home page draws (creator-page.tsx) and what the app makes when they keep it
 * are both this, so the two always look the same. Every type and setting
 * here is one the editor has (Levuche/ui, the registry), and the app checks
 * each again before it saves them.
 */

type Props = Record<string, unknown>;
export type MadeBlock = { type: string; props: Props };

/** This site, where the pictures are: its own on each environment. */
export const SITE = (
  process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://levuche.com'
).replace(/\/+$/, '');

/**
 * Where the drawings are kept as pictures: scripts/home-pictures.mjs for the
 * seven's, scripts/niche-pictures.mjs (each build) for everyone else's.
 */
export const pictureUrl = (picture: Picture) =>
  `${SITE}/home/pages/${pictureFile(picture)}`;

/** Its name there: a niche's start with n-, and aren't in the repo. */
export const pictureFile = ([name, n = 0]: Picture) =>
  `${isOwn([name]) ? 'n-' : ''}${name}-${n}.webp`;

/** What each drawing shows, for someone who can't see it. */
const SHOWS: Partial<Record<DrawingName, string>> = {
  jar: 'A jar of sourdough starter',
  loaf: 'A round sourdough loaf',
  dough: 'Dough resting in a bowl',
  bell: 'A kettlebell',
  plate: 'A weight plate',
  board: 'A classroom board',
  sheetpaper: 'A worksheet',
  tram: 'A tram at night',
  wave: 'A sound wave',
  bird: 'A linocut of a bird',
  zine: 'A folded paper zine',
  sheet: 'A budget sheet',
  coins: 'A stack of coins',
  curls: 'Curly hair from the side',
  comb: 'A comb',
};
const alt = (picture: Picture) =>
  ownAlt(picture) ?? SHOWS[picture[0] as DrawingName] ?? 'A drawing';
const framed = (picture: Picture) => ({
  src: pictureUrl(picture),
  alt: alt(picture),
});

/** Where a button goes until its owner puts a link in: Levuche says so. */
const LINK = { href: 'https://example.com/your-link' };

/** A short clip and song that play, until the owner puts theirs in. */
const SAMPLE = `${SITE}/examples/sample`;

/** Each account's address, with a made-up name in it. */
const ACCOUNTS: Record<SocialIcon, { href: string; label: string }> = {
  ig: { href: 'https://instagram.com/example', label: 'Instagram' },
  play: { href: 'https://youtube.com/@example', label: 'YouTube' },
  note: { href: 'https://tiktok.com/@example', label: 'TikTok' },
  mail: { href: 'mailto:you@example.com', label: 'Email' },
};

const pixels = (size: string | undefined, or: number) =>
  size ? parseInt(size, 10) : or;

/**
 * A name they typed can have a longer word than a phone has room for. It is
 * set smaller then, down to half; the example names all fit.
 */
function fits(name: string) {
  // A mark on a letter takes no room of its own.
  const longest = Math.max(
    ...name.split(/\s+/).map((word) => word.replace(/\p{M}/gu, '').length)
  );
  return longest > 9 ? Math.max(0.5, 9 / longest) : 1;
}

type Drawn = {
  person: Person;
  more: More;
  theme: Theme;
  words: ReturnType<typeof demoWords>;
  price: string;
  /** Their own photo, where they gave one. */
  photo?: string;
};

/** Where the page's made-up name stands for the place too, theirs does. */
const named = ({ person, words }: Drawn, text: string) =>
  text === person.name || text.startsWith(`${person.name}, `)
    ? words.name + text.slice(person.name.length)
    : text;

/** Words in the heading typeface, at a size of their own. */
const heading = ({ theme, person }: Drawn, size: number) => ({
  family: 'heading',
  size,
  weight: String(theme.headingWeight ?? 700),
  lineHeight: person.language ? 1.35 : 1.15,
});

/** The person: their name as big as their theme sets it. */
function profile(
  drawn: Drawn,
  { name = 1, ...look }: Props & { name?: number }
) {
  const { person, theme, words, photo } = drawn;
  const size = pixels(theme.nameSize, 36) * name * fits(words.name);
  const weight = theme.headingWeight ?? 700;
  return {
    type: 'creator-header',
    props: {
      name: words.name,
      tagline: words.tagline,
      avatar: photo ?? pictureUrl(person.picture),
      avatarSize: 112,
      avatarShape:
        theme.pictureRadius && theme.pictureRadius !== '50%'
          ? 'rounded'
          : 'circle',
      headerStyle: { nameSize: Math.max(16, Math.round(size)) },
      textStyles: {
        // Indian letters have marks above and under them.
        name: { family: 'heading', lineHeight: person.language ? 1.3 : 1.08 },
      },
      nameWeight: weight >= 800 ? 'black' : weight >= 700 ? 'bold' : 'medium',
      nameCase: theme.nameCase === 'uppercase' ? 'upper' : 'normal',
      align: 'center',
      tone: 'plain',
      ...look,
    },
  };
}

/** What they sell, under its picture. */
function shown(drawn: Drawn, look: Props = {}): MadeBlock {
  const { person, words, price } = drawn;
  return {
    type: 'featured-link',
    props: {
      ...LINK,
      title: words.title,
      detail: words.body,
      image: pictureUrl(person.product.picture),
      imageAlt: alt(person.product.picture),
      ratio: 'video',
      price: { value: price, size: 'lg' },
      titleStyle: heading(drawn, 22),
      actions: [{ ...LINK, label: person.product.button, width: 'full' }],
      ...look,
    },
  };
}

/** What they sell, with a small picture beside its words, or none. */
function offer(
  drawn: Drawn,
  {
    picture = true,
    size = 20,
    ...look
  }: Props & {
    picture?: boolean;
    size?: number;
  } = {}
): MadeBlock {
  const { person, words, price } = drawn;
  return {
    type: 'action-card',
    props: {
      ...LINK,
      title: words.title,
      detail: words.body,
      price: { value: price, size: 'lg' },
      buttonLabel: person.product.button,
      titleStyle: heading(drawn, size),
      detailStyle: { size: 14 },
      tone: 'surface',
      ...(picture
        ? {
            media: {
              type: 'picture',
              src: pictureUrl(person.product.picture),
              alt: alt(person.product.picture),
              place: 'start',
              size: 'lg',
            },
          }
        : {}),
      ...look,
    },
  };
}

/** Their links, one under another. */
function links({ person }: Drawn, look: Props = {}): MadeBlock {
  return {
    type: 'link-list',
    props: {
      marker: 'arrow',
      links: person.links.map((link) => ({
        ...LINK,
        label: link.title,
        detail: link.body,
        image: pictureUrl(link.picture),
      })),
      ...look,
    },
  };
}

/** What they offer, a row each with its price at the end. */
function list(drawn: Drawn, look: Props = {}): MadeBlock {
  const { more, theme } = drawn;
  const fill = look.tone === 'plain' ? theme.background : theme.surface;
  return {
    type: 'collection',
    props: {
      title: more.goods.title,
      itemLayout: 'stack',
      priceStyle: { shape: 'pill', fill, ink: theme.text, radius: 0 },
      titleStyle: heading(drawn, 17),
      tone: 'surface',
      items: more.goods.items.map((item) => ({
        title: item.title,
        detail: item.text,
        ...(item.price ? { price: { value: item.price } } : {}),
        ...(more.goods.still ? {} : LINK),
        ...(look.tone === 'plain'
          ? { surface: { fill: 'solid', color: fill, exact: true, padding: 4 } }
          : {}),
        ...(more.goods.button
          ? { actions: [{ ...LINK, label: more.goods.button }] }
          : {}),
      })),
      ...look,
    },
  };
}

/**
 * Their two best numbers, side by side on a phone too: the editor's section
 * puts a third on a row of its own there.
 */
function numbers({ more }: Drawn, look: Props = {}): MadeBlock {
  return {
    type: 'stats-row',
    props: {
      stats: more.stats.slice(0, 2).map(counted),
      columns: 2,
      size: 'lg',
      ...look,
    },
  };
}

/** "36 h" as the editor keeps a number: 36, with "h" after it. */
function counted({ value, label }: More['stats'][number]) {
  const [, prefix, number, suffix] = /^(\D*)(\d+)(.*)$/.exec(value)!;
  return {
    value: Number(number),
    label,
    ...(prefix ? { prefix } : {}),
    // The editor keeps no space at either end: "36h".
    ...(suffix ? { suffix: suffix.trim() } : {}),
  };
}

/** Their links as pictures to press, two to a row. */
function tiles({ person }: Drawn, look: Props = {}): MadeBlock {
  return {
    type: 'collection',
    props: {
      itemLayout: 'grid',
      perPhone: 2,
      perTablet: 2,
      perComputer: 2,
      ratio: 'video',
      tone: 'plain',
      items: person.links.map((link) => ({
        ...LINK,
        title: link.title,
        detail: link.body,
        image: pictureUrl(link.picture),
        imageAlt: alt(link.picture),
      })),
      ...look,
    },
  };
}

/** The section each one is, without what its layout changes. */
function plain(id: SectionId, drawn: Drawn, layout: LayoutId): MadeBlock {
  const { person, more } = drawn;
  const { booking } = person;
  switch (id) {
    case 'profile':
      return profile(drawn, {});
    case 'product':
      return shown(drawn);
    case 'links':
      return links(drawn);
    case 'list':
      return list(drawn);
    case 'stats':
      return numbers(drawn);
    case 'tips':
      return {
        type: 'action-card',
        props: {
          ...LINK,
          title: 'Leave a tip',
          detail: 'If something here helped.',
          price: { value: '$5', size: 'lg' },
          buttonLabel: 'Tip $5',
          titleStyle: heading(drawn, 20),
          detailStyle: { size: 14 },
          tone: 'surface',
        },
      };
    case 'booking':
      return {
        type: 'booking-card',
        props: {
          ...LINK,
          title: booking.title,
          detail: booking.body,
          duration: booking.length,
          price: booking.price,
          buttonLabel: booking.button,
        },
      };
    case 'video':
      return {
        type: 'video-tile',
        props: {
          src: `${SAMPLE}-video.mp4`,
          title: person.video.title,
          caption: person.video.title,
          poster: pictureUrl(person.video.picture),
        },
      };
    case 'track':
      return {
        type: 'audio-player',
        props: {
          src: `${SAMPLE}-song.mp3`,
          title: more.track.title,
          detail: more.track.text,
          image: pictureUrl(more.track.picture),
        },
      };
    case 'form':
      return {
        type: 'newsletter-band',
        props: {
          title: person.form.title,
          detail: person.form.body,
          buttonLabel: 'Join',
          placeholder: 'Your email',
          textStyles: { title: heading(drawn, 20) },
        },
      };
    case 'gallery':
      return {
        type: 'image-grid',
        props: {
          images: galleryOf(person, more, layout).map(framed),
          perPhone: 2,
          perTablet: 2,
          perComputer: 2,
          ratio: 'square',
          tone: 'plain',
        },
      };
    case 'map':
      return {
        type: 'map-card',
        props: {
          place: named(drawn, more.place.title),
          address: more.place.text,
          hours: more.place.hours,
          textStyles: { title: heading(drawn, 20) },
        },
      };
    case 'faq':
      return {
        type: 'faq-list',
        props: { items: [{ ...person.faq, open: true }] },
      };
    case 'shelf':
      return {
        type: 'collection',
        props: {
          title: more.goods.title,
          itemLayout: 'grid',
          perPhone: 2,
          perTablet: 3,
          perComputer: 4,
          ratio: 'square',
          tone: 'plain',
          items: more.goods.items.map((item) => ({
            title: item.title,
            detail: item.text,
            image: pictureUrl(item.picture),
            imageAlt: alt(item.picture),
            price: { value: item.price },
            ...LINK,
          })),
        },
      };
    case 'dates':
      return {
        type: 'event-list',
        props: {
          data: more.dates.map((date) => ({
            title: date.title,
            date: `${date.month} ${date.day}`,
            venue: named(drawn, date.text),
          })),
        },
      };
    case 'steps':
      return {
        type: 'timeline',
        props: {
          title: more.steps.title,
          items: more.steps.items.map((step) => ({
            date: step.when,
            title: step.title,
          })),
        },
      };
    case 'compare':
      return {
        type: 'before-after',
        props: {
          before: { src: pictureUrl(more.compare.before), alt: 'Before' },
          after: { src: pictureUrl(more.compare.after), alt: 'After' },
          caption: more.compare.text,
          ratio: 'video',
        },
      };
    case 'note':
      return {
        type: 'text-block',
        props: {
          text: more.note,
          tone: 'plain',
          textStyles: { text: { size: 19, lineHeight: 1.45 } },
        },
      };
  }
}

/** A picture behind the name, dark under the words. */
const cover = ({ theme }: Drawn, picture: Picture): Props => ({
  // The darker of the page's two grounds, so the words on it are light.
  tone: light(theme.background) > 0.2 ? 'band' : 'surface',
  background: {
    type: 'image',
    src: pictureUrl(picture),
    position: 'center',
    dim: 15,
    fade: 'bottom',
    fadeStrength: 100,
  },
});

/** The name beside a small picture. */
const beside = (drawn: Drawn, avatarSize = 72, look: Props = {}) =>
  profile(drawn, {
    layout: 'row',
    align: 'start',
    avatarSize,
    name: 0.8,
    ...look,
  });

/** What a layout makes of a section, where it isn't the plain one. */
function styled(
  id: SectionId,
  drawn: Drawn,
  layout: LayoutId,
  own: boolean
): MadeBlock | Props | undefined {
  const { person, theme } = drawn;
  switch (layout) {
    case 'menu':
      if (id === 'profile') return beside(drawn, 88);
      if (id === 'list') return list(drawn, { tone: 'plain' });
      return;
    case 'plan':
      if (id === 'profile')
        return profile(drawn, {
          ...cover(drawn, person.product.picture),
          align: 'start',
        });
      if (id === 'product')
        return offer(drawn, { picture: false, size: 26, tone: 'accent' });
      return;
    case 'board':
      if (id === 'profile') return beside(drawn, 72, { tone: 'band' });
      if (id === 'links') return tiles(drawn);
      if (id === 'product') return shown(drawn, { ratio: 'wide' });
      if (id === 'steps') return { tone: 'muted' };
      return;
    case 'poster':
      if (id === 'profile')
        return profile(drawn, {
          ...cover(drawn, person.product.picture),
          name: 1.15,
        });
      if (id === 'dates') return { tone: 'plain' };
      if (id === 'product') return offer(drawn);
      return;
    case 'wall':
      if (id === 'profile')
        return profile(drawn, { align: 'start', avatarSize: 64 });
      if (id === 'product') return shown(drawn, { tone: 'plain' });
      if (id === 'links')
        return {
          look: 'text',
          rowStyle: { fill: theme.background, line: theme.border },
        };
      return;
    case 'shop':
      if (id === 'profile')
        return beside(drawn, 48, { avatarShape: 'rounded', name: 0.6 });
      if (id === 'product') return shown(drawn, { ratio: 'square' });
      // Two by two beside what's in the window.
      if (id === 'shelf') return { perComputer: 2 };
      return;
    case 'visits':
      if (id === 'profile')
        return profile(drawn, { avatarSize: 200, avatarShape: 'rounded' });
      if (id === 'product') return offer(drawn, { tone: 'outline' });
      return;
    case 'letter':
      if (id === 'profile') return beside(drawn, 64, { name: 0.7 });
      if (id === 'product')
        return offer(drawn, { picture: false, tone: 'outline' });
      if (id === 'links')
        return {
          look: 'text',
          rowStyle: { fill: theme.background, line: theme.border },
        };
      if (id === 'note')
        return {
          textStyles: {
            text: { ...heading(drawn, 24), weight: '400', lineHeight: 1.35 },
          },
        };
      return;
    case 'classic':
      // The example pages' own form, dark on a light page.
      if (id === 'form' && own)
        return { surface: { fill: 'solid', color: theme.text, exact: true } };
      return;
    case 'magazine':
      if (id === 'profile')
        return profile(drawn, { avatarSize: 56, name: 1.2 });
      if (id === 'product')
        return shown(drawn, { tone: 'plain', titleStyle: heading(drawn, 28) });
      if (id === 'links')
        return {
          look: 'text',
          marker: 'none',
          rowStyle: { fill: theme.background, line: theme.border },
        };
      return;
    case 'dates':
      if (id === 'dates')
        return { tone: 'accent', textStyles: { title: heading(drawn, 22) } };
      if (id === 'profile') return beside(drawn, 64);
      if (id === 'product') return shown(drawn);
      if (id === 'list') return list(drawn, { tone: 'plain' });
      return;
    case 'results':
      if (id === 'profile')
        return profile(drawn, { align: 'start', avatarSize: 64 });
      if (id === 'stats') return { tone: 'band' };
      if (id === 'product') return shown(drawn, { tone: 'outline' });
      return;
    case 'path':
      if (id === 'profile') return beside(drawn, 88);
      if (id === 'steps')
        return { tone: 'plain', textStyles: { title: heading(drawn, 24) } };
      if (id === 'product')
        return offer(drawn, { picture: false, size: 24, tone: 'accent' });
      return;
    case 'lookbook':
      if (id === 'profile')
        return profile(drawn, { avatarSize: 56, name: 0.7, nameCase: 'upper' });
      if (id === 'product') return shown(drawn, { ratio: 'square' });
      return;
    case 'index':
      if (id === 'links')
        return {
          look: 'text',
          textStyles: { title: heading(drawn, 26) },
          rowStyle: { fill: theme.background, line: theme.border, height: 84 },
        };
      if (id === 'profile') return beside(drawn, 64);
      if (id === 'product')
        return shown(drawn, { tone: 'muted', ratio: 'wide' });
      return;
    case 'blocks':
      if (id === 'profile')
        return profile(drawn, {
          tone: 'accent',
          align: 'start',
          avatarSize: 88,
        });
      if (id === 'stats') return { tone: 'band' };
      if (id === 'links') return { tone: 'muted' };
      return;
    case 'listen':
      if (id === 'track') return { tone: 'accent' };
      if (id === 'profile')
        return profile(drawn, { avatarSize: 160, avatarShape: 'rounded' });
      if (id === 'product') return offer(drawn);
      return;
    case 'video':
      if (id === 'video') return { caption: undefined };
      if (id === 'profile') return beside(drawn, 64);
      if (id === 'product') return offer(drawn);
      return;
    case 'visit':
      if (id === 'profile')
        return profile(drawn, {
          ...cover(drawn, person.picture),
          align: 'start',
        });
      if (id === 'map') return { tone: 'band' };
      if (id === 'list') return list(drawn, { tone: 'plain' });
      if (id === 'product') return shown(drawn, { tone: 'outline' });
      return;
    case 'ask':
      if (id === 'faq')
        return {
          tone: 'muted',
          textStyles: { title: heading(drawn, 24), text: { size: 16 } },
        };
      if (id === 'profile') return beside(drawn, 64);
      if (id === 'booking') return { tone: 'accent' };
      if (id === 'product') return offer(drawn);
      return;
  }
}

/** The layouts whose pictures are tiles of different sizes. */
const HUNG: Partial<
  Record<LayoutId, { columns: number; spans: readonly string[] }>
> = {
  wall: { columns: 4, spans: ['2x2', '1x1', '1x1', '2x1'] },
  visit: { columns: 4, spans: ['1x1', '1x1', '1x1', '1x1'] },
  lookbook: { columns: 2, spans: ['1x2', '1x1', '1x1', '2x1'] },
};

/**
 * What hangs in a gallery: four pictures in the Gallery and Lookbook
 * layouts, two in the others. What they sell is left out, since it has its own place.
 */
export const galleryOf = (person: Person, more: More, layout: LayoutId) =>
  HUNG[layout]
    ? [
        ...[...person.gallery].reverse(),
        ...more.goods.items.slice(2).map((item) => item.picture),
      ].slice(0, 4)
    : person.gallery;

/** A gallery's own tiles, as big as each says: the first largest. */
const hung = (
  pictures: readonly Picture[],
  { columns, spans }: { columns: number; spans: readonly string[] }
): MadeBlock => ({
  type: 'tile-gallery',
  props: {
    columns,
    tone: 'plain',
    items: pictures.map((picture, i) => ({
      ...framed(picture),
      span: spans[i],
    })),
  },
});

/** The layouts with the person's accounts under their name. */
const SOCIAL: readonly LayoutId[] = ['classic', 'poster', 'visits', 'listen'];

/** The layouts whose name is centered. */
const MIDDLE: readonly LayoutId[] = ['magazine', 'lookbook'];

/** Without the settings that are left out, as the app gets them. */
const kept = (props: Props): Props =>
  Object.fromEntries(
    Object.entries(props).filter(([, value]) => value !== undefined)
  );

/** A section on the page, and which of the home page's it belongs to. */
export type Piece = MadeBlock & { section: SectionId; under?: true };

/** Whose page it is, with what a free tool worked out in its place. */
function withMade({ person: id, made: worked, own }: Demo): {
  person: Person;
  more: More;
  made?: Made;
} {
  const person = personOf(id);
  const more = moreOf(id);
  const made = withOwn(worked, own);
  if (!made) return { person, more };
  return {
    made,
    person: {
      ...person,
      booking: made.booking ?? person.booking,
      product: {
        ...person.product,
        button: made.button ?? person.product.button,
      },
      links: made.links
        ? made.links.map((title, at) => ({
            title,
            body: '',
            picture: person.links[at % person.links.length].picture,
          }))
        : person.links,
    },
    more: made.goods
      ? {
          ...more,
          goods: {
            ...made.goods,
            // The list shows no pictures, so any will do.
            items: made.goods.items.map((item) => ({
              ...item,
              picture: person.picture,
            })),
          },
        }
      : more,
  };
}

/** Every section of the page as the editor has it, in order. */
export function piecesOf(
  demo: Demo,
  sections: readonly SectionId[] = demo.sections
): Piece[] {
  const { person, more, made } = withMade(demo);
  const drawn: Drawn = {
    person,
    more,
    photo: demo.own?.photo,
    theme: demoStyle(demo).theme,
    words: demoWords(demo),
    price:
      made?.price ??
      (person.money
        ? `${person.money}${demo.price.toLocaleString('en-IN')}`
        : `$${demo.price}`),
  };
  return sections.flatMap((id): Piece[] => {
    const swapped = made?.swap?.[id];
    if (swapped) return [{ section: id, ...swapped }];
    const hangs = id === 'gallery' && HUNG[demo.layout];
    if (hangs)
      return [
        { section: id, ...hung(galleryOf(person, more, demo.layout), hangs) },
      ];
    const own = styled(id, drawn, demo.layout, demo.look === 'own');
    const block: MadeBlock =
      own && typeof own.type === 'string' && own.props
        ? (own as MadeBlock)
        : plain(id, drawn, demo.layout);
    const props = kept({
      // Color blocks have square corners: they touch.
      ...(demo.layout === 'blocks' ? { radius: 'none' } : {}),
      ...block.props,
      ...(own && own !== block ? own : {}),
    });
    const piece: Piece = { section: id, type: block.type, props };
    // On /start the page is someone's own: accounts they never gave would
    // lead nowhere.
    return id === 'profile' && SOCIAL.includes(demo.layout) && !demo.own
      ? [
          piece,
          {
            section: id,
            under: true,
            type: 'social-icons',
            props: {
              iconStyle: 'filled',
              align: 'center',
              tone: 'plain',
              links: person.socials.map((icon) => ACCOUNTS[icon]),
            },
          },
        ]
      : [piece];
  });
}

export const blocksOf = (demo: Demo): MadeBlock[] =>
  piecesOf(demo).map(({ type, props }) => ({ type, props }));

/** How many lines tall each picture's shape is, for its width. */
const SHAPES: Record<string, number> = { square: 1, wide: 9 / 21 };
const VIDEO = 9 / 16;

/**
 * About how tall a piece is on a computer, `w` columns wide: enough to know
 * what fits beside what. The page itself is as tall as its words need.
 */
export function tallOf({ type, props }: Piece, w: number): number {
  const across = w * COLUMN - GAP;
  const items = Array.isArray(props.items) ? (props.items as Props[]) : [];
  switch (type) {
    case 'creator-header': {
      const picture = Number(props.avatarSize ?? 96);
      const card = props.tone && props.tone !== 'plain' ? 28 : 0;
      return (props.layout === 'row' ? picture : picture + 92) + card;
    }
    case 'featured-link':
      return across * (SHAPES[String(props.ratio)] ?? VIDEO) + 172;
    case 'video-tile':
      return across * VIDEO + (props.caption ? 28 : 0);
    case 'before-after':
      return across * VIDEO + 32;
    case 'image-grid':
      return (across - GAP) / 2;
    case 'tile-gallery': {
      const columns = Number(props.columns);
      const rows = columns === 2 ? 3 : items.some(big) ? 2 : 1;
      return (across / columns) * rows;
    }
    case 'collection': {
      const title = props.title ? 40 : 0;
      if (props.itemLayout === 'stack')
        return (
          title + items.length * (items.some((one) => one.actions) ? 128 : 80)
        );
      const columns = Math.min(
        Number(props.perComputer ?? 4),
        Math.max(1, Math.floor(across / 150))
      );
      const picture = across / columns - 30;
      const shape = props.ratio === 'video' ? VIDEO : 1;
      return (
        title + Math.ceil(items.length / columns) * (picture * shape + 100)
      );
    }
    case 'link-list':
      return (props.links as unknown[]).length * 84;
    case 'timeline':
      return 50 + items.length * 65;
    case 'text-block':
      return Math.ceil((String(props.text).length * 9.5) / across) * 29;
    default:
      return KNOWN[type] ?? 180;
  }
}

/** Whether a gallery's tile is two of its rows tall. */
const big = (item: Props) => /x2$/.test(String(item.span));

/** The sections as tall as they are however wide. */
const KNOWN: Record<string, number> = {
  'action-card': 180,
  'audio-player': 112,
  'booking-card': 171,
  'event-list': 282,
  'faq-list': 90,
  'map-card': 203,
  'media-kit': 420,
  'message-card': 170,
  'newsletter-band': 135,
  'social-icons': 48,
  'stats-row': 97,
};

/** About how tall each section of a page is, with what goes under it. */
export const tallIn =
  (pieces: readonly Piece[]): Tall =>
  (id, w) =>
    pieces
      .filter(({ section }) => section === id)
      .reduce((sum, piece) => sum + tallOf(piece, w) + GAP, -GAP);

/**
 * Where each piece sits on a computer, in order, on the app's grid of ten
 * columns. What goes under the name shares its place.
 */
export function placesInApp(
  demo: Demo,
  sections: readonly SectionId[] = demo.sections
) {
  const pieces = piecesOf(demo, sections);
  const places = placesOf(demo.layout, sections, tallIn(pieces));
  return pieces.map((piece, at) => {
    const { x, w, y, h } = places.find(({ id }) => id === piece.section)!;
    // A name across the top sits in the middle, no wider than one can be.
    if (piece.section === 'profile' && w === 10 && MIDDLE.includes(demo.layout))
      return { x: 3, w: 4, y, h };
    // The accounts go right under the name, or under its whole picture.
    const name = (above: Piece) =>
      demo.layout === 'poster'
        ? h - 1
        : Math.min(h - 1, Math.ceil((tallOf(above, w) + GAP) / ROW));
    if (piece.under) {
      const down = name(pieces[at - 1]);
      return { x, w, y: y + down, h: 1 };
    }
    return { x, w, y, h: pieces[at + 1]?.under ? name(piece) : h };
  });
}
