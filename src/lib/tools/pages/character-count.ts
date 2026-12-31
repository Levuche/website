import type { ToolPage } from './types.ts';

export const characterCountPage: ToolPage = {
  slug: 'character-counter',
  group: 'words',
  name: 'Character counter',
  line: 'See if it fits before you post it.',
  sample: 'For a bio, a post or a title',
  art: {
    things: 'typewriter',
    scene: 'color',
    paint: {
      bg: '#E7E9FF',
      surface: '#FFFFFF',
      text: '#15163A',
      accent: '#3B3FD8',
    },
  },
  title: 'Character counter for bios, posts and titles',
  description:
    'Paste your text and see its characters, words and lines. It also says whether it fits an Instagram or TikTok bio, a post on X or a YouTube title. Free.',
  lead: 'Type or paste your text and pick where it’s going. You see how long it is, how much room is left, and whether it would fit in seven other places too.',
  how: {
    title: 'How it counts',
    text: 'Each letter, space and line break is one, and so is an emoji. The counting happens on this page, so nothing you type is sent anywhere.',
  },
  guide: {
    before: 'What doesn’t fit in a bio goes on the page behind it.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'to see what belongs there.',
  },
  tips: {
    title: 'When it’s too long',
    items: [
      {
        title: 'Cut the first sentence',
        text: 'Read your text without it. Most of the time nothing is missing, because it only said that something was coming.',
      },
      {
        title: 'Swap three words for one',
        text: '“At this moment in time” is “now”. “In order to” is “to”. Two or three of those make room for a price.',
      },
      {
        title: 'Use the whole line, not the whole box',
        text: 'A caption can be 2,200 characters, and most people see the first line. Write that one as if it were all you get.',
      },
    ],
  },
  examples: {
    title: 'Short words, one page',
    text: 'Two example pages built with Levuche. One line under the name, and everything else a press away.',
    pages: ['digital/pitch-deck-lab', 'coaching/career-compass'],
    all: { href: '/examples/digital', label: 'See all digital product pages' },
  },
  questions: {
    title: 'Questions about counting',
    items: [
      {
        question: 'Do spaces count?',
        answer:
          'Yes, in every app here. The line “Without spaces” is for forms and jobs that ask for it that way.',
      },
      {
        question: 'Why does my app show another number?',
        answer:
          'Emoji, mostly. One can count as two or more, and a post on X counts any link as 23. Letters count the same everywhere.',
      },
      {
        question: 'Do links and hashtags count?',
        answer:
          'Yes, like any other letters. In an Instagram bio, put the link in its own box so that it takes nothing away from the text.',
      },
      {
        question: 'How long should a page’s title in Google be?',
        answer:
          'There’s no limit, but about 60 characters are shown. Put what people search for at the start, so it’s there even when the end is cut.',
      },
    ],
  },
  related: [
    'instagram-bio-generator',
    'words-to-minutes-calculator',
    'bio-fonts',
    'slogan-ideas',
  ],
};
