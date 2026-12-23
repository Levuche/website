import {
  SITE_CARD_STYLES,
  SITE_HOVERS,
  SITE_LOOKS,
  SITE_LOOK_NAMES,
  fixContrast,
  lookTheme,
  type SiteButtonShape,
  type SiteCardStyle,
  type SiteCorners,
  type SiteHover,
  type SiteLookName,
  type SiteTheme,
} from '@levuche/ui';

/*
 * The page theme the gallery shows its blocks in: one of the ready-made
 * looks, light or dark, with any part changed the way a creator can change
 * it in the editor (accent colour, cards, corners, buttons, hover, font).
 * A custom colour goes through fixContrast, as the editor's "Fix all" does,
 * so the gallery never shows words that are hard to read.
 */

export type GalleryLook = {
  look: SiteLookName;
  scheme: 'light' | 'dark';
  /** An accent colour, or '' for the look's own. */
  accent: string;
  cards: SiteCardStyle | '';
  corners: SiteCorners | '';
  buttonShape: SiteButtonShape | '';
  hover: SiteHover | '';
  font: string;
};

export const DEFAULT_LOOK: GalleryLook = {
  look: 'clean',
  scheme: 'light',
  accent: '',
  cards: '',
  corners: '',
  buttonShape: '',
  hover: '',
  font: '',
};

export const LOOK_OPTIONS = SITE_LOOK_NAMES.map((name) => ({
  value: name,
  label: SITE_LOOKS[name].title,
}));

export const ACCENTS = [
  { value: '#2563eb', label: 'Ocean blue' },
  { value: '#7c3aed', label: 'Grape' },
  { value: '#db2777', label: 'Pink' },
  { value: '#e11d48', label: 'Rose' },
  { value: '#ea580c', label: 'Ember' },
  { value: '#ca8a04', label: 'Gold' },
  { value: '#16a34a', label: 'Leaf' },
  { value: '#0d9488', label: 'Teal' },
  { value: '#0f172a', label: 'Ink' },
];

const label = (value: string) => value.charAt(0).toUpperCase() + value.slice(1);

export const CARD_OPTIONS = SITE_CARD_STYLES.map((value) => ({
  value,
  // "Outline" is also a button style and a colour of a section.
  label: value === 'outline' ? 'Outlined card' : label(value),
}));
/** What the first choice says when it may be left alone (website#442). */
export const DEFAULT_LABEL = 'Default';
export const CORNER_OPTIONS: { value: SiteCorners; label: string }[] = [
  { value: 'square', label: 'Square' },
  // As the Corners setting of a section says it (website#442).
  { value: 'soft', label: 'Slightly round' },
  { value: 'round', label: 'Round' },
];
export const BUTTON_OPTIONS: { value: SiteButtonShape; label: string }[] = [
  { value: 'square', label: 'Square' },
  { value: 'rounded', label: 'Rounded' },
  { value: 'pill', label: 'Pill' },
];
export const HOVER_OPTIONS = SITE_HOVERS.map((value) => ({
  value,
  label: label(value),
}));
export const FONT_OPTIONS = [
  {
    value: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
    label: 'Clean sans',
  },
  {
    value: "ui-rounded, 'SF Pro Rounded', 'Nunito', system-ui, sans-serif",
    label: 'Rounded',
  },
  {
    value: "'Iowan Old Style', 'Palatino Linotype', Georgia, serif",
    label: 'Serif',
  },
  {
    value: "ui-monospace, 'SF Mono', 'Cascadia Code', Menlo, monospace",
    label: 'Mono',
  },
];

const isOneOf = <T extends string>(list: readonly T[], value: unknown) =>
  typeof value === 'string' && (list as readonly string[]).includes(value);

/** A look read back from storage, with anything that doesn't fit dropped. */
export function readLook(value: unknown): GalleryLook {
  if (typeof value !== 'object' || value === null) return DEFAULT_LOOK;
  const v = value as Record<string, unknown>;
  const pick = <T extends string>(list: readonly T[], key: string) =>
    isOneOf(list, v[key]) ? (v[key] as T) : '';
  return {
    look: isOneOf(SITE_LOOK_NAMES, v.look)
      ? (v.look as SiteLookName)
      : DEFAULT_LOOK.look,
    scheme: v.scheme === 'dark' ? 'dark' : 'light',
    accent:
      typeof v.accent === 'string' && /^#[0-9a-f]{6}$/i.test(v.accent)
        ? v.accent
        : '',
    cards: pick(SITE_CARD_STYLES, 'cards'),
    corners: pick(['square', 'soft', 'round'] as const, 'corners'),
    buttonShape: pick(['square', 'rounded', 'pill'] as const, 'buttonShape'),
    hover: pick(SITE_HOVERS, 'hover'),
    font: pick(
      FONT_OPTIONS.map((font) => font.value),
      'font'
    ),
  };
}

/** The SiteTheme for a gallery look. */
export function galleryTheme(look: GalleryLook): SiteTheme {
  const base = lookTheme(look.look, look.scheme);
  const theme: SiteTheme = {
    ...base,
    ...(look.cards ? { cards: look.cards } : {}),
    ...(look.corners ? { corners: look.corners } : {}),
    ...(look.buttonShape ? { buttonShape: look.buttonShape } : {}),
    ...(look.hover ? { hover: look.hover } : {}),
    ...(look.font ? { font: look.font, displayFont: look.font } : {}),
  };
  if (!look.accent) return theme;
  return fixContrast({
    ...theme,
    colors: { ...base.colors, accent: look.accent, link: look.accent },
  });
}
