import { writeRows, type Calculator, type Row } from '../calculator.ts';
import { amountIn, type ToolCurrency } from '../money.ts';

const MOST = 12;

const list = (prices: readonly string[]) =>
  writeRows([
    { name: 'Cut and finish', price: prices[0] },
    { name: 'Color', price: prices[1], note: 'Toner included', from: 'yes' },
    { name: 'Blow dry', price: prices[2] },
    { name: 'Cut for under 12s', price: prices[3] },
  ]);

const DOLLARS = list(['45', '90', '30', '25']);
const START: Record<ToolCurrency, string> = {
  usd: DOLLARS,
  eur: DOLLARS,
  gbp: list(['38', '75', '25', '18']),
  inr: list(['600', '1800', '400', '300']),
  cad: DOLLARS,
  aud: DOLLARS,
};

/** What a row costs, as it is written: "From $90", "Ask me" or nothing. */
function priceOf(row: Row, money: (amount: number) => string): string {
  const typed = (row.price ?? '').trim();
  if (!typed) return '';
  // "Ask me" stays as it is. "0" is free only if they say so.
  const price = /\d/.test(typed) ? money(amountIn(typed)) : typed;
  return row.from === 'yes' ? `From ${price}` : price;
}

/** What someone charges, to send, to print and to put on a page. */
export const priceList: Calculator = {
  form: 'What you charge',
  preview: 'Your page with this list',
  name: 'Your business’s name',
  nameFirst: true,
  currencies: true,
  panel: { ground: '#FFC9BD', ink: '#3A0714' },
  fields: [
    {
      id: 'items',
      label: 'Your list',
      kind: 'rows',
      wide: true,
      max: MOST,
      add: 'Add another',
      start: START,
      columns: [
        {
          id: 'name',
          label: 'What it is',
          kind: 'words',
          longest: 60,
          wide: true,
        },
        { id: 'price', label: 'Price', kind: 'money', longest: 16 },
        { id: 'from', label: 'Say “From”', kind: 'tick' },
        {
          id: 'note',
          label: 'A short note',
          kind: 'words',
          longest: 80,
          wide: true,
        },
      ],
    },
  ],
  work({ rows, money, name }) {
    const items = rows('items')
      .slice(0, MOST)
      .map((row) => ({
        label: (row.name ?? '').trim(),
        note: (row.note ?? '').trim(),
        value: priceOf(row, money),
        amount: amountIn(row.price ?? ''),
      }))
      .filter(({ label }) => label);
    const amounts = items.map(({ amount }) => amount).filter(Boolean);
    const [least, most] = [Math.min(...amounts), Math.max(...amounts)];
    const lines = items.map(
      ({ label, note, value }) =>
        `${label}${value ? `: ${value}` : ''}${note ? ` (${note})` : ''}`
    );
    const missing = items.filter(({ value }) => !value).length;
    return {
      label: 'Your price list',
      big: `${items.length} ${items.length === 1 ? 'price' : 'prices'}`,
      under: !amounts.length
        ? 'Add what you do and what it costs'
        : least === most
          ? `All at ${money(least)}`
          : `${money(least)} to ${money(most)}`,
      lists: [
        {
          items: items.map(({ label, note, value }) => ({
            label,
            note,
            value,
          })),
        },
      ],
      print: items.length
        ? { title: name || 'Price list', line: name ? 'Price list' : undefined }
        : undefined,
      note: missing
        ? `${missing === 1 ? 'One line has' : `${missing} lines have`} no price. People ask about those first, so add one, or write “Ask me”.`
        : 'Copy gives plain lines that fit in a chat, with your name in bold on WhatsApp.',
      copy: lines.length
        ? [...(name ? [`*${name}*`] : []), ...lines].join('\n')
        : '',
      copyLabel: 'Copy the list',
      advice: true,
      steps: [
        {
          title: 'Put the usual one first',
          how: 'Most people want the same two or three things. They shouldn’t have to look for them.',
        },
        {
          title: 'Say what is in the price',
          how: 'A few words do it: “Toner included”, “Up to 2 hours”, “You collect”.',
        },
        {
          title: 'Use “From” only when it changes',
          how: 'If the price depends on hair, size or distance, say what it starts at. If it doesn’t, leave it off.',
        },
        {
          title: 'Put it where people ask',
          how: 'Send it in a chat, tape it to the wall, and keep one page with today’s prices.',
        },
      ],
      page: {
        group: null,
        person: 'salon',
        layout: 'menu',
        sections: ['profile', 'list', 'gallery', 'form'],
        tagline: 'Prices and how to book',
        made: {
          goods: {
            title: 'Price list',
            items: items.map(({ label, note, value }) => ({
              title: label,
              text: note,
              price: value,
            })),
          },
        },
      },
    };
  },
};
