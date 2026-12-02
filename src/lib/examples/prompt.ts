import type { SiteTheme } from '@levuche/ui';
import { galleryEntry } from '@/lib/gallery';
import { SITE_ID_PLACEHOLDER, sendable } from '@/lib/gallery-ai';
import { absoluteUrl } from '@/lib/site';
import { examplePath } from './index';
import { themeById, type ExampleTheme, type FontName } from './themes';
import type { Example } from './types';

/*
 * What an example's page hands an AI agent connected to Levuche's MCP
 * server: a set_design call for its theme, then an add_section call for
 * each section in order, with settings sendable() keeps (no pictures).
 * Built from the catalog, so it never says more than the example holds.
 * set_design takes the app's own choices (src/lib/design.ts in the app),
 * so the theme is sent as the closest of those.
 */

/** The app's font for each of the examples' fonts. */
const DESIGN_FONT: Record<FontName, string> = {
  sans: 'plain',
  geometric: 'plain',
  rounded: 'rounded',
  serif: 'book',
  didone: 'book',
  mono: 'code',
};

const GLOW_CORNERS = ['top-left', 'top', 'top-right'];

/** The app's page background closest to the theme's. */
function designBackground(theme: ExampleTheme) {
  const background = theme.background;
  if (!background) return { background: 'plain' };
  if (background.type === 'glow')
    return {
      background: 'glow',
      ...(background.corner && GLOW_CORNERS.includes(background.corner)
        ? { glow_corner: background.corner }
        : {}),
    };
  if (background.type === 'gradient')
    return {
      background: background.stops?.includes('accent') ? 'gradient' : 'fade',
    };
  if (background.type === 'pattern')
    return {
      background: background.pattern === 'grid' ? 'grid' : 'dots',
    };
  return { background: 'plain' };
}

/** The set_design call for an example's theme. */
export function designCall(theme: ExampleTheme, drawn: SiteTheme) {
  return {
    tool: 'set_design',
    arguments: {
      site_id: SITE_ID_PLACEHOLDER,
      scheme: theme.scheme,
      font: DESIGN_FONT[theme.font],
      page: drawn.colors?.bg ?? theme.colors.bg,
      buttons_and_links: drawn.colors?.accent ?? theme.colors.accent,
      ...designBackground(theme),
    },
  };
}

/** The prompt to paste into an AI app connected to Levuche. */
export function examplePrompt(example: Example, drawn: SiteTheme): string {
  const theme = themeById(example.theme);
  const design = designCall(theme, drawn).arguments;
  const sections = example.blocks.map((block, i) => {
    const name = galleryEntry(block.type)?.name ?? block.type;
    const settings = JSON.stringify(sendable(block.type, block.props));
    return `${i + 1}. ${name}: type "${block.type}", settings ${settings}`;
  });
  return [
    `Build my Levuche page like the “${example.name}” example: ${absoluteUrl(examplePath(example))}`,
    '',
    'First set its design with Levuche’s set_design tool:',
    JSON.stringify(design, null, 2),
    '',
    'Then add these sections in this order with add_section, starting from these settings:',
    ...sections,
    '',
    'The example’s names, words and links are made up. Ask me for my own name, words, links and pictures, and use them instead, before you add anything. Then give me the link to look it over; I’ll publish it myself.',
    `If Levuche isn’t connected yet, the steps are at ${absoluteUrl('/agents')}.`,
  ].join('\n');
}
