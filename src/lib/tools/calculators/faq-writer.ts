import type { Calculator } from '../calculator.ts';
import { writeNumber } from '../money.ts';
import { bare, small } from '../words.ts';

type Ask = { question: string; answer: string };
type Given = {
  days: string;
  many: number;
  pay: string;
  place: string;
  cancel: string;
};

const KINDS: Record<string, { label: string; asks: (given: Given) => Ask[] }> =
  {
    order: {
      label: 'I make things to order',
      asks: ({ days, many, pay, place, cancel }) => [
        {
          question: 'How far ahead do I have to order?',
          answer: many
            ? `At least ${days} before you need it. In busy months it fills up sooner, so ask early.`
            : 'Ask me. Sometimes the same day works.',
        },
        {
          question: 'Do you deliver?',
          answer: `You can pick it up ${place}. If that doesn’t work for you, ask me what does.`,
        },
        {
          question: 'Can you make it without nuts, eggs or something else?',
          answer:
            'Tell me before you order. I’ll say what I can leave out, and what I can’t promise.',
        },
        {
          question: 'Can I change my order?',
          answer: `Yes, until ${cancel} before. After that I’ve bought what goes in it.`,
        },
        {
          question: 'How do I pay?',
          answer: `By ${pay}. Your date is yours once you’ve paid the first part.`,
        },
      ],
    },
    booking: {
      label: 'People book time with me',
      asks: ({ days, many, pay, place, cancel }) => [
        {
          question: 'When is the next free time?',
          answer: many
            ? `Usually within ${days}. The days on this page are the ones that are free.`
            : 'Often today. The times on this page are the ones that are free.',
        },
        {
          question: 'Where does it happen?',
          answer: `We meet ${place}. You get the details when you book.`,
        },
        {
          question: 'What do I bring?',
          answer:
            'Only your questions. If there’s something to prepare, I’ll tell you a few days before.',
        },
        {
          question: 'What if I can’t come?',
          answer: `Tell me ${cancel} before and we’ll pick another day. Later than that, I have to charge for it.`,
        },
        {
          question: 'How do I pay?',
          answer: `By ${pay}, when you book.`,
        },
      ],
    },
    files: {
      label: 'I sell files or a course',
      asks: ({ pay }) => [
        {
          question: 'What do I get, and when?',
          answer:
            'A link, right after you pay. The same link is in your email, so you can come back to it.',
        },
        {
          question: 'What do I need to open it?',
          answer:
            'What it says beside the button. If you aren’t sure, ask me before you buy.',
        },
        {
          question: 'May I use it for my work?',
          answer:
            'Yes, in what you make for yourself and your customers. Please don’t sell or share the files themselves.',
        },
        {
          question: 'Do I get the next version too?',
          answer: 'Yes. When I change something, you get the new one for free.',
        },
        {
          question: 'How do I pay?',
          answer: `By ${pay}. It’s one payment, and nothing renews.`,
        },
      ],
    },
    shop: {
      label: 'I send things by mail',
      asks: ({ days, many, pay, place, cancel }) => [
        {
          question: 'When will it get here?',
          answer: many
            ? `Within ${days} of your order. You get a number to follow it.`
            : 'I send it on the day you order. You get a number to follow it.',
        },
        {
          question: 'Can I pick it up?',
          answer: `Yes, ${place}. Say so when you order and there’s nothing to pay for the mail.`,
        },
        {
          question: 'What if it breaks on the way?',
          answer:
            'Send me a picture of it and of the box. You get another one, or your money back.',
        },
        {
          question: 'Can I send it back?',
          answer: `Yes. Tell me within ${cancel} after it arrives, and send it back unused.`,
        },
        {
          question: 'How do I pay?',
          answer: `By ${pay}.`,
        },
      ],
    },
  };
const HOURS: Record<string, string> = {
  day: '24 hours',
  two: '48 hours',
  week: 'one week',
  fortnight: 'two weeks',
};

/** The five things buyers ask, answered with someone's own rules. */
export const faqWriter: Calculator = {
  form: 'Your rules',
  preview: 'Your page with these answers',
  name: 'Your name or your shop’s',
  currencies: false,
  sample: '5 answers',
  panel: { ground: '#CFF5E7', ink: '#0B3B2E' },
  fields: [
    {
      id: 'kind',
      label: 'How you sell',
      kind: 'choice',
      wide: true,
      start: 'order',
      options: Object.entries(KINDS).map(
        ([id, { label }]) => [id, label] as const
      ),
    },
    {
      id: 'days',
      label: 'How long it takes',
      kind: 'number',
      unit: 'days',
      hint: 'Notice you need, or days in the mail.',
      start: '14',
    },
    {
      id: 'cancel',
      label: 'Changes until',
      kind: 'choice',
      hint: 'Or days to send it back.',
      start: 'two',
      options: Object.entries(HOURS),
    },
    {
      id: 'pay',
      label: 'How people pay',
      kind: 'words',
      longest: 60,
      wide: true,
      start: 'card on this page',
    },
    {
      id: 'place',
      label: 'Where',
      kind: 'words',
      longest: 80,
      wide: true,
      hint: 'So that it reads on from “We meet” or “Pick it up”.',
      start: 'at my kitchen door in Leeds',
    },
  ],
  work({ text, number }) {
    const id = Object.hasOwn(KINDS, text('kind')) ? text('kind') : 'order';
    const many = Math.floor(number('days'));
    const asks = KINDS[id].asks({
      many,
      days: `${writeNumber(many)} ${many === 1 ? 'day' : 'days'}`,
      pay: small(bare(text('pay')).replace(/^by\s+/i, '')) || 'card',
      place: small(bare(text('place'))) || 'where we agree',
      cancel: HOURS[text('cancel')] ?? HOURS.two,
    });
    const written = asks.map((one) => `${one.question}\n${one.answer}`);
    return {
      label: 'First on your page',
      words: true,
      big: asks[0].question,
      under: asks[0].answer,
      lists: [
        {
          title: 'All five',
          items: asks.map(({ question, answer }, at) => ({
            label: question,
            note: answer,
            value: '',
            copy: written[at],
          })),
        },
      ],
      note: 'Read each answer as a promise, because a buyer will. Change the ones that aren’t true of you before you use them.',
      copy: written.join('\n\n'),
      copyLabel: 'Copy all five',
      advice: true,
      steps: [
        {
          title: 'Look in your messages',
          how: 'The question three people asked last month goes first, in the words they used.',
        },
        {
          title: 'Answer in the first word',
          how: 'Yes, no or a number. Then one sentence that says why or how.',
        },
        {
          title: 'Stop at six',
          how: 'After that nobody reads on. If an answer matters more than that, it belongs beside the button.',
        },
      ],
      page: {
        group: 'local',
        person: 'house-cleaner',
        layout: 'classic',
        sections: ['profile', 'faq', 'links', 'form'],
        tagline: 'What people ask first',
        made: {
          links: ['Prices', 'Book or order', 'Ask something else'],
          swap: {
            faq: {
              type: 'faq-list',
              props: {
                items: asks.map((one, at) =>
                  at ? one : { ...one, open: true }
                ),
              },
            },
          },
        },
      },
    };
  },
};
