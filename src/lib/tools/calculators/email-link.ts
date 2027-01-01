import type { Calculator } from '../calculator.ts';
import { emailOf } from './business-card.ts';

const START = {
  subject: 'A question about your page',
  body: 'Hi! I saw your page and I’d like to ask about\n\nMy date:\nHow many people:',
  label: 'Write to me',
};

/** A mail program wants %20, not +, and a new line as %0D%0A. */
const inLink = (text: string) =>
  encodeURIComponent(text.replace(/\r?\n/g, '\r\n'));
const inHtml = (text: string) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

export const mailLink = (to: string, subject: string, body: string) => {
  const parts = [
    subject && `subject=${inLink(subject)}`,
    body && `body=${inLink(body)}`,
  ].filter(Boolean);
  return `mailto:${to}${parts.length ? `?${parts.join('&')}` : ''}`;
};

/** A link that opens an email to someone, with the first words written. */
export const emailLink: Calculator = {
  form: 'The email',
  preview: 'Your page with this link',
  name: 'Your name or your shop’s',
  currencies: false,
  sample: 'mailto:',
  panel: { ground: '#E7D7C3', ink: '#33241A' },
  fields: [
    {
      id: 'to',
      label: 'Your email address',
      kind: 'words',
      keys: 'email',
      longest: 80,
      wide: true,
      hint: 'It stays on this page. Everyone with the link can see it.',
      start: '',
    },
    {
      id: 'subject',
      label: 'Subject',
      kind: 'words',
      longest: 100,
      wide: true,
      start: START.subject,
    },
    {
      id: 'body',
      label: 'What’s in it already',
      kind: 'long',
      longest: 600,
      wide: true,
      hint: 'Questions you always ask. They fill in the rest.',
      start: START.body,
    },
    {
      id: 'label',
      label: 'Words of the link',
      kind: 'words',
      longest: 40,
      wide: true,
      start: START.label,
    },
  ],
  work({ text }) {
    const typed = text('to');
    const to = emailOf(typed);
    const [subject, body, label] = [
      text('subject'),
      text('body'),
      text('label') || START.label,
    ];
    const href = to ? mailLink(to, subject, body) : '';
    const html = to ? `<a href="${inHtml(href)}">${inHtml(label)}</a>` : '';
    return {
      label: to ? 'Your link' : 'Your link starts with',
      words: true,
      big: to ? `mailto:${to}` : 'mailto:',
      under: to
        ? 'With the subject and the first words in it'
        : typed
          ? 'That isn’t a whole address yet'
          : 'Type your email address',
      link: href ? { href, label: 'Try it', name: 'email-link' } : undefined,
      lists: href
        ? [
            {
              title: 'To copy',
              items: [
                {
                  label: href,
                  note: 'The link, for a button',
                  value: '',
                  copy: href,
                },
                {
                  label: html,
                  note: 'As code, for a website',
                  value: '',
                  copy: html,
                },
              ],
            },
          ]
        : [],
      note: 'An address on a public page gets some junk mail, because programs collect them. A form on your page keeps the address hidden. For a small shop a link is often good enough.',
      copy: href,
      copyLabel: 'Copy the link',
      advice: true,
      steps: [
        {
          title: 'Put your questions in it',
          how: '“My date” and “How many people” save you the first two emails of every order.',
        },
        {
          title: 'Give it a subject you can find',
          how: 'All of them arrive with the same words on top, so you can sort them and none gets lost.',
        },
        {
          title: 'Try it on a phone and on a computer',
          how: 'It opens the mail app someone has set up. On a borrowed computer there may be none, so show the address in words as well.',
        },
      ],
      page: {
        group: 'learning',
        person: 'homeschool',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'faq'],
        tagline: 'Write to me. I read all of it.',
        made: { links: [label, 'What people ask first', 'Prices'] },
      },
    };
  },
};
