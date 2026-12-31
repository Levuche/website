import { priceGuide, type ToolPage } from './types.ts';

export const coachingPage: ToolPage = {
  slug: 'coaching-price-calculator',
  group: 'prices',
  name: 'Coaching price calculator',
  line: 'What one session has to cost for the month you want.',
  sample: 'Eight sessions a week',
  art: {
    things: 'chat',
    scene: 'still',
    paint: {
      bg: '#DCD6F7',
      surface: '#F8F6FF',
      text: '#221A45',
      accent: '#5B3CC4',
    },
  },
  title: 'Coaching pricing calculator, per session',
  description:
    'Start from the month you want to have and get a price for one coaching session and for a package. Weeks off and prep time are counted. Free.',
  lead: 'Start from the month you want, the sessions you can give and the weeks you’d like off. The price for one session comes out of that.',
  how: {
    title: 'How the price is worked out',
    text: 'A year has fewer paid weeks than it looks. So the sum takes your weeks off away first, and shares a whole year’s needs over the sessions that are left.',
  },
  guide: priceGuide('A price people can see brings the ones who can pay it.'),
  tips: {
    title: 'Before you tell someone the price',
    items: [
      {
        title: 'Sell the first step, not a year',
        text: 'One session with a clear end is easy to say yes to. Offer the package at the end of it, once they know how it feels.',
      },
      {
        title: 'Say what happens when they cancel',
        text: 'A line is enough: moved for free up to the day before, paid in full after that. Say it when they book, not on the day.',
      },
      {
        title: 'Give the free call a short name and an end',
        text: 'Call it a 15 minute hello. If it runs to an hour, that was the session, and nobody paid for it.',
      },
    ],
  },
  examples: {
    title: 'See it on a coach’s page',
    text: 'Two example pages built with Levuche. One session, its price and a way to book it, before anything else.',
    pages: ['coaching/clearwater-coaching', 'coaching/leadership-lab'],
    all: { href: '/examples/coaching', label: 'See all coaching pages' },
  },
  questions: {
    title: 'Questions coaches ask',
    items: [
      {
        question: 'The price feels too high. What now?',
        answer:
          'Change what goes in, not what comes out. More sessions a week, fewer costs or a smaller month all bring it down, and you can see by how much. Or teach a small group, where each person pays less.',
      },
      {
        question: 'Do I count the sessions I have or the ones I want?',
        answer:
          'The ones you can give in a usual week without getting tired. While you’re still filling them, the line under the answer shows what half of them bring in.',
      },
      {
        question: 'Should a package cost less?',
        answer:
          'A little is fair, because you know they’ll come back and you don’t have to find someone new. Ten percent is a normal place to start. Type 0 if you’d rather not.',
      },
      {
        question: 'Is tax in here?',
        answer:
          'No. Tax depends on where you live, so type what you want to earn before it. Ask someone who does taxes near you how much to put aside.',
      },
    ],
  },
  related: [
    'price-list-maker',
    'digital-product-price-finder',
    'link-in-bio-page-maker',
    'photo-session-price-calculator',
  ],
};
