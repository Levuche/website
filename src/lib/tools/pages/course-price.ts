import type { ToolPage } from './types.ts';

export const coursePricePage: ToolPage = {
  slug: 'course-price-calculator',
  group: 'prices',
  name: 'Course price calculator',
  line: 'A price that pays for making it.',
  sample: '40 hours to make, 60 people',
  art: {
    things: 'open book',
    scene: 'still',
    paint: {
      bg: '#CDEFE0',
      surface: '#F5FFFA',
      text: '#0E2E22',
      accent: '#0C6B48',
    },
  },
  title: 'Course price calculator for online teachers',
  description:
    'Work out what to charge for an online course from the hours it takes, the people you expect and the help you give. See when it pays for itself. Free.',
  lead: 'Type how long the course takes to make and how many people you expect. You get the least it should cost, and the sale at which it has paid for itself.',
  how: {
    title: 'How the price is worked out',
    text: 'Making a course is work you do once, so everyone who joins pays a share of it. Helping people is work you do each time. The two are added up, then the fees on a sale.',
  },
  guide: {
    before: 'You can sell it before you make it.',
    path: '/blog/guides/pre-sell-a-digital-product',
    title: 'How to sell a product before it’s finished',
    after: 'tells you whether people want it.',
  },
  tips: {
    title: 'What decides if it sells',
    items: [
      {
        title: 'Promise one thing they can do after',
        text: '“You’ll photograph your own products” sells. “Eight hours of video” is a reason not to start.',
      },
      {
        title: 'Shorter is worth more',
        text: 'People pay to get there sooner. Cutting two hours out of a course is a reason to keep the price, not to lower it.',
      },
      {
        title: 'Let the first ten in for less',
        text: 'And say why: they tell you what was unclear. Ask each for one line you can put on the page.',
      },
    ],
  },
  examples: {
    title: 'See a course on a page',
    text: 'Two example pages built with Levuche. What you can do afterward, the price, and one button.',
    pages: ['coaching/leadership-lab', 'digital/spreadsheet-sensei'],
    all: { href: '/examples/coaching', label: 'See all coaching pages' },
  },
  questions: {
    title: 'Questions about pricing a course',
    items: [
      {
        question: 'How do I guess how many will join?',
        answer:
          'Look at who already listens. If 500 people open your emails, five to ten buyers is a hopeful but fair guess. Then halve it and see if the price still works.',
      },
      {
        question: 'Should there be a cheaper version?',
        answer:
          'One is enough to start with. A second one, with a call or a look at their work, can cost two or three times as much, because your time is in it.',
      },
      {
        question: 'Do I count the hours if I enjoy them?',
        answer:
          'Yes. If it only works when your time is free, you’ll stop answering questions by the third month.',
      },
      {
        question: 'What about refunds?',
        answer:
          'Plan for a few. If you give people two weeks to change their mind, leave out one or two of the people you expect.',
      },
    ],
  },
  related: [
    'digital-product-price-finder',
    'freelance-rate-calculator',
    'coaching-price-calculator',
    'selling-fees-compared',
  ],
};
