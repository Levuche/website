import type { ToolPage } from './types.ts';

export const dmRepliesPage: ToolPage = {
  slug: 'quick-replies-for-sellers',
  group: 'words',
  name: 'Quick replies for sellers',
  line: 'Answers to “how do I buy?” and six more.',
  sample: 'With your price and your days',
  art: {
    things: 'phone+chat',
    scene: 'color',
    paint: {
      bg: '#FFCFA8',
      surface: '#FFF5EA',
      text: '#3A1A0B',
      accent: '#A8431B',
    },
  },
  title: 'Quick replies for people who sell in messages',
  description:
    'Type what you sell, its price and how long it takes. Get seven ready answers, from “how do I buy?” to “can I have it for less?”, to copy and save. Free.',
  lead: 'Type what people ask about, its price and how long it takes. You get seven answers to the messages every seller gets, kind, short and with your own numbers in them.',
  how: {
    title: 'What a good answer does',
    text: 'It says hi, answers the question in the first sentence and gives the next step. Your price, your days and your link go into each one, so there’s nothing to fill in before you send it.',
  },
  guide: {
    before: 'Better still if they don’t have to ask.',
    path: '/blog/guides/stop-answering-how-much-in-your-dms',
    title: 'Stop answering “how much?” in your DMs',
    after: 'is about that.',
  },
  tips: {
    title: 'Faster and still friendly',
    items: [
      {
        title: 'Save them under short names',
        text: 'Most message apps keep quick replies. Call them “buy”, “price” and “ship”, and they’re two letters away.',
      },
      {
        title: 'Answer twice a day',
        text: 'At ten and at five. Say so in your profile, and nobody minds. Answering all day long means sewing nothing.',
      },
      {
        title: 'Send a voice note now and then',
        text: 'Eight seconds of “I’ve just finished yours, it’s beautiful” is worth more than all seven of these.',
      },
    ],
  },
  examples: {
    title: 'See where the answers can lead',
    text: 'Two example pages built with Levuche. The price, the days and a button, so the message can be one line.',
    pages: ['beauty/knit-wit', 'art/fireside-knits'],
    all: { href: '/examples/art', label: 'See all photography and art pages' },
  },
  questions: {
    title: 'Questions about answering buyers',
    items: [
      {
        question: 'Isn’t it rude to send the same answer?',
        answer:
          'Not if it fits. Put their name in front and read what they wrote first. What’s rude is an answer to a question they didn’t ask.',
      },
      {
        question: 'Should I put the price in public?',
        answer:
          'Yes. “DM for price” makes people think it’s expensive, and most never write. A price sends away those who can’t, and saves you both the time.',
      },
      {
        question: 'What if they want a discount?',
        answer:
          'Say no once, kindly, with a reason, and offer something smaller. If you go lower for one, the next person knows by Friday.',
      },
      {
        question: 'They said yes and then stopped answering. Now?',
        answer:
          'Write once, after two days, and say what happens next. The last of the seven does that. Then sell it to someone else.',
      },
    ],
  },
  related: [
    'whatsapp-link-maker',
    'faq-writer',
    'price-list-maker',
    'refund-policy-maker',
  ],
};
