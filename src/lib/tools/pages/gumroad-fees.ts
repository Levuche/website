import type { ToolPage } from './types.ts';

export const gumroadFeesPage: ToolPage = {
  slug: 'gumroad-fee-calculator',
  group: 'fees',
  name: 'Gumroad fee calculator',
  line: 'What’s left of a download you sell.',
  sample: 'A download at your price',
  art: {
    things: 'cart+piggy bank',
    scene: 'still',
    paint: {
      bg: '#F7D3E4',
      surface: '#FFF6FA',
      text: '#3A1028',
      accent: '#A01B5F',
    },
  },
  title: 'Gumroad fee calculator: what you keep per sale',
  description:
    'Type your price and see what Gumroad and the card take, what’s left of one sale and of a month, and what to ask to keep it all. Free, no account.',
  lead: 'Type your price and how many you sell in a month. You see Gumroad’s share, the card’s share, and what’s left for you.',
  how: {
    title: 'How the fees add up',
    text: 'Gumroad takes a share of each sale and a fixed part, and the card costs something on top. When Gumroad’s own search brought the buyer, it takes one larger share with the card inside.',
  },
  guide: {
    before: 'The fixed part is hard on a cheap file, so sell a bigger one.',
    path: '/blog/guides/digital-product-ideas',
    title: 'Ideas for things to sell as a file',
    after: 'has some worth more.',
  },
  tips: {
    title: 'Keeping more of each sale',
    items: [
      {
        title: 'Send people to your own link',
        text: 'A buyer you bring yourself costs much less than one from Gumroad’s search. Put the product’s link in your bio and your posts.',
      },
      {
        title: 'Don’t price below a coffee',
        text: 'On a very cheap file the two fixed parts can be most of what’s taken. Put three small files in one set instead.',
      },
      {
        title: 'Count helpers, too',
        text: 'If someone shares your product for a part of the price, that part comes off as well. They pay their part of the fees.',
      },
    ],
  },
  examples: {
    title: 'See pages that sell one good file',
    text: 'Two example pages built with Levuche. What’s inside, the price, and one button.',
    pages: ['digital/preset-palace', 'digital/notion-nest'],
    all: {
      href: '/examples/digital',
      label: 'See all pages for digital products',
    },
  },
  questions: {
    title: 'Questions Gumroad sellers ask',
    items: [
      {
        question: 'Do I get the fees back when I refund someone?',
        answer:
          'Partly. Gumroad gives back its own fee. The part for taking the payment stays gone, because the card company keeps it.',
      },
      {
        question: 'What about sales tax?',
        answer:
          'In the United States and Canada the buyer pays it on top of your price. In other countries, from February 1, 2027, it’s inside your price on new sales, so you keep less. It isn’t counted here.',
      },
      {
        question: 'Is it cheaper to sell on my own page?',
        answer:
          'Often, if the buyers come from you anyway. [See the places side by side](/tools/selling-fees-compared), with your own price.',
      },
      {
        question: 'Is this made by Gumroad?',
        answer:
          'No. Gumroad is a trademark of Gumroad, Inc. Gumroad hasn’t made or checked this page. Look at its own page with fees before a big decision.',
      },
    ],
  },
  related: [
    'selling-fees-compared',
    'digital-product-price-finder',
    'stripe-fee-calculator',
    'ebook-royalty-calculator',
  ],
};
