import type { ToolPage } from './types.ts';

export const podcastNamesPage: ToolPage = {
  slug: 'podcast-name-ideas',
  group: 'words',
  name: 'Podcast name ideas',
  line: 'Ten names for your topic, and how to test them.',
  sample: 'A show about gardening',
  art: {
    things: 'microphone',
    scene: 'still',
    paint: {
      bg: '#FFD9A0',
      surface: '#FFF7EA',
      text: '#2C1608',
      accent: '#B23A0E',
    },
  },
  title: 'Podcast name generator: ideas by topic',
  description:
    'Type what your show is about and how it should feel, and get ten podcast names to copy. See which ones a phone cuts, and how to test them. Free.',
  lead: 'Say what your show is about and how it should feel. You get ten names, and a quick way to find out which one people remember.',
  how: {
    title: 'How to choose between them',
    text: 'A good name is easy to say, easy to spell and not taken. The list is where you start. These four checks take an evening and save you from changing it at episode 12.',
  },
  guide: {
    before: 'A show with a few hundred listeners can sell something, too.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience with one page',
    after: 'helps you choose what.',
  },
  tips: {
    title: 'What people with a show would tell you',
    items: [
      {
        title: 'You’ll say it 200 times',
        text: 'It opens every episode. Read it out loud with your real first sentence after it. If you trip, so will your guests.',
      },
      {
        title: 'Leave “podcast” out of it',
        text: 'They’re in a podcast app already. Those seven letters are better spent on the topic.',
      },
      {
        title: 'The line under it does the explaining',
        text: 'A playful name works when the line below says who it’s for. “Too Much Gardening: for people with one balcony.”',
      },
    ],
  },
  examples: {
    title: 'See a page for a show',
    text: 'Two example pages built with Levuche. The newest episode is at the top, and one link works in every app.',
    pages: ['writers/the-cricket-pod', 'writers/the-money-diaries-pod'],
    all: {
      href: '/examples/writers',
      label: 'See all writer and podcast pages',
    },
  },
  questions: {
    title: 'Questions about naming a show',
    items: [
      {
        question: 'Can I use one of these names?',
        answer:
          'Yes, they’re free to use. They’re made from your topic, so someone else may have thought of the same one. Look it up first.',
      },
      {
        question: 'Should my own name be in it?',
        answer:
          'If people already know you, yes. If they don’t yet, put the topic first, since that’s what they search for.',
      },
      {
        question: 'Can I change it later?',
        answer:
          'You can, and people who follow the show keep it. You lose the ones who look for the old name, so do it early if you do it.',
      },
      {
        question: 'Do you keep what I type?',
        answer:
          'No. The names are put together on your own phone or computer. Your topic is saved only if you keep the page.',
      },
    ],
  },
  related: [
    'link-in-bio-page-maker',
    'media-kit-maker',
    'bio-fonts',
    'monthly-or-pay-once',
  ],
};
