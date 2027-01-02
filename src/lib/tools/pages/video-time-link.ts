import type { ToolPage } from './types.ts';

export const videoTimeLinkPage: ToolPage = {
  slug: 'youtube-time-link-maker',
  group: 'pages',
  name: 'YouTube time link',
  line: 'Starts the video at the right second.',
  sample: 'For a message or a website',
  art: {
    things: 'stopwatch+play button',
    scene: 'color',
    paint: {
      bg: '#C9D8FF',
      surface: '#FFFFFF',
      text: '#0A1A3F',
      accent: '#C3261A',
    },
  },
  title: 'YouTube timestamp link: start at a certain time',
  description:
    'Paste a YouTube link, type the minute and second, and get a link that starts the video right there. Also as code for a website. Free, no account needed.',
  lead: 'Paste the link to a video and type when it should start. You get a short link to that second, one with words around it, and the code for a website.',
  how: {
    title: 'How it finds the second',
    text: 'The link says which video it is and how many seconds in it should begin. The tool takes the video out of any YouTube link, also a short or a live one, and adds the seconds up for you.',
  },
  guide: {
    before: 'Do you teach something in your videos?',
    path: '/blog/guides/digital-product-ideas',
    title: 'Ideas for things to sell as a file',
    after: 'has ideas for what to sell beside them.',
  },
  tips: {
    title: 'Send people to the right part',
    items: [
      {
        title: 'Start a moment early',
        text: 'Two or three seconds before the good part. A phone needs that long to show anything.',
      },
      {
        title: 'Say what they’ll see',
        text: '“From 1:35 you see the dough” tells people if it’s for them. A link alone says nothing.',
      },
      {
        title: 'Give your video chapters',
        text: 'Write the times under the video, starting with 0:00, one on each line. Then viewers find the part themselves.',
      },
    ],
  },
  examples: {
    title: 'See a page with the right part on it',
    text: 'Two example pages built with Levuche, for people who teach. The video, and the steps in words below it.',
    pages: ['coaching/spanish-with-sol', 'coaching/piano-for-grown-ups'],
    all: {
      href: '/examples/coaching',
      label: 'See all coaching and teaching pages',
    },
  },
  questions: {
    title: 'Questions about time links',
    items: [
      {
        question: 'Can the video also stop at a second?',
        answer:
          'Not with a link. On a website it can: add “&end=” and the second to the address in the code.',
      },
      {
        question: 'Does it work in the app?',
        answer:
          'Yes. On a phone the YouTube app opens the video and jumps to the time.',
      },
      {
        question: 'Can I link to a second in a short?',
        answer:
          'The link opens the short as an ordinary video, and that starts at your second. Most shorts are too brief to need it.',
      },
      {
        question: 'Why does the website’s code say “nocookie”?',
        answer:
          'That’s YouTube’s own address for people who want fewer cookies on their page. The video is the same.',
      },
    ],
  },
  related: [
    'youtube-subscribe-link-maker',
    'youtube-title-ideas',
    'words-to-minutes-calculator',
    'video-hook-ideas',
  ],
};
