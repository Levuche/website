import type { ToolPage } from './types.ts';

export const profitMarginPage: ToolPage = {
  slug: 'profit-margin-calculator',
  group: 'fees',
  name: 'Profit margin calculator',
  line: 'What’s yours of a price, and the price for more.',
  sample: 'Costs $9, sells for $24',
  art: {
    things: 'parcel',
    scene: 'still',
    paint: {
      bg: '#CFE3FF',
      surface: '#F4F9FF',
      text: '#0B1B3B',
      accent: '#0057D9',
    },
  },
  title: 'Profit margin calculator with fees and markup',
  description:
    'Type a price and what the thing costs you. See your margin, your markup and what is left after fees, and the price for the margin you want. Free.',
  lead: 'Type your price and what the thing costs you. You see what’s left after the fees, as money and as a share, and the price you’d need for a better one.',
  how: {
    title: 'How it’s worked out',
    text: 'What’s left of the price after the cost and the fees, divided by the price. For the margin you want, it goes the other way: the cost is divided by the part of the price that’s still free.',
  },
  guide: {
    before: 'A good margin on something nobody understands is still nothing.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'before you put the price up.',
  },
  tips: {
    title: 'What shop owners get wrong once',
    items: [
      {
        title: 'Forget the box',
        text: 'Tape, tissue, a label and a card add up to a dollar or two. On a $12 thing that’s a tenth of the price.',
      },
      {
        title: 'Add 50% and call it a 50% margin',
        text: 'Something that costs $10 and sells for $15 has a margin of 33%. For a margin of 50% it has to sell for $20.',
      },
      {
        title: 'Look at the share and not the money',
        text: 'Eighty percent of $5 won’t pay for the trip to the post office. Look at what one sale leaves, too.',
      },
    ],
  },
  examples: {
    title: 'See prices on a shop’s page',
    text: 'Two example pages built with Levuche. A few things, each with its price, and one button.',
    pages: ['local/kettle-and-kerb', 'art/thread-and-hoop'],
    all: { href: '/examples/local', label: 'See all small business pages' },
  },
  questions: {
    title: 'Questions about margin',
    items: [
      {
        question: 'What is a good margin?',
        answer:
          'It depends on what you sell. A file you made once keeps nearly all of its price, and food keeps little. The one that matters pays your rent and your hours at the number you really sell.',
      },
      {
        question: 'Margin or markup: which one do I use?',
        answer:
          'Use markup to set a price from a cost, and margin to see what you keep. Shops and banks usually mean margin when they say a percentage.',
      },
      {
        question: 'Is my own time in the cost?',
        answer:
          'Only if you put it there. For something you make by hand, add your hours, or the margin looks better than your week does.',
      },
      {
        question: 'Do I put the price in with tax?',
        answer:
          'Without. If your price has sales tax or VAT in it, take that off first, because it was never yours.',
      },
    ],
  },
  related: [
    'discount-calculator',
    'break-even-calculator',
    'handmade-price-calculator',
    'selling-fees-compared',
  ],
};
