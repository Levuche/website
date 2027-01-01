import type { ToolPage } from './types.ts';

export const supporterFeesPage: ToolPage = {
  slug: 'patreon-and-ko-fi-fee-calculator',
  group: 'fees',
  name: 'Patreon and Ko-fi fee calculator',
  line: 'What’s left of what supporters give.',
  sample: 'Ten people who support you',
  art: {
    things: 'cup+heart',
    scene: 'color',
    paint: {
      bg: '#FFE0CC',
      surface: '#FFF8F2',
      text: '#3B1A0E',
      accent: '#B23A12',
    },
  },
  title: 'Patreon and Ko-fi fee calculator',
  description:
    'Type what one supporter gives and how many you have. See what Patreon or Ko-fi takes, what’s left of a month, and where more of it stays with you. Free.',
  lead: 'Type what one person gives and how many do each month. You see what Patreon or Ko-fi takes, what the card takes, and what reaches you.',
  how: {
    title: 'Two shares come off',
    text: 'The site takes its share, and then the card or the wallet takes one of its own. On Ko-fi a tip and a membership can have different fees, and a plan you pay for by the month takes less of each.',
  },
  guide: {
    before: 'What could people get for it each month?',
    path: '/tools/membership-price-calculator',
    title: 'Work out a price for a membership',
    after: 'from your hours and your members.',
  },
  tips: {
    title: 'Keeping more of what they give',
    items: [
      {
        title: 'Look at the smallest amount first',
        text: 'Each payment has a fixed part. From someone who gives very little a month, that part can be the largest fee of all.',
      },
      {
        title: 'Offer a year',
        text: 'One payment a year has one fixed part. Twelve have twelve. A small discount for the year can leave you with more.',
      },
      {
        title: 'Check your settings on Ko-fi',
        text: 'New pages start on a plan that takes a share of tips as well. In the payment settings you can choose to have none taken from tips.',
      },
      {
        title: 'Ask for it in a browser',
        text: 'When someone joins inside an iPhone app, Apple may take a large share first. Share the web address instead.',
      },
    ],
  },
  examples: {
    title: 'See pages with room for supporters',
    text: 'Two example pages built with Levuche. What they make, and a way to support it.',
    pages: ['writers/small-hours-letters', 'music/kofi-strings'],
    all: { href: '/examples/writers', label: 'See all pages for writers' },
  },
  questions: {
    title: 'Questions about these fees',
    items: [
      {
        question: 'Which one leaves me more?',
        answer:
          'For tips alone, often Ko-fi. For a membership the two are closer than they look, and a monthly plan pays for itself only with enough supporters. Type your own numbers to see.',
      },
      {
        question: 'I’ve had my Patreon page for years. Is my fee lower?',
        answer:
          'It may be. Pages from before August 2025 can still be on an older plan with a smaller share. Your settings say which one you have.',
      },
      {
        question: 'Why did less arrive at my bank?',
        answer:
          'Moving the money to your bank can cost a little too, and so can changing the currency. Those depend on your country, so they aren’t counted here.',
      },
      {
        question: 'Is this made by Patreon or Ko-fi?',
        answer:
          'No. Both names belong to their owners, who haven’t made or checked this page. Look at their own pages with fees before a big decision.',
      },
    ],
  },
  related: [
    'membership-price-calculator',
    'selling-fees-compared',
    'newsletter-income-calculator',
    'paypal-fee-calculator',
  ],
};
