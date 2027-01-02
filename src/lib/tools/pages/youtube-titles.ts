import type { ToolPage } from './types.ts';

export const youtubeTitlesPage: ToolPage = {
  slug: 'youtube-title-ideas',
  group: 'words',
  name: 'YouTube title ideas',
  line: 'Ten titles, each with its length.',
  sample: 'And a first line for under it',
  art: {
    things: 'play button+pencil',
    scene: 'still',
    paint: {
      bg: '#FFE9E9',
      surface: '#FFFFFF',
      text: '#1A0606',
      accent: '#C40C0C',
    },
  },
  title: 'YouTube title generator, with each length',
  description:
    'Type what your video is about, what people have at the end and who it’s for. Get ten YouTube titles with their length, and a first line for the description.',
  lead: 'Say what your video is about, what people have at the end and who it’s for. You get ten titles, each with its length, and a first line to put under the video.',
  how: {
    title: 'What each title is for',
    text: 'The first ones are what people type in the search. The later ones make someone stop who wasn’t looking for you. A new channel is found through the first kind, so start there.',
  },
  guide: {
    before:
      'Views are nice. A page under the video is where they turn into something.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'shows how.',
  },
  tips: {
    title: 'Titles people press',
    items: [
      {
        title: 'The topic in the first three words',
        text: 'On a phone the rest is cut. “Tomatoes on a balcony: what I’d do differently” still works when half of it is gone.',
      },
      {
        title: 'Say the title out loud before you film',
        text: 'If you can’t say what the video is called, you don’t know yet what it’s about. Ten minutes now save an evening of cutting.',
      },
      {
        title: 'No capitals all the way',
        text: 'One word in capitals can help. Six look like someone shouting in a library.',
      },
    ],
  },
  examples: {
    title: 'See a page for a channel',
    text: 'Two example pages built with Levuche. The newest video, and what was used in it, one press away.',
    pages: ['coaching/code-kitchen', 'travel/van-life-vik'],
    all: {
      href: '/examples/travel',
      label: 'See all travel and lifestyle pages',
    },
  },
  questions: {
    title: 'Questions about video titles',
    items: [
      {
        question: 'How long can a title be?',
        answer:
          'YouTube takes 100 characters. In a list on a phone about 60 of them show, sometimes fewer. So the important words go first.',
      },
      {
        question: 'Do I need the year in it?',
        answer:
          'For things that change, such as prices or apps, yes. For tomatoes, no. And if you put it in, change it in January.',
      },
      {
        question: 'Is “I tried it for 30 days” a trick?',
        answer:
          'Not if you did. If you didn’t, use another one, because the comments will find out before you’ve finished your coffee.',
      },
      {
        question: 'Where do I put my link?',
        answer:
          'In the first line under the video, before “more”, and once in the video as words on the screen. Say what’s there, not only “links below”.',
      },
    ],
  },
  related: [
    'youtube-money-calculator',
    'video-hook-ideas',
    'words-to-minutes-calculator',
    'podcast-name-ideas',
  ],
};
