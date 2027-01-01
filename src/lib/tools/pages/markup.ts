import type { ToolPage } from './types.ts';

export const markupPage: ToolPage = {
  slug: 'markup-calculator',
  group: 'fees',
  name: 'Markup calculator',
  line: 'From what you paid to what you ask.',
  sample: 'A mug that cost $6, 120% on top',
  art: {
    things: 'cup+price tag',
    scene: 'still',
    paint: {
      bg: '#F6C945',
      surface: '#FFF6D8',
      text: '#3B1D00',
      accent: '#A8350B',
    },
  },
  title: 'Markup calculator: from cost to price',
  description:
    'Type what you paid and your markup. Get the price, the margin it equals, tax on top, a rounder price and what a whole box of them leaves you. Free.',
  lead: 'Type what you paid for one and how much you add. You get the price to put on it, the margin that makes, and what’s left once the whole box is sold.',
  how: {
    title: 'How it’s worked out',
    text: 'Markup is a share of what you paid, added on top. At 100% the price is twice the cost. Tax comes after that, because it isn’t yours: you collect it and pass it on.',
  },
  guide: {
    before: 'A price is easier to say out loud when it’s written down.',
    path: '/blog/guides/stop-answering-how-much-in-your-dms',
    title: 'Stop answering “how much?” in your DMs',
    after: 'shows where to put yours.',
  },
  tips: {
    title: 'What shopkeepers do',
    items: [
      {
        title: 'Not the same on everything',
        text: 'People know what a pint of milk costs, and not what a brass hook does. Add less to what they compare and more to what they don’t.',
      },
      {
        title: 'Count the ones that break',
        text: 'If two mugs in a box of 24 arrive chipped, the other 22 have to pay for them. Put that in what each one cost you.',
      },
      {
        title: 'Leave room for a sale',
        text: 'If you’ll take 20% off in January, the price in November has to stand it. Try the sale price here before you print the tag.',
      },
    ],
  },
  examples: {
    title: 'See prices on a page',
    text: 'Two example pages built with Levuche. Things on a shelf, each with its price and a button.',
    pages: ['beauty/thrift-and-tailor', 'local/green-basket-grocer'],
    all: { href: '/examples/local', label: 'See all small business pages' },
  },
  questions: {
    title: 'Questions about markup',
    items: [
      {
        question: 'What’s the difference between markup and margin?',
        answer:
          'Markup is a share of the cost, margin a share of the price. Buy for $10, sell for $20: the markup is 100% and the margin is 50%.',
      },
      {
        question: 'What is a usual markup?',
        answer:
          'It depends on what you sell. Many small shops double what they paid, food takes less and jewelry more. Start from what your month costs, not from what others do.',
      },
      {
        question: 'Do I add tax before or after?',
        answer:
          'After. The markup is yours and the tax isn’t. In some countries the price on the tag has to have the tax in it already.',
      },
      {
        question: 'I make things and don’t buy them. Does this work?',
        answer:
          'For the materials, yes, but it leaves out your hours. The handmade price calculator has a box for those.',
      },
    ],
  },
  related: [
    'profit-margin-calculator',
    'handmade-price-calculator',
    'discount-calculator',
    'break-even-calculator',
  ],
};
