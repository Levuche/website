import type { GroupId } from '../home/niches/index.ts';
import type { Made } from '../home/demo.ts';
import type { LayoutId } from '../home/layouts.ts';
import type { Yours } from '../home/looks.ts';
import type { LookId, PersonId, SectionId } from '../home/people.ts';
import { NO_FACTS, type Facts } from './facts.ts';
import {
  amountIn,
  TOOL_CURRENCIES,
  writeMoney,
  type ToolCurrency,
} from './money.ts';
import { readSeen, type Seen, type Sheet } from './pictures.ts';

/*
 * A free tool: what it asks, what it answers, and the page the answer
 * becomes. Everything runs in the visitor's browser and nothing
 * they type is sent anywhere. Pure code only, so the server writes the first
 * answer into the page, the browser carries on, and the tests check both.
 */

export type Field = {
  id: string;
  label: string;
  /** `rows` is a list someone adds to, one line of `columns` each. */
  kind:
    | 'words'
    | 'long'
    | 'number'
    | 'money'
    | 'choice'
    | 'tick'
    | 'rows'
    /** "2027-12-11" and "10:00", picked in the browser's own way. */
    | 'date'
    | 'time'
    /** Pictures of their own, which never leave the browser (pictures.ts). */
    | 'picture'
    /** Filled in by reading a page (`reads`), and never shown. */
    | 'found';
  /** For pictures: how many at most, and what else to look for in them. */
  pictures?: { most?: number; look?: 'colors' | 'code' };
  /** After the box: "hours", "%". */
  unit?: string;
  /** A short line under it. */
  hint?: string;
  /** What it holds at first: the same for everyone, or one per currency. */
  start: string | Record<ToolCurrency, string>;
  /** For a choice: each value and its words. */
  options?: readonly (readonly [value: string, label: string])[];
  /** Choices in named groups, for a long list. */
  groups?: readonly {
    label: string;
    options: readonly (readonly [value: string, label: string])[];
  }[];
  /** Ready words to start from, one press each. */
  ideas?: readonly string[];
  /** For rows: what each one has, how many at most, and the words to add. */
  columns?: readonly Column[];
  max?: number;
  add?: string;
  /** The keys a phone shows, when not letters. */
  keys?: 'tel' | 'email' | 'url';
  /** What someone may type at most. */
  longest?: number;
  /** The whole width of the form. The others go two to a row. */
  wide?: boolean;
};

export type Column = {
  id: string;
  label: string;
  kind: 'words' | 'number' | 'money' | 'tick';
  longest?: number;
  /** A line to itself. The others go two to a line. */
  wide?: boolean;
};
/** One line of a list, by its columns. */
export type Row = Readonly<Record<string, string>>;

/** A list is kept as text, like every other field. */
export const writeRows = (rows: readonly Row[]): string => JSON.stringify(rows);
export function readRows(text: string): Row[] {
  try {
    const rows: unknown = JSON.parse(text);
    return Array.isArray(rows) ? (rows as Row[]) : [];
  } catch {
    return [];
  }
}

/** Levuche's price for one page, as this visitor is asked to pay it. */
export type Once = {
  amount: number;
  text: string;
  currency: ToolCurrency;
  /** The same page in dollars ("$9"), for a sum that is in dollars. */
  dollars: string;
};

/** One line with an amount: in the bar, under the answer or in the sum. */
export type Line = {
  label: string;
  amount: number;
  value: string;
  /** What the visitor earns by it: it stands out in the bar. */
  yours?: boolean;
};

/** The page an answer becomes: whose it starts from and what goes on it. */
export type Recipe = {
  /** Which file of niches the person is in; none for the home page's seven. */
  group: GroupId | null;
  person: PersonId;
  /** How it is put together, when not as that person's own. */
  layout?: LayoutId;
  /** One of the looks a visitor can pick (home/looks.ts). */
  look?: LookId;
  /** Colors of their own, in place of a look. */
  yours?: Yours;
  sections: readonly SectionId[];
  tagline: string;
  title?: string;
  body?: string;
  made: Made;
};

export type Signature = {
  name: string;
  /** Under the name: "Photographer, Asha Studio". */
  role: string;
  lines: { text: string; href?: string }[];
  /** Of the bar beside it and the links. */
  color: string;
};

export type Answer = {
  /** Over the answer: "Charge". */
  label: string;
  /** The answer, large: "$68". */
  big: string;
  /** Under it: "About $5.67 a serving". */
  under: string;
  /** What the answer is made of, as one bar with a line each. */
  parts?: Line[];
  /** Amounts to compare, each with a bar of its own. */
  bars?: Line[];
  /** More to know, each on a line. */
  rows?: { label: string; value: string }[];
  /** An answer in words, not a number: set smaller, and it can wrap. */
  words?: boolean;
  /** Lists that are the answer: what someone charges, their numbers. */
  lists?: {
    title?: string;
    /** `copy` gives a line a button of its own. Its note names it. */
    items: { label: string; note?: string; value: string; copy?: string }[];
  }[];
  /** A link as a chat shows it: a picture, a title, words and its site. */
  card?: { host: string; title: string; text: string; picture: string };
  /** Pictures the tool made, `across` to a row, each with its own Save. */
  sheets?: { items: Sheet[]; across: number };
  /** A signature under an email, as people get it. */
  signature?: Signature;
  /**
   * A link that is the answer: a button to try it, and its QR code. With no
   * `label` it is only to scan, and `file` is saved in place of opening it.
   */
  link?: {
    href: string;
    label?: string;
    name: string;
    file?: { label: string; name: string; type: string; text: string };
  };
  /**
   * Puts the lists on paper, under this title. `code` adds a QR code of it,
   * `wide` cm across with its border.
   */
  print?: { title: string; line?: string; code?: string; wide?: number };
  note: string;
  /**
   * What Copy takes, and what the button says. Nothing yet turns it off, and
   * no words on it leave it out.
   */
  copy: string;
  /** The same with its looks, for a program that takes them. */
  copyHtml?: string;
  copyLabel: string;
  /** The sum in words, line by line, with the numbers they typed. */
  steps: { title: string; how: string; value?: string }[];
  /** The steps are what to do, not a sum: the last one is no total. */
  advice?: true;
  page: Recipe;
};

