import { blocksOf, placesInApp } from './blocks.ts';
import { demoStyle, demoWords, handleFor, type Demo } from './demo.ts';
import { personOf } from './everyone.ts';
import { isEditorLook } from './looks.ts';
import type { Cards, Theme } from './people.ts';

/*
 * "Keep this page": the page a visitor made on the home page, carried to the
 * app, which makes it into their real page once they start (Levuche/app,
 * src/lib/home-start.ts reads this: change the two together). It holds the
 * editor's own sections (blocks.ts), so a new layout or kind of page here
 * needs nothing new in the app.
 *
 * It goes after the `#` of the link, which a browser never sends to a
 * server: what someone typed stays in their own browser, out of logs and
 * tracking, until they start their page.
 */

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
  // The Indian languages' (src/app/india/fonts.ts).
  mukta: 'g:mukta',
  'baloo-2': 'g:baloo-2',
  'yatra-one': 'g:yatra-one',
  tiro: 'g:tiro-devanagari-hindi',
  poppins: 'g:poppins',
  'hind-vadodara': 'g:hind-vadodara',
  'mukta-vaani': 'g:mukta-vaani',
  'noto-gujarati': 'g:noto-sans-gujarati',
  'hind-siliguri': 'g:hind-siliguri',
  'noto-bengali': 'g:noto-sans-bengali',
  'mukta-malar': 'g:mukta-malar',
  'noto-tamil': 'g:noto-sans-tamil',
};

export const appFont = (stack: string): string | undefined =>
  APP_FONTS[/--font-home-([a-z0-9-]+)/.exec(stack)?.[1] ?? ''];

const pixels = (size: string | undefined, or: number) =>
  Math.min(48, size ? parseInt(size, 10) : or);

/** How wide the page grows on a computer. */
export const WIDE = 1088;

/** A person's colours and type, as the app saves a page's design. */
export function appTheme(theme: Theme, cards: Cards, gap: number) {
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
    // One the visitor's own device has goes as it is written.
    font: appFont(theme.bodyFont) ?? theme.bodyFont,
    headingFont: appFont(theme.headingFont) ?? theme.headingFont,
    cards,
    radius: pixels(theme.radius, 16),
    buttonRadius: pixels(theme.buttonRadius, 48),
    width: WIDE,
    sectionGap: gap,
  };
}

/** Color blocks touch; every other page has air between its sections. */
export const gapOf = (demo: Demo) => (demo.layout === 'blocks' ? 0 : 16);

/** The page as the app reads it. */
export function madePage(made: Demo) {
  // A photo is far too long for a link: they add it again in the editor.
  const demo = made.own?.photo
    ? { ...made, own: { ...made.own, photo: undefined } }
    : made;
  const { name } = demoWords(demo);
  const { theme, cards } = demoStyle(demo);
  // The live page says which language it is in, for screen readers and Google.
  const { language } = personOf(demo.person);
  const spoken = language ? { language } : {};
  return {
    v: 1,
    name,
    named: demo.name.trim() !== '',
    // The address the page showed them, so they get that one if it's free.
    address: handleFor(name),
    ...(isEditorLook(demo.look)
      ? {
          look: demo.look,
          theme: { ...spoken, width: WIDE, sectionGap: gapOf(demo) },
        }
      : { theme: { ...spoken, ...appTheme(theme, cards, gapOf(demo)) } }),
    blocks: blocksOf(demo),
    places: placesInApp(demo),
  };
}

function encode(value: unknown): string {
  const bytes = new TextEncoder().encode(JSON.stringify(value));
  let text = '';
  for (const byte of bytes) text += String.fromCharCode(byte);
  return btoa(text).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

/**
 * Where Start my page goes, with the page they made. From a page in another
 * language the app goes on in it, where it speaks it (Levuche/app,
 * src/lib/app-words); it ignores one it doesn't know.
 */
export const keepHref = (demo: Demo) => {
  const { language } = personOf(demo.person);
  const lang = language && language !== 'en' ? `&lang=${language}` : '';
  return `/dashboard?made=1${lang}#made=${encode(madePage(demo))}`;
};
