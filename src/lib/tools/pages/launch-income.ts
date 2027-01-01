import type { ToolPage } from './types.ts';

export const launchIncomePage: ToolPage = {
  slug: 'launch-income-planner',
  group: 'fees',
  name: 'Launch income planner',
  line: 'A slow week, a good one and the plan.',
  sample: '600 emails, 3,000 followers',
  art: {
    things: 'flag+calendar',
    scene: 'color',
    paint: {
      bg: '#EAF2FF',
      surface: '#FFFFFF',
      text: '#0B1B3B',
      accent: '#0057D9',
    },
  },
  title: 'Launch income planner for a digital product',
  description:
    'Type your list, your followers, your price and the first-days discount. See what launch week leaves you if it goes slowly, as planned, or well. Free.',
  lead: 'Type who will hear about it, your price and what it cost you to make. You see what’s left after launch week, if it goes slowly, as planned or well.',
  how: {
    title: 'How it’s worked out',
    text: 'People on your list and followers are counted apart, because they buy so differently. Half of the buyers get the first-days price. Then the fees and what it cost you go off.',
  },
  guide: {
    before: 'You can know before you build it.',
    path: '/blog/guides/pre-sell-a-digital-product',
    title: 'How to sell a product before it’s finished',
    after: 'shows how to ask.',
  },
  tips: {
    title: 'A calmer launch week',
    items: [
      {
        title: 'Tell them on a Tuesday, remind them on Sunday',
        text: 'Many buy on the last evening of the first price. If you don’t write that day, you lose them, and not because they didn’t want it.',
      },
      {
        title: 'Three people first',
        text: 'Give it to three buyers a week early. They find the broken link, and you have three kind sentences for the page.',
      },
      {
        title: 'Plan the week after',
        text: 'It gets quiet. Know now what you’ll post then, so that a slow Monday doesn’t feel like a failure.',
      },
    ],
  },
  examples: {
    title: 'See a page for one product',
    text: 'Two example pages built with Levuche. What it is, what’s inside, the price and a button.',
    pages: ['digital/social-calendar-co', 'digital/wedding-planner-pack'],
    all: { href: '/examples/digital', label: 'See all digital product pages' },
  },
  questions: {
    title: 'Questions about a launch',
    items: [
      {
        question: 'Are 3% of a list and 0.3% of followers right?',
        answer:
          'They’re a careful start for a first launch. If you’ve sold something before, use your own numbers. If you haven’t, plan with the slow week.',
      },
      {
        question: 'Do I need a discount for the first days?',
        answer:
          'You need a reason to buy now. A lower price is one. A bonus, a live call or a number of seats works too, and costs you less.',
      },
      {
        question: 'What counts as the cost?',
        answer:
          'What you paid: a designer, a tool, a proofreader, ads. Your hours aren’t in there. Put them in if you want to see when they’re paid.',
      },
      {
        question: 'What about after the week?',
        answer:
          'It keeps selling, slower. A small product can earn more in the year after than in its first week, as long as the page stays easy to find.',
      },
    ],
  },
  related: [
    'digital-product-price-finder',
    'break-even-calculator',
    'followers-needed-calculator',
    'discount-calculator',
  ],
};
