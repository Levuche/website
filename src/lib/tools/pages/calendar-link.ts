import type { ToolPage } from './types.ts';

export const calendarLinkPage: ToolPage = {
  slug: 'add-to-calendar-link-maker',
  group: 'pages',
  name: 'Add to calendar link maker',
  line: 'One press, and your date is in there.',
  sample: 'For a market, a class or a call',
  art: {
    things: 'calendar',
    scene: 'rays',
    paint: {
      bg: '#FFC300',
      surface: '#FFF9DB',
      text: '#30012E',
      accent: '#B5179E',
    },
  },
  title: 'Add to calendar link generator, with a file',
  description:
    'Type your event and get a Google Calendar link and an .ics file for every other calendar, with the place and a note in it. Right in any time zone. Free.',
  lead: 'Type what it is, the day and the hour. You get a link that opens the date in Google Calendar, a file for every other calendar, and a code to print on the poster.',
  how: {
    title: 'How the time is kept',
    text: 'If you meet in person, it’s the hour on the clock there, wherever someone is when they save it. If it’s online, pick your city and each person sees their own hour.',
  },
  guide: {
    before: 'A date is easier to sell when it’s on a page.',
    path: '/blog/guides/pre-sell-a-digital-product',
    title: 'How to sell a product before it’s finished',
    after: 'works for seats, too.',
  },
  tips: {
    title: 'So that people turn up',
    items: [
      {
        title: 'Name it for their calendar, not yours',
        text: '“Pottery with Asha” means something on a busy Saturday. “Workshop 3” doesn’t.',
      },
      {
        title: 'Doors, or start?',
        text: 'Put in the hour things begin and write “doors from half past nine” in the note. Then nobody walks in halfway.',
      },
      {
        title: 'Make it end on time',
        text: 'A calendar with an end tells people when to order the taxi. Leave it out and they guess, and leave early.',
      },
    ],
  },
  examples: {
    title: 'See dates on a page',
    text: 'Two example pages built with Levuche. What’s next, when, where and a button to save it.',
    pages: ['music/the-basement-tapes', 'local/the-yoga-loft'],
    all: { href: '/examples/music', label: 'See all music pages' },
  },
  questions: {
    title: 'Questions about calendar links',
    items: [
      {
        question: 'Which calendars does the file work with?',
        answer:
          'Apple’s, Outlook and nearly every other one, and Google’s on a computer. On a phone, sending it as an attachment works better than a download.',
      },
      {
        question: 'Can it repeat every week?',
        answer:
          'Not here. Make one for the next date. A class that repeats is better with one link a month, since a holiday always gets in the way.',
      },
      {
        question: 'If I change the date, does it change for them?',
        answer:
          'No. What’s saved is theirs. Send a new link and say that the old one is off.',
      },
      {
        question: 'Can I see who saved it?',
        answer:
          'No, and nobody can. If you need to know who’s coming, ask them to book or to sign up.',
      },
    ],
  },
  related: [
    'workshop-price-calculator',
    'link-qr-code-maker',
    'booking-deposit-calculator',
    'email-link-maker',
  ],
};
