import type { ToolPage } from './types.ts';

export const campaignLinksPage: ToolPage = {
  slug: 'campaign-link-builder',
  group: 'pages',
  name: 'Campaign link builder',
  line: 'See which link brought people.',
  sample: 'For a newsletter, a bio and a flyer',
  art: {
    things: 'target',
    scene: 'still',
    paint: {
      bg: '#FFD0B8',
      surface: '#FFF4ED',
      text: '#3A1405',
      accent: '#B33A0E',
    },
  },
  // words-ok: UTM. The name people look for in their visit counter.
  title: 'UTM link builder: one link for each place',
  // words-ok: UTM. The name people look for in their visit counter.
  description:
    'Type your address once and get a UTM link for every place you share it: newsletter, bio, flyer. Always spelled the same way. Free, no account.',
  lead: 'Type your address once and list where you’ll share it. You get one link for each place, so your visit counter can say which of them worked.',
  how: {
    title: 'What the extra words do',
    // words-ok: utm_source. The name people look for in their visit counter.
    text: 'They sit after a question mark at the end of your address. The page opens as before, and the counter on your site reads them as utm_source, utm_medium and utm_campaign.',
  },
  guide: {
    before: 'Knowing where people come from helps only if the page works.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'before you send more of them.',
  },
  tips: {
    title: 'Before you share them',
    items: [
      {
        title: 'Don’t use them inside your own site',
        text: 'A tagged link from your home page to your shop makes your own visitor look like a new one from somewhere else.',
      },
      {
        title: 'Hide the long part',
        text: 'In a newsletter, put the link on words. On paper, make a code of it. Nobody types a question mark.',
      },
      {
        title: 'Never put a person in it',
        text: 'Don’t use a customer’s name or email as a tag. The address is seen by every site and app that handles the link.',
      },
    ],
  },
  examples: {
    title: 'Give people somewhere to land',
    text: 'Two example pages built with Levuche. Each starts with the one thing the link promised.',
    pages: ['art/glaze-and-gather', 'digital/reel-recipes'],
    all: { href: '/examples', label: 'See all example pages' },
  },
  questions: {
    title: 'Questions about campaign links',
    items: [
      {
        // words-ok: UTM. The name people look for in their visit counter.
        question: 'Why do the tags start with UTM?',
        answer:
          'It’s short for the name of the visit counter that used them first. Counters since then read the same names, so your links work with nearly all of them.',
      },
      {
        question: 'Do I need a visit counter?',
        answer:
          'Yes, one on the page people land on. Without it the tags do no harm, but nobody reads them.',
      },
      {
        question: 'My address has a question mark already. Is that a problem?',
        answer:
          'No. The tags are added after what is there. If it has the same tags already, the new ones take their place.',
      },
      {
        question: 'Are the tags bad for search?',
        answer:
          'No, as long as the page names its own plain address as the main one, which most site builders do by themselves. Don’t use tagged links between your own pages.',
      },
    ],
  },
  related: [
    'link-qr-code-maker',
    'link-in-bio-checker',
    'link-preview-checker',
    'email-signature-maker',
  ],
};
