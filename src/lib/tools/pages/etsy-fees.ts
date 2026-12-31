import type { ToolPage } from './types.ts';

export const etsyFeesPage: ToolPage = {
  slug: 'etsy-fee-calculator',
  group: 'fees',
  name: 'Etsy fee calculator',
  line: 'What’s left of one sale after each fee.',
  sample: 'An item at your price',
  art: {
    things: 'parcel+receipt',
    scene: 'still',
    paint: {
      bg: '#F6D9D5',
      surface: '#FFF4F1',
      text: '#3B1420',
      accent: '#A3243B',
    },
  },
  title: 'Etsy fee calculator: what you keep per sale',
  description:
    'Type your price, shipping and costs, and see each Etsy fee on its own line, what you keep, and what’s left after your costs. Free, no account.',
  lead: 'Type one sale and see each fee on its own line, what you keep, and what’s left once you’ve paid for materials and postage.',
  how: {
    title: 'How the fees add up',
    text: 'Each fee is worked out on the price and the shipping together, then taken off. These lines use the numbers you typed above.',
  },
  guide: {
    before: 'Fees are only half of it: the price has to pay for your time too.',
    path: '/tools/handmade-price-calculator',
    title: 'Work out a handmade price',
    after: 'from your materials and your hours.',
  },
  tips: {
    title: 'What sellers often miss',
    items: [
      {
        title: 'Shipping has fees on it, too',
        text: 'The share is taken from what the buyer pays in all. If you charge exactly what the post office does, you lose a little on each parcel, so add a bit.',
      },
      {
        title: 'Listings run out',
        text: 'You pay for the listing whether it sells or not, and again when it’s renewed. Ten things that sit for a year cost more than one that sells.',
      },
      {
        title: 'Ads can be the largest fee',
        text: 'You pay for an ad only when it brought the buyer. Check in your shop’s settings whether you can turn them off, and put that fee into your price if you can’t.',
      },
    ],
  },
  examples: {
    title: 'See a maker’s own page',
    text: 'Two example pages built with Levuche. Many makers keep their shop and add a page of their own for the people who follow them.',
    pages: ['art/glaze-and-gather', 'art/paper-moon-prints'],
    all: { href: '/examples/art', label: 'See all art pages' },
  },
  questions: {
    title: 'Questions Etsy sellers ask',
    items: [
      {
        question: 'Why doesn’t this match my payment account?',
        answer:
          'Your account also shows sales tax, tax on the fees, and the cost of changing currency when a buyer pays in another one. Those depend on the buyer and on your country, so they aren’t counted here.',
      },
      {
        question: 'Should I put the fees in my price?',
        answer:
          'Yes. Buyers see one price, so it has to hold everything. The [handmade price calculator](/tools/handmade-price-calculator) adds them for you.',
      },
      {
        question: 'Is it cheaper to sell on my own page?',
        answer:
          'Often, but nobody finds a new page by itself. A marketplace brings buyers who are searching. A page of your own suits the people who already follow you. [See the two side by side](/tools/selling-fees-compared).',
      },
      {
        question: 'Is this made by Etsy?',
        answer:
          'No. Etsy is a trademark of Etsy, Inc. Levuche isn’t connected with Etsy, and Etsy hasn’t checked this page.',
      },
    ],
  },
  related: [
    'selling-fees-compared',
    'handmade-price-calculator',
    'cake-price-calculator',
    'monthly-or-pay-once',
  ],
};
