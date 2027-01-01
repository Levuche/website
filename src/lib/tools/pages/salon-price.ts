import type { ToolPage } from './types.ts';

export const salonPricePage: ToolPage = {
  slug: 'salon-price-calculator',
  group: 'prices',
  name: 'Salon price calculator',
  line: 'Time, products, rent and a bit on top.',
  sample: 'A gel manicure, 60 min',
  art: {
    things: 'nail polish',
    scene: 'rays',
    paint: {
      bg: '#C9F2E7',
      surface: '#FFFFFF',
      text: '#0B2B2B',
      accent: '#B0186B',
    },
  },
  title: 'Salon price calculator for hair, nails, lashes',
  description:
    'Type the minutes, your pay, the products and the rent. Get a price for one service, what each part of it pays for, and what a no-show costs you. Free.',
  lead: 'Type how long one service takes, what it uses up and what your room costs a month. You get a price that pays for all of it, and you see where each part goes.',
  how: {
    title: 'How it’s worked out',
    text: 'Your minutes count from the hello to the clean chair. The rent is shared by everyone you see in a month. Then a little profit goes on top, for the lamp that breaks and the week it rains.',
  },
  guide: {
    before: 'The next question will be “how much?”',
    path: '/blog/guides/stop-answering-how-much-in-your-dms',
    title: 'Stop answering “how much?” in your DMs',
    after: 'shows where to put your prices.',
  },
  tips: {
    title: 'From behind the chair',
    items: [
      {
        title: 'Time yourself for a week',
        text: 'Most people think a set takes an hour. The clock says 75 minutes, and those 15 are where the money goes.',
      },
      {
        title: 'Price the long hair apart',
        text: 'Twice the hair is twice the color and an extra half hour. Say it on the list, so it isn’t a surprise in the chair.',
      },
      {
        title: 'Ask for part of it up front',
        text: 'An empty hour on Saturday costs more than the products. A small deposit is enough to make people call when they can’t come.',
      },
    ],
  },
  examples: {
    title: 'See a salon’s page',
    text: 'Two example pages built with Levuche. The services, what they cost and a time to pick.',
    pages: ['beauty/nail-theory', 'beauty/brow-bar-bella'],
    all: {
      href: '/examples/beauty',
      label: 'See all beauty and fashion pages',
    },
  },
  questions: {
    title: 'Questions about salon prices',
    items: [
      {
        question: 'I rent a chair. What do I put for rent?',
        answer:
          'What you pay for the chair in a month. If you pay by the day, multiply it by the days you’re there. If the salon takes a share, add that to the products.',
      },
      {
        question: 'I work from home. Is the rent 0?',
        answer:
          'Not quite. Power, hot water, towels and the table all cost something. Even a small amount keeps the price honest if you move into a room later.',
      },
      {
        question: 'How do I raise my prices?',
        answer:
          'Tell people a month ahead, in one sentence, with the day. Most stay. Those who leave free up the hours for people who pay the new price.',
      },
      {
        question: 'Should tips be in it?',
        answer:
          'No. A price that only works with a tip is too low. A tip is for you, on top.',
      },
    ],
  },
  related: [
    'price-list-maker',
    'tattoo-price-calculator',
    'whatsapp-link-maker',
    'google-review-link-generator',
  ],
};
