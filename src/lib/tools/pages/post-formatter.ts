import type { ToolPage } from './types.ts';

export const postFormatterPage: ToolPage = {
  slug: 'linkedin-text-formatter',
  group: 'words',
  name: 'LinkedIn text formatter',
  line: 'Bold, italics and lists for a post.',
  sample: 'And what shows before “more”',
  art: {
    things: 'letter+pencil',
    scene: 'still',
    paint: {
      bg: '#FFE9DC',
      surface: '#FFFFFF',
      text: '#2B1B33',
      accent: '#8C3A66',
    },
  },
  title: 'LinkedIn text formatter: bold, italics and lists',
  description:
    'Write a post with *stars* for bold, _lines_ for italic and dashes for a list. Copy it into LinkedIn, and see what shows before “more”. Free, no account needed.',
  lead: 'Write your post here. Put stars around what should be bold and lines around what should be italic, then copy it into LinkedIn or any other app.',
  how: {
    title: 'How it can be bold without a button',
    text: 'LinkedIn has no button for bold. But there are letters that are bold by themselves, made for math, and any app shows them. The tool swaps yours for those. That also means a search may not find the word.',
  },
  guide: {
    before: 'A post is read once. A page stays.',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'shows what to put on it.',
  },
  tips: {
    title: 'Posts people finish',
    items: [
      {
        title: 'Two lines, then a gap',
        text: 'Short blocks are easy on a phone. A gray wall gets scrolled past.',
      },
      {
        title: 'Your story, then the point',
        text: 'What happened to you on Tuesday is more interesting than five tips for success.',
      },
      {
        title: 'The link in a comment, or not',
        text: 'Write what’s in it either way. “Link below” alone gives nobody a reason.',
      },
    ],
  },
  examples: {
    title: 'See a page to send readers to',
    text: 'Two example pages built with Levuche. What you do, who for, and a way to talk.',
    pages: ['coaching/career-compass', 'coaching/speak-up-studio'],
    all: {
      href: '/examples/coaching',
      label: 'See all coaching and teaching pages',
    },
  },
  questions: {
    title: 'Questions about formatting a post',
    items: [
      {
        question: 'Does it work on X and Instagram?',
        answer:
          'Yes, and in most apps. X counts these letters double, so a post gets full sooner.',
      },
      {
        question: 'Why do some letters stay plain?',
        answer:
          'Letters with marks, such as é, and other alphabets don’t have a bold form of this kind.',
      },
      {
        question: 'Is it bad for people who can’t see?',
        answer:
          'It can be. Some programs that read a page out skip these letters. Keep it to a few words, and don’t put the important thing only in bold.',
      },
      {
        question: 'Can I make a word underlined?',
        answer: 'Not in a way that looks right everywhere, so we left it out.',
      },
    ],
  },
  related: [
    'linkedin-headline-ideas',
    'bio-fonts',
    'character-counter',
    'about-me-writer',
  ],
};
