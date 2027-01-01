import type { Calculator } from '../calculator.ts';
import { writeNumber } from '../money.ts';

/** A channel's own page, from its handle or any link to it. */
export function channelOf(typed: string): string {
  const text = typed
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^(www|m)\./i, '');
  const path = text
    .replace(/^youtube\.com\//i, '')
    .split(/[?#]/)[0]
    .replace(/\/+$/, '');
  if (/^[a-z-]+\.[a-z]+\//i.test(text) && !/^youtube\.com\//i.test(text))
    return '';
  const id = /^channel\/(UC[\w-]{22})(\/|$)/.exec(path)?.[1];
  if (id) return `https://www.youtube.com/channel/${id}`;
  const old = /^(c|user)\/([\p{L}\p{N}._-]{1,60})(\/|$)/iu.exec(path);
  if (old) return `https://www.youtube.com/${old[1].toLowerCase()}/${old[2]}`;
  const handle =
    /^@?([\p{L}\p{N}][\p{L}\p{M}\p{N}._·-]{0,28}[\p{L}\p{M}\p{N}])(\/|$)/u.exec(
      path
    )?.[1];
  return handle ? `https://www.youtube.com/@${handle}` : '';
}

/** The eleven signs that name a video, from any link to it. */
export function videoOf(typed: string): string {
  const text = typed.trim();
  if (/^[\w-]{11}$/.test(text)) return text;
  return (
    /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|live\/|embed\/|v\/))([\w-]{11})(?![\w-])/i.exec(
      text
    )?.[1] ?? ''
  );
}

/** A link that opens a channel and asks if someone wants to subscribe. */
export const subscribeLink: Calculator = {
  form: 'Your channel',
  preview: 'Your page with this button',
  name: 'Your name or your channel’s',
  currencies: false,
  sample: 'It asks “Subscribe?”',
  panel: { ground: '#F2F2F2', ink: '#121212' },
  fields: [
    {
      id: 'channel',
      label: 'Your channel’s @name, or a link to it',
      kind: 'words',
      keys: 'url',
      longest: 120,
      wide: true,
      hint: '“@yourname”, or paste the address of your channel.',
      start: '',
    },
    {
      id: 'reason',
      label: 'Why people should',
      kind: 'words',
      longest: 80,
      wide: true,
      start: 'A new one-pan dinner every Thursday',
    },
  ],
  work({ text }) {
    const typed = text('channel');
    const channel = channelOf(typed);
    const href = channel ? `${channel}?sub_confirmation=1` : '';
    const reason = text('reason').replace(/[.!\s]+$/, '');
    const line = `${reason ? `${reason}. ` : ''}Subscribe here: ${href}`;
    return {
      label: href ? 'Your subscribe link' : 'Your link',
      words: true,
      big: href ? href.replace('https://www.', '') : 'Type your @name',
      under: href
        ? 'It opens your channel and asks one question'
        : typed
          ? 'That doesn’t look like a channel yet'
          : 'It starts with @',
      link: href
        ? { href, label: 'Try it', name: 'subscribe-link' }
        : undefined,
      lists: href
        ? [
            {
              title: 'To copy',
              items: [
                {
                  label: line,
                  note: 'For under a video',
                  value: '',
                  copy: line,
                },
              ],
            },
          ]
        : [],
      note: href
        ? 'The question shows on a computer and in a phone’s browser. If the YouTube app opens, people see your channel with its own Subscribe button. You don’t see the question yourself while you’re signed in as that channel.'
        : 'You’ll get the link, a button to try it and a code to print.',
      copy: href,
      copyLabel: 'Copy the link',
      advice: true,
      steps: [
        {
          title: 'Say what comes next',
          how: '“A new one-pan dinner every Thursday” is a reason. “Please subscribe” is a favor.',
        },
        {
          title: 'Put it where they liked you',
          how: 'Under the video they’ve just seen, in your newsletter, on your page. Not in a cold message.',
        },
        {
          title: 'Ask after the good part',
          how: 'In the video, say it once, right after you’ve helped them. At the start you haven’t earned it yet.',
        },
      ],
      page: {
        group: 'online',
        person: 'tech-reviewer',
        layout: 'classic',
        sections: ['profile', 'video', 'links', 'form'],
        tagline: reason || 'New videos every week',
        made: {
          links: ['Subscribe on YouTube', 'Start with this one', 'What I use'],
        },
      },
    };
  },
};

/** A link into the middle of a video, and the same for a website. */
export const videoTimeLink: Calculator = {
  form: 'The video',
  preview: 'Your page with that part',
  name: 'Your name or your channel’s',
  currencies: false,
  sample: 'It starts at 1:35',
  panel: { ground: '#0A1A3F', ink: '#EAF2FF' },
  fields: [
    {
      id: 'video',
      label: 'Link to the video',
      kind: 'words',
      keys: 'url',
      longest: 200,
      wide: true,
      hint: 'Any YouTube link: a video, a short or a live one.',
      start: '',
    },
    {
      id: 'minutes',
      label: 'It starts at',
      kind: 'number',
      unit: 'min',
      start: '1',
    },
    { id: 'seconds', label: 'And', kind: 'number', unit: 'sec', start: '35' },
    {
      id: 'what',
      label: 'What happens there',
      kind: 'words',
      longest: 60,
      wide: true,
      start: 'where the dough is ready',
    },
  ],
  work({ text, number }) {
    const typed = text('video');
    const id = videoOf(typed);
    const at = Math.min(
      86_400,
      Math.floor(number('minutes')) * 60 + Math.floor(number('seconds'))
    );
    const hours = Math.floor(at / 3600);
    const two = (count: number) => String(count).padStart(2, '0');
    const clock = hours
      ? `${hours}:${two(Math.floor(at / 60) % 60)}:${two(at % 60)}`
      : `${Math.floor(at / 60)}:${two(at % 60)}`;
    const href = id ? `https://youtu.be/${id}?t=${at}` : '';
    const frame = id
      ? `<iframe width="560" height="315" src="https://www.youtube-nocookie.com/embed/${id}?start=${at}" title="YouTube video" allowfullscreen></iframe>`
      : '';
    const what = text('what').replace(/[.!\s]+$/, '');
    const line = `${what ? `${what.charAt(0).toUpperCase() + what.slice(1)}, at ${clock}` : `From ${clock}`}: ${href}`;
    return {
      label: href ? 'Your link' : 'It will start at',
      words: true,
      big: href ? href.replace('https://', '') : clock,
      under: href
        ? `The video starts at ${clock}`
        : typed
          ? 'That isn’t a link to a YouTube video'
          : 'Paste the link to the video',
      link: href ? { href, label: 'Try it', name: 'video-link' } : undefined,
      lists: href
        ? [
            {
              title: 'To copy',
              items: [
                {
                  label: line,
                  note: 'With words, for a message',
                  value: '',
                  copy: line,
                },
                {
                  label: frame,
                  note: 'As code, for a website',
                  value: '',
                  copy: frame,
                },
              ],
            },
          ]
        : [],
      rows: href ? [{ label: 'In seconds', value: writeNumber(at) }] : [],
      note: 'Start two or three seconds before the good part. People need a moment to see where they are, and a phone needs one to load.',
      copy: href,
      copyLabel: 'Copy the link',
      advice: true,
      steps: [
        {
          title: 'Say what they’ll see',
          how: '“At 1:35 you see how the dough should look” gets watched. A bare link to an hour of video doesn’t.',
        },
        {
          title: 'Under your own video, list them',
          how: 'Write “0:00 Start” and then a line for each part, with its time in front. YouTube turns such a list into chapters.',
        },
        {
          title: 'Use it to answer',
          how: 'Someone asks what you showed last week. One link to the second, and you don’t type it all again.',
        },
      ],
      page: {
        group: 'learning',
        person: 'science',
        layout: 'classic',
        sections: ['profile', 'video', 'links', 'faq'],
        tagline: what ? `See ${what}` : 'The part everyone asks about',
        made: {
          links: [
            'Watch that part',
            'The steps on one page',
            'Ask me something',
          ],
        },
      },
    };
  },
};
