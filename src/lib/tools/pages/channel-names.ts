import type { ToolPage } from './types.ts';

export const channelNamesPage: ToolPage = {
  slug: 'youtube-channel-name-ideas',
  group: 'words',
  name: 'YouTube channel names',
  line: 'Ten names, each with a handle.',
  sample: 'For any topic',
  art: {
    things: 'play button+sparkle',
    scene: 'still',
    paint: {
      bg: '#E9E4FF',
      surface: '#FFFFFF',
      text: '#1B1240',
      accent: '#C1121F',
    },
  },
  title: 'YouTube channel name generator, with a handle',
  description:
    'Type your topic and what kind of videos you make. Get ten YouTube channel names, each with a handle that fits YouTube’s rules, ready to copy and check.',
  lead: 'Say what your channel is about and what kind of videos you make. You get ten names, and the handle that would go with each.',
  how: {
    title: 'What makes a good one',
    text: 'You can say it to someone in a bar, and they find it. So these names use your topic’s own word, no numbers and no clever spelling. The handle is the same name in small letters, up to 30 of them, as YouTube wants it.',
  },
  guide: {
    before: 'A name is an hour’s work. After that,',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'is the better thing to think about.',
  },
  tips: {
    title: 'Before you decide',
    items: [
      {
        title: 'Search for it on YouTube',
        text: 'If someone with your topic has nearly the same name, take another. People will press the older one.',
      },
      {
        title: 'Think of the second year',
        text: '“Sourdough Only” is a problem on the day you’d like to bake a cake.',
      },
      {
        title: 'Ask one person, not twenty',
        text: 'Read them three and ask an hour later which one they remember. That’s your name.',
      },
    ],
  },
  examples: {
    title: 'See the page a channel links to',
    text: 'Two example pages built with Levuche. The name on top, the newest video, and the things people ask for.',
    pages: ['travel/van-life-vik', 'writers/the-cricket-pod'],
    all: {
      href: '/examples/travel',
      label: 'See all travel and lifestyle pages',
    },
  },
  questions: {
    title: 'Questions about channel names',
    items: [
      {
        question: 'Can I change the name later?',
        answer:
          'Yes. YouTube lets you change the name and the handle, though not as often as you like. Old links with the old handle keep working for a while. Printed things don’t change.',
      },
      {
        question: 'My own name or a made-up one?',
        answer:
          'Your own, if the videos are about you or you may switch topics. A made-up one, if you’d like to sell it one day or work with others.',
      },
      {
        question: 'What may be in a handle?',
        answer:
          '3 to 30 letters or numbers. Dots, dashes and low lines are allowed in between, but not at the start or the end.',
      },
      {
        question: 'The handle is taken. Add a number?',
        answer:
          'Better a word: “tv”, “at home”, your town. A number is the first thing people forget.',
      },
    ],
  },
  related: [
    'youtube-channel-description-writer',
    'username-ideas',
    'podcast-name-ideas',
    'youtube-title-ideas',
  ],
};
