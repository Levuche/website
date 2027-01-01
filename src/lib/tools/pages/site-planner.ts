import type { ToolPage } from './types.ts';

export const sitePlannerPage: ToolPage = {
  slug: 'one-page-website-planner',
  group: 'pages',
  name: 'One-page website planner',
  line: 'What goes on it, from top to bottom.',
  sample: 'For a shop, a salon, a class or you',
  art: {
    things: 'browser+checklist',
    scene: 'still',
    paint: {
      bg: '#FFCFA8',
      surface: '#FFF5EA',
      text: '#3A1A0B',
      accent: '#A8431B',
    },
  },
  title: 'One-page website planner: what to put where',
  description:
    'Pick what your page is for: a shop, bookings, a cafe, lessons, a following or work. Get the parts from top to bottom, with what to write in each. Free.',
  lead: 'Pick what your page is for and the one thing visitors should do. You get its parts from top to bottom, with what to write in each, and a page in that order to look at.',
  how: {
    title: 'How the order is chosen',
    text: 'By what a visitor asks next. First “am I in the right place?”, then “what does it cost?”, then “can I trust this?”, then the small questions. Each kind of page answers them in another order.',
  },
  guide: {
    before: 'Once it’s written, check it.',
    path: '/blog/guides/sales-page-checklist',
    title: 'The sales page checklist',
    after: 'has the points to go through.',
  },
  tips: {
    title: 'Easier than a whole website',
    items: [
      {
        title: 'Write it in your notes first',
        text: 'Seven short parts, on the sofa. Then building it is only putting things in, and you don’t sit in front of an empty page.',
      },
      {
        title: 'Steal the questions',
        text: 'Open your messages and look for question marks. That’s your page, in your customers’ words and in their order.',
      },
      {
        title: 'Leave out the history',
        text: 'Nobody has ever booked a haircut because a salon was founded in 2011. One line about you, near the end, is plenty.',
      },
    ],
  },
  examples: {
    title: 'See finished ones',
    text: 'Two example pages built with Levuche. Everything on one page, in an order that makes sense on a phone.',
    pages: ['local/the-tailors-nook', 'coaching/maths-made-kind'],
    all: { href: '/examples', label: 'See all example pages' },
  },
  questions: {
    title: 'Questions about a one-page site',
    items: [
      {
        question: 'Is one page enough for a business?',
        answer:
          'For a small one, mostly yes. People want to know what it is, what it costs and how to get it. If you have a hundred products, you need a shop with search.',
      },
      {
        question: 'How long may it be?',
        answer:
          'As long as it answers something. Five to seven parts is usual. If a part makes you yawn when you read it, take it out.',
      },
      {
        question: 'Can Google find a single page?',
        answer:
          'Yes. Say in plain words what you do and where, once near the top. “Haircuts in Leeds” does more than a clever slogan.',
      },
      {
        question: 'What do I need before I start?',
        answer:
          'Three photos, your prices and one free hour. The rest you can add next week.',
      },
    ],
  },
  related: [
    'link-in-bio-page-maker',
    'faq-writer',
    'about-me-writer',
    'button-text-ideas',
  ],
};
