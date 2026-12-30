import { SELLER_FEE } from '../../seller-fee.ts';
import type { ToolPage } from './types.ts';

export const payOncePage: ToolPage = {
  slug: 'monthly-or-pay-once',
  group: 'fees',
  name: 'Monthly tool or pay once',
  line: 'What a monthly page adds up to in a year.',
  sample: 'A year of paying each month',
  art: {
    things: 'piggy bank',
    scene: 'still',
    paint: {
      bg: '#FFE3A8',
      surface: '#FFF8E8',
      text: '#14154A',
      accent: '#B36B00',
    },
  },
  title: 'Monthly tool or pay once: what a year costs',
  description:
    'Type what you pay each month for your page or store, and see what it adds up to beside paying once. Free, with no account.',
  lead: 'A small amount each month is easy to forget. Type what your page or store costs now, and see the whole of it.',
  how: {
    title: 'How it’s worked out',
    text: 'The price a month times the months you’ll keep it, beside one payment. Nothing else is counted, so read the part about sales below before you decide.',
  },
  guide: {
    before: 'Everything a page costs is on one screen.',
    path: '/pricing',
    title: 'See the pricing page',
    after: 'for what you get and what is extra.',
  },
  tips: {
    title: 'Before you change',
    items: [
      {
        title: 'Look at your sales, too',
        text: `Levuche takes ${SELLER_FEE} of each sale, and the card fee is on top. Some monthly tools take nothing from a sale, so if you sell a lot every month, compare the two on your own numbers.`,
      },
      {
        title: 'List what you use',
        text: 'Open the page you have and write down the parts people press. If it comes to links, a few products and a way to reach you, one page holds all of it.',
      },
      {
        title: 'Move before you stop paying',
        text: 'Build the new page first, change the link in your bio, then end the monthly one. That way nobody lands on an empty page.',
      },
    ],
  },
  examples: {
    title: 'What one page can hold',
    text: 'Two example pages built with Levuche: links, things to buy and a way to stay in touch, all in one place.',
    pages: ['digital/notion-nest', 'digital/spreadsheet-sensei'],
    all: { href: '/examples', label: 'See all example pages' },
  },
  questions: {
    title: 'Questions people ask',
    items: [
      {
        question: 'Is it really paid once?',
        answer:
          'Yes. You pay when you publish the page, and there is nothing to pay each month for it. Your own web address, if you want one, is extra each year.',
      },
      {
        question: 'When is paying each month better?',
        answer:
          'When you need the page for a few weeks only, or when the tool does something you use every day that one page doesn’t, such as sending a lot of email.',
      },
      {
        question: 'What if I sell nothing?',
        answer:
          'Then the one payment is all of it. The [Fees page](/fees) shows what a sale costs, with an example.',
      },
      {
        question: 'Can I look before I pay?',
        answer:
          'Yes. Building the page is free, and you can change it for as long as you like. You pay only to publish it.',
      },
      {
        question: 'Does Levuche keep what I type?',
        answer:
          'No. The sum is done on your own phone or computer, and nothing you type here is sent to us.',
      },
    ],
  },
  related: [
    'selling-fees-compared',
    'link-in-bio-checker',
    'link-in-bio-page-maker',
    'handmade-price-calculator',
    'cake-price-calculator',
  ],
};
