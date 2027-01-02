import type { ToolPage } from './types.ts';

export const pageMakerPage: ToolPage = {
  slug: 'link-in-bio-page-maker',
  group: 'pages',
  name: 'Link in bio page maker',
  line: 'Your page in a minute, before any account.',
  sample: 'Its address',
  art: {
    things: 'phone+sparkle',
    scene: 'still',
    paint: {
      bg: '#D6D8FA',
      surface: '#F5F5FF',
      text: '#14154A',
      accent: '#3B3DBF',
    },
  },
  title: 'Free link in bio page maker, no account needed',
  description:
    'Type your name, what you do and your links, and see your page as you type. No account to try it, free to build, and you pay once to publish.',
  lead: 'Type your name, what you do and your links, and watch the page fill in. It’s free to build, and you pay once when you publish it.',
  how: {
    title: 'From here to a page that’s live',
    text: 'What you see is the page itself, made from the same sections the editor has. These are the four steps, and only the last one costs anything.',
  },
  guide: {
    before: 'You don’t need a big following to start.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience with one page',
    after: 'shows what to put on the page first.',
  },
  tips: {
    title: 'What works at the top of a page',
    items: [
      {
        title: 'Say what you do in one line',
        text: '“Eggless cakes in Leeds, order by Thursday” beats “Dreamer and maker”. People from a video know your face, not your work.',
      },
      {
        title: 'Put this week’s link first',
        text: 'Most people press one thing. If you told them “link in bio” today, that link should be the first one they see.',
      },
      {
        title: 'Six links are plenty',
        text: 'Every extra one makes the others harder to find. If you want to keep an old link, put it at the end.',
      },
    ],
  },
  examples: {
    title: 'See where a page can go from here',
    text: 'Two example pages built with Levuche, one for a traveler and one for a pottery studio. Links come first on both, with something to sell under them.',
    pages: ['travel/nomad-desk', 'local/studio-clayhouse'],
    all: { href: '/examples', label: 'See all example pages' },
  },
  questions: {
    title: 'Questions before you start',
    items: [
      {
        question: 'Is it free?',
        answer:
          'Building the page is free, for as long as you like. You pay once, when you publish it, and there’s no monthly fee after that. The price is under the page above.',
      },
      {
        question: 'Do I need an account?',
        answer:
          'Not to make it here, and not to try it in the editor. You add your email when you want to save the page or publish it.',
      },
      {
        question: 'Is the address mine?',
        answer:
          'It’s yours when you claim it in the editor, if nobody has it yet. If someone does, you can pick another, or use a domain you own.',
      },
      {
        question: 'Where do I type where a link goes?',
        answer:
          'In the editor. Here you name your links, so the page looks right first. Each one asks for its address before you publish.',
      },
    ],
  },
  related: [
    'media-kit-maker',
    'price-list-maker',
    'whatsapp-link-maker',
    'link-in-bio-checker',
  ],
};
