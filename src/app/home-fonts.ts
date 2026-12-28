import localFont from 'next/font/local';

/**
 * The headings' type on the seven made-up pages the home page draws, Latin
 * letters only (all SIL OFL 1.1, see src/fonts/home/README.md). A visitor
 * downloads one only when a page that uses it is drawn, and none is asked
 * for ahead of the page's own words, so the first screen doesn't wait.
 */
const fraunces = localFont({
  display: 'swap',
  preload: false,
  src: '../fonts/home/Fraunces.woff2',
  weight: '700',
  variable: '--font-home-fraunces',
});
const anton = localFont({
  display: 'swap',
  preload: false,
  src: '../fonts/home/Anton.woff2',
  weight: '400',
  variable: '--font-home-anton',
});
const gabarito = localFont({
  display: 'swap',
  preload: false,
  src: '../fonts/home/Gabarito.woff2',
  weight: '800',
  variable: '--font-home-gabarito',
});
const syne = localFont({
  display: 'swap',
  preload: false,
  src: '../fonts/home/Syne.woff2',
  weight: '800',
  variable: '--font-home-syne',
});
const instrument = localFont({
  display: 'swap',
  preload: false,
  src: '../fonts/home/InstrumentSerif.woff2',
  weight: '400',
  variable: '--font-home-instrument',
});
const grotesk = localFont({
  display: 'swap',
  preload: false,
  src: '../fonts/home/SpaceGrotesk.woff2',
  weight: '700',
  variable: '--font-home-grotesk',
});
const dmSerif = localFont({
  display: 'swap',
  preload: false,
  src: '../fonts/home/DMSerifDisplay.woff2',
  weight: '400',
  variable: '--font-home-dm-serif',
});
const dmSans = localFont({
  display: 'swap',
  preload: false,
  src: '../fonts/home/DMSans.woff2',
  weight: '400 700',
  variable: '--font-home-dm-sans',
});

export const homeFonts = [
  fraunces,
  anton,
  gabarito,
  syne,
  instrument,
  grotesk,
  dmSerif,
  dmSans,
]
  .map((font) => font.variable)
  .join(' ');
