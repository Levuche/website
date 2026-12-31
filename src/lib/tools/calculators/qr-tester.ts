import type { Calculator } from '../calculator.ts';
import { writeNumber } from '../money.ts';
import type { SeenCode } from '../pictures.ts';

/** A phone needs squares of about this many millimeters, held close. */
const SQUARE = 0.5;
/** The white around it, in squares on each side. */
const BORDER = 4;
/** Less than this between dark and light, and phones start to miss it. */
const ENOUGH = 4;

const KINDS: readonly (readonly [RegExp, string])[] = [
  [/^https?:/i, 'A web page'],
  [/^WIFI:/i, 'A Wi-Fi network'],
  [/^(BEGIN:VCARD|MECARD:)/i, 'A contact'],
  [/^upi:/i, 'A payment by UPI'],
  [/^mailto:|^MATMSG:/i, 'An email'],
  [/^tel:/i, 'A phone number'],
  [/^sms(to)?:/i, 'A text message'],
  [/^BEGIN:VEVENT/i, 'A date for the calendar'],
];
/** Services that send people on: the code stops when they do. */
const SENT_ON =
  /^https?:\/\/(?:[\w-]+\.)*(?:qr\.io|q-r\.to|qrco\.de|bit\.ly|tinyurl\.com|t\.ly|me-qr\.com|qrfy\.\w+|flowcode\.com|scan\.page|rebrand\.ly|is\.gd|cutt\.ly)(?:\/|$)/i;

export function whatsWrong({
  squares,
  inverted,
  contrast,
  text,
}: SeenCode): string[] {
  return [
    inverted
      ? 'It’s light on a dark ground. Some phones can’t read that. Turn the colors around.'
      : '',
    contrast < ENOUGH
      ? 'The colors are too close to each other. Make the squares darker, or the ground lighter.'
      : '',
    squares > 45
      ? 'It holds a lot of text, so its squares are small. Use a shorter address.'
      : '',
    /^http:/i.test(text)
      ? 'The address starts with http. Phones may warn people. Use the one with https.'
      : '',
    SENT_ON.test(text)
      ? 'It goes through a service that sends people on. If you stop paying for it, or it closes, a printed code can stop working.'
      : '',
  ].filter(Boolean);
}

/** Reads a QR code from a picture and says if it can go to print. */
export const qrTester: Calculator = {
  form: 'Your code',
  preview: 'A page to put behind it',
  name: 'Your name or brand',
  currencies: false,
  sample: 'Before you print 500',
  panel: { ground: '#0C2B36', ink: '#F4FBFA' },
  fields: [
    {
      id: 'code',
      label: 'A picture of the QR code',
      kind: 'picture',
      pictures: { look: 'code' },
      wide: true,
      hint: 'The file, or a photo of the print.',
      start: '[]',
    },
  ],
  work({ seen }) {
    const [photo] = seen('code');
    const code = photo?.code;
    const wrong = code ? whatsWrong(code) : [];
    const kind = code
      ? (KINDS.find(([starts]) => starts.test(code.text))?.[1] ?? 'Plain words')
      : '';
    // Rounded up to half a centimeter, and never too small to aim at.
    const least = code
      ? Math.max(2, Math.ceil(((code.squares + 2 * BORDER) * SQUARE) / 5) / 2)
      : 0;
    // A network's password shouldn't be on the screen for all to read.
    const shown =
      code?.text.replace(/(^WIFI:.*;P:)((?:\\.|[^;\\])*)/i, '$1•••') ?? '';
    return {
      label: 'The code',
      words: true,
      big: !photo
        ? 'Pick a picture of your code'
        : !code
          ? 'We can’t read a code in it'
          : wrong.length
            ? `It works, with ${wrong.length} ${wrong.length === 1 ? 'thing' : 'things'} to fix`
            : 'It’s good to print',
      under: !photo
        ? 'It’s read here, in your browser'
        : code
          ? kind
          : 'Try a sharper picture, straight from the front',
      lists: code
        ? [
            {
              title: 'What’s in it',
              items: [
                {
                  label: shown.slice(0, 300),
                  value: '',
                  ...(shown === code.text ? { copy: code.text } : {}),
                },
              ],
            },
            {
              title: 'To fix',
              items: wrong.map((label) => ({ label, value: '' })),
            },
          ]
        : [],
      rows: code
        ? [
            { label: 'Squares on a side', value: String(code.squares) },
            {
              label: 'Dark against light',
              value: `${writeNumber(Math.round(code.contrast * 10) / 10)} to 1`,
            },
            {
              label: 'Print it at least',
              value: `${writeNumber(least)} cm wide`,
            },
          ]
        : [],
      note: !photo
        ? 'You’ll see what it opens, if the colors are strong enough, and how big it has to be on paper.'
        : code
          ? 'We’ve read what’s in it, and haven’t opened it. Scan it with your own phone, and look at the page it leads to.'
          : 'A code needs its three big corner squares and a clear border around it. A logo in the middle can cover too much, too.',
      copy: code && shown === code.text ? code.text : '',
      copyLabel: 'Copy what’s in it',
      advice: true,
      steps: [
        {
          title: 'Test the print, not the file',
          how: 'Print one page and scan it where it will hang, in that light. Shiny paper and a lamp are enough to break it.',
        },
        {
          title: 'Try an old phone',
          how: 'New ones read almost anything. Ask someone whose phone is five years old.',
        },
        {
          title: 'Read the address out loud',
          how: 'One wrong letter on 500 flyers leads to nowhere. Compare it with the real one.',
        },
        {
          title: 'Point it at a page you can change',
          how: 'The code stays the same for years. What’s behind it can be new each week.',
        },
      ],
      page: {
        group: 'local',
        person: 'restaurant',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: 'Good that you scanned it',
        made: { links: ['Today', 'Prices', 'How to find us'] },
      },
    };
  },
};
