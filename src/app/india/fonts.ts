import localFont from 'next/font/local';

/*
 * The typefaces of /india's languages, each with its script and Latin letters
 * (all SIL OFL 1.1, see src/fonts/india/README.md). The app has the same ones
 * in its catalogue (hand-off.ts names them), so a page that is kept keeps its
 * look. A visitor downloads one only when something on the page is set in it.
 */
const mukta = localFont({
  display: 'swap',
  preload: false,
  src: [
    { path: '../../fonts/india/Mukta-400.woff2', weight: '400' },
    { path: '../../fonts/india/Mukta-700.woff2', weight: '600 800' },
  ],
  variable: '--font-home-mukta',
});
const baloo = localFont({
  display: 'swap',
  preload: false,
  src: '../../fonts/india/Baloo2-800.woff2',
  weight: '800',
  variable: '--font-home-baloo-2',
});
const yatra = localFont({
  display: 'swap',
  preload: false,
  src: '../../fonts/india/YatraOne.woff2',
  weight: '400',
  variable: '--font-home-yatra-one',
});
const tiro = localFont({
  display: 'swap',
  preload: false,
  src: '../../fonts/india/TiroHindi.woff2',
  weight: '400',
  variable: '--font-home-tiro',
});
const poppins = localFont({
  display: 'swap',
  preload: false,
  src: '../../fonts/india/PoppinsHindi-800.woff2',
  weight: '800',
  variable: '--font-home-poppins',
});
const vadodara = localFont({
  display: 'swap',
  preload: false,
  src: [
    { path: '../../fonts/india/HindVadodara-400.woff2', weight: '400' },
    { path: '../../fonts/india/HindVadodara-700.woff2', weight: '600 800' },
  ],
  variable: '--font-home-hind-vadodara',
});
const vaani = localFont({
  display: 'swap',
  preload: false,
  src: '../../fonts/india/MuktaVaani-800.woff2',
  weight: '800',
  variable: '--font-home-mukta-vaani',
});
const gujarati = localFont({
  display: 'swap',
  preload: false,
  src: '../../fonts/india/NotoSansGujarati-800.woff2',
  weight: '800',
  variable: '--font-home-noto-gujarati',
});

const names = (fonts: { variable: string }[]) =>
  fonts.map((font) => font.variable).join(' ');

/** Each language's typefaces, and the one its page's own words are in. */
export const INDIA_FONTS: Record<string, { className: string; body: string }> =
  {
    hi: {
      className: names([mukta, baloo, yatra, tiro, poppins]),
      body: 'var(--font-home-mukta)',
    },
    gu: {
      className: names([vadodara, vaani, gujarati]),
      body: 'var(--font-home-hind-vadodara)',
    },
  };
