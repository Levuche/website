import type { ToolPage } from './types.ts';

export const tattooPage: ToolPage = {
  slug: 'tattoo-price-calculator',
  group: 'prices',
  name: 'Tattoo price calculator',
  line: 'The price, the deposit and what you keep.',
  sample: 'Three hours, drawing included',
  art: {
    things: 'tattoo',
    scene: 'color',
    paint: {
      bg: '#E8E4DC',
      surface: '#FAF8F3',
      text: '#0D0D0D',
      accent: '#2B2B2B',
    },
  },
  title: 'Tattoo price calculator, with the deposit',
  description:
    'Work out a tattoo’s price from the hours, the deposit to ask for, and what you keep after the shop’s share. Free, with no account.',
  lead: 'Count the drawing as well as the needle time, set a deposit, and see what is left once the shop has its share.',
  how: {
    title: 'How the price is worked out',
    text: 'Hours times your price an hour, plus what you use up. If that comes to less than your smallest price, the smallest price wins, since setting up takes the same time for a tiny one.',
  },
  guide: {
    before: 'People ask for the price first and the date second.',
    path: '/blog/guides/stop-answering-how-much-in-your-dms',
    title: 'Stop answering “how much?” in your DMs',
    after: 'shows how to answer both on your page.',
  },
  tips: {
    title: 'What changes the price of a tattoo',
    items: [
      {
        title: 'Where it goes',
        text: 'Ribs, hands and necks take longer than a forearm, because the skin moves and people need breaks. Add the time, not a surprise at the end.',
      },
      {
        title: 'How many times you draw it',
        text: 'Say how many changes the price includes. One or two is common sense. After that, each new drawing is more of your time.',
      },
      {
        title: 'Covering an old one',
        text: 'A cover-up needs more ink, a bigger design and often a second visit. Work it out on its own rather than from your usual price.',
      },
    ],
  },
  examples: {
    title: 'See it on a tattoo artist’s page',
    text: 'Two example pages built with Levuche. The work comes first, and how to get a date is one press away.',
    pages: ['art/kavi-tattoo-art', 'art/inkwell-orchard'],
    all: { href: '/examples/art', label: 'See all art pages' },
  },
  questions: {
    title: 'Questions tattoo artists ask',
    items: [
      {
        question: 'How big should the deposit be?',
        answer:
          'Enough that someone turns up. A quarter of the price is a place to start. Say on your page whether they get it back, and how late they can change the date.',
      },
      {
        question: 'Should I charge for drawing?',
        answer:
          'Yes. It’s an hour you can’t spend tattooing. You can show it on its own line, or count it in as this page does.',
      },
      {
        question: 'I want a tattoo. Is this what I’ll pay?',
        answer:
          'It’s a fair guess once you know the artist’s price an hour. Only the artist can tell you how long yours takes, so send them the size, the place and a picture.',
      },
      {
        question: 'Can people book me through Levuche?',
        answer:
          'Your page shows what you offer, the price and a button that opens the place where you already take dates, such as your calendar or a message to you.',
      },
    ],
  },
  related: [
    'art-commission-price-calculator',
    'price-list-maker',
    'whatsapp-link-maker',
    'handmade-price-calculator',
    'monthly-or-pay-once',
  ],
};
