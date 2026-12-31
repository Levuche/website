import type { ToolPage } from './types.ts';

export const comingSoonPage: ToolPage = {
  slug: 'coming-soon-page-maker',
  group: 'pages',
  name: 'Coming soon page maker',
  line: 'A page before there’s anything to buy.',
  sample: 'With three messages to send',
  art: {
    things: 'sunrise',
    scene: 'rays',
    paint: {
      bg: '#FFF1C9',
      surface: '#FFFFFF',
      text: '#1E2A44',
      accent: '#1D4E9E',
    },
  },
  title: 'Coming soon page maker, with an email sign-up',
  description:
    'Say what’s coming and when. Get a coming soon page with a box for emails, and three messages: for today, for a week before and for opening day. Free to build.',
  lead: 'Say what’s coming, when, and what the first people get. You get a page with a box for their email, and three messages: for today, for the week before and for the day itself.',
  how: {
    title: 'What’s on the page',
    text: 'What it is, the day, one reason to leave an email, and a box to do it. Nothing else yet. When it opens, you change the same page, so every link you’ve shared still works.',
  },
  guide: {
    before: 'You can even take orders before you open.',
    path: '/blog/guides/pre-sell-a-digital-product',
    title: 'How to sell a product before it’s finished',
    after: 'shows how people do it.',
  },
  tips: {
    title: 'While you’re still painting the walls',
    items: [
      {
        title: 'A code in the window',
        text: '“Opening soon” on brown paper is seen by everyone who walks past. With a code beside it, some of them are on your list by the time you open.',
      },
      {
        title: 'Show the wrong turns',
        text: 'The sign that came back with a letter missing. People remember that shop, and they’re on your side.',
      },
      {
        title: 'Have something for the first ones',
        text: 'It doesn’t have to be money off. An hour before everyone else, a coffee, or their name on a wall is better.',
      },
    ],
  },
  examples: {
    title: 'See pages with one clear step',
    text: 'Two example pages built with Levuche. Few words, one box, and a reason to use it.',
    pages: ['local/brew-lab-cafe', 'music/polar-echo'],
    all: { href: '/examples/local', label: 'See all small business pages' },
  },
  questions: {
    title: 'Questions about a coming soon page',
    items: [
      {
        question: 'Isn’t it too early for a page?',
        answer:
          'If you’ve told one person about it, it isn’t. They told someone, and that person is looking for you now.',
      },
      {
        question: 'I don’t have a day yet. Is that a problem?',
        answer:
          'No. Leave it empty and the page says “soon”. Write to your list when you know, and that’s already your first message.',
      },
      {
        question: 'How many people should I hope for?',
        answer:
          'Forty who live near you are worth more than four hundred who don’t. On opening day forty people make a line.',
      },
      {
        question: 'What happens to the page later?',
        answer:
          'You turn it into the real one. The address stays, so the link in old posts and on the paper in the window goes to the right place.',
      },
    ],
  },
  related: [
    'free-download-ideas',
    'email-sign-up-notice',
    'launch-income-planner',
    'link-qr-code-maker',
  ],
};
