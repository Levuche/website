import type { Calculator } from '../calculator.ts';

/** What fits in a bio there. */
const MOST = 150;

/**
 * What someone does, as "I …" and as the first word of a line. `people` is
 * work done with someone, so a line can't start with who it's done with.
 */
const DOES: Record<string, { ing: string; people?: true }> = {
  make: { ing: 'Making' },
  // words-ok: Selling. What someone says of themselves in a bio, not a menu here.
  sell: { ing: 'Selling' },
  take: { ing: 'Taking' },
  draw: { ing: 'Drawing' },
  write: { ing: 'Writing' },
  film: { ing: 'Filming' },
  play: { ing: 'Playing' },
  teach: { ing: 'Teaching', people: true },
  coach: { ing: 'Coaching', people: true },
  help: { ing: 'Helping', people: true },
};

const COUNT = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'];

const START = {
  what: 'cakes for small weddings',
  where: 'Leeds',
  proof: 'Baked the same morning',
  ask: 'Order below',
};

const big = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
/** "Leeds" is "in Leeds"; "online" and "near Leeds" stay as they are. */
const placed = (where: string) =>
  /^(in|at|on|near|from|across|around|online|worldwide|anywhere|everywhere)\b/i.test(
    where
  )
    ? where.charAt(0).toLowerCase() + where.slice(1)
    : `in ${where}`;
const end = (text: string) => (/[.!?…]$/.test(text) ? text : `${text}.`);
const bare = (text: string) => text.replace(/\.+$/, '');

/**
 * The same few facts, said six ways. An empty box leaves its part out, and a
 * way that then says what an earlier one said is left out too.
 */
function bios({ does, what, where, proof, ask }: Record<string, string>) {
  const { ing, people } = DOES[does];
  const thing = people ? `${ing} ${what}` : big(what);
  const at = where && placed(where);
  const join = (parts: string[], by: string) => parts.filter(Boolean).join(by);
  const lines = (...parts: string[]) => join(parts, '\n');
  const mine = join([`I ${does} ${what}`, at], ' ');
  const ways = [
    ['As you’d say it', lines(end(mine), proof && end(proof), ask)],
    ['One thing a line', lines(thing, big(at), proof, ask)],
    ['On one line', join([thing, where && big(where), ask], ' · ')],
    ['The detail first', lines(proof && end(proof), end(mine), ask)],
    ['What you’re doing', lines(join([`${ing} ${what}`, at], ' '), ask)],
    [
      'As short as it gets',
      lines(people ? thing : join([thing, at], ' '), ask),
    ],
  ] as const;
  const said = ways.map(([, bio]) => bio.replace(/[.!?…]/g, ''));
  return ways.filter((_, way) => said.indexOf(said[way]) === way);
}

/** Six bios from four facts, each short enough to paste. */
export const instagramBio: Calculator = {
  form: 'About you',
  preview: 'The page your bio leads to',
  name: 'Your name or your shop’s',
  currencies: false,
  sample: '6 bios',
  panel: { ground: '#F9DC8F', ink: '#33101F' },
  fields: [
    {
      id: 'does',
      label: 'You',
      kind: 'choice',
      wide: true,
      start: 'make',
      options: Object.keys(DOES).map((id) => [id, `I ${id}`] as const),
    },
    {
      id: 'what',
      label: 'What, and who it’s for',
      kind: 'words',
      longest: 70,
      wide: true,
      hint: 'It follows the word above: “beginners to sew”, “portraits of dogs”.',
      start: START.what,
    },
    {
      id: 'where',
      label: 'Where',
      kind: 'words',
      longest: 40,
      wide: true,
      hint: 'A place, or “online”.',
      start: START.where,
    },
    {
      id: 'proof',
      label: 'One true detail',
      kind: 'words',
      longest: 60,
      wide: true,
      hint: 'How long, how many, or how you do it.',
      start: START.proof,
    },
    {
      id: 'ask',
      label: 'What to press the link for',
      kind: 'long',
      longest: 40,
      wide: true,
      ideas: ['Order below', 'Prices and dates below', 'Book a time below'],
      start: START.ask,
    },
  ],
  work({ text }) {
    const said = {
      does: Object.hasOwn(DOES, text('does')) ? text('does') : 'make',
      what: bare(text('what')) || START.what,
      where: bare(text('where')),
      proof: bare(text('proof')),
      ask: text('ask').replace(/\s*\n\s*/g, ' '),
    };
    const all = bios(said);
    const items = all.map(([kind, bio]) => {
      const over = bio.length - MOST;
      return {
        label: bio,
        note: `${kind}: ${bio.length} letters${over > 0 ? `, ${over} too many` : ''}`,
        value: '',
        copy: bio,
      };
    });
    const long = all.some(([, bio]) => bio.length > MOST);
    const [first] = all[0][1].split('\n');
    return {
      label: 'Your first line',
      words: true,
      big: first,
      under: `${COUNT[all.length]} bios to copy below`,
      lists: [{ title: 'Bios', items }],
      note: long
        ? `Instagram takes ${MOST} letters. Shorten what you do, or copy one of the shorter ones.`
        : `They all fit in Instagram’s ${MOST} letters. Copy one, then change a word so it sounds like you.`,
      copy: all.map(([, bio]) => bio).join('\n\n'),
      copyLabel: 'Copy all of them',
      advice: true,
      steps: [
        {
          title: 'Say what you do first',
          how: 'People see your name, your picture and one line before they decide. Put the thing you want to be found for there.',
        },
        {
          title: 'Give one detail',
          how: '“Baked the same morning” says more than “passionate about quality”. Pick something nobody else can say.',
        },
        {
          title: 'End with the link',
          how: 'Say what is behind it. “Prices and dates below” gets pressed by people who want to buy.',
        },
        {
          title: 'Put what you do in your name too',
          how: 'The name field is looked at when someone searches. “Asha, wedding cakes” gets found by people who don’t know you.',
        },
      ],
      page: {
        group: null,
        person: 'baker',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: first,
        made: {
          links: ['Prices and dates', 'See my work', 'Send me a message'],
        },
      },
    };
  },
};
