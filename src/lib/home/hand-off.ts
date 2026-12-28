import { handleFor, type Demo } from './demo.ts';
import { PEOPLE, type Person, type SectionId, type Theme } from './people.ts';

/*
 * "Keep this page": the page a visitor made on the home page, carried to the
 * app, which makes it into their real page once they start (Levuche/app,
 * src/lib/home-start.ts reads this: change the two together).
 *
 * It goes after the `#` of the link, which a browser never sends to a
 * server: what someone typed stays in their own browser, out of logs and
 * tracking, until they start their page.
 */

type Section = {
  id: SectionId;
  title?: string;
  text?: string;
  price?: string;
  length?: string;
  button?: string;
  items?: { title: string; text: string }[];
};

function sectionWords(id: SectionId, person: Person, demo: Demo): Section {
  const { product, booking, links, video, form, faq } = person;
  switch (id) {
    case 'product':
      return {
        id,
        title: demo.title.trim() || product.title,
        text: demo.body.trim() || product.body,
        price: `$${demo.price}`,
        button: product.button,
      };
    case 'tips':
      return { id, title: 'Leave a tip', text: 'If something here helped.' };
    case 'links':
      return {
        id,
        items: links.map((link) => ({ title: link.title, text: link.body })),
      };
    case 'booking':
      return {
        id,
        title: booking.title,
        text: booking.body,
        price: booking.price,
        length: booking.length,
        button: booking.button,
      };
    case 'video':
      return { id, title: video.title };
    case 'form':
      return { id, title: form.title, text: form.body };
    case 'map':
      return { id, title: 'Saturday market', text: '8 AM to noon' };
    case 'faq':
      return { id, items: [{ title: faq.question, text: faq.answer }] };
    case 'profile':
    case 'gallery':
      return { id };
  }
}

/** The app's name for each typeface the home page draws with. */
const APP_FONTS: Record<string, string> = {
  fraunces: 'g:fraunces',
  anton: 'g:anton',
  outfit: 'g:outfit',
  syne: 'g:syne',
  instrument: 'g:instrument-serif',
  grotesk: 'g:space-grotesk',
  'dm-serif': 'g:dm-serif-display',
  'dm-sans': 'g:dm-sans',
};

export const appFont = (stack: string): string | undefined =>
  APP_FONTS[/--font-home-([a-z-]+)/.exec(stack)?.[1] ?? ''];

const pixels = (size: string | undefined, or: number) =>
  Math.min(48, size ? parseInt(size, 10) : or);

/**
 * A person's colours and type as the app saves a page's design, for a kind
 * of page that has no example page to copy yet.
 */
function appTheme(theme: Theme, cards: Person['cards']) {
  return {
    colors: {
      bg: theme.background,
      surface: theme.surface,
      surface2: theme.surface2,
      border: theme.border,
      text: theme.text,
      text2: theme.text2,
      link: theme.accent,
      accent: theme.accent,
      onAccent: theme.onAccent,
      band: theme.text,
      onBand: theme.background,
    },
    font: appFont(theme.bodyFont),
    headingFont: appFont(theme.headingFont),
    cards,
    radius: pixels(theme.radius, 16),
    buttonRadius: pixels(theme.buttonRadius, 48),
  };
}

/** The page as the app reads it. */
export function madePage(demo: Demo) {
  const person = PEOPLE[demo.person];
  const name = demo.name.trim();
  return {
    v: 1,
    name: name || person.name,
    named: name !== '',
    // The address the page showed them, so they get that one if it's free.
    address: handleFor(name || person.name),
    tagline: demo.tagline.trim() || person.tagline,
    ...(demo.look === 'own'
      ? { theme: appTheme(person.theme, person.cards) }
      : { look: demo.look }),
    sections: demo.sections.map((id) => sectionWords(id, person, demo)),
  };
}

function encode(value: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

/** Where Start my page goes, with the page they made. */
export function keepHref(demo: Demo): string {
  const { startFrom } = PEOPLE[demo.person];
  const query = new URLSearchParams(
    'showcase' in startFrom ? startFrom : undefined
  );
  query.set('made', '1');
  return `/dashboard?${query}#made=${encode(madePage(demo))}`;
}
