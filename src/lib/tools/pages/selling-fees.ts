import type { ToolPage } from './types.ts';

export const sellingFeesPage: ToolPage = {
  slug: 'selling-fees-compared',
  group: 'fees',
  name: 'Selling fees compared',
  line: 'What a month leaves you at each place to sell.',
  sample: '10 sales of $20',
  art: {
    things: 'receipt+calculator',
    scene: 'still',
    paint: {
      bg: '#DDE6FF',
      surface: '#F6F8FF',
      text: '#101C4A',
      accent: '#2F49C6',
    },
  },
  title: 'Selling fees compared: what you keep per sale',
  description:
    'Type your price and how many you sell, and see what a month leaves you at each place to sell a download, the best first. Free, no account.',
  lead: 'Type your price and how many you sell in a month. The list puts the place that leaves you the most first, even when it isn’t Levuche.',
  how: {
    title: 'Why the order changes',
    text: 'Some places take a share of each sale, and some charge the same every month. With a few sales the share costs less, and with many the monthly price does.',
  },
  guide: {
    before: 'Fees aren’t the whole choice.',
    path: '/blog/compare',
    title: 'Compare what each tool does',
    after: 'before you move anything.',
  },
  tips: {
    title: 'Before you pick the first one',
    items: [
      {
        title: 'Use a normal month',
        text: 'Not your best one. If you sold forty in December and six in March, type both and see whether the same place comes first.',
      },
      {
        title: 'Count what you’d need on top',
        text: 'A page, an email list and a way to book may be in one price or in three. Add up what you pay for today, not only for the shop.',
      },
      {
        title: 'Moving has a cost, too',
        text: 'Links in old posts lead to the old shop. If two places are a dollar apart, stay where your links are.',
      },
    ],
  },
  examples: {
    title: 'See a page that sells downloads',
    text: 'Two example pages built with Levuche. The price is on the page, and people pay without leaving it.',
    pages: ['digital/preset-palace', 'digital/study-notes-hub'],
    all: { href: '/examples/digital', label: 'See all digital product pages' },
  },
  questions: {
    title: 'Questions about selling fees',
    items: [
      {
        question: 'Is Levuche always the cheapest?',
        answer:
          'No. If you sell a lot every month, a site with a monthly price and no share can leave you a little more. The list above says from how many sales that happens.',
      },
      {
        question: 'What does Levuche take?',
        answer:
          'A share of each sale, up to a limit each year, and then nothing until the next year starts. The [Fees page](/fees) has today’s numbers and an example.',
      },
      {
        question: 'What is the card fee?',
        answer:
          'What the payment company takes for each card payment. It’s about the same wherever you sell, and it’s higher for cards from another country. Some sites have it inside their own share.',
      },
      {
        question: 'Where do these prices come from?',
        answer:
          'From each site’s own price page, on the day shown above. Names belong to their owners, and none of them has checked this page. If one is out of date, [tell us](/contact).',
      },
    ],
  },
  related: [
    'etsy-fee-calculator',
    'monthly-or-pay-once',
    'handmade-price-calculator',
    'link-in-bio-checker',
  ],
};
