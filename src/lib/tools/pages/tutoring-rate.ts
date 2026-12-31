import { priceGuide, type ToolPage } from './types.ts';

export const tutoringRatePage: ToolPage = {
  slug: 'tutoring-rate-calculator',
  group: 'prices',
  name: 'Tutoring rate calculator',
  line: 'A lesson’s price, with the bus ride in it.',
  sample: 'One hour, with 40 minutes around it',
  art: {
    things: 'pencil',
    scene: 'still',
    paint: {
      bg: '#FFE98A',
      surface: '#FFFBE3',
      text: '#1B2340',
      accent: '#2446C8',
    },
  },
  title: 'Tutoring rate calculator: what to charge',
  description:
    'Work out what to charge for a lesson: the hour itself, preparing, travel and the ones they cancel. With a half lesson and a small group. Free.',
  lead: 'Type how long the lesson is and what goes around it: preparing, marking, the way there. You get a price for one lesson, a short one and a small group.',
  how: {
    title: 'How the price is worked out',
    text: 'An hour of teaching is rarely an hour of your day. All of the minutes are paid at your own rate, then the copies are added, and the lessons that do happen pay for the ones that don’t.',
  },
  guide: priceGuide('Parents ask one thing first, and it isn’t your method.'),
  tips: {
    title: 'What tutors tell each other',
    items: [
      {
        title: 'Settle what happens when they cancel',
        text: 'Say it before the first lesson: a day’s notice, or the lesson is paid. It feels strict once and saves a talk every month.',
      },
      {
        title: 'Sell a month, not an hour',
        text: 'Four lessons paid at the start keep their place in your week, and the student comes even when there’s football.',
      },
      {
        title: 'Charge more in May',
        text: 'Before exams everyone calls at once. Keep your price for the ones who’ve been there since autumn, and tell new ones the new one.',
      },
    ],
  },
  examples: {
    title: 'See lessons on a page',
    text: 'Two example pages built with Levuche. What you teach, what a lesson costs and how to ask for one.',
    pages: ['coaching/maths-made-kind', 'coaching/spanish-with-sol'],
    all: { href: '/examples/coaching', label: 'See all coaching pages' },
  },
  questions: {
    title: 'Questions about what to charge',
    items: [
      {
        question: 'What do other tutors ask?',
        answer:
          'It changes with the town, the subject and the grade. Look at three people near you who teach the same thing, and use this to see whether you could live on it.',
      },
      {
        question: 'Should online lessons cost less?',
        answer:
          'Put 0 for the way there and see. You save the travel, and you usually prepare a little more, so it’s less but not half.',
      },
      {
        question: 'Can I ask for more as a student myself?',
        answer:
          'Ask for what the hour is worth to them. If a grade goes up, nobody minds that you’re in your second year.',
      },
      {
        question: 'How does the group price work?',
        answer:
          'A group is about a quarter more work than one student. That whole amount is shared, so each pays less and you earn more.',
      },
    ],
  },
  related: [
    'coaching-price-calculator',
    'course-price-calculator',
    'freelance-rate-calculator',
    'price-list-maker',
  ],
};
