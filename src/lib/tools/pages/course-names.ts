import type { ToolPage } from './types.ts';

export const courseNamesPage: ToolPage = {
  slug: 'course-name-ideas',
  group: 'words',
  name: 'Course name ideas',
  line: 'Ten names that say what people get.',
  sample: 'With a line to put under it',
  art: {
    things: 'open book',
    scene: 'color',
    paint: {
      bg: '#CDEFE0',
      surface: '#F5FFFA',
      text: '#0E2E22',
      accent: '#0C6B48',
    },
  },
  title: 'Course name generator: say what people get',
  description:
    'Type what you teach, what people have at the end, how long it takes and who it’s for. Get ten course names and a line to put under them. Free to copy.',
  lead: 'Say what you teach, what people have at the end and how long it takes. You get ten names for your course, and one line to put under it on the page.',
  how: {
    title: 'How the names are made',
    text: 'The first ones come from what people take home, because that’s what they pay for. Then come names with the time, with who it’s for, and a few with only the topic.',
  },
  guide: {
    before: 'You can sell the name before you film a minute.',
    path: '/blog/guides/pre-sell-a-digital-product',
    title: 'How to sell a product before it’s finished',
    after: 'shows how people test one.',
  },
  tips: {
    title: 'A name that sells the seat',
    items: [
      {
        title: 'Ask last year’s students',
        text: '“What did you tell your friends you were doing?” They won’t say your title. They’ll say something shorter and better.',
      },
      {
        title: 'Leave the level out of the big words',
        text: '“For beginners” helps. “Masterclass” and “Ultimate” are on everything now, so they say nothing.',
      },
      {
        title: 'One topic for each course',
        text: 'If the name needs “and”, you may have two courses. The second one can be for those who liked the first.',
      },
    ],
  },
  examples: {
    title: 'See a course on a page',
    text: 'Two example pages built with Levuche. The name, what you can do at the end, the price and a button.',
    pages: ['coaching/piano-for-grown-ups', 'coaching/spanish-with-sol'],
    all: {
      href: '/examples/coaching',
      label: 'See all coaching and teaching pages',
    },
  },
  questions: {
    title: 'Questions about course names',
    items: [
      {
        question: 'How long should it be?',
        answer:
          'Two to five words. The rest goes in the line under it. A long name gets cut off on a phone, and in every message where someone recommends you.',
      },
      {
        question: 'Should people find it in a search?',
        answer:
          'It helps to have the plain word in it: “sourdough”, “Spanish”, “guitar”. A clever name with none of those is found only by people who know it.',
      },
      {
        question: 'Is “in a weekend” allowed?',
        answer:
          'If it’s true for someone slow. If only the quick ones manage it, say “your first loaf” and leave the time out.',
      },
      {
        question: 'I have three courses. Should the names match?',
        answer:
          'It helps people see that they belong together. Keep one part the same: “Your First Loaf”, “Your First Rye”, “Your First Croissant”.',
      },
    ],
  },
  related: [
    'course-price-calculator',
    'workshop-price-calculator',
    'slogan-ideas',
    'launch-income-planner',
  ],
};
