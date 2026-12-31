import type { Calculator } from '../calculator.ts';

/** These end a part of the code, so each needs a \ in front. */
const kept = (text: string) => text.replace(/([\\;,":])/g, '\\$1');

/** What a phone's camera reads to join a network. */
export const wifiCode = (net: {
  name: string;
  password: string;
  hidden: boolean;
}): string =>
  [
    `WIFI:T:${net.password ? 'WPA' : 'nopass'}`,
    `S:${kept(net.name)}`,
    ...(net.password ? [`P:${kept(net.password)}`] : []),
    ...(net.hidden ? ['H:true'] : []),
    ';',
  ].join(';');

/** The shortest a Wi-Fi password can be. */
const LEAST = 8;

/** A code guests scan to join the Wi-Fi, for the wall or the table. */
export const wifiQr: Calculator = {
  form: 'Your Wi-Fi',
  preview: 'A page for the same table',
  name: 'Your place’s name',
  currencies: false,
  sample: 'Scan and join',
  panel: { ground: '#BFEAF2', ink: '#07262E' },
  fields: [
    {
      id: 'network',
      label: 'Network name',
      kind: 'words',
      longest: 32,
      wide: true,
      hint: 'Exactly as your phone shows it, capitals too.',
      start: '',
    },
    {
      id: 'open',
      label: 'It has no password',
      kind: 'tick',
      start: 'no',
      wide: true,
    },
    {
      id: 'password',
      label: 'Wi-Fi password',
      kind: 'words',
      longest: 63,
      wide: true,
      hint: 'For guests, not the one your till is on.',
      start: '',
    },
    {
      id: 'show',
      label: 'Print the password under the code',
      kind: 'tick',
      start: 'yes',
      wide: true,
    },
    {
      id: 'hidden',
      label: 'The network’s name is hidden',
      kind: 'tick',
      start: 'no',
      wide: true,
    },
  ],
  work({ text, on, name }) {
    const network = text('network');
    const open = on('open');
    const password = open ? '' : text('password');
    const short = !open && password.length > 0 && password.length < LEAST;
    const ready = Boolean(network && (open || (password && !short)));
    const href = ready
      ? wifiCode({ name: network, password, hidden: on('hidden') })
      : '';
    const written = [
      `Wi-Fi: ${network}`,
      ...(password ? [`Password: ${password}`] : []),
    ];
    return {
      label: 'Your code',
      big: ready
        ? `Joins ${network}`
        : short
          ? 'That password is too short'
          : 'One scan, and they’re online',
      words: true,
      under: ready
        ? open
          ? 'With no password'
          : 'With the password in it'
        : short
          ? `A Wi-Fi password has at least ${LEAST} letters or numbers`
          : network
            ? 'Now add the password, or say that there is none'
            : 'Type your network’s name to get it',
      link: ready ? { href, name: 'wifi-qr-code' } : undefined,
      print: ready
        ? {
            title: name ? `Wi-Fi at ${name}` : 'Free Wi-Fi',
            line: (on('show') ? written : written.slice(0, 1)).join(' · '),
            code: href,
          }
        : undefined,
      note: ready
        ? 'Scan it with a phone that isn’t on your Wi-Fi yet. If it doesn’t join, one letter is different: capitals count.'
        : 'The code is made on your own phone or computer. We never see your network or its password.',
      copy: ready ? written.join('\n') : '',
      copyLabel: 'Copy the name and password',
      advice: true,
      steps: [
        {
          title: 'Give guests a network of their own',
          how: 'Most routers can make a second one. Then nobody at table four is on the same network as your till.',
        },
        {
          title: 'Make the password easy to say',
          how: 'Three plain words are quicker to call across a room than x7Rq-29, and just as hard to guess.',
        },
        {
          title: 'Put it where people sit',
          how: 'One on each table or by the bed, not only at the door. They look for it once they’ve sat down.',
        },
        {
          title: 'Print a new one when you change it',
          how: 'The code holds the password itself, so an old print stops working the same minute.',
        },
      ],
      page: {
        group: 'local',
        person: 'cafe',
        layout: 'classic',
        sections: ['profile', 'links', 'gallery', 'form'],
        tagline: 'While you’re here',
        made: {
          links: ['Today’s menu', 'What’s on this week', 'Find us again'],
        },
      },
    };
  },
};
