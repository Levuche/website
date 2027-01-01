import type { ToolPage } from './types.ts';

export const discountPage: ToolPage = {
  slug: 'discount-calculator',
  group: 'fees',
  name: 'Discount calculator',
  line: 'The sale price, and what it costs you to give it.',
  sample: '25% off $60',
  art: {
    things: 'price tag',
    scene: 'still',
    paint: {
      bg: '#FFD0C2',
      surface: '#FFF6F2',
      text: '#3A0F08',
      accent: '#A3260C',
    },
  },
  title: 'Discount calculator: sale price and what’s left',
  description:
    'Type a price and a percent off to get the sale price, with a second code on top if you like. See what you still earn and how many more you’d have to sell.',
  lead: 'Type the price and the percent off. You get the sale price, and the thing most calculators leave out: how many more you have to sell to earn the same.',
  how: {
    title: 'How it’s worked out',
    text: 'The discount comes off the price, and a code comes off what’s left of it. Then your cost comes off both prices, before and now. The one divided by the other says how many you have to sell for every ten you sold.',
  },
  guide: {
    before: 'A discount isn’t the only way to get a yes.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'and see if something else is in the way.',
  },
  tips: {
    title: 'Sales that don’t hurt',
    items: [
      {
        title: 'Say why, and until when',
        text: '“Last year’s colors, until Sunday” makes sense to people. A sale that never ends is just your price.',
      },
      {
        title: 'The old price has to be a real one',
        text: 'Many countries have a rule about it: you must have sold it at that price before. Check yours before you write “was”.',
      },
      {
        title: 'Give something in place of percent',
        text: 'A free card or a second one at half price costs you what it costs you, not a quarter of every sale.',
      },
    ],
  },
  examples: {
    title: 'See what an offer looks like',
    text: 'Two example pages built with Levuche. What’s on offer comes first, and the price is beside it.',
    pages: ['beauty/thrift-and-tailor', 'beauty/petal-perfumery'],
    all: { href: '/examples/beauty', label: 'See all beauty pages' },
  },
  questions: {
    title: 'Questions about discounts',
    items: [
      {
        question: 'How do I take 25% off in my head?',
        answer:
          'Halve the price twice, and take that off. $60 is $30, then $15, so it’s $45. For 10%, move the point one place: $6 off.',
      },
      {
        question: 'Why isn’t 20% and then 10% the same as 30%?',
        answer:
          'The second one comes off the lower price. On $100 it’s $20 and then $8, so 28% in all.',
      },
      {
        question: 'How much off is enough for people to notice?',
        answer:
          'There’s no fixed number. On small things people see the money, so “$5 off” works better than 10%. On dear ones it’s the other way round.',
      },
      {
        question: 'Should I have a sale at all?',
        answer:
          'For stock that has to go, yes. If you do it each month, people learn to wait, and the full price stops selling.',
      },
    ],
  },
  related: [
    'profit-margin-calculator',
    'break-even-calculator',
    'price-list-maker',
    'handmade-price-calculator',
  ],
};
