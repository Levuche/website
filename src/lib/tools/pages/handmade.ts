import { priceGuide, type ToolPage } from './types.ts';

export const handmadePage: ToolPage = {
  slug: 'handmade-price-calculator',
  group: 'prices',
  name: 'Handmade price calculator',
  line: 'Price anything you make, fees included.',
  sample: 'A crochet tote bag',
  art: {
    things: 'yarn+needles',
    scene: 'still',
    paint: {
      bg: '#FFCFA8',
      surface: '#FFF5EA',
      text: '#3A1A0B',
      accent: '#A8431B',
    },
  },
  title: 'Handmade price calculator: price what you make',
  description:
    'Price crochet, candles, jewelry or pottery from your materials, your hours, your profit and the selling fees. Free, with no account.',
  lead: 'For crochet, candles, jewelry, pottery and anything else you make. The fees are inside the price, so they don’t come out of your pay.',
  how: {
    title: 'How the price is worked out',
    text: 'First what one item costs you, your own time included. Then profit. Then the price grows a little more, so that what the selling site takes is already in it.',
  },
  guide: priceGuide('A price people can see sells while you are making.'),
  tips: {
    title: 'What makers leave out',
    items: [
      {
        title: 'Waste',
        text: 'The end of the skein, the candle that cracked, the glaze test. If one in ten doesn’t make it to the shelf, add a tenth to your materials.',
      },
      {
        title: 'Photos and packing',
        text: 'Ten minutes for a picture and ten to wrap and write the address are part of making something to sell. Add them to the hours.',
      },
      {
        title: 'A price for shops',
        text: 'A shop that sells your work needs room for its own costs, so many ask to pay about half of the price on the shelf. If that is less than the price for a shop on this page, sell to them only when you can make several at once.',
      },
    ],
  },
  examples: {
    title: 'See it on a maker’s page',
    text: 'Two example pages built with Levuche. One link holds the shop, the prices and where to find the maker next.',
    pages: ['art/thread-and-hoop', 'art/the-clay-room'],
    all: { href: '/examples/art', label: 'See all art pages' },
  },
  questions: {
    title: 'Questions makers ask',
    items: [
      {
        question: 'My price looks too high. What now?',
        answer:
          'Look at the hours first, since they are most of it. Making five at a time is often quicker for each one. A smaller version at a lower price also works better than paying yourself less.',
      },
      {
        question: 'What counts as selling fees?',
        answer:
          'Add up everything the site takes from one sale: its share, the card fee and any fee for listing. If you sell at a market, use the cost of the table divided by what you usually sell there.',
      },
      {
        question: 'Is postage in this price?',
        answer:
          'No. Add it under Packing if you send for free. If the buyer pays it on top, leave it out.',
      },
      {
        question: 'What does Levuche take from a sale?',
        answer:
          'You pay once for the page, and Levuche takes a small share of each sale. The [Fees page](/fees) has today’s number and an example.',
      },
    ],
  },
  related: [
    'cake-price-calculator',
    'etsy-fee-calculator',
    'art-commission-price-calculator',
    'selling-fees-compared',
    'monthly-or-pay-once',
  ],
};
