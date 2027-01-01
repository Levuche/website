import type { Calculator } from '../calculator.ts';
import type { ToolCurrency } from '../money.ts';

/** Where a number is from: its code, and the word people look for. */
export const COUNTRIES = [
  ['61', 'Australia'],
  ['880', 'Bangladesh'],
  ['55', 'Brazil'],
  ['1', 'Canada'],
  ['20', 'Egypt'],
  ['33', 'France'],
  ['49', 'Germany'],
  ['233', 'Ghana'],
  ['91', 'India'],
  ['62', 'Indonesia'],
  ['353', 'Ireland'],
  ['39', 'Italy'],
  ['254', 'Kenya'],
  ['60', 'Malaysia'],
  ['52', 'Mexico'],
  ['977', 'Nepal'],
  ['31', 'Netherlands'],
  ['64', 'New Zealand'],
  ['234', 'Nigeria'],
  ['92', 'Pakistan'],
  ['63', 'Philippines'],
  ['351', 'Portugal'],
  ['966', 'Saudi Arabia'],
  ['65', 'Singapore'],
  ['27', 'South Africa'],
  ['34', 'Spain'],
  ['94', 'Sri Lanka'],
  ['971', 'United Arab Emirates'],
  ['44', 'United Kingdom'],
  ['1', 'United States'],
] as const;

/** Its place in the list, since two countries can share a code. */
const country = (name: (typeof COUNTRIES)[number][1]) =>
  String(COUNTRIES.findIndex((one) => one[1] === name));

export const START: Record<ToolCurrency, string> = {
  usd: country('United States'),
  eur: country('Spain'),
  gbp: country('United Kingdom'),
  inr: country('India'),
  cad: country('Canada'),
  aud: country('Australia'),
};

/** Italy's numbers keep the 0 they start with. */
const KEEPS_ZERO = '39';

/**
 * The whole number, digits only and its country's code first, or null when
 * it can't be one. "+44 7700 900123", "0044…" and "07700 900123" are the same.
 */
export function wholeNumber(typed: string, code: string): string | null {
  const text = typed.trim();
  // Letters, or anything else a phone number never has.
  if (!/^\+?[\d\s().-]+$/.test(text)) return null;
  const digits = text.replace(/\D/g, '');
  let whole: string;
  if (text.startsWith('+')) whole = digits;
  else if (digits.startsWith('00')) whole = digits.slice(2);
  // Their country's code is there already, without the plus.
  else if (digits.startsWith(code) && digits.length - code.length >= 9)
    whole = digits;
  else
    whole = code + (code === KEEPS_ZERO ? digits : digits.replace(/^0+/, ''));
  // At most 15 digits anywhere, and fewer than 7 is no full number.
  return /^[1-9]\d{6,14}$/.test(whole) && whole.length - code.length >= 6
    ? whole
    : null;
}

/** As the editor's own message button writes it (Levuche/ui, message.ts). */
export const chatLink = (whole: string, message: string) =>
  `https://wa.me/${whole}${message ? `?text=${encodeURIComponent(message)}` : ''}`;

/** A link that opens a chat with someone, with the first words written. */
export const whatsappLink: Calculator = {
  form: 'Your number',
  preview: 'Your page with this button',
  name: 'Your name or your shop’s',
  currencies: false,
  sample: 'wa.me',
  panel: { ground: '#F9DC8F', ink: '#33101F' },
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
      label: 'WhatsApp number',
      kind: 'words',
      keys: 'tel',
      longest: 24,
      wide: true,
      hint: 'Type it the way you say it. Everyone with the link can see it.',
      start: '',
    },
    {
      id: 'message',
      label: 'The first message',
      kind: 'long',
      longest: 300,
      wide: true,
      ideas: [
        'Hi, is Saturday free?',
        'Hi, how much is it?',
        'Hi, I’d like to order.',
      ],
      start: 'Hi, is Saturday free?',
    },
  ],
  work({ text, name }) {
    const [code] = COUNTRIES[Number(text('country'))] ?? COUNTRIES[0];
    const typed = text('phone');
    const message = text('message');
    const whole = typed ? wholeNumber(typed, code) : null;
    const href = whole ? chatLink(whole, message) : '';
    return {
      label: 'Your link',
      words: true,
      big: href
        ? href.replace('https://', '')
        : typed
          ? 'Check the number'
          : 'wa.me/your-number',
      under: href
        ? 'Opens a chat with you'
        : typed
          ? 'It has letters, or it’s too short or too long'
          : 'Type your number to get the link',
      lists: [
        {
          items: [
            { label: 'Number', value: whole ? `+${whole}` : 'Not yet' },
            { label: 'They send', value: message || 'What they like' },
          ],
        },
      ],
      link: href ? { href, label: 'Try it', name: 'whatsapp-link' } : undefined,
      note: href
        ? 'Press Try it on your own phone before you share it. The code does the same as the link, so you can print it.'
        : 'Once your number is in, you get the link, a button to try it and a code to print.',
      copy: href,
      copyLabel: 'Copy the link',
      advice: true,
      steps: [
        {
          title: 'Your number, with its country',
          how: 'Digits only. The zero that starts a number at home goes, except in Italy.',
          value: whole ? `+${whole}` : `+${code}`,
        },
        {
          title: 'The words they send',
          how: 'They can change them before they press send. A real question gets you a better first message than “Hi”.',
          value: message ? `${message.length} letters` : 'None',
        },
        {
          title: 'Where to put it',
          how: 'In your bio, under a post, on a card or on the shop door. Nobody has to save your number first.',
        },
      ],
      page: {
        group: null,
        person: 'baker',
        layout: 'classic',
        sections: ['profile', 'booking', 'gallery', 'form'],
        tagline: 'Send a message to order',
        made: {
          swap: {
            booking: {
              type: 'message-card',
              props: {
                channel: 'whatsapp',
                to: whole ? `+${whole}` : '',
                name: name || 'Send me a message',
                detail: 'Ask about an order, a date or a price.',
                message,
                editable: true,
                showTarget: false,
              },
            },
          },
        },
      },
    };
  },
};
