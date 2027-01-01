import type { Calculator } from '../calculator.ts';
import { writeNumber } from '../money.ts';
import { signs } from './character-count.ts';

/** It has a width and no ink, so an app doesn't take the line for empty. */
const BLANK = '\u2800';

/** The same text, with something nobody sees on each empty line. */
export const keepLines = (text: string) =>
  text
    .replace(/\r\n?/g, '\n')
    .replace(/[ \t]+$/gm, '')
    .replace(/\n{4,}/g, '\n\n\n')
    .trim()
    .split('\n')
    .map((line) => line || BLANK)
    .join('\n');

const START =
  'Birthday cakes in Leeds\n\nTwo weeks’ notice, please.\nPickup on Fridays.\n\nPrices ↓';

/** A bio or a caption whose empty lines stay where they were put. */
export const lineBreaks: Calculator = {
  form: 'Your text',
  preview: 'The same words on your page',
  name: 'Your name',
  currencies: false,
  sample: 'Paste, copy, post',
  panel: { ground: '#E8D5D5', ink: '#2E1A24' },
  fields: [
    {
      id: 'text',
      label: 'Your bio or caption',
      kind: 'long',
      longest: 2200,
      wide: true,
      hint: 'Leave an empty line where you’d like one.',
      start: START,
    },
    {
      id: 'where',
      label: 'It’s for',
      kind: 'choice',
      wide: true,
      start: 'bio',
      options: [
        ['bio', 'An Instagram bio, up to 150'],
        ['caption', 'An Instagram caption, up to 2,200'],
      ],
    },
  ],
  work({ text }) {
    const typed = text('text');
    const kept = typed ? keepLines(typed) : '';
    const most = text('where') === 'caption' ? 2200 : 150;
    const count = signs(kept);
    const lines = kept ? kept.split('\n') : [];
    const empty = lines.filter((line) => line === BLANK).length;
    const first = lines.find((line) => line !== BLANK) ?? '';
    return {
      label: 'Ready to paste',
      words: true,
      big: kept
        ? `${writeNumber(lines.length)} ${lines.length === 1 ? 'line' : 'lines'}, ${writeNumber(empty)} of them empty`
        : 'Paste your text',
      under: !kept
        ? 'Then press Copy'
        : count > most
          ? `${writeNumber(count - most)} characters too many`
          : `${writeNumber(most - count)} characters left`,
      lists: kept
        ? [
            {
              title: 'How it will look',
              items: lines.map((line) => ({
                label: line === BLANK ? '\u00a0' : line,
                value: '',
              })),
            },
          ]
        : [],
      note: 'Press Copy here and paste it into the app, without typing it again. On an empty line sits a sign that has a width and no ink. It uses up one character for each empty line.',
      copy: kept,
      copyLabel: 'Copy it with the lines',
      advice: true,
      steps: [
        {
          title: 'Write it here, not in the app',
          how: 'Some apps take empty lines out while you type or when you save. What you paste from here keeps them.',
        },
        {
          title: 'One thought on each line',
          how: 'What, where, when, how. Four short lines are read. The same words in a block are not.',
        },
        {
          title: 'Look at it from another phone',
          how: 'Save it, then open your profile as someone else would. Your own app can show you an older one for a while.',
        },
      ],
      page: {
        group: 'shows',
        person: 'poet',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: first || 'What I do, and how to order',
        made: { links: ['Prices', 'Dates that are free', 'Ask me'] },
      },
    };
  },
};
