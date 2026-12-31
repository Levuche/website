import type { ToolPage } from './types.ts';

export const linkCheckerPage: ToolPage = {
  slug: 'link-in-bio-checker',
  group: 'pages',
  name: 'Link in bio checker',
  line: 'Ten things to check on the page you have.',
  sample: 'A sample page',
  art: {
    things: 'magnifier+page',
    scene: 'still',
    paint: {
      bg: '#BFE6D8',
      surface: '#F1FBF7',
      text: '#0B2C24',
      accent: '#176B57',
    },
  },
  title: 'Link in bio checker: what to fix on your page',
  description:
    'Type the address of your link in bio page and see what works, what to fix first and how. It works for a page made with any tool. Free, no account.',
  lead: 'Type the address of the page in your bio, made with any tool. You get ten checks and the three things to fix first.',
  how: {
    title: 'What to do about each one',
    text: 'These are the checks your page doesn’t pass yet, the most useful first, then any we couldn’t tell. Beside each is what does it on a Levuche page.',
  },
  guide: {
    before: 'If your page sells something, go one step further.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'before you share it again.',
  },
  tips: {
    title: 'What no checker can tell you',
    items: [
      {
        title: 'Whether the first link is the right one',
        text: 'Open your last three posts and look at what you told people to press. If it isn’t at the top, move it there.',
      },
      {
        title: 'Whether it makes sense to a stranger',
        text: 'Show the page to someone who doesn’t follow you, for five seconds. Ask what you do. If they can’t say, change the line under your name.',
      },
      {
        title: 'Whether every link still works',
        text: 'Press each one on your own phone once a month. Old shops, full classes and ended offers cost you people who were ready.',
      },
    ],
  },
  examples: {
    title: 'See pages with all ten',
    text: 'Two example pages built with Levuche. Look at the top of each: a name, one line and one thing to press.',
    pages: ['coaching/career-compass', 'digital/notion-nest'],
    all: { href: '/examples', label: 'See all example pages' },
  },
  questions: {
    title: 'Questions about the check',
    items: [
      {
        question: 'Do you keep my page or its address?',
        answer:
          'No. We read that one page once, count the ten checks, and forget it. The address is sent to us only when you press Check this page.',
      },
      {
        question: 'Why couldn’t you read my page?',
        answer:
          'Some pages draw themselves after they open, and some sites turn visitors like ours away. Then you can tick the ten by hand, and the answer is the same.',
      },
      {
        question: 'Will a better score bring me more followers?',
        answer:
          'Not by itself. It makes the page clearer for people who already pressed your link. What you post is what brings them there.',
      },
      {
        question: 'Can I check someone else’s page?',
        answer:
          'Yes, if it’s public. We see only what anyone who opens the address sees.',
      },
    ],
  },
  related: [
    'link-in-bio-page-maker',
    'whatsapp-link-maker',
    'media-kit-maker',
    'price-list-maker',
  ],
};
