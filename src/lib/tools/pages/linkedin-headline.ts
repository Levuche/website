import type { ToolPage } from './types.ts';

export const linkedinHeadlinePage: ToolPage = {
  slug: 'linkedin-headline-ideas',
  group: 'words',
  name: 'LinkedIn headline ideas',
  line: 'Six lines for under your name.',
  sample: 'With what shows beside a comment',
  art: {
    things: 'briefcase+speech burst',
    scene: 'still',
    paint: {
      bg: '#D8E6F5',
      surface: '#FFFFFF',
      text: '#10243B',
      accent: '#0A5C9E',
    },
  },
  title: 'LinkedIn headline generator for freelancers',
  description:
    'Say what you are, who you work for and what’s different afterwards. Get six LinkedIn headlines, and see how much of each shows beside a comment. Free.',
  lead: 'Say what you are, who for and what changes because of you. You get six headlines, and beside each one the part that shows under a comment.',
  how: {
    title: 'What it puts first',
    text: 'The word someone would search for: “bookkeeper”, not “numbers person”. LinkedIn takes 220 characters, but beside a comment and in a search only about the first 60 show. So the job and the people come first, and the proof after.',
  },
  guide: {
    before: 'Someone opened your profile. Now what?',
    path: '/blog/guides/make-money-with-a-small-audience',
    title: 'How to earn from a small audience',
    after: 'is about turning that into work.',
  },
  tips: {
    title: 'A line that brings work',
    items: [
      {
        title: 'Write it for the client',
        text: 'Other people in your job understand your words for it. The one who pays may not.',
      },
      {
        title: 'A number beats a feeling',
        text: '“34 cafes since 2019” can be checked. “Passionate about cafes” can’t.',
      },
      {
        title: 'Then comment',
        text: 'The headline is seen when you write something useful under someone else’s post. That’s where it works.',
      },
    ],
  },
  examples: {
    title: 'See a page for your profile’s link',
    text: 'Two example pages built with Levuche. What you do, what it costs and a way to ask.',
    pages: ['coaching/clearwater-coaching', 'digital/pitch-deck-lab'],
    all: {
      href: '/examples/coaching',
      label: 'See all coaching and teaching pages',
    },
  },
  questions: {
    title: 'Questions about LinkedIn headlines',
    items: [
      {
        question: 'Is it bad to say I’m looking for work?',
        answer:
          'No. Say what kind and from when. “Bookkeeper, free from March” is useful to someone. “Open to anything” is hard to help with.',
      },
      {
        question: 'Where do I change it?',
        answer:
          'On your profile, press the pencil at the top. The headline is right under your name.',
      },
      {
        question: 'Can I use symbols between the parts?',
        answer:
          'A straight line or a dot is fine. Stars and rockets take room from words people search for.',
      },
      {
        question: 'How do you know that 60 show?',
        answer:
          'It’s what guides from people who work with LinkedIn measure, and it changes with the screen. Treat it as “about 60”.',
      },
    ],
  },
  related: [
    'about-me-writer',
    'slogan-ideas',
    'portfolio-page-maker',
    'character-counter',
  ],
};
