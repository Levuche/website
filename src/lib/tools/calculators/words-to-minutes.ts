import type { Calculator } from '../calculator.ts';
import { writeNumber } from '../money.ts';

/** Words a minute, out loud. */
const PACE: Record<string, { label: string; words: number }> = {
  slow: { label: 'Slow: a lesson or a speech', words: 110 },
  usual: { label: 'Usual: as you’d tell a friend', words: 140 },
  quick: { label: 'Quick: a short video', words: 170 },
};
/** What most grown-ups read to themselves in a minute. */
const SILENT = 240;

const counted = (text: string) =>
  text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word)).length;

/** "45 sec", "5 min 21 sec", "2 h 5 min". */
export function lasting(seconds: number): string {
  const all = Math.round(seconds);
  if (all < 60) return `${all} sec`;
  const [hours, minutes] = [Math.floor(all / 3600), Math.floor(all / 60) % 60];
  if (hours)
    return `${writeNumber(hours)} h${minutes ? ` ${minutes} min` : ''}`;
  return `${minutes} min${all % 60 ? ` ${all % 60} sec` : ''}`;
}

/** How long a text takes to say, and how many words fit in a time. */
export const wordsToMinutes: Calculator = {
  form: 'Your script',
  preview: 'A page for the finished video',
  name: 'Your name or your show’s',
  currencies: false,
  panel: { ground: '#E3DBFF', ink: '#1F1440' },
  fields: [
    {
      id: 'text',
      label: 'Paste your text',
      kind: 'long',
      longest: 50_000,
      wide: true,
      hint: 'It stays on this page. Leave it empty to type a number.',
      start: '',
    },
    {
      id: 'words',
      label: 'Or how many words',
      kind: 'number',
      start: '750',
    },
    {
      id: 'pause',
      label: 'Pauses and clips',
      kind: 'number',
      unit: 'sec',
      hint: 'When nobody talks.',
      start: '0',
    },
    {
      id: 'pace',
      label: 'How you talk',
      kind: 'choice',
      wide: true,
      start: 'usual',
      options: Object.entries(PACE).map(
        ([id, { label }]) => [id, label] as const
      ),
    },
    {
      id: 'fit',
      label: 'It has to fit in',
      kind: 'number',
      unit: 'min',
      hint: 'A slot, or the longest video.',
      start: '5',
      wide: true,
    },
  ],
  work({ text, number }) {
    const pasted = counted(text('text'));
    const words = pasted || Math.floor(number('words'));
    const pause = number('pause');
    const id = Object.hasOwn(PACE, text('pace')) ? text('pace') : 'usual';
    const pace = PACE[id].words;
    const takes = (rate: number) => (words / rate) * 60 + (words ? pause : 0);
    const long = takes(pace);
    const slot = number('fit') * 60;
    const room = Math.floor((Math.max(0, slot - pause) / 60) * pace);
    const over = words - room;
    const big = lasting(long);
    return {
      label: 'It takes about',
      big,
      under: words
        ? `${writeNumber(words)} ${words === 1 ? 'word' : 'words'}, ${writeNumber(pace)} a minute`
        : 'Paste a text or type a number',
      rows: [
        ...Object.entries(PACE)
          .filter(([one]) => one !== id)
          .map(([, { label, words: rate }]) => ({
            label: `${label.split(':')[0]}, ${rate} a minute`,
            value: lasting(takes(rate)),
          })),
        { label: 'Read in silence', value: lasting((words / SILENT) * 60) },
        ...(slot
          ? [
              {
                label: `Words that fit in ${writeNumber(number('fit'))} min`,
                value: writeNumber(room),
              },
            ]
          : []),
      ],
      note:
        slot && over > 0
          ? `That’s ${writeNumber(over)} ${over === 1 ? 'word' : 'words'} too many for ${writeNumber(number('fit'))} minutes. Cut a whole part, not a word here and there: nobody misses it, and you don’t have to hurry.`
          : 'Everybody talks at a speed of their own. Read one page out loud with a clock, and pick the line that comes closest.',
      copy: words ? `${writeNumber(words)} words: about ${big}` : '',
      copyLabel: 'Copy the time',
      steps: [
        {
          title: 'Count the words',
          how: pasted
            ? 'In the text you pasted.'
            : 'The number you typed. Most writing programs show it.',
          value: writeNumber(words),
        },
        {
          title: 'Say them',
          how: `At ${writeNumber(pace)} words a minute.`,
          value: lasting((words / pace) * 60),
        },
        {
          title: 'Add the quiet parts',
          how: 'Pauses, clips and music with nobody talking.',
          value: big,
        },
      ],
      page: {
        group: 'learning',
        person: 'speaking-coach',
        layout: 'classic',
        sections: ['profile', 'video', 'links', 'form'],
        tagline: 'Short talks, and the notes to them',
        made: {
          links: ['Watch the newest', 'Get the notes', 'Ask me to speak'],
        },
      },
    };
  },
};
