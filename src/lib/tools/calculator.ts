import type { GroupId } from '../home/niches/index.ts';
import type { Made } from '../home/demo.ts';
import type { LayoutId } from '../home/layouts.ts';
import type { PersonId, SectionId } from '../home/people.ts';
import {
  amountIn,
  TOOL_CURRENCIES,
  writeMoney,
  type ToolCurrency,
} from './money.ts';

/*
 * A free tool that answers with a price: what it asks, the sum, and the page
 * the answer becomes. Everything runs in the visitor's browser and nothing
 * they type is sent anywhere. Pure code only, so the server writes the first
 * answer into the page, the browser carries on, and the tests check both.
 */

export type Field = {
  id: string;
  label: string;
  kind: 'words' | 'number' | 'money' | 'choice' | 'tick';
  /** After the box: "hours", "%". */
  unit?: string;
  /** A short line under it. */
  hint?: string;
  /** What it holds at first: the same for everyone, or one per currency. */
  start: string | Record<ToolCurrency, string>;
  /** For a choice: each value and its words. */
  options?: readonly (readonly [value: string, label: string])[];
  /** The whole width of the form. The others go two to a row. */
  wide?: boolean;
};

/** Levuche's price for one page, as this visitor is asked to pay it. */
export type Once = { amount: number; text: string; currency: ToolCurrency };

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
  sections: readonly SectionId[];
  tagline: string;
  title?: string;
  body?: string;
  made: Made;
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
  note: string;
  /** What Copy takes, and what the button says. */
  copy: string;
  copyLabel: string;
  /** The sum in words, line by line, with the numbers they typed. */
  steps: { title: string; how: string; value: string }[];
  page: Recipe;
};

/** What someone typed, as a sum reads it. */
export type Input = {
  text: (id: string) => string;
  number: (id: string) => number;
  on: (id: string) => boolean;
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
  fields: readonly Field[];
  /** False when it only works in the currency of Levuche's own price. */
  currencies: boolean;
  /** The preview's ground and the words on it, from that person's page. */
  panel: { ground: string; ink: string };
  work: (input: Input) => Answer;
};

export const startOf = (field: Field, currency: ToolCurrency): string =>
  typeof field.start === 'string' ? field.start : field.start[currency];

/** The answer to what is in the form: typed, or as each field starts. */
export function answerTo(
  { fields, work }: Calculator,
  typed: Readonly<Record<string, string>>,
  currency: ToolCurrency,
  once: Once
): Answer {
  const text = (id: string) => {
    const field = fields.find((one) => one.id === id);
    if (!field) throw new Error(`No field called ${id}`);
    return typed[id] ?? startOf(field, currency);
  };
  return work({
    text: (id) => text(id).trim(),
    number: (id) => amountIn(text(id)),
    on: (id) => text(id) === 'yes',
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
