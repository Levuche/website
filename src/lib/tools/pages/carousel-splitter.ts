import type { ToolPage } from './types.ts';

export const carouselSplitterPage: ToolPage = {
  slug: 'carousel-splitter',
  group: 'pages',
  name: 'Carousel splitter',
  line: 'One wide photo, cut to swipe through.',
  sample: '2 to 10 parts',
  art: {
    things: 'camera+cursor',
    scene: 'color',
    paint: {
      bg: '#CFE0D6',
      surface: '#FFFFFF',
      text: '#22301A',
      accent: '#2F6B3C',
    },
  },
  title: 'Instagram carousel splitter',
  description:
    'Pick one wide photo and get it cut into 2 to 10 pictures for an Instagram carousel, 1,080 wide each, with a last one that says where to go. Nothing is sent.',
  lead: 'Pick a wide photo and say in how many parts. You get pictures that join up as people swipe, and a last one with your own words.',
  how: {
    title: 'What the splitter does',
    text: 'It takes the biggest part of your photo that has the right shape, and cuts it into equal pictures. Each one is 1,080 wide, as Instagram wants it. All of it happens in your browser.',
  },
  guide: {
    before: 'The last picture sends people somewhere.',
    path: '/blog/guides/sales-page-checklist',
    title: 'What a sales page needs',
    after: 'is about that page.',
  },
  tips: {
    title: 'Photos that work',
    items: [
      {
        title: 'Something that goes on',
        text: 'A table full of cakes, a street, a shelf, a horizon. A portrait has only one part worth seeing.',
      },
      {
        title: 'Big enough',
        text: 'Three parts need about 3,200 dots across. A photo straight from the phone has that, one from a chat often doesn’t.',
      },
      {
        title: 'Words on the first one',
        text: 'Add “swipe” or an arrow in the app if people don’t. After two or three posts yours will know.',
      },
    ],
  },
  examples: {
    title: 'See where the last picture leads',
    text: 'Two example pages built with Levuche. The whole story, and a button at the end.',
    pages: ['travel/last-light-trails', 'art/golden-hour-studio'],
    all: {
      href: '/examples/travel',
      label: 'See all travel and lifestyle pages',
    },
  },
  questions: {
    title: 'Questions about cutting a photo',
    items: [
      {
        question: 'How many pictures can a carousel have?',
        answer:
          'Instagram takes up to 20 today. This tool makes up to 10 parts and one with words, which is as far as most people swipe.',
      },
      {
        question: 'Do they join without a gap?',
        answer:
          'Yes, if you post them in order and in the same shape. Pick the shape once, for the first picture, and the app uses it for all.',
      },
      {
        question: 'How do I save them on a phone?',
        answer:
          'Press Save under each one, in order. “Save all” works too, though some browsers ask first if a site may save several files.',
      },
      {
        question: 'Is my photo sent to you?',
        answer: 'No. It’s cut in your browser. We never see it.',
      },
    ],
  },
  related: [
    'instagram-grid-planner',
    'highlight-cover-maker',
    'caption-ideas',
    'safe-zone-checker',
  ],
};
