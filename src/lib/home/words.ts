import type { SectionId } from './people.ts';
import { sectionLabel, SWITCHES } from './people.ts';

/*
 * Every word the "make it" first screen says itself, so a page in another
 * language (src/lib/india) brings its own. {name} in one is filled in by
 * fill(). Plain data: the server sends it to the browser as it is.
 */
export type HomeWords = {
  /** Before what they do and before their name, in the sentence. */
  im: string;
  called: string;
  whatYouDo: string;
  yourName: string;
  look: string;
  layout: string;
  /** The look a page came with, and the one a visitor mixes. */
  original: string;
  yourColors: string;
  /** "Color 4", for the ready-made looks. Left out: their own names. */
  lookNumber?: string;
  allLooks: string;
  pageColor: string;
  buttonColor: string;
  looksFailed: string;
  close: string;
  keep: string;
  keepTitle: string;
  keepOpens: string;
  keepPays: string;
  keepPaysPrice: string;
  keepTaken: string;
  start: string;
  opening: string;
  goBack: string;
  pageFailed: string;
  tryAgain: string;
  keepThisOne: string;
  getting: string;
  gettingFor: string;
  phone: string;
  tip: string;
  typeName: string;
  typeTagline: string;
  typeTitle: string;
  typeBody: string;
  moveUp: string;
  moveDown: string;
  sections: Record<SectionId, string>;
  stillHere: string;
  noEmail: string;
};

const sections = Object.fromEntries(
  (['profile', ...SWITCHES.map(({ id }) => id)] as SectionId[]).map((id) => [
    id,
    sectionLabel(id),
  ])
) as Record<SectionId, string>;

export const HOME_WORDS: HomeWords = {
  im: 'I’m',
  called: 'called',
  whatYouDo: 'What you do',
  yourName: 'Your name or brand',
  look: 'Look',
  layout: 'Layout',
  original: 'Original',
  yourColors: 'Your colors',
  allLooks: 'All looks',
  pageColor: 'Page',
  buttonColor: 'Buttons',
  looksFailed:
    'The other looks didn’t load. Check your connection, then close this and open it again.',
  close: 'Close',
  keep: 'Keep this page',
  keepTitle: 'Ready to keep it?',
  keepOpens:
    'The editor opens with this page as you left it. Then add your own pictures and links.',
  keepPays:
    'You don’t need an email to try it. You only pay when you put it online.',
  keepPaysPrice:
    'You don’t need an email to try it. You pay {price} once, and only when you put it online.',
  keepTaken:
    'If that address is taken, you get one close to it and can change it later.',
  start: 'Start my page',
  opening: 'Opening the editor…',
  goBack: 'Go back',
  pageFailed: 'That page didn’t load. Check your connection.',
  tryAgain: 'Try again',
  keepThisOne: 'Keep this one',
  getting: 'Getting your page…',
  gettingFor: 'Getting a page for {who}…',
  phone: 'Your page on a phone',
  tip: 'Type on it, and drag things around',
  typeName: 'Name on the page',
  typeTagline: 'Line under the name',
  typeTitle: 'What you sell',
  typeBody: 'About what you sell',
  moveUp: 'Move up: {what}',
  moveDown: 'Move down: {what}',
  sections,
  stillHere: 'Your page is still here.',
  noEmail: 'You don’t need an email to start.',
};

/** `text` with each {name} in it filled in. */
export const fill = (text: string, values: Record<string, string>) =>
  text.replace(/\{(\w+)\}/g, (all, name: string) => values[name] ?? all);
