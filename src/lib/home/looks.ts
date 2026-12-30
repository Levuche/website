import { contrast, mix, readable } from './color.ts';
import { LOOKS, type EditorLook, type Look, type LookId } from './people.ts';

/*
 * The looks a visitor can try. The six the editor knows by name are in
 * people.ts and on the page from the start; the rest (more-looks.ts) join
 * when a visitor asks to see them all; and yourLook makes one from two
 * colors they pick.
 */

const others = new Map<string, Look>();

/** How many more-looks.ts holds: their places are drawn before they come. */
export const MORE_LOOK_COUNT = 19;

export function addLooks(looks: Record<string, Look>) {
  for (const [id, look] of Object.entries(looks)) others.set(id, look);
}

/** The ones that have joined, in order. */
export const moreLooks = (): LookId[] => [...others.keys()];

export const isEditorLook = (id: LookId): id is EditorLook =>
  Object.hasOwn(LOOKS, id);

export const lookOf = (id: LookId): Look =>
  isEditorLook(id) ? LOOKS[id] : (others.get(id) ?? LOOKS.clean);

/** The typefaces for names and headings a visitor can pick. */
export const HEADINGS = {
  outfit: ['Round', 'var(--font-home-outfit), system-ui, sans-serif', 800],
  fraunces: ['Warm', 'var(--font-home-fraunces), Georgia, serif', 700],
  'dm-serif': ['Classic', 'var(--font-home-dm-serif), Georgia, serif', 400],
  instrument: ['Slim', 'var(--font-home-instrument), Georgia, serif', 400],
  grotesk: ['Plain', 'var(--font-home-grotesk), system-ui, sans-serif', 700],
  anton: ['Tall', 'var(--font-home-anton), Impact, sans-serif', 400],
  syne: ['Wide', 'var(--font-home-syne), system-ui, sans-serif', 800],
} as const;
export type Heading = keyof typeof HEADINGS;

/** The one a page has already, or the plain one, so its name stays as it was. */
export const headingOf = (font: string): Heading =>
  (Object.keys(HEADINGS) as Heading[]).find(
    (id) => HEADINGS[id][1].split(',')[0] === font.split(',')[0]
  ) ?? 'grotesk';

/** Two colors and a typeface: all it takes to make a look. */
export type Yours = { page: string; button: string; heading: Heading };

const INK = '#17130f';
const PAPER = '#ffffff';
/** For a middling color, where neither is far enough from it. */
const BLACK = '#000000';

/** Moves a color toward another until it stands out on all of `on`. */
function stands(color: string, away: string, on: readonly string[]): string {
  for (let percent = 100; percent > 0; percent -= 5) {
    const next = mix(color, percent, away);
    if (on.every((one) => contrast(next, one) >= 3)) return next;
  }
  return away;
}

/**
 * A whole look from the colors they picked. The page stays the color they
 * chose; words are the ink or white that reads on it, and a button color too
 * close to the page is taken as far as people need to see it.
 */
export function yourLook({ page, button, heading }: Yours): Look {
  const text = readable(page, [INK, PAPER, BLACK], 7);
  // Cards are lighter than the page, unless white words would fade on them.
  const lighter = mix(PAPER, text === PAPER ? 11 : 62, page);
  const surface =
    contrast(text, lighter) >= 7 || text !== PAPER
      ? lighter
      : mix(BLACK, 20, page);
  const text2 =
    [84, 90, 96]
      .map((percent) => mix(text, percent, page))
      .find((color) =>
        [page, surface].every((on) => contrast(color, on) >= 4.5)
      ) ?? text;
  const accent = stands(button, text, [page, surface]);
  const [, headingFont, headingWeight] = HEADINGS[heading];
  return {
    label: 'Your colors',
    cards: 'flat',
    theme: {
      background: page,
      surface,
      surface2: mix(accent, 16, surface),
      border: mix(text, 24, page),
      text,
      text2,
      accent,
      onAccent: readable(accent, [PAPER, INK, BLACK]),
      headingFont,
      headingWeight,
      bodyFont: 'var(--font-home-dm-sans), system-ui, sans-serif',
      radius: '18px',
      nameSize: heading === 'anton' ? '46px' : '40px',
      nameCase: heading === 'anton' ? 'uppercase' : undefined,
      numbers: heading === 'syne' ? 0.7 : undefined,
    },
  };
}
