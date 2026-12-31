import type { Calculator } from '../calculator.ts';
import { bare, big, small } from '../words.ts';

const OFTEN: Record<string, string> = {
  week: 'once a week',
  month: 'once a month',
  now: 'now and then, at most twice a month',
  news: 'only when there’s something new',
};

/** What to say beside a box for an email, and the longer text behind it. */
export const signupNotice: Calculator = {
  form: 'Your list',
  preview: 'Your page with the line on it',
  name: 'Your name or your shop’s',
  nameFirst: true,
  currencies: false,
  sample: 'A line and a page',
  panel: { ground: '#E1F5EE', ink: '#0C2D25' },
  fields: [
    {
      id: 'send',
      label: 'What you’ll send',
      kind: 'words',
      longest: 80,
      wide: true,
      start: 'new pots, class dates and the odd sale',
    },
    {
      id: 'often',
      label: 'How often',
      kind: 'choice',
      wide: true,
      start: 'month',
      options: [
        ['week', 'Once a week'],
        ['month', 'Once a month'],
        ['now', 'Now and then'],
        ['news', 'When there’s news'],
      ],
    },
    {
      id: 'tool',
      label: 'What you send it with',
      kind: 'words',
      longest: 40,
      hint: 'The name of the tool.',
      wide: true,
      start: '',
    },
    {
      id: 'mail',
      label: 'Where they can write to you',
      kind: 'words',
      keys: 'email',
      longest: 80,
      wide: true,
      start: '',
    },
    {
      id: 'count',
      label: 'I can see who opens a letter',
      kind: 'tick',
      start: 'yes',
    },
    {
      id: 'other',
      label: 'I ask for more than an email',
      kind: 'tick',
      start: 'no',
    },
  ],
  work({ text, on, name }) {
    const send = small(bare(text('send'))) || 'news from me';
    const often = OFTEN[text('often')] ?? OFTEN.month;
    const [tool, mail] = [bare(text('tool')), text('mail')];
    const what = `I’ll send you ${send}, ${often}.`;
    const line = `${what} You can leave with one press, and I don’t give your address to anyone else to use.`;
    const box = `Yes, send me ${send}, ${often}.`;
    const lines = [
      `${name || 'I'} ${name ? 'keeps' : 'keep'} this list${name ? '' : ' myself'}. ${mail ? `Write to ${mail} with any question about it.` : 'Answer any letter to ask me about it.'}`,
      `I keep your email address${on('other') ? ', and what else you typed in the form,' : ''} so that I can send you ${send}, ${often}. You asked for that when you signed up, and I use it for nothing else.`,
      tool
        ? `The letters go out with ${tool}, which keeps the list for me and has rules of its own.`
        : 'The letters go out with a mail tool, which keeps the list for me and has rules of its own.',
      ...(on('count')
        ? [
            'The tool tells me who opened a letter and pressed a link. I look at it to see what’s worth sending.',
          ]
        : []),
      'Each letter has a link to leave. When you use it, I stop writing and take your address off the list.',
      'You can ask me what I have about you, and to correct it or delete it. You can also complain to the office for data protection where you live.',
    ];
    const all = ['About your email address', '', ...lines].join('\n');
    return {
      label: 'Beside the box',
      words: true,
      big: what,
      under: 'All of the line and a longer text, below',
      lists: [
        {
          title: 'Short',
          items: [
            { label: line, note: 'Under the box', value: '', copy: line },
            {
              label: box,
              note: 'With a box to tick, never ticked for them',
              value: '',
              copy: box,
            },
          ],
        },
        {
          title: 'The page behind it',
          items: lines.map((label) => ({ label, value: '', copy: label })),
        },
      ],
      note: 'This is plain wording to start from, not legal advice. What a notice has to say depends on where you and your readers live. If you keep more than an email, or many of them, have it checked.',
      copy: all,
      copyLabel: 'Copy the longer text',
      advice: true,
      steps: [
        {
          title: 'Say it where they type',
          how: 'Under the box and not three links away. People decide in that second.',
        },
        {
          title: 'Then keep to it',
          how: 'If it says once a month, it’s once a month. The third extra letter is when people leave.',
        },
        {
          title: 'Don’t tick the box for them',
          how: 'In many countries a box that’s ticked already doesn’t count as a yes.',
        },
        {
          title: 'Write down who said yes, and when',
          how: 'Most mail tools do that by themselves. Look once where yours keeps it.',
        },
      ],
      page: {
        group: 'travel',
        person: 'remote-worker',
        layout: 'classic',
        sections: ['profile', 'form', 'links', 'gallery'],
        tagline: big(send),
        made: {
          links: [
            'Read the last letter',
            'About your email address',
            'Write to me',
          ],
          swap: {
            form: {
              type: 'newsletter-band',
              props: {
                title: 'Get it by email',
                detail: line,
                buttonLabel: 'Send it to me',
                placeholder: 'Your email',
              },
            },
          },
        },
      },
    };
  },
};
