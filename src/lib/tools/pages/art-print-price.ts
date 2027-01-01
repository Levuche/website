import type { ToolPage } from './types.ts';

export const artPrintPricePage: ToolPage = {
  slug: 'art-print-price-calculator',
  group: 'prices',
  name: 'Art print price calculator',
  line: 'Paper, packing and the picture itself.',
  sample: 'An edition of 30',
  art: {
    things: 'frame',
    scene: 'shelf',
    paint: {
      bg: '#FFE1C2',
      surface: '#FFF9F2',
      text: '#27180F',
      accent: '#C23A4E',
    },
  },
  title: 'Art print price calculator for artists',
  description:
    'Add the printing, the tube, your hours in the picture and the size of the edition. Get a price for one print and see what’s left if a shop keeps half.',
  lead: 'Type what one print costs you, how long the picture took and how many you’ll sell. You get a price for a print, and you see what’s left when a shop sells it for you.',
  how: {
    title: 'How it’s worked out',
    text: 'The hours in the picture are shared by all the prints you think you’ll sell. So a small edition costs more, and there’s a reason for it that you can explain.',
  },
  guide: {
    before: 'You can also sell the first ones before you print.',
    path: '/blog/guides/pre-sell-a-digital-product',
    title: 'How to sell a product before it’s finished',
    after: 'shows how people do it.',
  },
  tips: {
    title: 'What print sellers learn',
    items: [
      {
        title: 'Three sizes, one of them small',
        text: 'A small print for the price of a lunch sells to people who like you. A few of them come back for the large one.',
      },
      {
        title: 'Test the tube',
        text: 'Post one to yourself before you post thirty. A crushed corner costs a print, a tube, the stamps and an apology.',
      },
      {
        title: 'Print ten first',
        text: 'A print shop is cheaper at a hundred, until ninety stand behind your door. Ten sold out is a good story, too.',
      },
    ],
  },
  examples: {
    title: 'See prints on a page',
    text: 'Two example pages built with Levuche. The pictures large, the sizes and prices below.',
    pages: ['art/paper-moon-prints', 'art/quarry-press'],
    all: { href: '/examples/art', label: 'See all photography and art pages' },
  },
  questions: {
    title: 'Questions about print prices',
    items: [
      {
        question: 'I don’t know how many I’ll sell. What do I type?',
        answer:
          'Look at the last picture people asked about and take half of that. If you sell more, the extra ones pay better, and that’s a good problem.',
      },
      {
        question: 'Is a numbered edition worth it?',
        answer:
          'It can be, if the number is small and true. Then you may not print more later, not even in another size, unless you said so at the start.',
      },
      {
        question: 'Does the price include postage?',
        answer:
          'No, only the tube. Postage changes with the country, so show it apart, or add a usual one to the packing if you’d like to say “free delivery”.',
      },
      {
        question: 'What does a gallery or a shop take?',
        answer:
          'Often about half of what the buyer pays. So the same print has to work at half its price, or it only sells on your own page.',
      },
    ],
  },
  related: [
    'art-commission-price-calculator',
    'photo-session-price-calculator',
    'handmade-price-calculator',
    'markup-calculator',
  ],
};
