import type { ToolPage } from './types.ts';

export const mediaKitPage: ToolPage = {
  slug: 'media-kit-maker',
  group: 'pages',
  name: 'Media kit maker',
  line: 'Your numbers and prices, ready for a brand.',
  sample: 'Two apps, added up',
  art: {
    things: 'camera+chart',
    scene: 'still',
    paint: {
      bg: '#F9C6D3',
      surface: '#FFF5F8',
      text: '#2B1022',
      accent: '#8C1D5B',
    },
  },
  title: 'Media kit maker for creators, free to print',
  description:
    'Type your followers, your usual views and what a brand can book, and get a media kit to print, email or keep as a page. Free, no account.',
  lead: 'Put your followers, your usual views and your prices on one page, ready for the next brand that asks.',
  how: {
    title: 'Where the numbers come from',
    text: 'A kit is read in a few seconds, so it has three things: how many follow you, how many watch, and what it costs.',
  },
  guide: {
    before: 'Your own products can earn between two brand deals.',
    path: '/blog/guides/digital-product-ideas',
    title: 'Digital product ideas',
    after: 'has some to start with.',
  },
  tips: {
    title: 'What brands check',
    items: [
      {
        title: 'Views, more than followers',
        text: 'A brand pays to be seen. If your views are high for your size, put them in and say which posts you counted.',
      },
      {
        title: 'The month on the numbers',
        text: 'A kit without a date looks old, even when it isn’t. Change it on the first of the month, along with the numbers.',
      },
      {
        title: 'What a post includes',
        text: 'Say how long a video is, how many days a link stays up and whether they can use it in ads. Those three cause most of the emails that follow.',
      },
    ],
  },
  examples: {
    title: 'See a creator’s whole page',
    text: 'Two example pages built with Levuche. A brand sees the work and the numbers in one place, and so do your followers.',
    pages: ['travel/solo-and-safe', 'travel/last-light-trails'],
    all: { href: '/examples/travel', label: 'See all travel pages' },
  },
  questions: {
    title: 'Questions about media kits',
    items: [
      {
        question: 'How many followers do I need for one?',
        answer:
          'None in particular. A small account with a clear subject can suit a small brand better than a big one. What matters is that the numbers are true.',
      },
      {
        question: 'Should I put my prices in it?',
        answer:
          'If you have them, yes: it saves both of you an email. Leave a price empty and the kit says “On request”.',
      },
      {
        question: 'How do I get a PDF?',
        answer:
          'Press Print, then pick “Save as PDF” where your browser asks for a printer. It holds the kit and nothing else from this page.',
      },
      {
        question: 'Where does my email go?',
        answer:
          'On the printed kit and in the copied text, and nowhere else. It isn’t sent to Levuche, and it isn’t put on the page.',
      },
      {
        question: 'Can I add a photo?',
        answer:
          'On the page, yes: keep it, and add your own pictures in the editor. The printed kit here has words and numbers only.',
      },
    ],
  },
  related: [
    'link-in-bio-page-maker',
    'price-list-maker',
    'link-in-bio-checker',
    'whatsapp-link-maker',
  ],
};
