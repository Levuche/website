import type { Calculator } from '../calculator.ts';

type App = { label: string; host: string; name: RegExp; hint: string };
const APPS: Record<string, App> = {
  telegram: {
    label: 'Telegram',
    host: 't.me',
    name: /^[a-z]\w{3,31}$/i,
    hint: 'Letters, numbers and _',
  },
  messenger: {
    label: 'Messenger',
    host: 'm.me',
    name: /^[a-z\d](?:[a-z\d.]{3,48})[a-z\d]$/i,
    hint: 'The end of your page’s address on Facebook',
  },
};

/** The name in a chat app, from the name itself or a link to it. */
export function chatName(typed: string, app: string): string {
  const { name } = APPS[app] ?? APPS.telegram;
  const text = typed
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(
      /^(www\.)?(t\.me|telegram\.me|m\.me|facebook\.com|messenger\.com\/t)\//i,
      ''
    )
    .replace(/^@/, '')
    .split(/[/?#]/)[0];
  return name.test(text) ? text : '';
}

/** A link that opens a chat in Telegram or Messenger, or a channel. */
export const chatLinks: Calculator = {
  form: 'Your chat',
  preview: 'Your page with this button',
  name: 'Your name or your group’s',
  currencies: false,
  sample: 't.me or m.me',
  panel: { ground: '#D9F2FF', ink: '#062B3D' },
  fields: [
    {
      id: 'app',
      label: 'The app',
      kind: 'choice',
      wide: true,
      start: 'telegram',
      options: Object.entries(APPS).map(
        ([id, { label }]) => [id, label] as const
      ),
    },
    {
      id: 'user',
      label: 'Your username there',
      kind: 'words',
      longest: 80,
      wide: true,
      hint: 'You, your channel or your page. A link to it works, too.',
      start: '',
    },
    {
      id: 'message',
      label: 'First words, on Telegram',
      kind: 'long',
      longest: 300,
      wide: true,
      ideas: [
        'Hi! I found you on your page.',
        'Hi! When is the next one?',
        'Hi! I’d like to order.',
      ],
      start: 'Hi! I found you on your page.',
    },
  ],
  work({ text }) {
    const id = Object.hasOwn(APPS, text('app')) ? text('app') : 'telegram';
    const app = APPS[id];
    const typed = text('user');
    const user = chatName(typed, id);
    const plain = user ? `https://${app.host}/${user}` : '';
    // Telegram reads a message that starts with @ as someone's name.
    const message = text('message').replace(/^@/, ' @');
    const href =
      plain && id === 'telegram' && message
        ? `${plain}?text=${encodeURIComponent(message)}`
        : plain;
    return {
      label: plain ? `Your ${app.label} link` : 'Your link starts with',
      words: true,
      big: plain ? plain.replace('https://', '') : `${app.host}/`,
      under: plain
        ? href === plain
          ? 'It opens the chat or the channel'
          : 'It opens a chat, with your words in it'
        : typed
          ? `That isn’t a ${app.label} username. ${app.hint}.`
          : 'Type your username',
      link: href ? { href, label: 'Try it', name: `${id}-link` } : undefined,
      lists: href
        ? [
            {
              title: 'To copy',
              items: [
                {
                  label: plain.replace('https://', ''),
                  note: 'Short, to say and to print',
                  value: '',
                  copy: plain,
                },
                ...(href === plain
                  ? []
                  : [
                      {
                        label: 'The one with the first words',
                        note: 'For a button',
                        value: '',
                        copy: href,
                      },
                    ]),
              ],
            },
          ]
        : [],
      note:
        id === 'telegram'
          ? 'For a channel or a group with a public name, use the short link. The one with words only makes sense when it leads to a person.'
          : 'This works for a Facebook page, and for a person who has a username. People need Messenger or a Facebook account to answer.',
      copy: href,
      copyLabel: 'Copy the link',
      advice: true,
      steps: [
        {
          title: 'Say what happens in there',
          how: '“Forty people, one recipe a week, no ads” gets the right ones to join. “Join my channel” gets nobody.',
        },
        {
          title: 'Open it on a phone without the app',
          how: 'You’ll see what a stranger sees: a page that asks them to install something. Offer an email address beside it.',
        },
        {
          title: 'Tell them when you answer',
          how: 'A chat looks as if you’re always there. “I read this in the evening” is kinder than silence.',
        },
      ],
      page: {
        group: 'online',
        person: 'automation',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: 'Come and talk to us',
        made: {
          links: [
            id === 'telegram' ? 'Join on Telegram' : 'Write on Messenger',
            'What we talk about',
            'Or by email',
          ],
        },
      },
    };
  },
};
