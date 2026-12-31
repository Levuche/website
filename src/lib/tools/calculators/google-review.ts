import type { Calculator } from '../calculator.ts';

/** Where someone's own review link, or their place on the map, can be. */
const PLACES: Record<string, RegExp> = {
  'g.page': /^\/./,
  'search.google.com': /^\/local\/./,
  // Not all of google.com: /url leads anywhere.
  'www.google.com': /^\/maps\/./,
  'google.com': /^\/maps\/./,
  'maps.google.com': /^\//,
  'maps.app.goo.gl': /^\/./,
  'goo.gl': /^\/maps\/./,
  'share.google': /^\/./,
};
/** A place's own id, as Google writes them. They have no fixed length. */
const PLACE_ID = /^(ChIJ|GhIJ|Ei|IhoS)[\w-]{16,250}$/;
const WRITE = 'https://search.google.com/local/writereview?placeid=';

/**
 * The link in what someone pasted, or null when it isn't one of Google's.
 * `writes` is whether it opens the box to write in, not only their place.
 */
export function reviewLink(
  typed: string
): { href: string; writes: boolean } | null {
  const text = typed.trim();
  if (PLACE_ID.test(text)) return { href: WRITE + text, writes: true };
  let url: URL;
  try {
    url = new URL(/^https?:\/\//i.test(text) ? text : `https://${text}`);
  } catch {
    return null;
  }
  const path = Object.hasOwn(PLACES, url.hostname) && PLACES[url.hostname];
  if (!path || !path.test(url.pathname) || url.port || url.username)
    return null;
  url.protocol = 'https:';
  if (url.hostname === 'g.page' && /^\/r\/[\w-]+\/?$/.test(url.pathname))
    url.pathname = `${url.pathname.replace(/\/$/, '')}/review`;
  return {
    href: url.href,
    writes:
      (url.hostname === 'g.page' && url.pathname.endsWith('/review')) ||
      (url.hostname === 'search.google.com' &&
        url.pathname === '/local/writereview' &&
        PLACE_ID.test(url.searchParams.get('placeid') ?? '')),
  };
}

const ASK = 'Thanks for coming in. Would you write us a short review?';

/** Someone's own Google review link: checked, as a code and in a message. */
export const googleReview: Calculator = {
  form: 'Your link',
  preview: 'Your page with this button',
  name: 'Your business’s name',
  currencies: false,
  sample: 'Link and QR code',
  panel: { ground: '#DDE9D2', ink: '#1D2B14' },
  fields: [
    {
      id: 'link',
      label: 'Review link from Google',
      kind: 'words',
      keys: 'url',
      longest: 600,
      wide: true,
      hint: 'In your Business Profile, press Read reviews, then Get more reviews, then Copy. A place ID works too.',
      start: '',
    },
    {
      id: 'ask',
      label: 'How you ask',
      kind: 'long',
      longest: 300,
      wide: true,
      ideas: [
        ASK,
        'Was everything all right today? A review helps us, good or bad.',
        'Your order is on its way. When you’ve tried it, tell others how it was.',
      ],
      start: ASK,
    },
  ],
  work({ text }) {
    const typed = text('link');
    const link = typed ? reviewLink(typed) : null;
    const href = link?.href ?? '';
    const message = [text('ask'), href].filter(Boolean).join('\n');
    return {
      label: 'Your review link',
      words: true,
      big: link
        ? link.writes
          ? 'Ready to share'
          : 'Opens your place, not the review box'
        : typed
          ? 'That isn’t a review link'
          : 'One press, one review',
      under: link
        ? link.writes
          ? 'People land on the box to write in'
          : 'It works, with one more press for them'
        : typed
          ? 'Copy it from Google again, whole'
          : 'Paste your link to get its code',
      lists: href
        ? [
            {
              items: [
                { label: href, note: 'The link', value: '', copy: href },
                {
                  label: message,
                  note: 'A message with the link',
                  value: '',
                  copy: message,
                },
              ],
            },
          ]
        : [],
      link: href ? { href, label: 'Try it', name: 'review-link' } : undefined,
      note: href
        ? 'Press Try it before you print the code, and check that it’s your own business that opens. People need a Google account to write a review.'
        : 'Only the owner or a manager of the Business Profile can copy the link. Once it’s in, you get a code to print and a message to send.',
      copy: message && href ? message : '',
      copyLabel: 'Copy the message',
      advice: true,
      steps: [
        {
          title: 'Copy your link from Google',
          how: 'On a computer, open your Business Profile. Press Read reviews, then Get more reviews, then Copy.',
        },
        {
          title: 'Ask on the same day',
          how: 'People write when they still remember it. The end of a visit or the day a parcel arrives is the best time.',
        },
        {
          title: 'Ask everyone, and give nothing for it',
          how: 'A discount or a gift for a review is against Google’s rules. So is paying to have a bad one taken down.',
        },
        {
          title: 'Answer what they write',
          how: 'A few words are enough. People who read a bad review look for how you answered it.',
        },
      ],
      page: {
        group: 'local',
        person: 'cafe',
        layout: 'classic',
        sections: ['profile', 'links', 'map', 'form'],
        tagline: 'Tell us how it was',
        made: {
          links: ['Write us a review', 'See what we have today', 'Find us'],
        },
      },
    };
  },
};
