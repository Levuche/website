import type { ToolPage } from './types.ts';

export const wordsToMinutesPage: ToolPage = {
  slug: 'words-to-minutes-calculator',
  group: 'words',
  name: 'Words to minutes calculator',
  line: 'How long your script takes to say.',
  sample: '750 words, as you’d talk',
  art: {
    things: 'stopwatch',
    scene: 'still',
    paint: {
      bg: '#E3DBFF',
      surface: '#F9F7FF',
      text: '#1F1440',
      accent: '#5A35B8',
    },
  },
  title: 'Words to minutes: how long is your script?',
  description:
    'Paste a script or type a number of words to see how long it takes to say, slow, usual or quick, and how many words fit in your slot. Nothing is sent.',
  lead: 'Paste your script, or type how many words it has. You see how long it takes to say at your speed, and how many words you have room for.',
  how: {
    title: 'How it’s worked out',
    text: 'Your words, divided by how many you say in a minute. Here slow is 110, as in a lesson, usual is 140, as with a friend, and quick is 170, as in a short video. Then the pauses are added, because they take time too.',
  },
  guide: {
    before: 'A video people finish can sell something at the end.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience with one page',
    after: 'says what that could be.',
  },
  tips: {
    title: 'From people who talk for a living',
    items: [
      {
        title: 'Everyone is quicker on the day',
        text: 'Nerves make you talk faster. Write a little less than fits, and use the time to breathe.',
      },
      {
        title: 'Cut the first paragraph',
        text: 'It’s mostly you warming up. Start with the second one, and see if anyone misses anything.',
      },
      {
        title: 'Mark where you stop',
        text: 'Put a line in your script after each thought. A second of quiet there is worth more than another example.',
      },
    ],
  },
  examples: {
    title: 'See a page for videos and talks',
    text: 'Two example pages built with Levuche. The newest one plays on the page, with a link to the notes.',
    pages: ['coaching/leadership-lab', 'fitness/strong-at-home'],
    all: { href: '/examples/coaching', label: 'See all coaching pages' },
  },
  questions: {
    title: 'Questions about timing a script',
    items: [
      {
        question: 'How many words is a five minute speech?',
        answer:
          'About 550 if you talk slowly and 700 at a usual speed. For a wedding or a hall with an echo, take the smaller one.',
      },
      {
        question: 'How many words fit in a one minute video?',
        answer:
          'Around 170 if you’re quick, and 140 if you want to be understood with the sound of a street behind you.',
      },
      {
        question: 'Do you keep the text I paste?',
        answer:
          'No. It’s counted on your own phone or computer. It isn’t sent to us, and it isn’t on the page you can keep.',
      },
      {
        question: 'Does it work in other languages?',
        answer:
          'It counts words with spaces between them, so yes for most. The speeds are for English. Read one page with a clock to find your own.',
      },
    ],
  },
  related: [
    'youtube-money-calculator',
    'podcast-name-ideas',
    'course-price-calculator',
    'link-in-bio-page-maker',
  ],
};
