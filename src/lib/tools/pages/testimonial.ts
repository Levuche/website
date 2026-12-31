import type { ToolPage } from './types.ts';

export const testimonialPage: ToolPage = {
  slug: 'testimonial-maker',
  group: 'words',
  name: 'Testimonial maker',
  line: 'Kind words, tidied up, and how to ask for more.',
  sample: 'From a message a customer sent',
  art: {
    things: 'envelope',
    scene: 'still',
    paint: {
      bg: '#CDEFE0',
      surface: '#F5FFFA',
      text: '#0E2E22',
      accent: '#0C6B48',
    },
  },
  title: 'Testimonial maker: from a message to your page',
  description:
    'Paste what a customer wrote and get it ready to show, with their name and what they bought. Plus two messages: to ask for a few words, and if you may use them.',
  lead: 'Paste a nice message from a customer. You get it ready to show, on a page of your own, and two messages to send: one to ask for more, one to ask if you may use it.',
  how: {
    title: 'What happens to the words',
    text: 'Nothing but the edges. Extra spaces and quote marks go, and the first sentence comes forward, because that’s the one people read. Not a word of what they wrote is changed, and we never see it.',
  },
  guide: {
    before: 'Kind words work best beside a price.',
    path: '/blog/guides/sales-page-checklist',
    title: 'Go through the sales page checklist',
    after: 'for the other things people look for.',
  },
  tips: {
    title: 'What makes people believe it',
    items: [
      {
        title: 'A person, not “a happy customer”',
        text: 'A first name and what they bought is enough. If they don’t want to be named, “A bride in Leeds” still beats nobody.',
      },
      {
        title: 'A small complaint in it',
        text: '“I was nervous about ordering online, but” is the best start there is. It’s what the next person is thinking.',
      },
      {
        title: 'Three good ones',
        text: 'Nobody reads thirty. Take one about the result, one about how easy it was, and one about you.',
      },
    ],
  },
  examples: {
    title: 'See kind words on a page',
    text: 'Two example pages built with Levuche. What buyers said is right beside what there is to buy.',
    pages: ['art/fireside-knits', 'digital/pine-and-pixel'],
    all: { href: '/examples', label: 'See all example pages' },
  },
  questions: {
    title: 'Questions about testimonials',
    items: [
      {
        question: 'Do I have to ask before I show it?',
        answer:
          'Yes, when it came in a message or an email. They wrote it to you, not to everyone. The second message here asks in two lines.',
      },
      {
        question: 'May I fix a spelling mistake?',
        answer:
          'A typing slip, yes, if you tell them. Don’t make it sound better than it was. People can tell, and so can the one who wrote it.',
      },
      {
        question: 'I’m new and have none. What do I do?',
        answer:
          'Give your first three customers a lower price and ask for two honest lines. Never write one yourself: in many countries that’s against the law.',
      },
      {
        question: 'Can I offer something for one?',
        answer:
          'A thank-you afterward is fine. If you promise it first, you have to say so beside the words, and people trust them less.',
      },
    ],
  },
  related: [
    'google-review-link-generator',
    'link-in-bio-checker',
    'price-list-maker',
    'link-in-bio-page-maker',
  ],
};
