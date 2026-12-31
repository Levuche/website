import type { Calculator } from '../calculator.ts';
import { bare, big, sentences, small } from '../words.ts';
import { shortAddress, webAddress } from '../web-address.ts';

/** The text of a YouTube channel's own page, short and long. */
export const channelDescription: Calculator = {
  form: 'Your channel',
  preview: 'The page your channel links to',
  name: 'Your name or your channel’s',
  nameFirst: true,
  currencies: false,
  sample: 'Short and long',
  panel: { ground: '#FFE156', ink: '#0B2A5B' },
  fields: [
    {
      id: 'what',
      label: 'What you make videos about',
      kind: 'words',
      longest: 80,
      wide: true,
      start: 'fixing old bikes without a workshop',
    },
    {
      id: 'who',
      label: 'Who they’re for',
      kind: 'words',
      longest: 60,
      wide: true,
      start: 'people who have never held a wrench',
    },
    {
      id: 'when',
      label: 'When a new one comes',
      kind: 'words',
      longest: 40,
      wide: true,
      start: 'every Sunday morning',
    },
    {
      id: 'first',
      label: 'Where to start',
      kind: 'words',
      longest: 80,
      wide: true,
      hint: 'The one video you’d show a stranger.',
      start: 'the one about the rusty chain',
    },
    {
      id: 'link',
      label: 'Your page',
      kind: 'words',
      keys: 'url',
      longest: 100,
      wide: true,
      start: '',
    },
  ],
  work({ text, name }) {
    const [what, who, when, first] = ['what', 'who', 'when', 'first'].map(
      (id) => small(bare(text(id)))
    );
    const address = webAddress(text('link'));
    const link = address ? shortAddress(address) : '';
    const about = what ? big(what) : 'New videos';
    const short = sentences([
      `${about}${who ? `, for ${who}` : ''}`,
      when && `New ${when}`,
    ]);
    const long = [
      sentences([`${about}${who ? `, for ${who}` : ''}`]),
      sentences([
        name && `I’m ${name}`,
        when && `A new video comes ${when}`,
        first && `If you’re new here, start with ${first}`,
      ]),
      link ? `What I use, and the notes to each video: ${link}` : '',
      'Something to ask, or an idea? Write a comment. I read them all.',
    ]
      .filter(Boolean)
      .join('\n\n');
    const under = [
      `In this video: `,
      '',
      ...(link ? [`Everything I used: ${link}`] : []),
      when ? `A new one ${when}.` : 'A new one soon.',
      '',
      '0:00 Start',
    ]
      .join('\n')
      .trim();
    return {
      label: 'The first lines',
      words: true,
      big: short,
      under: 'What people see before “more”',
      lists: [
        {
          title: 'To copy',
          items: [
            { label: short, note: 'Short', value: '', copy: short },
            {
              label: long.replace(/\n+/g, ' '),
              note: 'For the channel’s own page',
              value: '',
              copy: long,
            },
            {
              label: under.replace(/\n+/g, ' '),
              note: 'To start the text under each video',
              value: '',
              copy: under,
            },
          ],
        },
      ],
      note: '“I read them all” is a promise. If you don’t, take it out. Nobody minds, and people notice when it isn’t true.',
      copy: long,
      copyLabel: 'Copy the long one',
      advice: true,
      steps: [
        {
          title: 'Say the topic in the first five words',
          how: 'YouTube and people both read the start. “Welcome to my channel” uses it up for nothing.',
        },
        {
          title: 'Give a day',
          how: '“Every Sunday morning” makes someone subscribe. “Regularly” means that you don’t know either.',
        },
        {
          title: 'One link',
          how: 'Your page, with everything else on it. A list of nine links looks like a phone book.',
        },
      ],
      page: {
        group: 'travel',
        person: 'family-travel',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: about,
        made: {
          links: [
            'Watch the newest',
            first ? `Start with ${first}` : 'Start here',
            'What I use',
          ],
        },
      },
    };
  },
};
