import type { Demo } from './demo.ts';
import { placesOf, type LayoutId } from './layouts.ts';
import { demoStyle } from './demo.ts';
import { isOwn, moreOf, ownAlt, personOf } from './everyone.ts';
import type { More } from './more.ts';
import type { Person, Picture, SectionId } from './people.ts';
import type { DrawingName } from '@/components/home/drawings';

/*
 * The page a visitor made, in the editor's own sections: what each drawing on
 * the home page (creator-page.tsx, home.css) is once it is a real page. Every
 * type and setting here is one the editor has (Levuche/ui, the registry), and
 * the app checks each again before it saves them.
 */

type Props = Record<string, unknown>;
export type MadeBlock = { type: string; props: Props };

/**
 * Where the drawings are kept as pictures: scripts/home-pictures.mjs for the
 * seven's, scripts/niche-pictures.mjs (each build) for everyone else's.
 */
export const pictureUrl = (picture: Picture) =>
  `https://levuche.com/home/pages/${pictureFile(picture)}`;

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
const shown = (picture: Picture) => ({
  src: pictureUrl(picture),
  alt: ownAlt(picture) ?? SHOWS[picture[0] as DrawingName] ?? 'A drawing',
});

/** "36 h" as the editor keeps a number: 36, with " h" after it. */
function counted({ value, label }: More['stats'][number]) {
  const [, prefix, number, suffix] = /^(\D*)(\d+)(.*)$/.exec(value)!;
  return {
    value: Number(number),
    label,
    ...(prefix ? { prefix } : {}),
    ...(suffix ? { suffix } : {}),
  };
}

/** What a button opens until its owner puts a link in. */
const LINK = {
  href: '#your-link',
  opens: { as: 'popup', title: 'Your link goes here' },
};

const POPUP: MadeBlock = {
  type: 'text-block',
  props: {
    overlay: 'your-link',
    text: 'Open this button’s section in the editor and put in your link.',
  },
};

/** The section each one is, without what its layout changes. */
function plain(id: SectionId, demo: Demo, more: More): MadeBlock {
  const person = personOf(demo.person);
  const { product, booking } = person;
  const words = {
    name: demo.name.trim() || person.name,
    tagline: demo.tagline.trim() || person.tagline,
    title: demo.title.trim() || product.title,
    body: demo.body.trim() || product.body,
  };
  switch (id) {
    case 'profile':
      return {
        type: 'creator-header',
        props: {
          name: words.name,
          tagline: words.tagline,
          avatar: pictureUrl(person.picture),
          avatarSize: 136,
          nameSize: 'xl',
          align: 'center',
          tone: 'plain',
        },
      };
    case 'product':
      return {
        type: 'featured-link',
        props: {
          ...LINK,
          title: words.title,
          detail: words.body,
          image: pictureUrl(product.picture),
          ratio: 'video',
          size: 'lg',
          price: { value: `$${demo.price}` },
          actions: [{ ...LINK, label: product.button }],
        },
      };
    case 'tips':
      return {
        type: 'tip-jar',
        props: {
          title: 'Leave a tip',
          detail: 'If something here helped.',
          amounts: [300, 500, 1000],
        },
      };
    case 'links':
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
    // The video and the song are theirs to add: the editor asks for them.
    case 'video':
      return {
        type: 'video-tile',
        props: {
          title: person.video.title,
          caption: person.video.title,
          poster: pictureUrl(person.video.picture),
        },
      };
    case 'track':
      return {
        type: 'audio-player',
        props: {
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
        },
      };
    case 'gallery':
      return {
        type: 'image-grid',
        props: {
          images: galleryOf(person, more, demo.layout).map(shown),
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
          place: more.place.title,
          address: more.place.text,
          hours: more.place.hours,
        },
      };
    case 'faq':
      return { type: 'faq-list', props: { items: [person.faq] } };
    case 'list':
      return {
        type: 'collection',
        props: {
          title: more.goods.title,
          itemLayout: 'stack',
          items: more.goods.items.map((item) => ({
            title: item.title,
            detail: item.text,
            price: { value: item.price },
            ...LINK,
            ...(more.goods.button
              ? { actions: [{ ...LINK, label: more.goods.button }] }
              : {}),
          })),
        },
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
            venue: date.text,
          })),
        },
      };
    case 'stats':
      return {
        type: 'stats-row',
        props: { stats: more.stats.map(counted), columns: 3 },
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
        props: { text: more.note, size: 'lg', tone: 'plain' },
      };
  }
}

