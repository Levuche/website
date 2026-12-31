import type { Calculator } from '../calculator.ts';
import { writeNumber } from '../money.ts';

/*
 * What Amazon pays for a Kindle book sold on Amazon.com, from its own help
 * pages, read in December 2026. Since July 7, 2026 the 70% goes up to $12.99.
 */
export const KDP = {
  high: { share: 0.7, least: 2.99, most: 12.99 },
  low: { share: 0.35, most: 200 },
  /** Taken from the 70% for each megabyte, and one cent at least. */
  delivery: 0.15,
  leastDelivery: 0.01,
} as const;
/** The lowest price depends on how big the file is. */
const leastFor = (size: number) => (size < 3 ? 0.99 : size < 10 ? 1.99 : 2.99);
/** What a card costs a seller: about 3% and 30 cents. */
const card = (price: number) => (price > 0 ? price * 0.029 + 0.3 : 0);

export function kindle(price: number, size: number) {
  const fits = price >= KDP.high.least && price <= KDP.high.most;
  const delivery = Math.max(KDP.leastDelivery, size * KDP.delivery);
  const high = fits ? Math.max(0, price * KDP.high.share - delivery) : 0;
  const low = price * KDP.low.share;
  return { fits, delivery, high, low, best: Math.max(high, low) };
}

/** What a Kindle book leaves you, and the same book sold as a file. */
export const ebookRoyalty: Calculator = {
  form: 'Your ebook',
  preview: 'The same book on your own page',
  name: 'Your name as an author',
  currencies: false,
  only: 'usd',
  panel: { ground: '#1D3557', ink: '#F6F1E4' },
  fields: [
    { id: 'price', label: 'Price', kind: 'money', start: '6.99' },
    { id: 'size', label: 'File size', kind: 'number', unit: 'MB', start: '2' },
    { id: 'sales', label: 'Sold in a month', kind: 'number', start: '40' },
    {
      id: 'own',
      label: 'Sold on your page',
      kind: 'number',
      hint: 'Of those 40, how many might buy from you.',
      start: '5',
    },
  ],
  work({ number, money, once }) {
    const price = Math.min(number('price'), 10_000);
    const size = Math.min(number('size'), 650);
    const sales = Math.min(Math.floor(number('sales')), 1e6);
    const own = Math.min(Math.floor(number('own')), sales);
    const { fits, delivery, high, low, best } = kindle(price, size);
    const least = leastFor(size);
    const direct = Math.max(0, price - card(price));
    const taken = price < least || price > KDP.low.most;
    const month = best * sales;
    const more = (direct - best) * own;
    return {
      label: 'You keep, for each one',
      big: taken ? money(0) : money(best),
      under: taken
        ? `Amazon takes prices from ${money(least)} to ${money(KDP.low.most)} for this file`
        : high >= low
          ? '70%, less the delivery'
          : '35%',
      bars: taken
        ? []
        : [
            {
              label: 'Kindle, 70%',
              amount: high,
              value: fits ? money(high) : 'Not at this price',
            },
            { label: 'Kindle, 35%', amount: low, value: money(low) },
            {
              label: 'Sold as a file on your page',
              amount: direct,
              value: money(direct),
              yours: true,
            },
          ],
      rows: [
        {
          label: `${writeNumber(sales)} on Kindle in a month`,
          value: money(taken ? 0 : month),
        },
        {
          label: `If ${writeNumber(own)} of them buy from you`,
          value: `${money(Math.max(0, more))} more`,
        },
      ],
      note: `Amazon’s rules for Amazon.com as of December 2026, before tax. The 70% is for prices from ${money(KDP.high.least)} to ${money(KDP.high.most)} and for buyers in the countries on Amazon’s list. Elsewhere it’s 35%. On your own page a card costs about 3% and 30 cents.${once.currency === 'usd' ? ` A Levuche page is ${once.text} once.` : ''}`,
      copy: taken
        ? ''
        : `A ${money(price)} ebook leaves ${money(best)} on Kindle and ${money(direct)} on my own page.`,
      copyLabel: 'Copy the answer',
      steps: [
        {
          title: 'Your price',
          how: 'What a reader pays, without sales tax.',
          value: money(price),
        },
        {
          title: 'Amazon’s part',
          how:
            fits && high >= low
              ? 'It keeps 30%.'
              : fits
                ? 'With 35%, it keeps 65%.'
                : 'Outside the range for 70%, so it keeps 65%.',
          value: `− ${money(high >= low && fits ? price * 0.3 : price * 0.65)}`,
        },
        {
          title: 'Delivery',
          how:
            high >= low && fits
              ? `${writeNumber(size)} MB at 15 cents for each, and at least one cent.`
              : 'None with the 35%.',
          value: high >= low && fits ? `− ${money(delivery)}` : money(0),
        },
        {
          title: 'Yours',
          how: 'For each one sold.',
          value: money(taken ? 0 : best),
        },
      ],
      page: {
        group: 'shows',
        person: 'novelist',
        layout: 'classic',
        sections: ['profile', 'product', 'links', 'form'],
        tagline: 'My book, straight from me',
        title: 'The ebook',
        body: 'Yours right after you pay, to read on anything',
        made: {
          price: money(price),
          button: 'Get the book',
          links: ['Read the first chapter', 'On Kindle', 'Get my letter'],
        },
      },
    };
  },
};
