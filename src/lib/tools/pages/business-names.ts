import type { ToolPage } from './types.ts';

export const businessNamesPage: ToolPage = {
  slug: 'business-name-ideas',
  group: 'words',
  name: 'Business name ideas',
  line: 'Ten names for your trade, with your own word.',
  sample: 'For a bakery, a salon or a workshop',
  art: {
    things: 'shop front',
    scene: 'still',
    paint: {
      bg: '#FFDDC1',
      surface: '#FFF8F2',
      text: '#40180B',
      accent: '#A33A12',
    },
  },
  title: 'Business name ideas for bakeries, salons and more',
  description:
    'Pick your trade and add a word of your own to get ten business names, each with the web address it would make. How to check one, too. Free, no account.',
  lead: 'Pick what you do and add a word that is yours: your name, your street, your dog. You get ten names and how each would read as an address.',
  how: {
    title: 'Where the names come from',
    text: 'Each trade has its own list, written by hand, because a name that fits a bakery sounds wrong on a kennel. Your word goes into half of them. The other half stand alone, so you can see which kind you like.',
  },
  guide: {
    before: 'A name needs somewhere to live.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience with one page',
    after: 'is a good first week’s work.',
  },
  tips: {
    title: 'How to know it’s the right one',
    items: [
      {
        title: 'Tell it to someone in a noisy room',
        text: 'If they ask “what?”, customers will too. This test ends most clever spellings.',
      },
      {
        title: 'Imagine it on an invoice',
        text: 'And on a van, and shouted across a market. A name that’s funny once has to be said for ten years.',
      },
      {
        title: 'Sleep on two, not on twenty',
        text: 'Write your two best on paper and leave them on the table for a day. You’ll know which one you’re pleased to see.',
      },
    ],
  },
  examples: {
    title: 'See small businesses with a page',
    text: 'Two example pages built with Levuche. The name is large, and what they do is right under it.',
    pages: ['food/clove-and-crumb-kitchen', 'local/fern-street-repairs'],
    all: { href: '/examples/local', label: 'See all small business pages' },
  },
  questions: {
    title: 'Questions about naming a business',
    items: [
      {
        question: 'Are these names free to use?',
        answer:
          'You may use any of them. But they’re made of common words, so a business near you may have one already. Look it up before you print anything.',
      },
      {
        question: 'Does the address belong to me now?',
        answer:
          'Not yet. It shows how the name would read. You see whether it’s free when you keep the page and pick your address.',
      },
      {
        question: 'Should my own name be in it?',
        answer:
          'If people come for you, yes: a photographer, a coach, a baker. If you want to sell it or hire people one day, a name without yours is easier to hand over.',
      },
      {
        question: 'Do I have to register it?',
        answer:
          'That depends on your country and on how you trade. Ask your local business office, and check trademarks before you put money into signs.',
      },
    ],
  },
  related: [
    'podcast-name-ideas',
    'link-in-bio-page-maker',
    'digital-business-card-maker',
    'cake-price-calculator',
  ],
};
