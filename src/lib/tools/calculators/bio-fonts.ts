import type { Calculator } from '../calculator.ts';

/*
 * These aren't fonts: Unicode has whole alphabets drawn in one style, made
 * for formulas. An app shows them as they are, which is why they stay bold in
 * a bio, and why a screen reader and a search don't read them as letters.
 */

const from =
  (upper: number, lower: number, digits?: number) => (text: string) =>
    text.replace(/[A-Za-z0-9]/g, (one) => {
      const code = one.charCodeAt(0);
      if (code <= 57)
        return digits ? String.fromCodePoint(digits + code - 48) : one;
      return String.fromCodePoint(
        code <= 90 ? upper + code - 65 : lower + code - 97
      );
    });

/** The outlined letters that Unicode had before the others. */
const OUTLINED: Record<string, string> = {
  C: 'ℂ',
  H: 'ℍ',
  N: 'ℕ',
  P: 'ℙ',
  Q: 'ℚ',
  R: 'ℝ',
  Z: 'ℤ',
};
const outlined = from(0x1d538, 0x1d552, 0x1d7d8);
/** There is no small q or x, so those two stay as they are. */
const SMALL = [...'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘqʀꜱᴛᴜᴠᴡxʏᴢ'];
const circled = from(0x24b6, 0x24d0);

export const STYLES: readonly (readonly [
  name: string,
  write: (text: string) => string,
])[] = [
  ['Bold', from(0x1d5d4, 0x1d5ee, 0x1d7ec)],
  ['Italic', from(0x1d608, 0x1d622)],
  ['Bold italic', from(0x1d63c, 0x1d656)],
  ['Bold, like a book', from(0x1d400, 0x1d41a, 0x1d7ce)],
  ['Handwriting', from(0x1d4d0, 0x1d4ea)],
  ['Old newspaper', from(0x1d56c, 0x1d586)],
  [
    'Outlined',
    (text) =>
      text.replace(/[A-Za-z0-9]/g, (one) => OUTLINED[one] ?? outlined(one)),
  ],
  ['Typewriter', from(0x1d670, 0x1d68a, 0x1d7f6)],
  [
    'Small capitals',
    (text) =>
      text
        .toLowerCase()
        .replace(/[a-z]/g, (one) => SMALL[one.charCodeAt(0) - 97]),
  ],
  [
    'In circles',
    (text) =>
      text.replace(/[A-Za-z0-9]/g, (one) =>
        one === '0'
          ? '⓪'
          : /[1-9]/.test(one)
            ? String.fromCodePoint(0x2460 + Number(one) - 1)
            : circled(one)
      ),
  ],
  [
    'Wide',
    (text) => from(0xff21, 0xff41, 0xff10)(text).replace(/ /g, '\u3000'),
  ],
  // The line goes over each letter, not over a pair that makes one picture.
  ['Crossed out', (text) => text.replace(/[A-Za-z0-9 ]/g, '$&\u0336')],
];

const SAMPLE = 'Made by hand';

/** Someone's words in letters that keep their style where they're pasted. */
export const bioFonts: Calculator = {
  form: 'Your words',
  preview: 'The same words on your page',
  name: 'Your name',
  currencies: false,
  sample: `${STYLES.length} styles`,
  panel: { ground: '#FF9B83', ink: '#1B0500' },
  fields: [
    {
      id: 'words',
      label: 'What to write',
      kind: 'long',
      longest: 150,
      wide: true,
      ideas: ['Made by hand', 'New every Friday', 'Book below'],
      start: SAMPLE,
    },
  ],
  work({ text }) {
    const words = text('words') || SAMPLE;
    const items = STYLES.map(([name, write]) => ({
      label: write(words),
      note: name,
      value: '',
      copy: write(words),
    }));
    // Letters with a mark on them, or of another alphabet, have no style.
    const plain = /(?![A-Za-z])\p{L}/u.test(words);
    return {
      label: 'Your words in bold',
      words: true,
      big: items[0].label,
      under: 'Press Copy beside the one you like',
      lists: [{ title: 'All the styles', items }],
      note: plain
        ? 'Letters with marks, such as é, and other alphabets stay plain, because these styles don’t have them.'
        : 'Use it for a word or two. Someone who can’t see hears these letters read out one at a time, or not at all.',
      copy: items.map(({ label }) => label).join('\n'),
      copyLabel: 'Copy all of them',
      advice: true,
      steps: [
        {
          title: 'Keep your name plain',
          how: 'A search looks for letters, and these aren’t the same ones. People who type your name wouldn’t find you.',
        },
        {
          title: 'Style one word',
          how: 'The first word, or what you want people to press. A whole bio in script is slow to read.',
        },
        {
          title: 'Look at it on another phone',
          how: 'An older phone may show empty boxes in place of a style. Bold and italic work on nearly all of them.',
        },
      ],
      page: {
        group: 'art',
        person: 'fonts',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: words,
        made: { links: ['What I make', 'New this week', 'Ask me'] },
      },
    };
  },
};
