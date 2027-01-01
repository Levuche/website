import type { Calculator } from '../calculator.ts';
import { COUNTRIES, START, wholeNumber } from './whatsapp-link.ts';

/**
 * iPhones and Android agree on "?&body=" after the number, though neither
 * says so. "?body=" alone is dropped by older iPhones.
 */
export const textLink = (whole: string, message: string) =>
  `sms:+${whole}${message ? `?&body=${encodeURIComponent(message)}` : ''}`;

/** Two links: one press calls, the other opens a text to someone. */
export const callLink: Calculator = {
  form: 'Your number',
  preview: 'Your page with these buttons',
  name: 'Your name or your shop’s',
  currencies: false,
  sample: 'tel: and sms:',
  panel: { ground: '#FFB703', ink: '#14213D' },
  fields: [
    {
      id: 'country',
      label: 'Country',
      kind: 'choice',
      wide: true,
      start: START,
      options: COUNTRIES.map(
        ([code, name], at) => [String(at), `${name} (+${code})`] as const
      ),
    },
    {
      id: 'phone',
      label: 'Phone number',
      kind: 'words',
      keys: 'tel',
      longest: 24,
      wide: true,
      hint: 'Type it the way you say it. Everyone with the link can see it.',
      start: '',
    },
    {
      id: 'message',
      label: 'First words of a text',
      kind: 'long',
      longest: 300,
      wide: true,
      ideas: [
        'Hi! Can you call me back?',
        'Hi! Are you free this week?',
        'Hi! Here is what’s broken:',
      ],
      start: 'Hi! Are you free this week?',
    },
  ],
  work({ text }) {
    const code = COUNTRIES[Number(text('country'))]?.[0] ?? '1';
    const typed = text('phone');
    const whole = typed ? wholeNumber(typed, code) : null;
    const call = whole ? `tel:+${whole}` : '';
    const sms = whole ? textLink(whole, text('message')) : '';
    return {
      label: whole ? 'Calls you' : 'Your links start with',
      words: true,
      big: call || 'tel: and sms:',
      under: whole
        ? 'One press on a phone, and it rings'
        : typed
          ? 'That isn’t a whole number yet'
          : 'Type your number',
      link: call
        ? { href: call, label: 'Try it', name: 'call-link' }
        : undefined,
      lists: whole
        ? [
            {
              title: 'To copy',
              items: [
                { label: call, note: 'Calls you', value: '', copy: call },
                {
                  label: sms,
                  note: 'Opens a text to you, with your words in it',
                  value: '',
                  copy: sms,
                },
              ],
            },
          ]
        : [],
      note: whole
        ? 'Print the code on a van or a card: a phone that scans it offers to call you. On a computer without a phone app, the links do nothing, so write the number out as well.'
        : 'Once your number is in, you get both links, a button to try them and a code to print.',
      copy: call,
      copyLabel: 'Copy the call link',
      advice: true,
      steps: [
        {
          title: 'The number with its country',
          how: 'With + and the country in front it works for visitors from abroad too, and nobody at home notices.',
        },
        {
          title: 'Say when you pick up',
          how: '“Call me, 8 to 6” under the button. A call at eleven at night helps neither of you.',
        },
        {
          title: 'Offer a text as well',
          how: 'Many people would rather write than call, most of all when they’re at work.',
        },
      ],
      page: {
        group: 'crafts',
        person: 'home-repair',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: 'Call me, 8 to 6',
        made: {
          links: ['Call me', 'Send me a text', 'What I fix, and what it costs'],
        },
      },
    };
  },
};
