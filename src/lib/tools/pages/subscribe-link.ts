import type { ToolPage } from './types.ts';

export const subscribeLinkPage: ToolPage = {
  slug: 'youtube-subscribe-link-maker',
  group: 'pages',
  name: 'YouTube subscribe link',
  line: 'A link that asks people to subscribe.',
  sample: 'And a code to print',
  art: {
    things: 'play button+cursor',
    scene: 'color',
    paint: {
      bg: '#FFD9D6',
      surface: '#FFFFFF',
      text: '#2A0705',
      accent: '#B81D12',
    },
  },
  title: 'YouTube subscribe link generator',
  description:
    'Type your channel’s @name and get a link that opens your channel and asks people to subscribe. With a line to copy for under your videos. Free.',
  lead: 'Type your channel’s @name. You get a link that opens your channel and asks “Subscribe?”, a line to put under your videos, and a button to try it.',
  how: {
    title: 'What the link does',
    text: 'It’s the address of your channel with a few more letters at the end. They tell YouTube to show a small question with a Subscribe button. In the YouTube app the channel simply opens, with its usual button.',
  },
  guide: {
    before: 'A subscriber is a start.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'shows what to do with the first few hundred.',
  },
  tips: {
    title: 'Where the link works best',
    items: [
      {
        title: 'Under each video',
        text: 'In the first line of the text, before “more”. That’s the only line most people see.',
      },
      {
        title: 'In your newsletter',
        text: 'Those people already like you. Many have never noticed that you make videos.',
      },
      {
        title: 'On your own page',
        text: 'Put it beside the newest video, so they can look first and decide then.',
      },
    ],
  },
  examples: {
    title: 'See pages with a video on them',
    text: 'Two example pages built with Levuche. A video, a button, and what else there is.',
    pages: ['coaching/code-kitchen', 'music/polar-echo'],
    all: { href: '/examples/music', label: 'See all music pages' },
  },
  questions: {
    title: 'Questions about the subscribe link',
    items: [
      {
        question: 'Why don’t I see the question?',
        answer:
          'You’re probably signed in as that channel, and you can’t subscribe to yourself. Open the link in a private window or on another phone.',
      },
      {
        question: 'Does it subscribe people by itself?',
        answer:
          'No. It only asks. They press the button or they don’t, and nobody can be made to.',
      },
      {
        question: 'My channel has no handle. What now?',
        answer:
          'Paste the address of your channel as it is. The one with “/channel/” and a long row of letters works, too.',
      },
      {
        question: 'Is this allowed?',
        answer:
          'Yes, asking is. Buying subscribers or trading them with other channels is against YouTube’s rules.',
      },
    ],
  },
  related: [
    'youtube-time-link-maker',
    'youtube-channel-name-ideas',
    'youtube-money-calculator',
    'youtube-title-ideas',
  ],
};
