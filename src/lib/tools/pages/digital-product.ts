import type { ToolPage } from './types.ts';

export const digitalProductPage: ToolPage = {
  slug: 'digital-product-price-finder',
  group: 'prices',
  name: 'Digital product price finder',
  line: 'A price for a template, a guide or an ebook.',
  sample: 'A planner template',
  art: {
    things: 'template',
    scene: 'still',
    paint: {
      bg: '#D7EFEA',
      surface: '#F4FBF9',
      text: '#12302B',
      accent: '#0F6F61',
    },
  },
  title: 'How to price a digital product: free tool',
  description:
    'Find a price for a template, guide, preset or ebook from what others like it cost and the hours you put in. See how many sales pay for your time.',
  lead: 'A file costs nothing to send twice, so your hours alone can’t tell you the price. Look at what others ask, then see what that means for your time.',
  how: {
    title: 'How the price is found',
    text: 'People compare. So the price goes where yours belongs among the others, and your hours are the check: how many copies until your time is paid.',
  },
  guide: {
    before: 'You can find out if people want it before you make all of it.',
    path: '/blog/guides/pre-sell-a-digital-product',
    title: 'Test an idea with one page before you build the product',
    after: 'shows how to ask them.',
  },
  tips: {
    title: 'What moves the price more than the pages',
    items: [
      {
        title: 'Name what it saves',
        text: 'A 40-page guide sounds like homework. “Your week planned in ten minutes” is worth paying for. Put that in the title.',
      },
      {
        title: 'Show the inside',
        text: 'Two real pages say more than a list of what’s in it. People pay for a file they have seen.',
      },
      {
        title: 'Have one that costs more',
        text: 'Add a second version with your notes, a video or an answer by email. Some people always take the bigger one, and it makes the first look easy.',
      },
    ],
  },
  examples: {
    title: 'See a page that sells files',
    text: 'Two example pages built with Levuche. One download at the top, its price, and what’s inside it.',
    pages: ['digital/spreadsheet-sensei', 'digital/canva-corner'],
    all: { href: '/examples/digital', label: 'See all digital product pages' },
  },
  questions: {
    title: 'Questions about pricing a download',
    items: [
      {
        question: 'I can’t find anything like it. What do I type?',
        answer:
          'Type what people pay today to solve the same problem: a book, a class or an hour of someone’s help. If you leave both boxes empty, the price is what pays for your time.',
      },
      {
        question: 'Should it end in 9?',
        answer:
          'It can. $27 and $29 are the same decision for most people. Pick one and leave it alone for a while, so you can see what it does.',
      },
      {
        question: 'Isn’t cheap better when nobody knows me?',
        answer:
          'Not by itself. A very low price can make a good file look thin. A free first page and a fair price show the same thing better.',
      },
      {
        question: 'Are fees counted?',
        answer:
          'No. The card fee and your site’s share come off each sale. Selling fees compared shows what is left of it.',
      },
    ],
  },
  related: [
    'selling-fees-compared',
    'monthly-or-pay-once',
    'coaching-price-calculator',
    'link-in-bio-page-maker',
  ],
};
