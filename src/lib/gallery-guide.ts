/*
 * What each section in the gallery is for: the goals it helps with, when to
 * use it, a tip, sections that go well with it and extra words to find it
 * by. Read by the gallery's search and filters, each section's page, the
 * prompt to copy for an AI agent and /components.json.
 *
 * Keep one entry for each block in GALLERY (src/lib/gallery.ts);
 * e2e/gallery.spec.ts checks that they match, through /components.json.
 * Write for a creator, in plain words. A player (PLAYER_SECTIONS in
 * link-sections.ts) plays on a live page once a visitor presses its cover
 * (@levuche/ui 0.30.0, #608). A calendar, tickets or a booking page shows
 * as a link out there, so never promise it books or shows inside the page
 * (#434).
 */

export const GOALS = [
  { id: 'grow', title: 'Grow your following' },
  { id: 'sell', title: 'Sell and get booked' },
  { id: 'show', title: 'Show your work' },
  { id: 'trust', title: 'Build trust' },
  { id: 'reach', title: 'Be easy to reach' },
  { id: 'links', title: 'Share your links' },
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
  'action-card': {
    goals: ['links', 'sell'],
    goodFor: [
      'The one thing you most want visitors to do',
      'Booking a call, joining a class or seeing a new shop',
    ],
    tip: 'Use one per page, near the top. Two compete with each other.',
    related: ['featured-link', 'booking-card'],
    keywords: ['call to action', 'cta', 'button', 'offer', 'promo', 'main'],
  },
  'locked-link': {
    goals: ['links', 'grow'],
    goodFor: [
      'Early access for people you gave a code to',
      'A link for adults only, or one visitors should be warned about',
    ],
    tip: 'Behind a code, the link stays off your page until the code is right. Don’t use it for something private: a code can be passed on.',
    related: ['link-list', 'featured-link'],
    keywords: ['password', 'code', 'locked', 'private', 'age check', 'warning'],
  },
  'top-picks': {
    goals: ['sell', 'show'],
    goodFor: [
      'Things you use and recommend, with a line on why',
      'Affiliate links, marked so visitors know',
    ],
    tip: 'Turn on Affiliate link for each one that pays you.',
    related: ['link-card', 'collection'],
    keywords: [
      'recommendations',
      'affiliate',
      'favourites',
      'gear',
      'products',
    ],
  },
  'event-card': {
    goals: ['grow', 'show'],
    goodFor: [
      'One big date, such as a launch, a class or a show',
      'An event visitors can add to their own calendar',
    ],
    tip: 'Pick the time zone where it happens, and take the card off once it’s over.',
    related: ['event-list', 'countdown'],
    keywords: ['event', 'gig', 'show', 'workshop', 'tickets', 'calendar'],
  },
  'event-list': {
    goals: ['grow', 'show'],
    goodFor: [
      'Tour dates, classes and markets, with ticket links',
      'Events visitors can add to their own calendar',
    ],
    tip: 'Take past events out: they stay on the page until you do.',
    related: ['ticket-embed', 'countdown'],
    keywords: ['events', 'tour dates', 'gigs', 'tickets', 'calendar', 'shows'],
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
    tip: 'Your page shows its cover, and the video plays right there once a visitor presses play, so your page stays fast.',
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
    tip: 'Add a cover picture, so it looks good before anyone presses play.',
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
  'amazon-music-embed': {
    goals: ['show', 'grow'],
    goodFor: ['A song, album or playlist on Amazon Music'],
    tip: 'Use a song, album or playlist link. An artist’s page or a podcast has no player, so add those as a link.',
    related: ['spotify-embed', 'apple-music-embed'],
    keywords: ['amazon music', 'amazon', 'prime music', 'music', 'album'],
  },
  'tiktok-video': {
    goals: ['show', 'grow'],
    goodFor: ['One TikTok that sums up what you do'],
    tip: 'Pick a video whose cover makes people want to press play.',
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
      'A video or track from Vimeo, SoundCloud or Deezer, played right on your page',
      'An Apple Podcasts episode, a Twitch video, or a post from X or Threads',
      'When you’re not sure which player to pick',
    ],
    tip: 'Use the service’s own section when you want its own settings.',
    related: ['youtube-video', 'spotify-embed'],
    keywords: [
      'embed',
      'player',
      'vimeo',
      'media',
      'oembed',
      'apple podcasts',
      'twitch',
      'tweet',
      'threads',
    ],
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
    tip: 'Add your hours, so people know when to come. Shown as a tile, it has the address and hours over the map.',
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
    tip: 'Use pictures of the same shape, so the grid lines up. Each item opens a link; to sell from your page, make it a product in your Store.',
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
    tip: 'Say what people get and how often, in one line, and name it on the button, as “Get Friday recipes”.',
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
  'github-profile': {
    goals: ['trust', 'show'],
    goodFor: [
      'Developers who want visitors to see their work on GitHub',
      'Open-source makers showing followers and stars at a glance',
    ],
    tip: 'Paste your GitHub profile link and it fills in; read it again after your profile changes.',
    related: ['tech-stack', 'creator-header'],
    keywords: ['github', 'developer', 'code', 'open source', 'repos', 'stars'],
  },
  'repo-card': {
    goals: ['trust', 'show'],
    goodFor: [
      'The one project you want people to open first',
      'Open-source makers showing stars and forks as they are now',
    ],
    tip: 'Paste the repository’s link and choose Read from GitHub. After you publish, its numbers stay up to date by themselves.',
    related: ['repo-list', 'github-profile'],
    keywords: ['github', 'repository', 'open source', 'stars', 'forks', 'code'],
  },
  'repo-list': {
    goals: ['trust', 'show'],
    goodFor: [
      'Developers with several projects worth a look',
      'Teams showing what they share as open source',
    ],
    tip: 'It shows the repositories with the most stars, without forks. To pick one yourself, add a Repository section.',
    related: ['repo-card', 'github-profile'],
    keywords: ['github', 'repositories', 'projects', 'open source', 'code'],
  },
  'package-stats': {
    goals: ['trust', 'show'],
    goodFor: [
      'Package authors showing how many people use their work',
      'A launch, with the newest version always right',
    ],
    tip: 'Paste the package’s npm link and choose Read from npm. The chart shows the last twelve weeks.',
    related: ['repo-card', 'stats-row'],
    keywords: [
      'npm',
      'package',
      'downloads',
      'version',
      'developer',
      'library',
    ],
  },
  'contribution-graph': {
    goals: ['trust', 'show'],
    goodFor: [
      'Developers who write code most days and want it to show',
      'A portfolio, next to the projects the work went into',
    ],
    tip: 'Paste your own GitHub profile’s link and choose Read from GitHub. After you publish, new days are added by themselves.',
    related: ['github-profile', 'repo-list'],
    keywords: [
      'github',
      'contributions',
      'streak',
      'activity',
      'commits',
      'developer',
      'code',
    ],
  },
  'live-status': {
    goals: ['grow', 'show'],
    goodFor: [
      'Streamers who want visitors to know the moment to join',
      'A page shared everywhere that points to your Twitch channel',
    ],
    tip: 'Paste your Twitch channel’s link and choose Check Twitch now. After you publish, your page checks again about every 15 minutes.',
    related: ['latest-videos', 'social-card'],
    keywords: ['twitch', 'stream', 'streamer', 'live', 'on air', 'gaming'],
  },
  'latest-videos': {
    goals: ['grow', 'show'],
    goodFor: [
      'YouTubers who want every new video on their page by itself',
      'A page that stays fresh without editing it',
    ],
    tip: 'Paste your channel’s link, the one with your @name. After you publish, new videos show within a few hours.',
    related: ['youtube-video', 'social-card'],
    keywords: ['youtube', 'channel', 'videos', 'newest', 'uploads', 'feed'],
  },
  'latest-posts': {
    goals: ['grow', 'show'],
    goodFor: [
      'Writers who want new posts on their page by themselves',
      'A blog, or a newsletter people can read online',
    ],
    tip: 'Your blog’s own link is usually enough. If it isn’t found, try the address with /feed after it.',
    related: ['newsletter-band', 'link-card'],
    keywords: ['blog', 'posts', 'rss', 'feed', 'articles', 'newsletter'],
  },
  'podcast-episodes': {
    goals: ['grow', 'show'],
    goodFor: [
      'Podcasters who want each new episode ready to play',
      'Visitors who’d rather listen here than open an app',
    ],
    tip: 'Paste your podcast’s link from where you upload your episodes. An Apple Podcasts or Spotify link doesn’t work here.',
    related: ['audio-player', 'spotify-embed'],
    keywords: ['podcast', 'episodes', 'rss', 'audio', 'show', 'listen'],
  },
  'tech-stack': {
    goals: ['trust', 'show'],
    goodFor: [
      'Developers and designers showing the tools they work with',
      'Freelancers who want clients to see their skills at a glance',
    ],
    tip: 'List the five or six tools you use most, not every one you’ve tried.',
    related: ['creator-header', 'progress-list'],
    keywords: ['tools', 'skills', 'languages', 'stack', 'developer', 'chips'],
  },
  countdown: {
    goals: ['sell', 'grow'],
    goodFor: [
      'A launch, a course opening or the end of a sale',
      'An event or live stream people should not miss',
    ],
    tip: 'Add what to show once the time is up, so the section stays useful.',
    related: ['booking-card', 'newsletter-band'],
    keywords: ['countdown', 'timer', 'launch', 'deadline', 'sale', 'clock'],
  },
  'reel-grid': {
    goals: ['show', 'grow'],
    goodFor: [
      'Your best short videos as pictures in a grid',
      'Sending fans to the reels that matter most',
    ],
    tip: 'Pick covers with a clear face or dish, so each reel reads small.',
    related: ['instagram-post', 'tiktok-video', 'social-icons'],
    keywords: ['reels', 'shorts', 'videos', 'grid', 'instagram', 'tiktok'],
  },
  'image-carousel': {
    goals: ['show', 'sell'],
    goodFor: [
      'A few pictures people swipe through, each with a caption',
      'Products or projects, each with its own button',
    ],
    tip: 'Keep to five or six pictures, all the same shape.',
    related: ['image-grid', 'collection'],
    keywords: ['carousel', 'slider', 'swipe', 'slideshow', 'pictures'],
  },
  'before-after': {
    goals: ['show', 'trust'],
    goodFor: [
      'A makeover, a renovation or an edit, side by side',
      'Showing clients the difference your work makes',
    ],
    tip: 'Take both pictures from the same spot, so the change is clear.',
    related: ['image-grid', 'testimonials'],
    keywords: ['before', 'after', 'compare', 'slider', 'makeover', 'result'],
  },
  'now-playing': {
    goals: ['show', 'grow'],
    goodFor: [
      'The book, album or show you’re into right now',
      'A small personal touch fans like to see',
    ],
    tip: 'Change it now and then, so return visitors see something new.',
    related: ['creator-header', 'spotify-embed'],
    keywords: ['now playing', 'listening', 'reading', 'watching', 'book'],
  },
  'logo-strip': {
    goals: ['trust'],
    goodFor: [
      'Brands you’ve worked with, in a row',
      'Press, clients or partners, still or scrolling',
    ],
    tip: 'Use logos of the same height on a plain background.',
    related: ['media-kit', 'testimonials'],
    keywords: ['logos', 'brands', 'clients', 'partners', 'press', 'featured'],
  },
  'text-strip': {
    goals: ['show', 'sell'],
    goodFor: [
      'A band of short phrases that scrolls across the page',
      'What you offer, in a few words each',
    ],
    tip: 'Keep each phrase to three or four words.',
    related: ['section-heading', 'stats-row'],
    keywords: ['marquee', 'ticker', 'scrolling', 'banner', 'words', 'strip'],
  },
  'media-kit': {
    goals: ['sell', 'trust'],
    goodFor: [
      'Brand deals: your audience numbers and rates in one place',
      'Past partners and a button to get in touch',
    ],
    tip: 'Say when your numbers are from, and update them every few months.',
    related: ['logo-strip', 'contact-form', 'stats-row'],
    keywords: ['media kit', 'rate card', 'brand deals', 'sponsors', 'rates'],
  },
  'stats-row': {
    goals: ['trust'],
    goodFor: [
      'Big numbers like followers, students or projects',
      'A quick sense of how far you’ve come',
    ],
    tip: 'Three numbers are enough. Pick the ones a new visitor cares about.',
    related: ['media-kit', 'timeline'],
    keywords: ['numbers', 'stats', 'counter', 'followers', 'figures'],
  },
  timeline: {
    goals: ['trust', 'show'],
    goodFor: [
      'Your story in a few dated steps',
      'Milestones of a project, a career or a business',
    ],
    tip: 'Four or five milestones read better than a full history.',
    related: ['stats-row', 'text-block'],
    keywords: ['timeline', 'history', 'milestones', 'story', 'journey', 'cv'],
  },
  'goal-tracker': {
    goals: ['grow', 'trust'],
    goodFor: [
      'A fundraiser, a savings goal or a sign-up target',
      'Steps toward something your fans help with',
    ],
    tip: 'Update how far you are often, so people see it move.',
    related: ['membership-card', 'progress-list'],
    keywords: ['goal', 'progress', 'fundraiser', 'target', 'tracker'],
  },
  'progress-list': {
    goals: ['show', 'trust'],
    goodFor: [
      'Skills, languages or ratings, each with a bar',
      'How far along each part of a project is',
    ],
    tip: 'Use the same scale for every bar, so they compare fairly.',
    related: ['tech-stack', 'goal-tracker'],
    keywords: ['progress', 'bars', 'skills', 'languages', 'ratings'],
  },
  'discount-code': {
    goals: ['sell', 'grow'],
    goodFor: [
      'A code for your own shop, course or a brand you work with',
      'A sale that ends on a date, with the date in the line under it',
    ],
    tip: 'Say what the code takes off and until when, under the code.',
    related: ['countdown', 'featured-link'],
    keywords: ['discount', 'coupon', 'promo code', 'voucher', 'sale', 'offer'],
  },
  'tile-gallery': {
    goals: ['show'],
    goodFor: [
      'Pictures and short videos in tiles of different sizes',
      'A portfolio where one piece should stand out',
    ],
    tip: 'Make your best piece the big tile, top left.',
    related: ['image-grid', 'video-tile'],
    keywords: ['gallery', 'portfolio', 'bento', 'tiles', 'mosaic', 'masonry'],
  },
  'video-tile': {
    goals: ['show', 'grow'],
    goodFor: [
      'A video you host yourself, wide or tall',
      'A short loop without sound at the top of a page',
    ],
    tip: 'Add a cover picture, so the tile looks right before it plays.',
    related: ['youtube-video', 'tile-gallery'],
    keywords: ['video', 'clip', 'mp4', 'loop', 'reel', 'upload'],
  },
  'audio-player': {
    goals: ['show', 'grow'],
    goodFor: [
      'A podcast episode, a song or a voice note you host yourself',
      'A sample people can hear before they buy',
    ],
    tip: 'Add a cover and say how long it is in the line under the title.',
    related: ['spotify-embed', 'soundcloud-embed'],
    keywords: ['audio', 'podcast', 'mp3', 'song', 'track', 'listen'],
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
