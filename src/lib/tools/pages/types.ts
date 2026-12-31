import type { ObjectName } from '../../home/objects.ts';
import type { Paint, Scene } from '../../home/scene.ts';
import type { ToolSlug } from '../calculators/index.ts';

/** The kinds of tool on /tools, in order. */
export const TOOL_GROUPS = {
  prices: 'Prices for makers and services',
  pages: 'Pages and links',
  words: 'Words and names',
  fees: 'Fees and what you keep',
} as const;
export type ToolGroup = keyof typeof TOOL_GROUPS;

/** Everything a tool's page says besides its form and its answer. */
export type ToolPage = {
  slug: ToolSlug;
  group: ToolGroup;
  /** Its name everywhere: heading, hub, footer and other tools' pages. */
  name: string;
  /** One line under the name in a list. */
  line: string;
  /** What the answer is, before it, on the hub: "A cake for 12 people". */
  sample: string;
  /** Its picture: one or two objects, in a page's colors. */
  art: {
    things: ObjectName | `${ObjectName}+${ObjectName}`;
    scene: Scene;
    paint: Paint;
  };
  /** In Google: at most 60 letters with " | Levuche", then about 155. */
  title: string;
  description: string;
  lead: string;
  /** How it is worked out, beside the sum. */
  how: { title: string; text: string };
  /** One guide, with the words before and after its link. */
  guide: { before: string; path: string; title: string; after: string };
  /** What only someone in the trade would know to say. */
  tips: { title: string; items: { title: string; text: string }[] };
  examples: {
    title: string;
    text: string;
    /** Two example pages, by the end of their address (/examples/…). */
    pages: readonly [string, string];
    all: { href: string; label: string };
  };
  questions: { title: string; items: { question: string; answer: string }[] };
  /** Three other tools. One that isn't here yet is left out. */
  related: readonly string[];
};

const DMS = '/blog/guides/stop-answering-how-much-in-your-dms';
/** The guide most price tools lead to. */
export const priceGuide = (before: string): ToolPage['guide'] => ({
  before,
  path: DMS,
  title: 'Stop answering “how much?” in your DMs',
  after: 'shows where to put yours.',
});
