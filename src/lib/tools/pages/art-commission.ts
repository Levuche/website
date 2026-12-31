import { priceGuide, type ToolPage } from './types.ts';

export const artCommissionPage: ToolPage = {
  slug: 'art-commission-price-calculator',
  group: 'prices',
  name: 'Art commission price calculator',
  line: 'Three prices, from a sketch to a finished piece.',
  sample: 'Two characters, simple background',
  art: {
    things: 'easel',
    scene: 'still',
    paint: {
      bg: '#FFE1C2',
      surface: '#FFF9F2',
      text: '#27180F',
      accent: '#C23A4E',
    },
  },
  title: 'Art commission price calculator for artists',
  description:
    'Price a drawing or painting by your hours, the characters, the background and how the buyer will use it. You get three prices to show. Free.',
  lead: 'Start from the hours in one finished piece, and get a small price list: a sketch, flat color and the finished picture.',
  how: {
    title: 'How the prices are worked out',
    text: 'Your hours and materials are the base. More to draw adds to it, and so does a picture that will earn someone else money. The sketch and the flat color are the same picture, stopped earlier.',
  },
  guide: priceGuide('Three clear prices save you a long chat with each buyer.'),
  tips: {
    title: 'Before you say yes to a commission',
    items: [
      {
        title: 'Agree on the changes',
        text: 'Offer changes at the sketch, when they are quick. Say how many are included and what one more costs. After color, a new pose is a new picture.',
      },
      {
        title: 'Take some of it first',
        text: 'Half when you start and half before you send the full-size file is easy to explain. It also tells you who is serious.',
      },
      {
        title: 'Keep your best hours for full price',
        text: 'If your list of people waiting is longer than a month, your price is too low. Raise it for the next person, never for someone already waiting.',
      },
    ],
  },
  examples: {
    title: 'See it on an artist’s page',
    text: 'Two example pages built with Levuche. The pictures do the talking, and the prices are there when someone is ready.',
    pages: ['art/mira-sketches', 'art/ochre-and-ink'],
    all: { href: '/examples/art', label: 'See all art pages' },
  },
  questions: {
    title: 'Questions artists ask',
    items: [
      {
        question: 'Why does business use cost more?',
        answer:
          'A portrait on a wall is enjoyed once. A picture on a product or an ad helps someone sell for months. You are giving more, so ask for more, and write down what they may do with it.',
      },
      {
        question: 'I’m slow. Do I charge for all my hours?',
        answer:
          'Charge for the hours the piece needs from you at your usual speed. If you were learning a new brush that day, that part is yours.',
      },
      {
        question: 'Should I charge by the hour or by the piece?',
        answer:
          'Show a price for the piece. Buyers can say yes to a number they can see, and you still know the hours behind it.',
      },
      {
        question: 'Does Levuche keep what I type?',
        answer:
          'No. The sum is done on your own phone or computer. Your numbers are saved only if you keep the page.',
      },
    ],
  },
  related: [
    'tattoo-price-calculator',
    'handmade-price-calculator',
    'price-list-maker',
    'cake-price-calculator',
    'monthly-or-pay-once',
  ],
};
