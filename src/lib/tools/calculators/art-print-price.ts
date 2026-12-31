import { starts, type Calculator } from '../calculator.ts';
import { cents, upTo, writeNumber } from '../money.ts';

/** One print: paper, packing, a part of the picture itself, and the fees. */
export const artPrintPrice: Calculator = {
  form: 'One print',
  preview: 'Your page with this print',
  name: 'Your name or your studio’s',
  currencies: true,
  panel: { ground: '#FFE1C2', ink: '#27180F' },
  fields: [
    {
      id: 'title',
      label: 'What it’s called',
      kind: 'words',
      longest: 60,
      wide: true,
      start: 'Harbor at six, 30 × 40 cm',
    },
    {
      id: 'print',
      label: 'Printing one',
      kind: 'money',
      hint: 'Paper and ink, or the print shop.',
      start: starts('9', '350'),
    },
    {
      id: 'pack',
      label: 'Sleeve, card and tube',
      kind: 'money',
      start: starts('3', '90'),
    },
    {
      id: 'hours',
      label: 'Hours in the picture',
      kind: 'number',
      hint: 'Drawing or shooting it, and the edits.',
      start: '15',
    },
    {
      id: 'pay',
      label: 'Your pay an hour',
      kind: 'money',
      start: starts('20', '400'),
    },
    {
      id: 'edition',
      label: 'How many you’ll sell',
      kind: 'number',
      hint: 'Guess low, or the size of the edition.',
      start: '30',
    },
    {
      id: 'packing',
      label: 'Packing one',
      kind: 'number',
      unit: 'min',
      start: '10',
    },
    {
      id: 'fees',
      label: 'Fees on a sale',
      kind: 'number',
      unit: '%',
      start: '8',
    },
    {
      id: 'profit',
      label: 'Profit on top',
      kind: 'number',
      unit: '%',
      start: '25',
    },
  ],
  work({ text, number, money, currency }) {
    const [print, pack, hours, pay, packing] = [
      'print',
      'pack',
      'hours',
      'pay',
      'packing',
    ].map(number);
    const edition = Math.max(1, Math.floor(number('edition')));
    const fee = Math.min(0.9, number('fees') / 100);
    const step = currency === 'inr' ? 10 : 1;
    const goods = cents(print + pack);
    const picture = cents((hours * pay) / edition);
    const time = cents((packing / 60) * pay);
    const cost = cents(goods + picture + time);
    const wanted = cost * (1 + number('profit') / 100);
    const price = upTo(wanted / (1 - fee), step);
    const fees = cents(price * fee);
    const profit = Math.max(0, cents(price - fees - cost));
    // A shop on a wall mostly keeps half of what is paid there.
    const half = cents(price / 2);
    const title = text('title') || 'One print';
    return {
      label: 'Charge a print',
      big: money(price),
      under: cost
        ? `${money(cents(picture + time + profit))} of it is yours`
        : 'Add what the print costs you',
      parts: [
        { label: 'Print and packing', amount: goods, value: money(goods) },
        {
          label: 'Your part of the picture',
          amount: cents(picture + time),
          value: money(cents(picture + time)),
          yours: true,
        },
        { label: 'Fees', amount: fees, value: money(fees) },
        { label: 'Profit', amount: profit, value: money(profit), yours: true },
      ],
      rows: [
        {
          label: `Money in from all ${writeNumber(edition)}`,
          value: money(cents(price * edition)),
        },
        {
          label: 'If a shop keeps half',
          value:
            half >= goods
              ? `${money(cents(half - goods))} for you`
              : `${money(cents(goods - half))} short`,
        },
      ],
      note:
        half < cost
          ? 'At half the price this print doesn’t pay for your time. If a shop wants to hang it, raise the price everywhere, not only there.'
          : `Number and sign a small edition and it can cost more. Then keep your word: once ${writeNumber(edition)} are sold, there are no more.`,
      copy: `${title}: ${money(price)}`,
      copyLabel: 'Copy the price',
      steps: [
        {
          title: 'The print, ready to send',
          how: `${money(print)} for the print and ${money(pack)} to pack it.`,
          value: money(goods),
        },
        {
          title: 'With a part of the picture',
          how: `${writeNumber(hours)} hours at ${money(pay)}, shared by ${writeNumber(edition)} prints, and ${writeNumber(packing)} min to pack.`,
          value: money(cost),
        },
        {
          title: 'With profit and fees',
          how: `${writeNumber(number('profit'))}% on top, and enough that ${writeNumber(fee * 100)}% in fees doesn’t come out of your part.`,
          value: money(price),
        },
      ],
      page: {
        group: 'art',
        person: 'illustrator',
        layout: 'classic',
        sections: ['profile', 'product', 'gallery', 'form'],
        tagline: 'Prints from my desk to your wall',
        title,
        body: `An edition of ${writeNumber(edition)}, packed flat or in a tube.`,
        made: { price: money(price), button: 'Get a print' },
      },
    };
  },
};
