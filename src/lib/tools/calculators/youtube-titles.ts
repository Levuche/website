import type { Calculator } from '../calculator.ts';
import { writeNumber } from '../money.ts';
import { bare, small } from '../words.ts';
import { asTitle } from './podcast-names.ts';

/** YouTube takes 100. A list or a phone shows about this many. */
const SHOWN = 60;

/** Ten titles for a video, each with its length. */
export const youtubeTitles: Calculator = {
  form: 'Your video',
  preview: 'The page under your video',
  name: 'Your name or your channel’s',
  currencies: false,
  sample: '10 titles',
  panel: { ground: '#FFFFFF', ink: '#1A0606' },
  fields: [
    {
      id: 'topic',
      label: 'What it’s about',
      kind: 'words',
      longest: 40,
      wide: true,
      hint: 'As people type it: “fix a bike chain”.',
      start: 'grow tomatoes on a balcony',
    },
    {
      id: 'result',
      label: 'What they have at the end',
      kind: 'words',
      longest: 40,
      wide: true,
      start: 'tomatoes in July',
    },
    {
      id: 'who',
      label: 'Who it’s for',
      kind: 'words',
      longest: 30,
      start: 'beginners',
    },
    {
      id: 'count',
      label: 'How many tips or steps',
      kind: 'number',
      start: '5',
    },
  ],
  work({ text, number }) {
    const topic =
      bare(text('topic')).replace(/^how to\s+/i, '') || 'grow tomatoes';
    const [T, result, who] = [
      asTitle(topic),
      asTitle(bare(text('result'))),
      asTitle(bare(text('who'))),
    ];
    const count = Math.min(99, Math.floor(number('count')));
    const all = [
      `How to ${T}`,
      result && `How to ${T}: ${result}`,
      who && `${T}: A Guide for ${who}`,
      count > 1 && `${writeNumber(count)} Mistakes to Avoid When You ${T}`,
      result && `${result}, Step by Step`,
      `I Tried to ${T} for 30 Days`,
      `${T} Without Spending Much`,
      `What Nobody Tells You When You ${T}`,
      count > 1 && `${T} in ${writeNumber(count)} Steps`,
      `Can Anyone ${T}? Let’s See`,
      `The Slow Way to ${T}`,
      `Watch This Before You ${T}`,
      `${T}: What I’d Do Differently`,
      `${T}, From the Start`,
      `The First Time You ${T}`,
    ].filter((one): one is string => Boolean(one));
    const titles = [...new Set(all)].slice(0, 10);
    const line = `In this video: how to ${small(topic)}${result ? `, and ${small(bare(text('result')))}` : ''}.`;
    return {
      label: 'The one people search for',
      words: true,
      big: titles[0],
      under: `${titles[0].length} characters. About ${SHOWN} are shown in a list`,
      lists: [
        {
          title: 'Ten titles',
          items: titles.map((label) => ({
            label,
            note: `${label.length} characters${label.length > SHOWN ? ', so the end can be cut' : ''}`,
            value: '',
            copy: label,
          })),
        },
        {
          title: 'First line under the video',
          items: [{ label: line, value: '', copy: line }],
        },
      ],
      note: 'Only use “30 days” if it was thirty days. People leave at the moment they notice, and a video that’s left early is shown less.',
      copy: titles.join('\n'),
      copyLabel: 'Copy all ten',
      advice: true,
      steps: [
        {
          title: 'Type the topic in YouTube’s own search',
          how: 'Look at what it suggests while you type. Those are other people’s words, and they go at the start of your title.',
        },
        {
          title: 'The picture says the other half',
          how: 'If the title says “tomatoes in July”, the picture shows a hand full of them. Don’t write the title on it again.',
        },
        {
          title: 'Change it if it doesn’t work',
          how: 'After a week with few views, try another title. The video stays the same, and so does its link.',
        },
      ],
      page: {
        group: 'online',
        person: 'youtube-coach',
        layout: 'classic',
        sections: ['profile', 'video', 'links', 'form'],
        tagline: T,
        made: {
          links: [
            'What I used in the video',
            'The steps on one page',
            'Ask me something',
          ],
        },
      },
    };
  },
};
