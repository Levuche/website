import type { Calculator } from '../calculator.ts';
import { writeNumber } from '../money.ts';

type Kind = {
  label: string;
  things: string;
  /** What can't come back, and why, in a buyer's words. */
  except: string;
  how: string;
};

const KINDS: Record<string, Kind> = {
  files: {
    label: 'Files to download',
    things: 'files',
    except:
      'A file can’t be sent back, so please look at the pictures and the list of what’s inside before you buy.',
    how: 'Tell me what’s wrong with it, or why it doesn’t suit you.',
  },
  goods: {
    label: 'Things you send',
    things: 'orders',
    except:
      'Things made with your name or your size can’t be sold again, so I can’t take those back unless something is wrong with them.',
    how: 'Send it back as it came, unused, in its box.',
  },
  bookings: {
    label: 'Bookings and lessons',
    things: 'bookings',
    except:
      'If you don’t come and don’t tell me, the time is gone and I can’t pay it back.',
    how: 'Tell me which booking it is. Another day is always possible too.',
  },
  food: {
    label: 'Cakes and food to order',
    things: 'orders',
    except: 'Once I’ve bought what goes in it, I can’t pay that part back.',
    how: 'If something is wrong with it, send me a picture on the same day.',
  },
};

/** What someone gets back, until when and how, in words a buyer reads. */
export const refundPolicy: Calculator = {
  form: 'What you promise',
  preview: 'Your page with these rules',
  name: 'Your shop’s name',
  currencies: false,
  sample: 'In plain sentences',
  panel: { ground: '#E3F1E8', ink: '#12301F' },
  fields: [
    {
      id: 'kind',
      label: 'What you sell',
      kind: 'choice',
      wide: true,
      start: 'files',
      options: Object.entries(KINDS).map(
        ([id, { label }]) => [id, label] as const
      ),
    },
    {
      id: 'days',
      label: 'They can ask within',
      kind: 'number',
      unit: 'days',
      hint: '0 for no refunds.',
      start: '14',
    },
    {
      id: 'back',
      label: 'They have it back in',
      kind: 'number',
      unit: 'days',
      start: '5',
    },
    {
      id: 'share',
      label: 'How much they get back',
      kind: 'number',
      unit: '%',
      wide: true,
      start: '100',
    },
    {
      id: 'where',
      label: 'Where they write to you',
      kind: 'words',
      longest: 80,
      wide: true,
      start: 'the email on your receipt',
    },
  ],
  work({ text, number, name }) {
    const id = Object.hasOwn(KINDS, text('kind')) ? text('kind') : 'files';
    const { things, except, how } = KINDS[id];
    const days = Math.floor(number('days'));
    const back = Math.floor(number('back'));
    const share = Math.min(100, number('share'));
    const where = text('where') || 'the email on your receipt';
    const spell = (count: number) =>
      `${writeNumber(count)} ${count === 1 ? 'day' : 'days'}`;
    const none = !days || !share;
    const from =
      id === 'bookings'
        ? 'before it starts'
        : id === 'food'
          ? 'before the day you pick it up'
          : 'after you buy';
    const limit =
      id === 'bookings' || id === 'food'
        ? `at least ${spell(days)} ${from}`
        : `within ${spell(days)} ${from}`;
    const title = name ? `Refunds at ${name}` : 'Refunds';
    const lines = none
      ? [
          `I don’t give refunds on ${things}, so ask me anything before you buy.`,
          except,
          `If it’s broken, isn’t what I described or never reached you, write to ${where}. I’ll put it right or pay you back.`,
        ]
      : [
          `Changed your mind? Tell me ${limit} and I’ll pay you back${share < 100 ? ` ${writeNumber(share)}% of what you paid` : ' in full'}.`,
          `Write to ${where} with your name and the day you bought it.`,
          how,
          back
            ? `The money goes back the way you paid, within ${spell(back)}. Your bank may take a few more to show it.`
            : 'The money goes back the way you paid, on the same day. Your bank may take a few more to show it.',
          except,
          'If it’s broken, isn’t what I described or never reached you, none of these limits count. Write to me and I’ll put it right.',
        ];
    lines.push(
      'You also have the rights the law gives you where you live. This doesn’t take any of them away.'
    );
    const all = [title, '', ...lines].join('\n');
    return {
      label: 'It starts with',
      words: true,
      big: lines[0],
      under: `${lines.length} short lines, below`,
      lists: [
        {
          title,
          items: lines.map((label) => ({ label, value: '', copy: label })),
        },
      ],
      note: 'This is a start, not legal advice. Many countries give buyers a set time to change their mind, often for things bought online. Check yours, and promise at least that.',
      copy: all,
      copyLabel: 'Copy all of it',
      advice: true,
      steps: [
        {
          title: 'Look up what you have to give',
          how: 'Search for “consumer rights online” and your country, and read the government’s own page.',
        },
        {
          title: 'Promise a little more than that',
          how: 'People who feel safe buy sooner. Few of them ever ask for the money.',
        },
        {
          title: 'Put it where they pay',
          how: 'One line beside the button and the rest a press away. Hidden at the bottom, it helps nobody.',
        },
        {
          title: 'Then do what it says',
          how: 'Pay the first one back on the same day. That buyer tells people.',
        },
      ],
      page: {
        group: 'online',
        person: 'online-safety',
        layout: 'classic',
        sections: ['profile', 'links', 'faq', 'form'],
        tagline: 'What you get, and what happens if it isn’t right',
        made: {
          links: ['What’s inside', 'Prices', 'Ask me first'],
          swap: {
            faq: {
              type: 'faq-list',
              props: {
                items: [
                  {
                    question: 'Can I get my money back?',
                    answer: lines.slice(0, none ? 1 : 2).join(' '),
                    open: true,
                  },
                  {
                    question: 'What if something is wrong with it?',
                    answer: lines[lines.length - 2],
                  },
                ],
              },
            },
          },
        },
      },
    };
  },
};
