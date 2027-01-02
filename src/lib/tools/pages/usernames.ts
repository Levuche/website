import type { ToolPage } from './types.ts';

export const usernamesPage: ToolPage = {
  slug: 'username-ideas',
  group: 'words',
  name: 'Username ideas',
  line: 'From your name and what you do, by length.',
  sample: 'For every app you’re on',
  art: {
    things: 'chat',
    scene: 'still',
    paint: {
      bg: '#D5F5B8',
      surface: '#F7FFF0',
      text: '#16280A',
      accent: '#2F6B12',
    },
  },
  title: 'Username generator: your name and your work',
  description:
    'Type your name and one word for what you do. Get usernames sorted by length, so you see which ones fit in every app, each ready to copy. Free, no account.',
  lead: 'Type your name and one word for what you do. You get usernames sorted by length, because the good short ones fit in every app and the long ones don’t.',
  how: {
    title: 'How they’re made',
    text: 'Your words are put together in the ways people really use, with no random numbers and no “official”. Accents are dropped and other scripts are written in plain letters, since most apps take nothing else.',
  },
  guide: {
    before: 'One name everywhere needs one place that has it all.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience with one page',
    after: 'starts there.',
  },
  tips: {
    title: 'When yours is taken',
    items: [
      {
        title: 'Add what you do, not a number',
        text: '“asha.cakes” tells people they’ve found the right Asha. “asha_442” tells them there are 441 others.',
      },
      {
        title: 'Look at who has it',
        text: 'If that account is one letter away from yours and posts about the same thing, pick another. You’d send people there.',
      },
      {
        title: 'Take it before you need it',
        text: 'It costs nothing to open an account in an app you don’t use yet. Put your link in it and leave it.',
      },
    ],
  },
  examples: {
    title: 'See one name on one page',
    text: 'Two example pages built with Levuche. The name on top is the one people know from everywhere else.',
    pages: ['beauty/streetwear-sunny', 'digital/reel-recipes'],
    all: { href: '/examples', label: 'See all example pages' },
  },
  questions: {
    title: 'Questions about usernames',
    items: [
      {
        question: 'Can you check if one is free?',
        answer:
          'No. Apps don’t let other sites look. Type it into the app’s search, and then try to pick it, because some names are held back without an account.',
      },
      {
        question: 'Dot or underscore?',
        answer:
          'Neither, if you can. If you must, a dot is easier to say and to read than an underscore, but a few apps don’t take one.',
      },
      {
        question: 'Can I change it later?',
        answer:
          'In most apps, yes. But links to your old name stop working, and someone else can take it. Change it early or not at all.',
      },
      {
        question: 'My name isn’t in Latin letters. What do I get?',
        answer:
          'Names in the scripts of India are written as they sound: “आशा” is “asha”. For others, type it the way you spell it in an email address.',
      },
    ],
  },
  related: [
    'business-name-ideas',
    'instagram-bio-generator',
    'link-in-bio-page-maker',
    'bio-fonts',
  ],
};
