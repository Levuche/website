import { priceGuide, type ToolPage } from './types.ts';

export const cakePage: ToolPage = {
  slug: 'cake-price-calculator',
  group: 'prices',
  name: 'Cake price calculator',
  line: 'A price that covers ingredients and time.',
  sample: 'A cake for 12 people',
  art: {
    things: 'cake',
    scene: 'still',
    paint: {
      bg: '#FFD6E8',
      surface: '#FFF5FA',
      text: '#4A0E2E',
      accent: '#B3125F',
    },
  },
  title: 'Cake price calculator: what to charge for a cake',
  description:
    'Work out what to charge for a cake from your ingredients, your hours and your profit. Free, with no account, in dollars, rupees, pounds or euros.',
  lead: 'Find the price that pays for your ingredients and your time, then put it on a page your customers can order from.',
  how: {
    title: 'How the price is worked out',
    text: 'Pay for what goes into the cake, pay yourself for the hours, then add profit. These lines use the numbers you typed above.',
  },
  guide: priceGuide(
    'Most price questions come from people who can’t find a price.'
  ),
  tips: {
    title: 'What bakers forget to count',
    items: [
      {
        title: 'The hours around the baking',
        text: 'Shopping, washing up, answering messages and handing the cake over are part of the order. Time one cake from the first message to the last wipe of the counter, and use that number.',
      },
      {
        title: 'The small things',
        text: 'Boards, boxes, ribbon, dowels, piping bags and gel colors add up to more than a bag of flour. Write down what one order uses, and put it under Box and board.',
      },
      {
        title: 'The oven and the mixer',
        text: 'Power, repairs and the next mixer come out of your profit. If 20% on top leaves you short at the end of a busy month, try 30% and see how many people still say yes.',
      },
    ],
  },
  examples: {
    title: 'See it on a baker’s page',
    text: 'Two example pages built with Levuche. Each price sits right beside the item, so nobody has to write and ask.',
    pages: ['food/little-lantern-bakery', 'food/chai-and-crumble'],
    all: { href: '/examples/food', label: 'See all food pages' },
  },
  questions: {
    title: 'Questions bakers ask',
    items: [
      {
        question: 'Should I pay myself for my time?',
        answer:
          'Yes. Baking, decorating, washing up and handing over the cake are all work. If you leave your hours out, you earn less the more you sell.',
      },
      {
        question: 'What if another baker charges less?',
        answer:
          'Check what theirs includes: size, filling, decoration and delivery. If yours takes more hours, say so on your page. A plainer cake at a lower price is another way to meet them.',
      },
      {
        question: 'Should delivery be in the price?',
        answer:
          'Keep it apart. Show the cake’s price and a delivery price, so people who collect pay less.',
      },
      {
        question: 'Does Levuche keep what I type?',
        answer:
          'No. The sum is done on your own phone or computer. Your numbers are saved only if you keep the page.',
      },
    ],
  },
  related: [
    'handmade-price-calculator',
    'price-list-maker',
    'whatsapp-link-maker',
    'art-commission-price-calculator',
    'monthly-or-pay-once',
  ],
};
