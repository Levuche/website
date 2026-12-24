import { goalTitle, type Goal } from '@/lib/gallery-guide';
import { themeFacts, type ExampleTheme, type FontName } from './themes';

/*
 * An example page's labels in plain words (website#456): the theme's font as
 * a kind of letter a creator knows, and what the page helps with as a
 * sentence. The facts themselves come from @levuche/ui.
 */

const FONT_LABELS: Record<FontName, string> = {
  sans: 'Sans serif (clean)',
  rounded: 'Sans serif (rounded)',
  geometric: 'Sans serif (geometric)',
  serif: 'Serif (book style)',
  didone: 'Serif (fashion magazine style)',
  mono: 'Monospace (typewriter style)',
};

/** A theme's facts, with its fonts named plainly. */
export function themeWords(theme: ExampleTheme): string[] {
  // ui's list is the page, the font, then the cards, corners, buttons and
  // background; only the font's words change here.
  const [page, , ...rest] = themeFacts(theme);
  return [
    ...(page ? [page] : []),
    `Font: ${FONT_LABELS[theme.font]}`,
    ...(theme.display
      ? [`Font for highlights: ${FONT_LABELS[theme.display]}`]
      : []),
    ...rest,
  ];
}

const lower = (text: string) => text.charAt(0).toLowerCase() + text.slice(1);

/** What an example is good for: "Its layout helps you build trust, and …". */
export function exampleUses(goals: readonly Goal[]): string {
  const uses = goals.map((goal) => lower(goalTitle(goal)));
  if (uses.length === 0) return '';
  const list =
    uses.length === 1
      ? uses[0]
      : `${uses.slice(0, -1).join(', ')}, and ${uses.at(-1)}`;
  return `Its layout helps you ${list}.`;
}
