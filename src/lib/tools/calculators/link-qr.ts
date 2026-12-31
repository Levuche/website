import type { Calculator } from '../calculator.ts';
import { writeNumber } from '../money.ts';
import { shortAddress, webAddress } from '../web-address.ts';

/** A code scans from about ten times as far as it is wide. */
const FAR = 10;
/** Smaller than this, many phones can't get close enough. */
const LEAST = 2;
const INCH = 2.54;
/** The white border makes the picture up to this much wider than the code. */
const BORDER = 1.4;
/** How wide the picture can be on a printed sheet, inside its margins, in cm. */
const SHEET = 17;

/** A code for any link, and how big to print it. */
export const linkQr: Calculator = {
  form: 'Your link',
  preview: 'A page to put behind the code',
  name: 'Your name or brand',
  currencies: false,
  sample: 'At least 5 cm wide',
  panel: { ground: '#CFE8F3', ink: '#0B2A38' },
  fields: [
    {
      id: 'link',
      label: 'Address the code opens',
      kind: 'words',
      keys: 'url',
      longest: 600,
      wide: true,
      hint: 'Your page, your shop or your profile.',
      start: '',
    },
    {
      id: 'words',
      label: 'Words above the code',
      kind: 'long',
      longest: 80,
      wide: true,
      ideas: ['Scan to see my prices', 'Scan to order', 'Scan to book a time'],
      start: 'Scan to see my prices',
    },
    {
      id: 'far',
      label: 'How far away people stand',
      kind: 'number',
      unit: 'cm',
      hint: 'A table is about 50, a stall 150, a window 200.',
      wide: true,
      start: '50',
    },
  ],
  work({ text, number, name }) {
    const typed = text('link');
    const url = webAddress(typed);
    const far = Math.min(number('far'), 10_000);
    const wide = Math.max(LEAST, Math.ceil((far / FAR) * 2) / 2);
    const inches = Math.ceil((wide / INCH) * 10) / 10;
    const words = text('words').replace(/\s*\n\s*/g, ' ');
    const href = url?.href ?? '';
    return {
      label: 'Print it',
      big: `At least ${writeNumber(wide)} cm wide`,
      words: true,
      under:
        typed && !url
          ? 'That address isn’t whole yet, so there is no code'
          : url
            ? `That’s ${writeNumber(inches)} inches, for the black squares alone`
            : 'Type an address to get its code',
      lists: url
        ? [
            {
              items: [
                {
                  label: shortAddress(url),
                  note: 'What the code opens',
                  value: '',
                  copy: href,
                },
              ],
            },
          ]
        : [],
      link: url ? { href, label: 'Try it', name: 'qr-code' } : undefined,
      print: url
        ? {
            title: words || name || shortAddress(url),
            code: href,
            wide: Math.min(SHEET, Math.max(9, wide * BORDER)),
          }
        : undefined,
      note:
        url && wide * BORDER > SHEET
          ? `The sheet you print here has room for a code of about ${Math.floor(SHEET / BORDER)} cm. For a bigger one, save the code and take it to a print shop, or bring people closer.`
          : href.length > 120
            ? 'This address is long, so the squares are small. A shorter one scans faster and from further away.'
            : 'The code holds the address itself, so it never runs out. To send people somewhere else later, point it at a page you can change.',
      copy: href,
      copyLabel: 'Copy the address',
      advice: true,
      steps: [
        {
          title: 'Make it big enough',
          how: 'Divide how far away people stand by ten. That is how wide the code has to be.',
          value: `${writeNumber(wide)} cm`,
        },
        {
          title: 'Leave white around it',
          how: 'A border as wide as four of its small squares. The picture you save has one, so don’t cut it off.',
        },
        {
          title: 'Say what they get',
          how: 'Few people scan a code with no words. “Scan to see my prices” is enough.',
        },
        {
          title: 'Scan it on paper',
          how: 'Print one, tape it where it will be, and try it with two phones before you print fifty.',
        },
      ],
      page: {
        group: 'local',
        person: 'florist',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: 'Good that you scanned it',
        made: { links: ['Prices and dates', 'Order or book', 'Find me'] },
      },
    };
  },
};
