import type { Calculator } from '../calculator.ts';
import { writeNumber } from '../money.ts';
import { STYLES } from './bio-fonts.ts';
import { signs } from './character-count.ts';

const styled = (name: string) => STYLES.find(([one]) => one === name)![1];
const [bold, italic] = [styled('Bold'), styled('Italic')];
/** What LinkedIn takes, and about how much shows before “more” on a phone. */
const MOST = 3000;
const SHOWN = 140;

/** *Bold*, _italic_ and a dash for a list, as letters any app shows. */
export const formatPost = (text: string) =>
  text
    .replace(/\r\n?/g, '\n')
    .replace(
      /(^|[^\p{L}\p{N}*])\*(?!\s)([^*\n]+?)(?<!\s)\*(?![\p{L}\p{N}*])/gu,
      (_, before: string, words: string) => before + bold(words)
    )
    .replace(
      /(^|[^\p{L}\p{N}_])_(?!\s)([^_\n]+?)(?<!\s)_(?![\p{L}\p{N}_])/gu,
      (_, before: string, words: string) => before + italic(words)
    )
    .replace(/^[ \t]*[-*][ \t]+/gm, '• ')
    .trim();

const START = `*I raised my prices in March.*

Three things happened:
- two clients left
- four new ones came
- I stopped working on _Sundays_

What would you do with your Sundays?`;

/** A post with bold, italics and a list, where there are no such buttons. */
export const postFormatter: Calculator = {
  form: 'Your post',
  preview: 'A page to put in the first comment',
  name: 'Your name',
  currencies: false,
  sample: 'With *stars* and _lines_',
  panel: { ground: '#FFE3D1', ink: '#2B1B33' },
  fields: [
    {
      id: 'text',
      label: 'What you want to say',
      kind: 'long',
      longest: MOST,
      wide: true,
      hint: '*stars* make it bold, _lines_ make it italic, and “- ” starts a list.',
      start: START,
    },
  ],
  work({ text }) {
    const post = formatPost(text('text'));
    const count = signs(post);
    const first = [...post].slice(0, SHOWN).join('').trimEnd();
    return {
      label: 'Ready to paste',
      words: true,
      big: post
        ? `${writeNumber(count)} of ${writeNumber(MOST)} characters`
        : 'Write your post',
      under:
        count > MOST
          ? 'That’s too long for one post'
          : 'The limit is LinkedIn’s. X and others take less',
      lists: post
        ? [
            { title: 'Your post', items: [{ label: post, value: '' }] },
            ...(count > SHOWN
              ? [
                  {
                    title: 'What a phone shows before “more”',
                    items: [{ label: `${first}…`, value: '' }],
                  },
                ]
              : []),
          ]
        : [],
      note: 'Someone who can’t see has the post read out, and bold or italic letters may be skipped or spelled out. So keep them to a few words, never a whole post, and never the link or your name.',
      copy: post,
      copyLabel: 'Copy the post',
      advice: true,
      steps: [
        {
          title: 'Make the first line do the work',
          how: 'On a phone about two lines show. Say what happened there, not that you’re “excited to share”.',
        },
        {
          title: 'Bold one line, not five',
          how: 'It’s for someone who scrolls past and stops at one thing. Five bold lines are the same as none.',
        },
        {
          title: 'End with a question you mean',
          how: '“Thoughts?” gets likes. “What would you do with your Sundays?” gets answers.',
        },
      ],
      page: {
        group: 'money',
        person: 'career-coach',
        layout: 'classic',
        sections: ['profile', 'links', 'note', 'form'],
        tagline: 'You’ve read the post. Here’s the rest',
        made: {
          links: ['Work with me', 'What clients say', 'Get my letter'],
          swap: {
            note: {
              type: 'text-block',
              props: {
                text: 'Thank you for reading to the end. Most people don’t, so let’s talk.',
                tone: 'plain',
                textStyles: { text: { size: 19, lineHeight: 1.45 } },
              },
            },
          },
        },
      },
    };
  },
};
