import type { Calculator } from '../calculator.ts';
import { emailOf, phoneOf } from './business-card.ts';

const WAYS = [
  ['call', 'Call me'],
  ['text', 'Text me'],
  ['email', 'Email me'],
] as const;

/** A code that starts a call, a text or an email. */
export const contactQr: Calculator = {
  form: 'What a scan does',
  preview: 'A page with more ways to reach you',
  name: 'Your name or business',
  currencies: false,
  sample: 'One scan, and it rings',
  panel: { ground: '#2E294E', ink: '#F7F5FF' },
  fields: [
    {
      id: 'way',
      label: 'People should',
      kind: 'choice',
      wide: true,
      start: 'call',
      options: WAYS,
    },
    {
      id: 'phone',
      label: 'Your phone number',
      kind: 'words',
      keys: 'tel',
      longest: 30,
      wide: true,
      hint: 'With your country’s code, such as +44. For a call or a text.',
      start: '',
    },
    {
      id: 'email',
      label: 'Your email',
      kind: 'words',
      keys: 'email',
      longest: 100,
      wide: true,
      hint: 'For an email.',
      start: '',
    },
    {
      id: 'words',
      label: 'What it already says',
      kind: 'words',
      longest: 120,
      wide: true,
      hint: 'In a text or an email.',
      start: 'Hi! I saw your sign.',
    },
  ],
  work({ text, name }) {
    const way = WAYS.find(([id]) => id === text('way'))?.[0] ?? 'call';
    const phone = phoneOf(text('phone'));
    const email = emailOf(text('email'));
    const words = text('words');
    const typed = way === 'email' ? text('email') : text('phone');
    const to = way === 'email' ? email : phone;
    // SMSTO is what the camera of every phone reads. A link with sms: isn't.
    const code = !to
      ? ''
      : way === 'call'
        ? `tel:${to}`
        : way === 'text'
          ? `SMSTO:${to}:${words}`
          : `mailto:${to}${words ? `?body=${encodeURIComponent(words)}` : ''}`;
    const does = {
      call: 'Scan to call',
      text: 'Scan to text',
      email: 'Scan to email',
    }[way];
    return {
      label: 'Your code',
      words: true,
      big: code
        ? does
        : way === 'email'
          ? 'Type your email'
          : 'Type your number',
      under: code
        ? to
        : typed
          ? 'That isn’t whole yet'
          : 'Then you get the code',
      lists: code
        ? [
            {
              title: 'What a scan does',
              items: [
                {
                  label: {
                    call: 'The phone asks if it should call this number',
                    text: 'A message opens, with your words in it',
                    email: 'An email opens, with your address and words in it',
                  }[way],
                  value: '',
                },
                {
                  label:
                    'Nothing is sent or called before they press the button',
                  value: '',
                },
              ],
            },
          ]
        : [],
      link: code ? { href: code, name: `qr-code-${way}` } : undefined,
      print: code
        ? { title: does, line: [name, to].filter(Boolean).join(', '), code }
        : undefined,
      note:
        way !== 'email' && phone && !phone.startsWith('+')
          ? 'Your number has no country code. It works at home, but a visitor from abroad gets a wrong number. Start it with +.'
          : 'The number is in the code itself. If it changes, you need a new code. Behind a page of your own, you could change it any time.',
      copy: code ? to : '',
      copyLabel: way === 'email' ? 'Copy the address' : 'Copy the number',
      advice: true,
      steps: [
        {
          title: 'Write the number beside it',
          how: 'Not everyone scans, and a call is easier to dial than a code is to find in bad light.',
        },
        {
          title: 'Say when you answer',
          how: '“Calls until 6, texts any time” on the sign saves you both the voicemail.',
        },
        {
          title: 'Think of where it hangs',
          how: 'A van, a shop window at night, a lamp post: people are outside and in a hurry. A text is what they’ll do.',
        },
      ],
      page: {
        group: 'local',
        person: 'phone-repair',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: 'Call, text or book here',
        made: {
          links: [
            does
              .replace('Scan to c', 'C')
              .replace('Scan to t', 'T')
              .replace('Scan to e', 'E'),
            'Prices',
            'Dates that are free',
          ],
        },
      },
    };
  },
};
