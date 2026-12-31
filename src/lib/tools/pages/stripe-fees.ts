import type { ToolPage } from './types.ts';

export const stripeFeesPage: ToolPage = {
  slug: 'stripe-fee-calculator',
  group: 'fees',
  name: 'Stripe fee calculator',
  line: 'What’s left of a card payment.',
  sample: 'A $50 payment',
  art: {
    things: 'receipt+pencil',
    scene: 'still',
    paint: {
      bg: '#E1E8FF',
      surface: '#FFFFFF',
      text: '#111A3F',
      accent: '#4636C9',
    },
  },
  title: 'Stripe fee calculator, with what to charge',
  description:
    'Type a payment and see what Stripe takes and what’s left, for the US, the UK, the euro countries and India. And what to ask so you keep the whole amount. Free.',
  lead: 'Type what the buyer pays and where you both are. You see Stripe’s fee, what’s left, and the price to ask if you want to keep it all.',
  how: {
    title: 'How the fee is made',
    text: 'A share of the payment and a small fixed part. In the United States that’s 2.9% and 30 cents for a card from there. A card from another country costs more, and changing the currency costs more again.',
  },
  guide: {
    before: 'A small price loses the most to fees.',
    path: '/blog/guides/digital-product-ideas',
    title: 'Ideas for things to sell as a file',
    after: 'has things you can sell for more.',
  },
  tips: {
    title: 'Paying less of it',
    items: [
      {
        title: 'Sell two things at once',
        text: 'The fixed part is taken once for each payment. A set of three costs you one of them.',
      },
      {
        title: 'Offer a year, not a month',
        text: 'Twelve small payments have twelve fixed parts. One has one.',
      },
      {
        title: 'Think before you add it on top',
        text: 'Some places don’t allow a fee for paying by card. Put it in the price instead, as the last line of the answer does.',
      },
    ],
  },
  examples: {
    title: 'See prices that leave room for it',
    text: 'Two example pages built with Levuche. One price, one button, paid by card.',
    pages: ['digital/preset-palace', 'digital/icon-party'],
    all: {
      href: '/examples/digital',
      label: 'See all pages for digital products',
    },
  },
  questions: {
    title: 'Questions about Stripe’s fees',
    items: [
      {
        question: 'Do I get the fee back when I refund someone?',
        answer:
          'No. Stripe keeps the fee of the first payment. So a refund costs you a little, too.',
      },
      {
        question: 'Is there a monthly price?',
        answer:
          'Not for ordinary card payments. You pay when you’re paid. Some extra services cost more.',
      },
      {
        question: 'My account shows another number. Why?',
        answer:
          'You may have a rate of your own, or the card was one for companies, which costs more in Europe. Your account is right, and this is the usual price.',
      },
      {
        question: 'How new are these numbers?',
        answer:
          'We read them on Stripe’s own price pages in December 2026. They change now and then, so look there before a big decision.',
      },
    ],
  },
  related: [
    'paypal-fee-calculator',
    'selling-fees-compared',
    'profit-margin-calculator',
    'digital-product-price-finder',
  ],
};
