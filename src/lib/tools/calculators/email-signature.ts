import type { Calculator, Signature } from '../calculator.ts';
import { escaped, shortAddress, webAddress } from '../web-address.ts';
import { emailOf, phoneOf } from './business-card.ts';

/** Each dark enough to read on white. */
const COLORS: Record<string, { label: string; color: string }> = {
  blue: { label: 'Blue', color: '#1F4FD8' },
  green: { label: 'Green', color: '#0C6B48' },
  red: { label: 'Red', color: '#B3261E' },
  purple: { label: 'Purple', color: '#6B2FB3' },
  black: { label: 'Black', color: '#1A1A1A' },
};

const SAMPLE: Record<string, string> = {
  name: 'Asha Rao',
  role: 'Wedding photographer',
  phone: '+44 20 7946 0000',
  site: 'example.com/asha',
  offer: 'Dates for next summer',
};

/** A signature as the HTML that email programs keep: one table, no files. */
export function signatureHtml({ name, role, lines, color }: Signature): string {
  const font = 'font-family:Arial,Helvetica,sans-serif;';
  const line = (inside: string, look: string) =>
    `<div style="${font}${look}">${inside}</div>`;
  return [
    '<table cellpadding="0" cellspacing="0" border="0"><tr>',
    `<td style="border-left:4px solid ${color};padding:2px 0 2px 14px;">`,
    line(escaped(name), 'font-size:16px;font-weight:bold;color:#141414;'),
    role && line(escaped(role), 'font-size:14px;color:#141414;'),
    ...lines.map(({ text, href }) =>
      line(
        href
          ? `<a href="${escaped(href)}" style="color:${color};">${escaped(text)}</a>`
          : escaped(text),
        'font-size:14px;color:#141414;padding-top:4px;'
      )
    ),
    '</td></tr></table>',
  ]
    .filter(Boolean)
    .join('');
}

/** What goes under each email: who, how to call, and one thing to press. */
export const emailSignature: Calculator = {
  form: 'Your signature',
  preview: 'The page its link opens',
  name: 'Your name',
  nameFirst: true,
  currencies: false,
  sample: 'Paste it once',
  panel: { ground: '#DCEBFA', ink: '#12263A' },
  fields: [
    {
      id: 'role',
      label: 'What you do, and where',
      kind: 'words',
      longest: 80,
      wide: true,
      hint: 'One line: “Wedding photographer, Leeds”.',
      start: '',
    },
    {
      id: 'phone',
      label: 'Phone, if people may call',
      kind: 'words',
      keys: 'tel',
      longest: 30,
      wide: true,
      start: '',
    },
    {
      id: 'email',
      label: 'Another email, if you use one',
      kind: 'words',
      keys: 'email',
      longest: 100,
      wide: true,
      hint: 'They have the one you write from already.',
      start: '',
    },
    {
      id: 'site',
      label: 'Your page or site',
      kind: 'words',
      keys: 'url',
      longest: 300,
      wide: true,
      start: '',
    },
    {
      id: 'offer',
      label: 'Words for that link',
      kind: 'long',
      longest: 60,
      wide: true,
      ideas: ['Prices and dates', 'Book a time with me', 'See my latest work'],
      start: '',
    },
    {
      id: 'color',
      label: 'Color',
      kind: 'choice',
      wide: true,
      start: 'blue',
      options: Object.entries(COLORS).map(
        ([id, { label }]) => [id, label] as const
      ),
    },
  ],
  work({ text, name }) {
    const sample =
      !name &&
      !['role', 'phone', 'email', 'site', 'offer'].some((id) => text(id));
    const from = (id: string) => (sample ? (SAMPLE[id] ?? '') : text(id));
    const phone = phoneOf(from('phone'));
    const email = emailOf(from('email'));
    const url = webAddress(from('site'));
    const offer = from('offer').replace(/\s*\n\s*/g, ' ');
    const { color } = COLORS[text('color')] ?? COLORS.blue;
    const lines = [
      phone && { text: from('phone'), href: `tel:${phone}` },
      email && { text: email, href: `mailto:${email}` },
      url && { text: offer || shortAddress(url), href: url.href },
    ].filter((one) => one !== '' && one !== null);
    const signature: Signature = {
      name: sample ? SAMPLE.name : name || 'Your name',
      role: from('role'),
      lines,
      color,
    };
    const wrong = [
      from('phone') && !phone && 'phone number',
      from('email') && !email && 'email',
      from('site') && !url && 'address',
    ].filter(Boolean);
    const ready = !sample && Boolean(name);
    return {
      label: sample ? 'A sample signature' : 'Your signature',
      big: ready ? 'Ready to paste' : 'Three lines and one link',
      words: true,
      under: ready
        ? 'Copy it, then paste it into your email settings'
        : 'Type your name to make it yours',
      signature,
      note: wrong.length
        ? `The ${wrong.join(' and the ')} isn’t whole yet, so it’s left out.`
        : ready && offer && !url
          ? 'The words for the link show once there is an address to open.'
          : 'It has no picture on purpose. Many email programs hide pictures until someone allows them, and then the name is gone too.',
      copy: ready
        ? [
            signature.name,
            signature.role,
            ...lines.map((line) =>
              line.href.startsWith('http') && offer
                ? `${line.text}: ${line.href}`
                : line.text
            ),
          ]
            .filter(Boolean)
            .join('\n')
        : '',
      copyHtml: ready ? signatureHtml(signature) : undefined,
      copyLabel: 'Copy the signature',
      advice: true,
      steps: [
        {
          title: 'Copy it on a computer',
          how: 'The settings of most email programs take a signature with its colors only there. On a phone you get plain lines.',
        },
        {
          title: 'Paste it in the settings',
          how: 'Look for “Signature” in your email’s settings, paste, and save.',
        },
        {
          title: 'Send one to yourself',
          how: 'Open it on your phone and press the link and the number. Both should do what they say.',
        },
        {
          title: 'Change the link’s words with the season',
          how: '“Dates for next summer” gets pressed in January. In June it looks forgotten.',
        },
      ],
      page: {
        group: 'art',
        person: 'photographer',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: signature.role || 'What I do, and how to book me',
        made: {
          links: [offer || 'Prices and dates', 'See my work', 'Ask me'],
        },
      },
    };
  },
};