/** A picture behind the name, darkened toward the words. */
const cover = (picture: Picture) => ({
  avatar: undefined,
  background: {
    type: 'image',
    src: pictureUrl(picture),
    position: 'center',
    fade: 'top',
    fadeStrength: 90,
  },
  space: { top: 160, bottom: 16 },
});

/** What a layout changes in a section: the settings home.css draws. */
function look(id: SectionId, demo: Demo): Props {
  const person = personOf(demo.person);
  const { theme } = demoStyle(demo);
  const own = demo.look === 'own';
  switch (demo.layout) {
    case 'menu':
      if (id === 'profile')
        return { layout: 'row', align: 'start', avatarSize: 88 };
      if (id === 'list') return { tone: 'plain' };
      if (id === 'product') return { ratio: 'square', size: 'md' };
      return {};
    case 'plan':
      if (id === 'profile')
        return { ...cover(person.picture), align: 'start', nameCase: 'upper' };
      if (id === 'stats') return { tone: 'plain' };
      if (id === 'product')
        return { tone: 'accent', image: undefined, ratio: undefined };
      return {};
    case 'board':
      if (id === 'profile')
        return { align: 'start', avatar: undefined, tone: 'band' };
      if (id === 'links')
        return {
          itemLayout: 'grid',
          perPhone: 2,
          perTablet: 2,
          perComputer: 2,
        };
      if (id === 'steps') return { tone: 'muted' };
      return {};
    case 'poster':
      if (id === 'profile') return cover(person.product.picture);
      if (id === 'dates') return { tone: 'plain' };
      if (id === 'product') return { ratio: 'square', size: 'md' };
      return {};
    case 'wall':
      if (id === 'gallery') return {};
      if (id === 'profile') return { align: 'start', avatar: undefined };
      if (id === 'product') return { tone: 'plain' };
      if (id === 'links') return { tone: 'plain', look: 'text' };
      return {};
    case 'shop':
      if (id === 'profile')
        return {
          layout: 'row',
          align: 'start',
          avatarSize: 48,
          avatarShape: 'rounded',
          nameSize: 'md',
        };
      if (id === 'product') return { ratio: 'square' };
      return {};
    case 'visits':
      if (id === 'profile') return { avatarSize: 200, avatarShape: 'rounded' };
      if (id === 'product')
        return { tone: 'outline', ratio: 'square', size: 'md' };
      return {};
    case 'letter':
      if (id === 'profile')
        return { layout: 'row', align: 'start', avatarSize: 64 };
      if (id === 'product')
        return { tone: 'plain', image: undefined, ratio: undefined };
      if (id === 'links') return { tone: 'plain', look: 'text' };
      if (id === 'note') return { headingFont: undefined };
      return {};
    case 'classic':
      // The example pages' own form, dark on a light page.
      if (id === 'form' && own)
        return { surface: { fill: 'solid', color: theme.text, exact: true } };
      return {};
    case 'magazine':
      if (id === 'profile') return { avatar: undefined, nameSize: 'xl' };
      if (id === 'product') return { tone: 'plain' };
      if (id === 'links')
        return { tone: 'plain', look: 'text', marker: 'none' };
      return {};
    case 'dates':
      if (id === 'dates') return { tone: 'accent', size: 'lg' };
      if (id === 'profile')
        return { layout: 'row', align: 'start', avatarSize: 64 };
      if (id === 'product') return { ratio: 'square', size: 'md' };
      if (id === 'list') return { tone: 'plain' };
      return {};
    case 'results':
      if (id === 'profile') return { avatar: undefined, align: 'start' };
      if (id === 'stats') return { tone: 'band', size: 'lg' };
      if (id === 'product')
        return { tone: 'outline', image: undefined, ratio: undefined };
      return {};
    case 'path':
      if (id === 'profile')
        return { layout: 'row', align: 'start', avatarSize: 88 };
      if (id === 'steps') return { tone: 'plain', size: 'lg' };
      if (id === 'product')
        return { tone: 'accent', image: undefined, ratio: undefined };
      return {};
    case 'lookbook':
      if (id === 'profile')
        return { avatar: undefined, nameSize: 'lg', nameCase: 'upper' };
      if (id === 'product')
        return { tone: 'plain', image: undefined, ratio: undefined };
      return {};
    case 'index':
      if (id === 'links')
        return { tone: 'plain', look: 'text', size: 'lg', marker: 'arrow' };
      if (id === 'profile')
        return { layout: 'row', align: 'start', avatarSize: 64 };
      if (id === 'product') return { tone: 'muted', ratio: 'wide' };
      return {};
    case 'blocks':
      if (id === 'profile') return { tone: 'accent', radius: 'none' };
      if (id === 'stats') return { tone: 'band', radius: 'none' };
      if (id === 'links') return { tone: 'muted', radius: 'none' };
      return { radius: 'none' };
    case 'listen':
      if (id === 'track') return { tone: 'accent', size: 'lg' };
      if (id === 'profile')
        return { avatarSize: 160, avatarShape: 'rounded', align: 'center' };
      if (id === 'product') return { ratio: 'square', size: 'md' };
      return {};
    case 'video':
      if (id === 'video') return { caption: undefined };
      if (id === 'profile')
        return { layout: 'row', align: 'start', avatarSize: 64 };
      if (id === 'product') return { ratio: 'square', size: 'md' };
      return {};
    case 'visit':
      if (id === 'profile') return cover(person.picture);
      if (id === 'map') return { tone: 'band', size: 'lg' };
      if (id === 'list') return { tone: 'plain' };
      if (id === 'product')
        return { tone: 'outline', image: undefined, ratio: undefined };
      return {};
    case 'ask':
      if (id === 'faq') return { tone: 'plain', size: 'lg' };
      if (id === 'profile')
        return { layout: 'row', align: 'start', avatarSize: 64 };
      if (id === 'booking') return { tone: 'accent' };
      if (id === 'product') return { ratio: 'square', size: 'md' };
      return {};
  }
}

