import type { ToolPage } from './types.ts';

export const slogansPage: ToolPage = {
  slug: 'slogan-ideas',
  group: 'words',
  name: 'Slogan ideas',
  line: 'Ten lines for under your name, by trade.',
  sample: 'For a van, a sign or a page',
  art: {
    things: 'speech burst',
    scene: 'still',
    paint: {
      bg: '#F9DC8F',
      surface: '#FFF8E4',
      text: '#33101F',
      accent: '#8A2A0A',
    },
  },
  title: 'Slogan generator for a small business, by trade',
  description:
    'Pick your trade and say what you sell. Get ten slogans: five written for your kind of work and five with your own words, each ready to copy. Free.',
  lead: 'Pick your trade, and say what you sell and who it’s for. You get ten lines for under your name: five written for your kind of work, and five with your own words in them.',
  how: {
    title: 'Where the lines come from',
    text: 'Each trade has five of its own, because a line that suits a bakery is odd on a van full of ladders. The other five put your words into sentences that people say out loud.',
  },
  guide: {
    before: 'The line gets them to look. The rest of the page does the work.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'to see what comes after it.',
  },
  tips: {
    title: 'What makes one stick',
    items: [
      {
        title: 'Something you can see',
        text: '“Gone by noon” is a picture: an empty shelf. “Quality you can trust” is a picture of nothing.',
      },
      {
        title: 'Something you’d say yourself',
        text: 'Read it to a customer. If you’d be embarrassed to say it across the counter, it’s an ad and not you.',
      },
      {
        title: 'One promise',
        text: '“On time, with a ladder” is enough. Add “friendly, cheap and experienced” and nobody remembers any of it.',
      },
    ],
  },
  examples: {
    title: 'See one under a name',
    text: 'Two example pages built with Levuche. The name, one line and then what there is to buy.',
    pages: ['food/pickle-patch', 'local/fern-street-repairs'],
    all: { href: '/examples/local', label: 'See all small business pages' },
  },
  questions: {
    title: 'Questions about slogans',
    items: [
      {
        question: 'Do I need one?',
        answer:
          'Only if your name doesn’t say what you do. “Maple & Crumb” needs a line under it. “Leeds Bike Repairs” doesn’t.',
      },
      {
        question: 'May I use these?',
        answer:
          'Yes, any of them. Other people get the same ones, so change a word, and look it up before you paint it on a van.',
      },
      {
        question: 'How long should it be?',
        answer:
          'Up to about six words on a sign, and up to twelve on a page. If it needs a comma and an “and”, it’s two lines.',
      },
      {
        question: 'Is a slogan the same as a bio?',
        answer:
          'No. A bio says what you do, where and how to buy. A slogan is one line with a feeling in it. On a page you can have both.',
      },
    ],
  },
  related: [
    'business-name-ideas',
    'instagram-bio-generator',
    'digital-business-card-maker',
    'podcast-name-ideas',
  ],
};
