/*
 * What each section in the gallery is for: the goals it helps with, when to
 * use it, a tip, sections that go well with it and extra words to find it
 * by. Read by the gallery's search and filters, each section's page, the
 * prompt to copy for an AI agent and /components.json.
 *
 * Keep one entry for each block in GALLERY (src/lib/gallery.ts);
 * e2e/gallery.spec.ts checks that they match, through /components.json.
 * Write for a creator, in plain words. A section only a pasted link adds
 * (LINK_SECTIONS in section-use.ts) shows a cover and a link out on a live
 * page, so never promise it plays or books inside the page (#434).
 */

export const GOALS = [
  { id: 'grow', title: 'Grow your following' },
  { id: 'sell', title: 'Sell and get booked' },
  { id: 'show', title: 'Show your work' },
  { id: 'trust', title: 'Build trust' },
  { id: 'reach', title: 'Be easy to reach' },
  { id: 'links', title: 'Send people places' },
] as const;

/** Something a creator wants their page to do. */
export type Goal = (typeof GOALS)[number]['id'];

export type SectionGuide = {
  goals: Goal[];
  /** Two or three short cases where the section earns its place. */
  goodFor: string[];
  /** One piece of advice for using it well. */
  tip: string;
  /** Block ids of sections that go well with this one. */
  related: string[];
  /** Other words people search with, such as a service's name. */
  keywords: string[];
};

