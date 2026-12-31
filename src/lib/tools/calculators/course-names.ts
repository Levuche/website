import type { Calculator } from '../calculator.ts';
import { bare } from '../words.ts';
import { asTitle } from './podcast-names.ts';

/** Ten names for a course: by what people make, how long, and who. */
export const courseNames: Calculator = {
  form: 'Your course',
  preview: 'Your page with the first name',
  name: 'Your name or your school’s',
  currencies: false,
  sample: '10 names',
  panel: { ground: '#CDEFE0', ink: '#0E2E22' },
  fields: [
    {
      id: 'topic',
      label: 'What you teach',
      kind: 'words',
      longest: 30,
      wide: true,
      start: 'sourdough',
    },
    {
      id: 'result',
      label: 'What they have at the end',
      kind: 'words',
      longest: 40,
      wide: true,
      hint: 'A thing or a skill: “first loaf”, “ten songs”.',
      start: 'first loaf',
    },
    {
      id: 'time',
      label: 'How long it takes',
      kind: 'words',
      longest: 20,
      hint: '“Six weeks”, “a weekend”.',
      start: 'a weekend',
    },
    {
      id: 'who',
      label: 'Who it’s for',
      kind: 'words',
      longest: 30,
      start: 'beginners',
    },
  ],
  work({ text }) {
    const topic = asTitle(bare(text('topic'))) || 'Sourdough';
    const result = asTitle(
      bare(text('result')).replace(/^(an?|the|your)\s+/i, '')
    );
    const time = asTitle(bare(text('time')));
    /** "A Weekend" inside a name is "a Weekend". */
    const inTime = time.replace(/^An? /, (one) => one.toLowerCase());
    const who = asTitle(bare(text('who')));
    const names = [
      result && `Your ${result}`,
      inTime && `${topic} in ${inTime}`,
      who && `${topic} for ${who}`,
      result && `From Zero to ${result}`,
      `${topic}, Step by Step`,
      `The ${topic} Workshop`,
      result && inTime && `${result} in ${inTime}`,
      `Start With ${topic}`,
      `${topic} Without Fear`,
      `The Honest ${topic} Course`,
      `Hands On: ${topic}`,
      `${topic}, the Slow Way`,
      `Better ${topic}`,
      `The ${topic} Class`,
      `${topic} at Home`,
    ]
      .filter((one): one is string => Boolean(one))
      .filter((one, at, all) => all.indexOf(one) === at)
      .slice(0, 10);
    const line = [
      result && `You go home with your ${result.toLowerCase()}`,
      time && `It takes ${time.toLowerCase()}`,
      who && `Made for ${who.toLowerCase()}`,
    ]
      .filter(Boolean)
      .map((one) => `${one}.`)
      .join(' ');
    return {
      label: 'The first of ten',
      words: true,
      big: names[0],
      under: 'Press Copy beside the ones you like',
      lists: [
        {
          title: 'All ten',
          items: names.map((label) => ({ label, value: '', copy: label })),
        },
        ...(line
          ? [
              {
                title: 'To put under it',
                items: [{ label: line, value: '', copy: line }],
              },
            ]
          : []),
      ],
      note: 'A name can be plain if the line under it is good. The name says what it is, and the line says what changes for the person who takes it.',
      copy: names.join('\n'),
      copyLabel: 'Copy all ten',
      advice: true,
      steps: [
        {
          title: 'Name what they get, not what you do',
          how: '“Your First Loaf” is about them. “Advanced Fermentation Theory” is about you.',
        },
        {
          title: 'Say it to someone who’d take it',
          how: 'If they ask “so what do I learn?”, the name is hiding it.',
        },
        {
          title: 'Promise what a slow student gets',
          how: '“In a weekend” has to be true for the one who burned the first two.',
        },
      ],
      page: {
        group: 'learning',
        person: 'study-coach',
        layout: 'classic',
        sections: ['profile', 'note', 'links', 'form'],
        tagline: names[0],
        made: {
          links: ['What’s in it', 'Dates and price', 'Ask me'],
          ...(line
            ? {
                swap: {
                  note: {
                    type: 'text-block',
                    props: {
                      text: line,
                      tone: 'plain',
                      textStyles: { text: { size: 19, lineHeight: 1.45 } },
                    },
                  },
                },
              }
            : {}),
        },
      },
    };
  },
};