/** The layouts whose pictures are tiles of different sizes. */
const HUNG: Partial<
  Record<LayoutId, { columns: number; spans: readonly string[] }>
> = {
  wall: { columns: 3, spans: ['2x2', '1x1', '1x1', '1x1'] },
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
function hung(
  demo: Demo,
  more: More,
  { columns, spans }: { columns: number; spans: readonly string[] }
): MadeBlock {
  const pictures = galleryOf(personOf(demo.person), more, demo.layout);
  return {
    type: 'tile-gallery',
    props: {
      columns,
      tone: 'plain',
      items: pictures.map((picture, i) => ({
        ...shown(picture),
        span: spans[i],
      })),
    },
  };
}

/** Every section of the page, in order, and what its buttons open. */
export function blocksOf(demo: Demo): MadeBlock[] {
  const more = moreOf(demo.person);
  const blocks = demo.sections.map((id): MadeBlock => {
    const tiles = id === 'gallery' && HUNG[demo.layout];
    if (tiles) return hung(demo, more, tiles);
    const block = plain(id, demo, more);
    return { ...block, props: { ...block.props, ...look(id, demo) } };
  });
  return JSON.stringify(blocks).includes(LINK.href)
    ? [...blocks, POPUP]
    : blocks;
}

/** About how many rows of the app's grid a section takes on a computer. */
const TALL: Partial<Record<SectionId, number>> = {
  profile: 6,
  product: 8,
  video: 6,
  gallery: 6,
  compare: 6,
};

/**
 * Where each section sits on a computer, one for each of the page's own
 * sections in order, on the app's grid of ten columns.
 */
export function placesInApp(demo: Demo) {
  const places = placesOf(demo.layout, demo.sections);
  const height = new Map<number, number>();
  for (const { id, row, rows } of places)
    if (rows === 1)
      height.set(row, Math.max(height.get(row) ?? 0, TALL[id] ?? 5));
  const top = (row: number) => {
    let y = 0;
    for (let i = 0; i < row; i++) y += height.get(i) ?? 5;
    return y;
  };
  return places.map(({ x, w, row, rows }) => ({
    x,
    w,
    y: top(row),
    h: top(row + rows) - top(row),
  }));
}