export const GUIDES: Record<string, SectionGuide> = {
  'creator-header': {
    goals: ['trust', 'grow'],
    goodFor: [
      'The top of every page: who you are in one glance',
      'A short line on what you make and who it’s for',
      'A badge for news, like a new course or a sale',
    ],
    tip: 'Keep the tagline to one sentence a visitor can read in two seconds.',
    related: ['social-icons', 'link-list', 'section-heading'],
    keywords: ['header', 'bio', 'about', 'avatar', 'name', 'intro', 'hero'],
  },
  'social-icons': {
    goals: ['grow', 'links'],
    goodFor: [
      'A row of your accounts under your name',
      'Pointing fans to where you post most',
    ],
    tip: 'Show four or five accounts at most, with your busiest first.',
    related: ['creator-header', 'social-card'],
    keywords: [
      'instagram',
      'youtube',
      'tiktok',
      'x',
      'twitter',
      'socials',
      'follow',
    ],
  },
  'social-card': {
    goals: ['grow', 'trust'],
    goodFor: [
      'Asking visitors to follow your main account',
      'Showing your follower count as proof',
    ],
    tip: 'Use one card for the account you most want people to follow.',
    related: ['social-icons', 'instagram-post'],
    keywords: ['instagram', 'followers', 'follow button', 'profile card'],
  },
  'save-contact': {
    goals: ['reach'],
    goodFor: [
      'Business cards and events, where people want your number',
      'Coaches and freelancers clients call back',
    ],
    tip: 'Fill in only the details you’re happy for anyone to keep.',
    related: ['message-card', 'qr-code'],
    keywords: ['vcard', 'contact card', 'phone', 'business card'],
  },
  'link-list': {
    goals: ['links'],
    goodFor: [
      'The classic link in bio: a column of buttons',
      'Your latest video, shop, newsletter and more',
    ],
    tip: 'Put the one link you most want clicked at the top.',
    related: ['link-card', 'featured-link', 'link-chip'],
    keywords: ['links', 'buttons', 'linktree', 'link in bio', 'menu'],
  },
  'link-card': {
    goals: ['links', 'show'],
    goodFor: [
      'A link that shows its site’s preview picture',
      'Articles, products and videos that look better with a picture',
    ],
    tip: 'Use it for links whose preview picture tells the story.',
    related: ['link-list', 'featured-link'],
    keywords: ['preview', 'card', 'thumbnail', 'article'],
  },
  'featured-link': {
    goals: ['links', 'sell'],
    goodFor: [
      'The one thing you’re promoting right now',
      'A launch, a workshop or a limited offer',
    ],
    tip: 'Keep one featured link per page, so it stands out.',
    related: ['link-list', 'booking-card', 'ticket-embed'],
    keywords: ['hero', 'banner', 'promo', 'highlight', 'spotlight'],
  },
  'logo-tile': {
    goals: ['links', 'trust'],
    goodFor: [
      'Brands you work with or shops that sell your work',
      'A grid of your podcasts, channels or projects',
    ],
    tip: 'Use square logos with plain backgrounds, two or three to a row.',
    related: ['link-chip', 'link-list'],
    keywords: ['logo', 'grid', 'tile', 'brands', 'partners', 'square'],
  },
  'link-chip': {
    goals: ['links'],
    goodFor: [
      'Many small links that don’t each need a big button',
      'Shop categories or topics',
    ],
    tip: 'Keep each chip to one or two words.',
    related: ['link-list', 'logo-tile'],
    keywords: ['chip', 'pill', 'tag', 'small links'],
  },
  'app-badges': {
    goals: ['links', 'sell'],
    goodFor: ['Getting people to download your app'],
    tip: 'Add only the stores your app is really in.',
    related: ['featured-link', 'qr-code'],
    keywords: ['app store', 'google play', 'download', 'ios', 'android'],
  },
  'booking-card': {
    goals: ['sell'],
    goodFor: [
      'Paid calls, coaching sessions and consultations',
      'Showing the price and length before people click',
    ],
    tip: 'Say what someone gets from the call in one line.',
    related: ['booking-embed', 'calendar-embed', 'testimonials'],
    keywords: ['book', 'call', 'coaching', 'session', 'appointment', '1:1'],
  },
  'membership-card': {
    goals: ['sell', 'grow'],
    goodFor: [
      'A monthly club, Patreon-style tier or community',
      'Listing what members get',
    ],
    tip: 'List three things members get, the best one first.',
    related: ['testimonials', 'faq-list'],
    keywords: ['subscription', 'tier', 'patreon', 'club', 'community'],
  },
  'booking-embed': {
    goals: ['sell', 'reach'],
    goodFor: [
      'Sending people to book a time in one tap',
      'Calendly, Cal.com and similar booking pages',
    ],
    tip: 'Say what the call is for in the title, so people know before they tap.',
    related: ['booking-card', 'calendar-embed'],
    keywords: ['calendly', 'cal.com', 'schedule', 'booking', 'embed'],
  },
  'calendar-embed': {
    goals: ['sell', 'reach'],
    goodFor: [
      'Classes, live streams or events people can plan around',
      'A public Google or Outlook calendar',
    ],
    tip: 'Say what’s on in the title, like Weekly classes, so people know before they tap.',
    related: ['ticket-embed', 'booking-embed'],
    keywords: ['google calendar', 'outlook', 'events', 'schedule', 'classes'],
  },
  'ticket-embed': {
    goals: ['sell'],
    goodFor: ['Selling tickets to a workshop, show or meetup'],
    tip: 'Put the date in the title so people see it at once.',
    related: ['featured-link', 'calendar-embed'],
    keywords: ['eventbrite', 'tickets', 'event', 'workshop', 'gig'],
  },
  'site-image': {
    goals: ['show'],
    goodFor: [
      'One strong photo of your work, product or space',
      'A picture that links somewhere, with a caption',
    ],
    tip: 'Use a wide picture at least 1200 pixels across.',
    related: ['image-grid', 'section-heading'],
    keywords: ['image', 'photo', 'picture', 'banner'],
  },
  'image-grid': {
    goals: ['show'],
    goodFor: [
      'A portfolio, lookbook or recent work',
      'Behind-the-scenes photos',
    ],
    tip: 'Six pictures in the same shape look best.',
    related: ['site-image', 'instagram-post'],
    keywords: ['gallery', 'portfolio', 'photos', 'grid', 'lookbook'],
  },
  'youtube-video': {
    goals: ['show', 'grow'],
    goodFor: [
      'Your newest or best video, with its cover on your page',
      'A trailer for a course or product',
    ],
    tip: 'Your page shows its cover, and a tap opens it on YouTube, so your page stays fast.',
    related: ['tiktok-video', 'link-embed'],
    keywords: ['youtube', 'video', 'trailer', 'clip'],
  },
  'spotify-embed': {
    goals: ['show', 'grow'],
    goodFor: ['Your latest release, playlist or podcast episode'],
    tip: 'Show your newest release, or a playlist to keep people listening.',
    related: ['apple-music-embed', 'soundcloud-embed'],
    keywords: ['spotify', 'music', 'podcast', 'playlist', 'song', 'album'],
  },
  'soundcloud-embed': {
    goals: ['show', 'grow'],
    goodFor: ['Mixes, demos and tracks on SoundCloud'],
    tip: 'Add a cover picture, so it looks good before anyone taps it.',
    related: ['spotify-embed'],
    keywords: ['soundcloud', 'music', 'mix', 'dj', 'track'],
  },
  'apple-music-embed': {
    goals: ['show', 'grow'],
    goodFor: ['A song, album or playlist on Apple Music'],
    tip: 'Pair it with Spotify so fans can listen where they like.',
    related: ['spotify-embed', 'deezer-embed'],
    keywords: ['apple music', 'itunes', 'music', 'album'],
  },
  'deezer-embed': {
    goals: ['show', 'grow'],
    goodFor: ['A track, album or playlist on Deezer'],
    tip: 'Add it when many of your listeners use Deezer.',
    related: ['spotify-embed', 'apple-music-embed'],
    keywords: ['deezer', 'music', 'playlist'],
  },
  'tiktok-video': {
    goals: ['show', 'grow'],
    goodFor: ['One TikTok that sums up what you do'],
    tip: 'Pick a video whose cover makes people want to tap it.',
    related: ['instagram-post', 'youtube-video'],
    keywords: ['tiktok', 'short video', 'reel'],
  },
  'instagram-post': {
    goals: ['show', 'grow'],
    goodFor: ['A post or reel you’re proud of'],
    tip: 'Pair it with a Social card so people can follow you too.',
    related: ['social-card', 'tiktok-video'],
    keywords: ['instagram', 'reel', 'post', 'ig'],
  },
  'link-embed': {
    goals: ['show'],
    goodFor: [
      'A video or track from a listed service, with its cover on your page',
      'When you’re not sure which player to pick',
    ],
    tip: 'Use the service’s own section when you want its own settings.',
    related: ['youtube-video', 'spotify-embed'],
    keywords: ['embed', 'player', 'vimeo', 'media', 'oembed'],
  },
  'section-heading': {
    goals: ['trust'],
    goodFor: [
      'Splitting a long page into parts, like Shop or Videos',
      'A line of detail above a group of links',
    ],
    tip: 'Use short headings, one or two words.',
    related: ['text-block', 'spacer'],
    keywords: ['title', 'heading', 'divider', 'section title'],
  },
  'text-block': {
    goals: ['trust'],
    goodFor: ['A short about, a note or a list of what you offer'],
    tip: 'Keep paragraphs short; people read pages on phones.',
    related: ['section-heading', 'quote-block'],
    keywords: ['text', 'paragraph', 'about', 'bio', 'description'],
  },
  'quote-block': {
    goals: ['trust'],
    goodFor: ['A line that sums up why you do what you do'],
    tip: 'Name who said it, even when it’s you.',
    related: ['testimonials', 'text-block'],
    keywords: ['quote', 'saying', 'motto'],
  },
  testimonials: {
    goals: ['trust', 'sell'],
    goodFor: [
      'What buyers, students or clients say',
      'Right above a booking or membership',
    ],
    tip: 'Two or three specific quotes beat ten vague ones.',
    related: ['booking-card', 'membership-card', 'quote-block'],
    keywords: [
      'reviews',
      'testimonials',
      'social proof',
      'feedback',
      'carousel',
      'slider',
      'swipe',
      'grid',
      'masonry',
    ],
  },
  'faq-list': {
    goals: ['trust', 'sell'],
    goodFor: [
      'Answering what people ask before they buy',
      'Shipping, refunds, how a class works',
    ],
    tip: 'Answer the question people ask you most often first.',
    related: ['membership-card', 'booking-card'],
    keywords: ['faq', 'questions', 'answers', 'help', 'accordion'],
  },
  spacer: {
    goals: ['show'],
    goodFor: ['Breathing room or a thin line between parts of a page'],
    tip: 'A little space between groups makes a page easier to scan.',
    related: ['section-heading'],
    keywords: ['space', 'gap', 'divider', 'line', 'separator'],
  },
  'message-card': {
    goals: ['reach', 'sell'],
    goodFor: [
      'A WhatsApp, Telegram or email button with a ready message',
      'Taking orders or questions in chat',
    ],
    tip: 'Start the ready message for them, so it’s one tap to send.',
    related: ['save-contact', 'map-card'],
    keywords: ['whatsapp', 'telegram', 'sms', 'email', 'messenger', 'chat'],
  },
  'map-card': {
    goals: ['reach'],
    goodFor: [
      'A studio, shop or venue people visit',
      'Opening hours and directions in one place',
    ],
    tip: 'Add your hours, so people know when to come.',
    related: ['message-card', 'calendar-embed'],
    keywords: ['map', 'address', 'location', 'directions', 'hours', 'shop'],
  },
  'qr-code': {
    goals: ['reach', 'links'],
    goodFor: [
      'Showing your page on a screen or at a stall',
      'A code people can download and print',
    ],
    tip: 'Test the code with a phone before you print it.',
    related: ['save-contact', 'app-badges'],
    keywords: ['qr', 'scan', 'code', 'print', 'flyer'],
  },
  'local-time': {
    goals: ['reach', 'trust'],
    goodFor: [
      'Visitors in other countries who want to know when you’re around',
      'Freelancers and coaches who work across time zones',
    ],
    tip: 'Add your working hours, so it can say whether you’re around now.',
    related: ['creator-header', 'message-card'],
    keywords: ['time', 'clock', 'time zone', 'city', 'hours', 'where'],
  },
  collection: {
    goals: ['sell', 'show'],
    goodFor: [
      'A few products, prints or guides, each with its own link',
      'A grid of work people can open one by one',
    ],
    tip: 'Use pictures of the same shape, so the grid lines up.',
    related: ['featured-link', 'image-grid'],
    keywords: [
      'products',
      'shop',
      'grid',
      'catalogue',
      'items',
      'store',
      'carousel',
      'swipe',
      'masonry',
    ],
  },
  'contact-form': {
    goals: ['reach'],
    goodFor: [
      'Enquiries from people who won’t message you on an app',
      'Brand and booking requests that need a few lines',
    ],
    tip: 'Say how soon you answer, so people know when to expect it.',
    related: ['message-card', 'form-section'],
    keywords: ['contact', 'email', 'message', 'enquiry', 'get in touch'],
  },
  'newsletter-band': {
    goals: ['grow'],
    goodFor: [
      'Growing an email list you own',
      'A tile that opens a sign-up box, for a page of tiles',
    ],
    tip: 'Say what people get and how often, in one line.',
    related: ['contact-form', 'social-icons'],
    keywords: ['newsletter', 'email list', 'subscribe', 'sign up', 'mailing'],
  },
  'form-section': {
    goals: ['reach', 'sell'],
    goodFor: [
      'Booking requests with the details you need',
      'Sign-ups for a class, a waitlist or a giveaway',
    ],
    tip: 'Ask only what you need: every extra question loses people.',
    related: ['contact-form', 'booking-card'],
    keywords: ['form', 'questions', 'survey', 'waitlist', 'application'],
  },
};

/** The guide for a block, or an empty one. */
export function guideFor(id: string): SectionGuide {
  return (
    GUIDES[id] ?? { goals: [], goodFor: [], tip: '', related: [], keywords: [] }
  );
}

/** The title of a goal. */
export const goalTitle = (goal: Goal) =>
  GOALS.find((item) => item.id === goal)?.title ?? goal;
