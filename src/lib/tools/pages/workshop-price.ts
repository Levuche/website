import type { ToolPage } from './types.ts';

export const workshopPricePage: ToolPage = {
  slug: 'workshop-price-calculator',
  group: 'prices',
  name: 'Workshop price calculator',
  line: 'One seat, in a room that isn’t full.',
  sample: 'Three hours, seven of ten seats',
  art: {
    things: 'vase',
    scene: 'shelf',
    paint: {
      bg: '#D6B8A5',
      surface: '#FFF9F4',
      text: '#32170C',
      accent: '#8B3A18',
    },
  },
  title: 'Workshop price calculator: what to charge',
  description:
    'Type your hours, the room, the materials and how full it gets. Get a price for one seat, and how many people have to sign up before you go ahead. Free.',
  lead: 'Type the hours, the room and what each person uses up. You get a price for one seat that works when three chairs stay empty, and the number of people you need to go ahead.',
  how: {
    title: 'How it’s worked out',
    text: 'You and the room cost the same whether two people come or ten. So that part is shared by the ones who really come. The materials are for each person, and the fees go on last.',
  },
  guide: {
    before: 'You can sell the seats before you buy the clay.',
    path: '/blog/guides/pre-sell-a-digital-product',
    title: 'How to sell a product before it’s finished',
    after: 'shows how people do it.',
  },
  tips: {
    title: 'From people who teach',
    items: [
      {
        title: 'Write down the day you decide',
        text: '“If fewer than five sign up by Tuesday, I’ll call it off and pay you back.” That one line saves you an evening of messages.',
      },
      {
        title: 'Everyone takes something home',
        text: 'A bowl, a card, a loaf. It’s on their kitchen table the next day, and that’s how the next class fills up.',
      },
      {
        title: 'Sell two seats at once',
        text: 'Few people like to come alone. A price for two, a little under twice the one, fills the room faster than a discount.',
      },
    ],
  },
  examples: {
    title: 'See a class on a page',
    text: 'Two example pages built with Levuche. What you make, when, what it costs and a button to save a seat.',
    pages: ['local/studio-clayhouse', 'art/the-clay-room'],
    all: { href: '/examples/local', label: 'See all small business pages' },
  },
  questions: {
    title: 'Questions about class prices',
    items: [
      {
        question: 'How full should I say it gets?',
        answer:
          'Look at your last three. If this is the first one, say half. If the price works at half, a full room is a nice surprise.',
      },
      {
        question: 'Is an online class cheaper?',
        answer:
          'There’s no room to pay and no clay to buy, so put 0 in both. Your hours are the same, and people pay for those.',
      },
      {
        question: 'What if someone cancels?',
        answer:
          'Let them send a friend, always. Money back until a week before is fair, and after that the materials are bought.',
      },
      {
        question: 'Can I run it again for less work?',
        answer:
          'Yes, and that’s where it starts to pay. The second time, the hours around it drop to about half. Type that in and look again.',
      },
    ],
  },
  related: [
    'course-price-calculator',
    'tutoring-rate-calculator',
    'break-even-calculator',
    'booking-deposit-calculator',
  ],
};
