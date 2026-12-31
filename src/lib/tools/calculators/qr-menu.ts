import { writeRows, type Calculator } from '../calculator.ts';
import { amountIn, type ToolCurrency } from '../money.ts';
import { webAddress } from '../web-address.ts';

const MOST = 12;

const dishes = (prices: readonly string[]) =>
  writeRows([
    {
      part: 'Breakfast',
      name: 'Egg toast',
      price: prices[0],
      note: 'Until 11',
    },
    { name: 'Porridge with plums', price: prices[1], veg: 'yes' },
    { part: 'Lunch', name: 'Soup of the day', price: prices[2], veg: 'yes' },
    { name: 'Chicken pie', price: prices[3], note: 'With a green salad' },
    { part: 'Drinks', name: 'Flat white', price: prices[4] },
    { name: 'Lemonade', price: prices[5], note: 'Made here' },
  ]);

const DOLLARS = dishes(['9', '8', '8.50', '14', '4.50', '4']);
const START: Record<ToolCurrency, string> = {
  usd: DOLLARS,
  eur: DOLLARS,
  gbp: dishes(['7.50', '6', '6.50', '12', '3.60', '3.50']),
  inr: dishes(['120', '110', '140', '260', '120', '80']),
  cad: DOLLARS,
  aud: DOLLARS,
};

/** A menu to print, to send and to open from a code on the table. */
export const qrMenu: Calculator = {
  form: 'Your menu',
  preview: 'Your menu as a page',
  name: 'Your place’s name',
  nameFirst: true,
  currencies: true,
  panel: { ground: '#F2E2CE', ink: '#2E1B10' },
  fields: [
    {
      id: 'dishes',
      label: 'What you serve',
      kind: 'rows',
      wide: true,
      max: MOST,
      add: 'Add another',
      start: START,
      columns: [
        {
          id: 'part',
          label: 'New heading, such as “Lunch”',
          kind: 'words',
          longest: 40,
          wide: true,
        },
        {
          id: 'name',
          label: 'Dish or drink',
          kind: 'words',
          longest: 60,
          wide: true,
        },
        { id: 'price', label: 'Price', kind: 'money', longest: 16 },
        { id: 'veg', label: 'Vegetarian', kind: 'tick' },
        {
          id: 'note',
          label: 'A short note',
          kind: 'words',
          longest: 80,
          wide: true,
        },
      ],
    },
    {
      id: 'link',
      label: 'Address of your menu, if it’s online',
      kind: 'words',
      keys: 'url',
      longest: 600,
      wide: true,
      hint: 'The code opens this. No address yet? Keep the page and use its own.',
      start: '',
    },
  ],
  work({ rows, text, money, name }) {
    let part = '';
    const items = rows('dishes')
      .slice(0, MOST)
      .map((row) => {
        // A dish belongs to the last part named above it.
        part = (row.part ?? '').trim() || part;
        const typed = (row.price ?? '').trim();
        return {
          part,
          label: (row.name ?? '').trim(),
          note: [row.veg === 'yes' && 'Vegetarian', (row.note ?? '').trim()]
            .filter(Boolean)
            .join('. '),
          value: /\d/.test(typed) ? money(amountIn(typed)) : typed,
        };
      })
      .filter(({ label }) => label);
    const parts = [...new Set(items.map((item) => item.part))].map((title) => ({
      title,
      items: items
        .filter((item) => item.part === title)
        .map(({ label, note, value }) => ({ label, note, value })),
    }));
    const url = webAddress(text('link'));
    const missing = items.filter(({ value }) => !value).length;
    const named = parts.filter(({ title }) => title).length;
    return {
      label: 'Your menu',
      big: `${items.length} on the menu`,
      words: true,
      under: !items.length
        ? 'Add what you serve and what it costs'
        : named > 1
          ? `In ${named} parts`
          : 'Ready to print',
      lists: parts,
      link: url
        ? { href: url.href, label: 'Try it', name: 'menu-qr-code' }
        : undefined,
      print: items.length
        ? {
            title: name || 'Menu',
            line: name ? 'Menu' : undefined,
            code: url?.href,
          }
        : undefined,
      note:
        text('link') && !url
          ? 'The address isn’t whole yet, so there is no code.'
          : missing
            ? `${missing === 1 ? 'One line has' : `${missing} lines have`} no price. Guests ask about those first.`
            : url
              ? 'Print the menu with its code, or save the code alone for a card on each table.'
              : 'The code needs an address to open. Keep this page, and its own address is the one to use.',
      copy: items.length
        ? [
            ...(name ? [name, ''] : []),
            ...parts.flatMap(({ title, items: some }) => [
              ...(title ? [title] : []),
              ...some.map(
                ({ label, note, value }) =>
                  `${label}${value ? `: ${value}` : ''}${note ? ` (${note})` : ''}`
              ),
              '',
            ]),
          ]
            .join('\n')
            .trim()
        : '',
      copyLabel: 'Copy the menu',
      advice: true,
      steps: [
        {
          title: 'Write each dish as people order it',
          how: 'Its name, its price and at most one note. “Until 11” saves you a question.',
        },
        {
          title: 'Name the parts',
          how: 'Breakfast, lunch and drinks, in the order of the day. People find their part first.',
        },
        {
          title: 'Point the code at a page, not a file',
          how: 'A PDF has to be zoomed and dragged on a phone. On a page the prices are readable at once, and you can change one in a minute.',
        },
        {
          title: 'Keep a few on paper',
          how: 'Some guests have no phone with them, or no wish to use it. Print this list for them.',
        },
      ],
      page: {
        group: 'local',
        person: 'cafe',
        layout: 'menu',
        sections: ['profile', 'list', 'map', 'form'],
        tagline: 'Today’s menu',
        made: {
          goods: {
            title: 'Menu',
            items: items.map(({ label, note, value, part: under }) => ({
              title: label,
              text: note || under,
              price: value,
            })),
          },
        },
      },
    };
  },
};
