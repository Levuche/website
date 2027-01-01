import type { Calculator } from '../calculator.ts';
import { bare, big, small } from '../words.ts';

/** A short email to a brand, a subject for it, and one reminder. */
export const brandPitch: Calculator = {
  form: 'Your pitch',
  preview: 'The page your email links to',
  name: 'Your name',
  nameFirst: true,
  currencies: false,
  sample: 'An email and a reminder',
  panel: { ground: '#E4DCCB', ink: '#262018' },
  fields: [
    {
      id: 'brand',
      label: 'The brand',
      kind: 'words',
      longest: 40,
      start: 'Maple Mugs',
    },
    {
      id: 'person',
      label: 'Who you write to',
      kind: 'words',
      longest: 40,
      hint: 'A name beats “team”.',
      start: '',
    },
    {
      id: 'make',
      label: 'What you make. I …',
      kind: 'words',
      longest: 80,
      wide: true,
      start: 'film slow breakfasts for people who work from home',
    },
    {
      id: 'proof',
      label: 'One number or one thing that worked',
      kind: 'words',
      longest: 120,
      wide: true,
      start:
        'My last video about a teapot had 41,000 views and 300 questions about the teapot',
    },
    {
      id: 'idea',
      label: 'Your idea for them',
      kind: 'long',
      longest: 240,
      wide: true,
      hint: 'One, and small enough to picture.',
      start: 'one mug, seven mornings, one short video each',
    },
    {
      id: 'link',
      label: 'Link to your work',
      kind: 'words',
      keys: 'url',
      longest: 100,
      wide: true,
      start: '',
    },
  ],
  work({ text, name }) {
    const [brand, person, proof, link] = [
      'brand',
      'person',
      'proof',
      'link',
    ].map((id) => bare(text(id)));
    const make = small(bare(text('make')).replace(/^I\s+/i, ''));
    const idea = small(bare(text('idea')));
    const who = brand || 'your brand';
    const me = name || '[your name]';
    const subject = `An idea for ${who}${idea && idea.length <= 60 ? `: ${idea}` : ''}`;
    const email = [
      `Hi${person ? ` ${person}` : ''},`,
      `I’m ${me}${make ? ` and I ${make}` : ''}. I’d like to make something with ${who}.`,
      idea && `My idea: ${idea}.`,
      proof && `${big(proof)}.`,
      `${link ? `My work and prices are here: ${link}\n` : ''}Is that something for you this season? If someone else looks after this, could you tell me who?`,
      `Thank you,\n${me}`,
    ]
      .filter(Boolean)
      .join('\n\n');
    const again = [
      `Hi${person ? ` ${person}` : ''},`,
      `I wrote last week about ${idea ? `an idea for ${who}: ${idea}` : `making something with ${who}`}. Is it a no, or a not now? Both are fine, and then I’ll know.`,
      `Thank you,\n${me}`,
    ].join('\n\n');
    const words = email.split(/\s+/).length;
    return {
      label: 'Subject',
      words: true,
      big: big(subject),
      under: `${words} words in the email, half a minute to read`,
      lists: [
        {
          title: 'To send',
          items: [
            {
              label: email.replace(/\n+/g, ' '),
              note: 'The email',
              value: '',
              copy: `${email}\n`,
            },
            {
              label: again.replace(/\n+/g, ' '),
              note: 'A week later, once',
              value: '',
              copy: `${again}\n`,
            },
          ],
        },
      ],
      note: name
        ? 'Change one sentence for each brand, so that it could only be for them. They can tell, and so can you.'
        : 'Add your name at the top, and it goes into both emails.',
      copy: `Subject: ${big(subject)}\n\n${email}`,
      copyLabel: 'Copy the email',
      advice: true,
      steps: [
        {
          title: 'Write to a brand you already use',
          how: 'You have the photos, you know what’s bad about it, and it shows in the first line.',
        },
        {
          title: 'One idea, not a list of services',
          how: 'They can say yes to “one mug, seven mornings”. Nobody says yes to “content creation”.',
        },
        {
          title: 'Don’t say a price yet',
          how: 'First they have to want it. Your page or your media kit has the prices for when they do.',
        },
        {
          title: 'Remind them once',
          how: 'Many good answers come to the second email. The third is where it starts to annoy.',
        },
      ],
      page: {
        group: 'beauty',
        person: 'stylist',
        layout: 'classic',
        sections: ['profile', 'stats', 'links', 'gallery'],
        tagline: make ? `I ${make}` : 'My work, my numbers, my prices',
        made: { links: ['See my work', 'Numbers and prices', 'Write to me'] },
      },
    };
  },
};
