import type { ToolPage } from './types.ts';

export const videoHooksPage: ToolPage = {
  slug: 'video-hook-ideas',
  group: 'words',
  name: 'Video hook ideas',
  line: 'First lines for a short video.',
  sample: 'And a last one for your link',
  art: {
    things: 'clapper',
    scene: 'rays',
    paint: {
      bg: '#FFC7E3',
      surface: '#FFF0F7',
      text: '#3A0A26',
      accent: '#B0126B',
    },
  },
  title: 'Hook generator: ten first lines for a video',
  description:
    'Type your topic, who it’s for and what people get wrong. Get ten hooks for a short video, and two last lines that send people to your link. Free to copy.',
  lead: 'Say what your video is about, who it’s for and what people get wrong. You get ten first lines, each of another kind, and two last lines that lead to your page.',
  how: {
    title: 'Why ten kinds',
    text: 'A mistake, a question, a list, a test: people stop for different reasons, and you don’t know yet which one works for yours. Your own words go into each, so it sounds like your topic and not like everyone’s.',
  },
  guide: {
    before: 'After the video comes the page.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'shows what to put there.',
  },
  tips: {
    title: 'The first two seconds',
    items: [
      {
        title: 'Leave out hello',
        text: '“Hi everyone, welcome back” is where thumbs move. Say the good part, then say who you are, if you still need to.',
      },
      {
        title: 'Move',
        text: 'Pour, cut, open or walk while you say it. A face that sits still and talks looks like an ad.',
      },
      {
        title: 'Look in your comments',
        text: 'The question with the most likes under your last video is a first line already, in the words people use.',
      },
    ],
  },
  examples: {
    title: 'See where a video can lead',
    text: 'Two example pages built with Levuche. The link in the bio, with the thing from the video on top.',
    pages: ['travel/street-eats-atlas', 'food/lazy-gourmet-lou'],
    all: { href: '/examples/food', label: 'See all food pages' },
  },
  questions: {
    title: 'Questions about hooks',
    items: [
      {
        question: 'What is a hook?',
        answer:
          'The first thing people see and hear, before they decide to stay. In a short video it’s one or two seconds. In an email it’s the subject.',
      },
      {
        question: 'Isn’t this clickbait?',
        answer:
          'Only if the video doesn’t keep the promise. “Three things I’d tell a friend” is fine when there are three, and they’re good.',
      },
      {
        question: 'Can I use the same one twice?',
        answer:
          'Yes, with a month in between and another topic. Most people didn’t see the first. If one works, it’s yours.',
      },
      {
        question: 'Do they work for a long video or a podcast?',
        answer:
          'The questions and the stories do. For a long one, say in the first half minute what they’ll know at the end.',
      },
    ],
  },
  related: [
    'words-to-minutes-calculator',
    'instagram-bio-generator',
    'followers-needed-calculator',
    'link-in-bio-page-maker',
  ],
};
