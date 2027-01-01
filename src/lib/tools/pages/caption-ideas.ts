import type { ToolPage } from './types.ts';

export const captionIdeasPage: ToolPage = {
  slug: 'caption-ideas',
  group: 'words',
  name: 'Caption ideas',
  line: 'Six for one picture, each with an ending.',
  sample: 'Plain, proud or with a wink',
  art: {
    things: 'polaroid+pencil',
    scene: 'still',
    paint: {
      bg: '#F4B6C2',
      surface: '#FFF3F5',
      text: '#2D0F1C',
      accent: '#26614A',
    },
  },
  title: 'Instagram caption ideas that end with your link',
  description:
    'Say what’s in the picture and one thing it can’t show. Get six captions, from plain to funny, each ending with what people should do next. Free to copy.',
  lead: 'Say what’s in the picture, one thing it can’t show and what you sell. You get six captions, each in another tone, and each ends by saying what to do next.',
  how: {
    title: 'How the captions are made',
    text: 'From your own words. The picture comes first, then what nobody can see in it, then one clear ending. A caption with something only you know in it can’t sound like anyone else’s.',
  },
  guide: {
    before: 'If the caption says “link in bio”, look at what’s there.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'has ideas for that page.',
  },
  tips: {
    title: 'Better than “Happy Monday”',
    items: [
      {
        title: 'A number',
        text: '“Eleven hours, two needles, one cat on the pattern.” Numbers make people see the day you had.',
      },
      {
        title: 'What nearly went wrong',
        text: 'The oven that stopped at four. People come back for the end of a story, and nobody comes back for “so proud of this one”.',
      },
      {
        title: 'Write it before you post',
        text: 'On the bus, in your notes. The caption you type while the app is waiting is always the one with the three hearts.',
      },
    ],
  },
  examples: {
    title: 'See the page behind a link',
    text: 'Two example pages built with Levuche. What the picture showed, with its price, right on top.',
    pages: ['local/petal-and-stem', 'local/evergreen-flower-shop'],
    all: { href: '/examples/local', label: 'See all small business pages' },
  },
  questions: {
    title: 'Questions about captions',
    items: [
      {
        question: 'How long should a caption be?',
        answer:
          'As short as the thought. An Instagram caption can be 2,200 characters, but about 125 show before “more”. The character counter tells you where you are.',
      },
      {
        question: 'Does an AI write these?',
        answer:
          'No. They’re sentences your words go into, on this page. That’s why they’re quick, and why you should change one word so it sounds like you.',
      },
      {
        question: 'Should I ask a question at the end?',
        answer:
          'Only one you’d like the answer to. “Lemon or orange next week?” gets answers. “How’s your day?” gets a heart.',
      },
      {
        question: 'Can I use them somewhere else?',
        answer:
          'Yes, on any app. Where a link can be pressed in the text, replace “link in my bio” with the link itself.',
      },
    ],
  },
  related: [
    'hashtag-ideas',
    'character-counter',
    'post-ideas-for-small-businesses',
    'instagram-bio-generator',
  ],
};
