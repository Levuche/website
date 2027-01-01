import type { ToolPage } from './types.ts';

export const eventPagePage: ToolPage = {
  slug: 'event-page-maker',
  group: 'pages',
  name: 'Event page maker',
  line: 'When, where, how much, on one page.',
  sample: 'With an invitation to send',
  art: {
    things: 'ticket+calendar',
    scene: 'still',
    paint: {
      bg: '#1F2D3D',
      surface: '#2D3F54',
      text: '#FBF3E4',
      accent: '#E9A23B',
    },
  },
  title: 'Event page maker for small events',
  description:
    'Type what it is, the day, the place, the price and the seats. Get a page for your event, an invitation to send and a reminder for the day before. Free to build.',
  lead: 'Type what it is, when, where and what a ticket costs. You get your event on a page, an invitation to send in a message, and a reminder for the day before.',
  how: {
    title: 'What goes where',
    text: 'The day and the title on top, then the place, the price and one button, then what people should know. It’s in the order in which people decide: can I, how much, and only then what’s it like.',
  },
  guide: {
    before: 'Tickets can go before the poster is printed.',
    path: '/blog/guides/pre-sell-a-digital-product',
    title: 'How to sell a product before it’s finished',
    after: 'works for an evening, too.',
  },
  tips: {
    title: 'So the chairs are taken',
    items: [
      {
        title: 'Ask ten people by name',
        text: 'A post reaches many who might. A message that says “I’d love you to be there” brings most of them, and they bring friends.',
      },
      {
        title: 'Say what it’s like inside',
        text: '“Forty chairs, one lamp, tea in real cups.” People who come alone want to know what they’re walking into.',
      },
      {
        title: 'A few more tickets than chairs',
        text: 'If it’s free, some won’t come. If it’s paid, nearly all will. Plan the chairs with that in mind.',
      },
    ],
  },
  examples: {
    title: 'See pages with dates',
    text: 'Two example pages built with Levuche. What’s on, when, and how to get in.',
    pages: ['music/brass-republic', 'local/board-game-cafe'],
    all: { href: '/examples/music', label: 'See all music pages' },
  },
  questions: {
    title: 'Questions about an event page',
    items: [
      {
        question: 'Can people book on it?',
        answer:
          'Yes, once you’ve kept the page and set the button up: to a payment, to a form or to a message to you. The page you see here is the start of that.',
      },
      {
        question: 'Isn’t a post enough?',
        answer:
          'A post is gone in two days, and people ask for the address again. A page stays, and you can change the hour on it without posting “correction”.',
      },
      {
        question: 'What if it’s canceled?',
        answer:
          'Say it on the page first, in the first line, then write to those who booked. Whoever finds an old link then sees it too.',
      },
      {
        question: 'How early should it be up?',
        answer:
          'Three to four weeks for a small evening, longer for a weekend. Earlier than that people like it and forget it.',
      },
    ],
  },
  related: [
    'add-to-calendar-link-maker',
    'workshop-price-calculator',
    'gig-price-calculator',
    'coming-soon-page-maker',
  ],
};
