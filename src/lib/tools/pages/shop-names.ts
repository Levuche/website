import type { ToolPage } from './types.ts';

export const shopNamesPage: ToolPage = {
  slug: 'etsy-shop-name-ideas',
  group: 'words',
  name: 'Etsy shop names',
  line: 'Up to 20 letters, as Etsy wants them.',
  sample: 'From two words',
  art: {
    things: 'shop front+leaf',
    scene: 'color',
    paint: {
      bg: '#FFDCC2',
      surface: '#FFFFFF',
      text: '#33180A',
      accent: '#B0470F',
    },
  },
  title: 'Etsy shop name ideas that fit in 20 letters',
  description:
    'Type what you make and a word you like. Get twelve Etsy shop names without spaces and no longer than Etsy’s 20 letters, ready to check and copy. Free.',
  lead: 'Type what you make and one word you like. You get names that Etsy takes as they are: no spaces, no marks and 20 letters at most.',
  how: {
    title: 'How the names are made',
    text: 'Etsy writes a shop’s name as one word, up to 20 letters or numbers. So the tool joins two or three words, gives each a capital letter, and leaves out what would be too long.',
  },
  guide: {
    before: 'Etsy brings people. Your own page keeps them.',
    path: '/blog/guides/sales-page-checklist',
    title: 'What a sales page needs',
    after: 'lists what goes on it.',
  },
  tips: {
    title: 'A name for more than one product',
    items: [
      {
        title: 'Say it on the phone',
        text: '“Fern Lane, like the plant.” If you need a second sentence, it’s too hard.',
      },
      {
        title: 'Look at it in small letters',
        text: 'That’s how it stands in the address. Two words can meet in the middle and make a third.',
      },
      {
        title: 'Take the same name everywhere',
        text: 'On Etsy, on Instagram and as a web address. Check all three before you print a label.',
      },
    ],
  },
  examples: {
    title: 'See shops with their own page',
    text: 'Two example pages built with Levuche. The same name as in the shop, and room for the story.',
    pages: ['beauty/knit-wit', 'art/paper-moon-prints'],
    all: { href: '/examples/art', label: 'See all photography and art pages' },
  },
  questions: {
    title: 'Questions about shop names',
    items: [
      {
        question: 'What does Etsy allow?',
        answer:
          'Up to 20 characters, with no spaces and no punctuation. That’s from Etsy’s own help page, as it stood in December 2026.',
      },
      {
        question: 'Can I change it later?',
        answer:
          'Yes. Before you open, as often as you like. After that five times yourself, and then only through Etsy’s support.',
      },
      {
        question: 'Should the product be in the name?',
        answer:
          'It helps people understand it. It gets in the way when you sell something else. A plant or a place can stay for good.',
      },
      {
        question: 'What if a company has that name?',
        answer:
          'Then leave it, even if Etsy lets you take it. Look it up in your country’s list of trademarks. This tool doesn’t check that.',
      },
    ],
  },
  related: [
    'etsy-fee-calculator',
    'business-name-ideas',
    'handmade-price-calculator',
    'product-description-writer',
  ],
};
