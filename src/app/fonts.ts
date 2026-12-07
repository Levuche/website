import localFont from 'next/font/local';

/**
 * Sora, the Levuche typeface (SIL OFL 1.1, see src/fonts/OFL.txt). The site
 * loads the WOFF2 files, under half the size of the TTFs; the TTFs stay for
 * scripts/share-images, whose picture library needs them.
 */
export const sora = localFont({
  src: [
    { path: '../fonts/Sora-400.woff2', weight: '400', style: 'normal' },
    { path: '../fonts/Sora-600.woff2', weight: '600', style: 'normal' },
    { path: '../fonts/Sora-700.woff2', weight: '700', style: 'normal' },
  ],
  variable: '--font-sora',
  display: 'swap',
  fallback: ['Helvetica Neue', 'Arial', 'sans-serif'],
});
