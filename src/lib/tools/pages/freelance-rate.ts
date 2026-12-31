import { priceGuide, type ToolPage } from './types.ts';

export const freelanceRatePage: ToolPage = {
  slug: 'freelance-rate-calculator',
  group: 'prices',
  name: 'Freelance hourly rate calculator',
  line: 'An hour that pays for the unpaid ones.',
  sample: 'A 35 hour week, 60% paid',
  art: {
    things: 'laptop',
    scene: 'still',
    paint: {
      bg: '#D9F2E3',
      surface: '#F6FDF9',
      text: '#0F2E20',
      accent: '#17704A',
    },
  },
  title: 'Freelance hourly rate calculator with days off',
  description:
    'Get an hourly rate from the income you want, your costs, your weeks off and the hours clients really pay for. Day and project prices too. Free.',
  lead: 'Start from the month you want. Weeks off and unpaid hours come out first, so the rate still works in a week full of emails.',
  how: {
    title: 'How the rate is worked out',
    text: 'A job pays you for the hour you spend looking for a file. Clients don’t. So a whole year’s needs are shared over the hours somebody pays for, and not over all the hours you work.',
  },
  guide: priceGuide('Clients ask what you cost before they ask what you do.'),
  tips: {
    title: 'What people learn in the first year',
    items: [
      {
        title: 'Quote the project, know the hour',
        text: 'Clients like one number. Work it out from your hours, and don’t show the sum, or you’ll talk about hours and not about the work.',
      },
      {
        title: 'Raise it for the next client',
        text: 'It’s hard to ask an old one for more and easy to tell a new one. When three in a row say yes at once, it’s too low.',
      },
      {
        title: 'Ask for half before you start',
        text: 'It pays for the first weeks, and the ones who would never have paid leave then.',
      },
    ],
  },
  examples: {
    title: 'See prices on a freelancer’s page',
    text: 'Two example pages built with Levuche. What they do, what it costs and how to start.',
    pages: ['art/bold-type-studio', 'art/paper-comet'],
    all: { href: '/examples/art', label: 'See all photography and art pages' },
  },
  questions: {
    title: 'Questions freelancers ask',
    items: [
      {
        question: 'Is 60 percent paid really normal?',
        answer:
          'It’s a place to start. Write down one usual week, hour by hour, and use your own number. In the first months it’s often lower.',
      },
      {
        question: 'The rate is higher than others ask. What now?',
        answer:
          'They may have left out holidays, costs or unpaid hours, and find out in December. If you can’t ask for it yet, lower the month or raise the paid share, and see what has to be true.',
      },
      {
        question: 'Should I ask for more when it’s urgent?',
        answer:
          'Yes. A job that has to be done tonight moves someone else’s. A quarter or a half on top is usual, and you say so before you start.',
      },
      {
        question: 'Is tax in here?',
        answer:
          'No. Type what you want to earn before tax. How much to put aside depends on where you live, so ask someone who does taxes there.',
      },
    ],
  },
  related: [
    'coaching-price-calculator',
    'course-price-calculator',
    'photo-session-price-calculator',
    'price-list-maker',
  ],
};
