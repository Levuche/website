import type { ToolPage } from './types.ts';

export const refundPolicyPage: ToolPage = {
  slug: 'refund-policy-maker',
  group: 'words',
  name: 'Refund policy maker',
  line: 'What they get back, until when and how.',
  sample: 'In words a buyer reads',
  art: {
    things: 'receipt',
    scene: 'color',
    paint: {
      bg: '#E3F1E8',
      surface: '#FFFFFF',
      text: '#12301F',
      accent: '#146C43',
    },
  },
  title: 'Refund policy generator for small sellers',
  description:
    'Pick what you sell and how many days people have. Get a refund policy in a few plain sentences, for files, parcels, bookings or food. Free to copy.',
  lead: 'Pick what you sell, how long people have and how much they get back. You get your refund rules in a few plain sentences, ready to put beside the button.',
  how: {
    title: 'What’s in it',
    text: 'Until when, how much, how to ask, when the money is back, what can’t come back, and what happens if something is wrong. It’s a start for a small seller and not legal advice.',
  },
  guide: {
    before: 'People buy when they know what happens next.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'to see where this goes.',
  },
  tips: {
    title: 'What saves you trouble later',
    items: [
      {
        title: 'Count from the day it arrives',
        text: 'For things you send, buyers think of the day they opened the box. Many laws do too, so be generous with the first few days.',
      },
      {
        title: 'Ask for a picture, not a reason',
        text: '“Send me a picture of it” solves most complaints in one message. “Please explain” starts a long one.',
      },
      {
        title: 'Write “I”, if it’s only you',
        text: '“The company reserves the right” sounds like a fight. “I’ll pay you back” sounds like a person who will.',
      },
    ],
  },
  examples: {
    title: 'See it near a button',
    text: 'Two example pages built with Levuche. What you get, what it costs, and the answers right below.',
    pages: ['digital/icon-party', 'digital/tabstop-supply'],
    all: { href: '/examples/digital', label: 'See all digital product pages' },
  },
  questions: {
    title: 'Questions about refunds',
    items: [
      {
        question: 'Do I have to give refunds?',
        answer:
          'Often, yes. Many countries give people who buy online some days to change their mind, and nearly everywhere something broken or wrong has to be put right. Read your government’s page on it.',
      },
      {
        question: 'What about files? They can’t send those back.',
        answer:
          'Some laws treat files differently once the download has started, if you told the buyer before they paid. Say it beside the button.',
      },
      {
        question: 'May I keep a deposit?',
        answer:
          'Usually, if you said so before they paid and it’s close to what the empty slot costs you. Name the amount and the day.',
      },
      {
        question: 'Is this legal advice?',
        answer:
          'No. It’s plain wording to start from. If you sell a lot, or to other countries, have someone who knows the law there read it once.',
      },
    ],
  },
  related: [
    'faq-writer',
    'digital-product-price-finder',
    'testimonial-maker',
    'price-list-maker',
  ],
};
