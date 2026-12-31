import type { Calculator } from '../calculator.ts';
import { shortAddress, webAddress } from '../web-address.ts';

const SAMPLE = {
  name: 'Asha Rao',
  role: 'Wedding photographer',
  phone: '+44 20 7946 0000',
  email: 'asha@example.com',
  site: 'example.com/asha',
};

/** Text inside a contact card, where these four mean something. */
const plain = (text: string) =>
  text
    .replace(/\\/g, '\\\\')
    .replace(/\s*\n\s*/g, ' ')
    .replace(/[,;]/g, (mark) => `\\${mark}`);

export const phoneOf = (typed: string): string => {
  const digits = typed.replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '');
  return digits.replace('+', '').length >= 5 ? digits : '';
};
export const emailOf = (typed: string): string =>
  /^[^\s@<>"',;:]+@[^\s@<>"',;:]+\.[^\s@<>"',;:.]{2,}$/.test(typed)
    ? typed
    : '';

/** A contact card a phone can save (vCard 3.0, which all of them read). */
export function contactCard(who: {
  name: string;
  role: string;
  business: string;
  phone: string;
  email: string;
  site: string;
}): string {
  const words = who.name.split(/\s+/);
  const last = words.length > 1 ? words.pop()! : '';
  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${plain(last)};${plain(words.join(' '))};;;`,
    `FN:${plain(who.name)}`,
    who.business && `ORG:${plain(who.business)}`,
    who.role && `TITLE:${plain(who.role)}`,
    who.phone && `TEL;TYPE=CELL:${who.phone}`,
    who.email && `EMAIL:${plain(who.email)}`,
    who.site && `URL:${who.site}`,
    'END:VCARD',
  ]
    .filter(Boolean)
    .join('\r\n');
}

/** A card people scan: it saves a name, a number and a page. */
export const businessCard: Calculator = {
  form: 'Your card',
  preview: 'Your card as a page',
  name: 'Your name',
  nameFirst: true,
  currencies: false,
  sample: 'Scan to save',
  panel: { ground: '#E7E9FF', ink: '#15163A' },
  fields: [
    {
      id: 'role',
      label: 'What you do',
      kind: 'words',
      longest: 60,
      wide: true,
      start: '',
    },
    {
      id: 'business',
      label: 'Business, if it has a name of its own',
      kind: 'words',
      longest: 60,
      wide: true,
      start: '',
    },
    {
      id: 'phone',
      label: 'Phone',
      kind: 'words',
      keys: 'tel',
      longest: 30,
      wide: true,
      hint: 'With your country’s code, such as +44.',
      start: '',
    },
    {
      id: 'email',
      label: 'Email',
      kind: 'words',
      keys: 'email',
      longest: 100,
      wide: true,
      start: '',
    },
    {
      id: 'site',
      label: 'Your page or site',
      kind: 'words',
      keys: 'url',
      longest: 200,
      wide: true,
      start: '',
    },
  ],
  work({ text, name }) {
    const typed = ['role', 'business', 'phone', 'email', 'site'].some((id) =>
      text(id)
    );
    // Nothing yet: someone made up, so there is a card to look at.
    const sample = !typed && !name;
    const from = (id: string) =>
      sample ? (SAMPLE[id as keyof typeof SAMPLE] ?? '') : text(id);
    const url = webAddress(from('site'));
    const who = {
      name: sample ? SAMPLE.name : name || text('business'),
      role: from('role'),
      business: from('business'),
      phone: phoneOf(from('phone')),
      email: emailOf(from('email')),
      site: url?.href ?? '',
    };
    const wrong = [
      from('phone') && !who.phone && 'phone number',
      from('email') && !who.email && 'email',
      from('site') && !who.site && 'address',
    ].filter(Boolean);
    const card = who.name ? contactCard(who) : '';
    const details = [
      { label: 'What you do', value: who.role },
      { label: 'Business', value: who.business },
      { label: 'Phone', value: who.phone && from('phone') },
      { label: 'Email', value: who.email },
      { label: 'Page', value: url ? shortAddress(url) : '' },
    ].filter(({ value }) => value);
    return {
      label: sample ? 'A sample card' : 'Your card',
      big: who.name || 'Add your name',
      words: true,
      under: card
        ? 'A phone that scans it offers to save you'
        : 'Then the code has someone to save',
      lists: [{ items: details }],
      link:
        card && !sample
          ? {
              href: card,
              name: 'contact-qr-code',
              file: {
                label: 'Save the contact file',
                name: 'contact.vcf',
                type: 'text/vcard',
                text: card,
              },
            }
          : undefined,
      print:
        card && !sample
          ? {
              title: who.name,
              line: [who.role, who.business].filter(Boolean).join(', '),
              code: card,
            }
          : undefined,
      note: sample
        ? 'Type your own name and number to get your code and a file to send.'
        : wrong.length
          ? `The ${wrong.join(' and the ')} isn’t whole yet, so it’s left out.`
          : 'Everything is inside the code, so it works with no internet. A changed number needs a new code. A page can change behind the same one.',
      copy: sample
        ? ''
        : [who.name, ...details.map(({ value }) => value)]
            .filter(Boolean)
            .join('\n'),
      copyLabel: 'Copy the details',
      advice: true,
      steps: [
        {
          title: 'Keep it to five things',
          how: 'Your name, what you do, a number, an email and one address. Each extra line makes the code harder to scan.',
        },
        {
          title: 'Scan it yourself',
          how: 'Use the camera of a phone that isn’t yours. It should offer to add a contact with your name.',
        },
        {
          title: 'Keep it on your phone',
          how: 'Save the code as a picture and mark it as a favorite, so it takes two presses to show.',
        },
        {
          title: 'Give people a page, too',
          how: 'A contact says how to reach you. A page shows your work and prices, and you can change it any time.',
        },
      ],
      page: {
        group: 'money',
        person: 'freelancer',
        layout: 'classic',
        sections: ['profile', 'links', 'form'],
        tagline: who.role || 'How to reach me',
        made: {
          links: ['See my work', 'Prices and dates', 'Send me a message'],
        },
      },
    };
  },
};
