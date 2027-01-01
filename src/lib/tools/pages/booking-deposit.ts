import type { ToolPage } from './types.ts';

export const bookingDepositPage: ToolPage = {
  slug: 'booking-deposit-calculator',
  group: 'prices',
  name: 'Booking deposit calculator',
  line: 'How much to ask for up front.',
  sample: 'A $300 day, $45 bought ahead',
  art: {
    things: 'calendar+heart',
    scene: 'still',
    paint: {
      bg: '#F7DAD9',
      surface: '#FFFFFF',
      text: '#3A1A24',
      accent: '#A33B53',
    },
  },
  title: 'Booking deposit calculator for small businesses',
  description:
    'Type your price, what you buy ahead and how often you fill a late cancel. Get a fair deposit, what’s left to pay, and a message to send with it. Free.',
  lead: 'Type the whole price, what you buy ahead and how often someone else takes a day that was canceled. You get a deposit that covers it, and a message that says why.',
  how: {
    title: 'How it’s worked out',
    text: 'What you’ve bought is gone when someone cancels, so that’s in it. Then comes a part of your pay for the day, for the times you can’t fill it. It’s an amount you can explain, not one you made up.',
  },
  guide: {
    before: 'Put the deposit beside the price, not in a message afterwards.',
    path: '/blog/guides/stop-answering-how-much-in-your-dms',
    title: 'Stop answering “how much?” in your DMs',
    after: 'shows how.',
  },
  tips: {
    title: 'So that nobody argues',
    items: [
      {
        title: 'Say it before they say yes',
        text: 'A deposit that comes up after the booking feels like a trick. In the first message, it’s just how you work.',
      },
      {
        title: 'Move the date for free, once',
        text: 'Someone with a sick child will remember that you were kind. You’ll have the money and the booking.',
      },
      {
        title: 'No deposit, no date',
        text: 'Hold a day for someone who “will send it on Friday” and on Friday you’ll have said no to someone who’d have paid.',
      },
    ],
  },
  examples: {
    title: 'See a booking on a page',
    text: 'Two example pages built with Levuche. What people book, what it costs and what keeps their date.',
    pages: ['beauty/bridal-by-noor', 'art/golden-hour-studio'],
    all: {
      href: '/examples/beauty',
      label: 'See all beauty and fashion pages',
    },
  },
  questions: {
    title: 'Questions about deposits',
    items: [
      {
        question: 'What is a usual deposit?',
        answer:
          'Between a fifth and a half of the price, for most work. More if you buy a lot ahead or keep a whole day free, less for an hour that’s easy to fill.',
      },
      {
        question: 'May I keep it when they cancel?',
        answer:
          'In many places yes, if they knew before they paid and the amount is close to what you lose. Rules differ from country to country, so look yours up once.',
      },
      {
        question: 'What if I have to cancel?',
        answer:
          'Then they get all of it back the same day, and your help to find someone else. Write that on the page too. It makes the other rule easier to accept.',
      },
      {
        question: 'Do I need it for small things?',
        answer:
          'For a $20 trim, a reminder the day before does more. Ask for a deposit when an empty slot hurts, such as a Saturday, a long session or a wedding.',
      },
    ],
  },
  related: [
    'tattoo-price-calculator',
    'photo-session-price-calculator',
    'salon-price-calculator',
    'faq-writer',
  ],
};