/** What someone typed, as a sum reads it. */
export type Input = {
  text: (id: string) => string;
  /** What someone typed or ticked, or undefined while it's still the start. */
  chosen: (id: string) => string | undefined;
  number: (id: string) => number;
  on: (id: string) => boolean;
  rows: (id: string) => Row[];
  /** The pictures they opened, in their order. */
  seen: (id: string) => Seen[];
  /** What they called themselves, or empty. */
  name: string;
  /** Other companies' fees, for a tool that needs them. */
  facts: Facts;
  money: (amount: number) => string;
  currency: ToolCurrency;
  once: Once;
};

export type Calculator = {
  /** Over the form: "Your cake". */
  form: string;
  /** Over the preview: "Your page with this price". */
  preview: string;
  /** What the visitor's own name is for: "Your bakery’s name". */
  name: string;
  /** The answer needs that name, so it is asked first. */
  nameFirst?: boolean;
  /** On /tools, in place of the first answer. */
  sample?: string;
  fields: readonly Field[];
  /** Whether someone picks a currency. It starts in the visitor's own. */
  currencies: boolean;
  /** Works in the currency of Levuche's own price instead. */
  ours?: true;
  /** Works in this one only. */
  only?: ToolCurrency;
  /** Something someone picks says which: the country they sell from. */
  currencyOf?: (text: (id: string) => string) => ToolCurrency | undefined;
  /**
   * Fills in the form by asking this site: what is in `field` goes to
   * `from`, and nothing else does. `note` says so beside the button.
   */
  reads?: {
    field: string;
    from: string;
    button: string;
    note: string;
    /** What to do when a page can't be read, and once it is. */
    byHand: string;
    done: string;
  };
  /** What changes once the facts it needs are known. */
  given?: (facts: Facts) => Partial<Calculator>;
  /** The preview's ground and the words on it, from that person's page. */
  panel: { ground: string; ink: string };
  work: (input: Input) => Answer;
};

export const startOf = (field: Field, currency: ToolCurrency): string =>
  typeof field.start === 'string' ? field.start : field.start[currency];

/** The currency a tool starts in, from the visitor's own and Levuche's. */
export const currencyFor = (
  { ours, only }: Calculator,
  theirs: ToolCurrency,
  once: Once
): ToolCurrency => only ?? (ours ? once.currency : theirs);

/** The tool as it is with these facts. */
export const withFacts = (calculator: Calculator, facts: Facts): Calculator =>
  calculator.given ? { ...calculator, ...calculator.given(facts) } : calculator;

/** The currency its amounts are in: the one picked, or the one it follows. */
export function currencyIn(
  { fields, currencyOf }: Calculator,
  typed: Readonly<Record<string, string>>,
  picked: ToolCurrency
): ToolCurrency {
  if (!currencyOf) return picked;
  const text = (id: string) => {
    const field = fields.find((one) => one.id === id);
    return typed[id] ?? (field ? startOf(field, picked) : '');
  };
  return currencyOf(text) ?? picked;
}

/** The answer to what is in the form: typed, or as each field starts. */
export function answerTo(
  { fields, work }: Calculator,
  typed: Readonly<Record<string, string>>,
  currency: ToolCurrency,
  once: Once,
  name = '',
  facts = NO_FACTS
): Answer {
  const text = (id: string) => {
    const field = fields.find((one) => one.id === id);
    if (!field) throw new Error(`No field called ${id}`);
    return typed[id] ?? startOf(field, currency);
  };
  return work({
    text: (id) => text(id).trim(),
    chosen: (id) => typed[id],
    number: (id) => amountIn(text(id)),
    on: (id) => text(id) === 'yes',
    rows: (id) => readRows(text(id)),
    seen: (id) => readSeen(text(id)),
    name: name.trim(),
    facts,
    money: (amount) => writeMoney(amount, currency),
    currency,
    once,
  });
}

/** The same number whatever the sign, with a round one for rupees. */
export const starts = (
  usd: string,
  inr: string,
  others: Partial<Record<ToolCurrency, string>> = {}
): Record<ToolCurrency, string> => ({
  ...(Object.fromEntries(
    Object.keys(TOOL_CURRENCIES).map((currency) => [currency, usd])
  ) as Record<ToolCurrency, string>),
  inr,
  ...others,
});
