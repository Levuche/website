import type { ToolPage } from './types.ts';

export const gridPlannerPage: ToolPage = {
  slug: 'instagram-grid-planner',
  group: 'pages',
  name: 'Instagram grid planner',
  line: 'See your next posts beside each other.',
  sample: 'Up to 12 pictures',
  art: {
    things: 'polaroid+frame',
    scene: 'color',
    paint: {
      bg: '#D7E0C8',
      surface: '#FFFFFF',
      text: '#252A1C',
      accent: '#4B6B2A',
    },
  },
  title: 'Instagram grid planner',
  description:
    'Pick up to 12 pictures and see how they look together on your Instagram profile, three to a row. Move them until it fits. No account, and nothing is sent.',
  lead: 'Pick your next pictures and see them as your profile would show them. Move one forward or back until they look right together.',
  how: {
    title: 'How a profile shows them',
    text: 'Three to a row, each 3 wide and 4 high, and always the middle of the picture. The newest one is at the top left. The tool cuts your pictures the same way, so you see what goes missing.',
  },
  guide: {
    before: 'People who like your profile press your link.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'is about what they find there.',
  },
  tips: {
    title: 'A profile that says what you do',
    items: [
      {
        title: 'The first nine count',
        text: 'That’s what fits on a phone. Your work, you at work, and one kind word from a customer.',
      },
      {
        title: 'Mix near and far',
        text: 'Close-ups only are tiring. Put something with air around it in between.',
      },
      {
        title: 'Pin what sells',
        text: 'You can pin three posts to the top. Use them for your prices, your best work and how to order.',
      },
    ],
  },
  examples: {
    title: 'See the page behind a profile',
    text: 'Two example pages built with Levuche. The pictures again, now with a price and a button.',
    pages: ['art/north-light-photo', 'beauty/the-capsule-edit'],
    all: { href: '/examples/art', label: 'See all photography and art pages' },
  },
  questions: {
    title: 'Questions about planning a grid',
    items: [
      {
        question: 'Can it post for me?',
        answer:
          'No. It only shows you how it looks, and it never asks for your password. You post on your phone, the last picture first.',
      },
      {
        question: 'Can I see the posts I already have?',
        answer:
          'Take a screenshot of each one or save the pictures, and pick them here behind the new ones.',
      },
      {
        question: 'Do you keep my pictures?',
        answer:
          'No. They’re opened in your browser and stay there. When you close the page they’re gone, so save the plan as a picture.',
      },
      {
        question: 'Why 3 by 4 and not square?',
        answer:
          'Instagram has shown profiles that way since January 2025. A square post gets cut at the sides a little.',
      },
    ],
  },
  related: [
    'carousel-splitter',
    'highlight-cover-maker',
    'caption-ideas',
    'instagram-bio-generator',
  ],
};
