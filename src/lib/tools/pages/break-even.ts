import type { ToolPage } from './types.ts';

export const breakEvenPage: ToolPage = {
  slug: 'break-even-calculator',
  group: 'fees',
  name: 'Break-even calculator',
  line: 'How many sales pay back what you spent.',
  sample: '$400 spent, sold at $25',
  art: {
    things: 'piggy bank',
    scene: 'still',
    paint: {
      bg: '#FFDF4F',
      surface: '#FFF6CC',
      text: '#1A1A1A',
      accent: '#7A3E00',
    },
  },
  title: 'Break-even calculator for a small business',
  description:
    'Type what you spent, your price and what each one costs you. See how many sales pay it back, how many weeks that takes and what a tenth more does.',
  lead: 'Type what you spent before the first sale, your price and what each one costs you. You get the number of sales that pays it all back, and about when.',
  how: {
    title: 'How it’s worked out',
    text: 'Each sale leaves something once the fees and the thing itself are paid. That amount goes against everything you spent at the start. When it’s all paid back, the next sale is the first one that’s really yours.',
  },
  guide: {
    before: 'You can also sell first and spend after.',
    path: '/blog/guides/pre-sell-a-digital-product',
    title: 'How to sell a product before it’s finished',
    after: 'shows how people do it.',
  },
  tips: {
    title: 'Before you spend it',
    items: [
      {
        title: 'Rent the machine for the first month',
        text: 'A borrowed oven or a day in a shared workshop tells you if people buy. The number above gets much smaller.',
      },
      {
        title: 'Look at the line with a tenth more',
        text: 'A slightly higher price can take away a good part of the sales you need, and few buyers notice it.',
      },
      {
        title: 'Write the date down',
        text: 'Put “paid back by June” on the wall. If it’s May and you’re at a third, change something then, not in September.',
      },
    ],
  },
  examples: {
    title: 'See a small start on a page',
    text: 'Two example pages built with Levuche. One thing to buy, what it costs, and a way to hear about the next batch.',
    pages: ['art/the-clay-room', 'art/glaze-and-gather'],
    all: { href: '/examples/art', label: 'See all photography and art pages' },
  },
  questions: {
    title: 'Questions about breaking even',
    items: [
      {
        question: 'What counts as spent before the first sale?',
        answer:
          'What you pay once: tools, the first photos, a stall, a license. Flour and boxes go into what each one costs, since you buy them again.',
      },
      {
        question: 'And rent, which I pay every month?',
        answer:
          'Put one month of rent in the first box. Then the answer is how many you have to sell each month before you earn anything.',
      },
      {
        question: 'I sell five different things. What do I type?',
        answer:
          'The price and the cost of the one you sell most. Or take one usual week, and divide the money in and the costs by the number of sales.',
      },
      {
        question: 'What if it takes two years?',
        answer:
          'That’s fine for an oven and too long for an idea. If it’s an idea, spend less at the start and see if it sells.',
      },
    ],
  },
  related: [
    'profit-margin-calculator',
    'handmade-price-calculator',
    'discount-calculator',
    'monthly-or-pay-once',
  ],
};
