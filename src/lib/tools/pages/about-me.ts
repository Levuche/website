import type { ToolPage } from './types.ts';

export const aboutMePage: ToolPage = {
  slug: 'about-me-writer',
  group: 'words',
  name: 'About me writer',
  line: 'Who you are, in four lengths.',
  sample: 'From a line to an about page',
  art: {
    things: 'pencil',
    scene: 'close',
    paint: {
      bg: '#F7F3EC',
      surface: '#FFFFFF',
      text: '#20201E',
      accent: '#A8401C',
    },
  },
  title: 'About me generator: four lengths to copy',
  description:
    'Answer six small questions about you and your work. Get an about me text in four lengths, from one line under your name to a whole page. Free, no account.',
  lead: 'Answer six small questions: what you are, where, for whom, how it started and what you do on a day off. You get it back in four lengths, from one line to an about page.',
  how: {
    title: 'How it’s put together',
    text: 'What you do comes first, then who it’s for, then your story, then something that isn’t work. The short ones stop early. No line is invented: each one is something you typed.',
  },
  guide: {
    before: 'A good text brings people to the button.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'to see what they need when they get there.',
  },
  tips: {
    title: 'Hard to write about yourself?',
    items: [
      {
        title: 'Tell it to a friend first',
        text: 'Say it out loud, record it on your phone and type what you said. It’s already better than what you’d write.',
      },
      {
        title: 'Leave out the years',
        text: '“12 years of experience” makes people count. “I’ve baked for four hundred birthdays” makes them see it.',
      },
      {
        title: 'I, not we',
        text: 'If you work alone, say so. People like to know who answers, and “we” makes them wonder who the others are.',
      },
    ],
  },
  examples: {
    title: 'See one on a page',
    text: 'Two example pages built with Levuche. A few words about the person, close to what they sell.',
    pages: ['coaching/second-draft-days', 'art/charcoal-nights'],
    all: {
      href: '/examples/coaching',
      label: 'See all coaching and teaching pages',
    },
  },
  questions: {
    title: 'Questions about writing one',
    items: [
      {
        question: 'How long should it be?',
        answer:
          'One line under your name, two sentences in a bio, and five or six on an about page. If you need more, put a picture in between.',
      },
      {
        question: 'Do I write “I” or my name?',
        answer:
          '“I” on your own page. Your name for a poster or a program, where someone else is introducing you.',
      },
      {
        question: 'I do three different things. Which one goes in?',
        answer:
          'The one you’d like more of. The others can be links on the page. A list of three jobs in one sentence sounds like none of them.',
      },
      {
        question: 'Is what I type kept?',
        answer:
          'No. It stays in this tab and is gone when you close it. If you press Keep this page, it goes with you to the editor.',
      },
    ],
  },
  related: [
    'instagram-bio-generator',
    'slogan-ideas',
    'faq-writer',
    'link-in-bio-page-maker',
  ],
};
