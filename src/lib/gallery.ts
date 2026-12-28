import {
  BLOCKS,
  LOOK_SETTINGS,
  type BlockInfo,
  type SettingField,
} from '@levuche/ui';

/*
 * The component gallery (/components): every section a creator can add to a
 * page in the Levuche editor, with a sample of each, its variations and a
 * link to copy and paste into the editor (componentLink in @levuche/ui).
 *
 * The list is the editor's: the blocks the app offers (EDITOR_BLOCKS and
 * LINK_BLOCKS in the app's src/lib/blocks.ts), with the names the editor
 * gives them. When the app offers a new block, add it here with a sample.
 * Samples use example.com links and the pictures in public/gallery, never
 * anyone's real page; pictures never go into a copied link.
 */

export const GALLERY_GROUPS = [
  { id: 'profile', title: 'Profile' },
  { id: 'links', title: 'Links' },
  { id: 'offers', title: 'Offers and bookings' },
  { id: 'media', title: 'Pictures, video and music' },
  { id: 'words', title: 'Words, trust and spacing' },
  { id: 'contact', title: 'Contact and places' },
] as const;

/** A kind of section, as the gallery groups them. */
export type GalleryGroup = (typeof GALLERY_GROUPS)[number]['id'];

export type GalleryEntry = {
  /** The block's id in @levuche/ui, as in a component link. */
  id: string;
  /** Its name in the editor. */
  name: string;
  /**
   * What people search for, when the editor's name isn't it: "FAQ" for
   * Questions and answers (website#440). The heading of its page and its
   * card, and its title in search. Its address stays the same.
   */
  title?: string;
  group: GalleryGroup;
  /** What the sample shows: the block's settings. */
  sample: Record<string, unknown>;
  /**
   * More of the same section, drawn beside the sample on /components, for
   * one that only makes sense in a row.
   */
  beside?: Record<string, unknown>[];
};

const pic = (name: string) => `/gallery/${name}.jpg`;

/** A made-up year of contributions: 52 whole weeks, busier now and then. */
const CONTRIBUTION_DAYS = Array.from({ length: 364 }, (_, day) =>
  day >= 352 ? 1 + (day % 5) : (day * 7) % 11 < 4 ? 0 : (day * 5) % 9
);
const CONTRIBUTIONS = {
  weeks: Array.from({ length: 52 }, (_, week) =>
    CONTRIBUTION_DAYS.slice(week * 7, week * 7 + 7)
  ),
  total: CONTRIBUTION_DAYS.reduce((sum, count) => sum + count, 0),
  ...streaksOf(CONTRIBUTION_DAYS),
};

/** The streaks in a run of days, as the app counts them. */
function streaksOf(days: number[]) {
  let run = 0;
  let longestStreak = 0;
  for (const count of days) {
    run = count > 0 ? run + 1 : 0;
    longestStreak = Math.max(longestStreak, run);
  }
  return { currentStreak: run, longestStreak };
}

export const GALLERY: GalleryEntry[] = [
  {
    id: 'creator-header',
    name: 'Profile',
    title: 'Profile header',
    group: 'profile',
    sample: {
      name: 'Asha Rao',
      tagline:
        'Home cooking, slow mornings and the recipes my readers ask for.',
      highlight: 'slow mornings',
      avatar: pic('avatar'),
      badge: 'New recipes every Friday',
    },
  },
  {
    id: 'social-icons',
    name: 'Social icons',
    group: 'profile',
    sample: {
      links: [
        { href: 'https://www.instagram.com/example', label: 'Instagram' },
        { href: 'https://www.youtube.com/@example', label: 'YouTube' },
        { href: 'https://example.com', label: 'Website' },
        { href: 'mailto:hello@example.com', label: 'Email' },
      ],
      iconStyle: 'filled',
    },
  },
  {
    id: 'social-card',
    name: 'Social card',
    group: 'profile',
    sample: {
      platform: 'instagram',
      handle: 'example',
      href: 'https://www.instagram.com/example',
      name: 'Asha Rao',
      avatar: pic('avatar'),
      followers: 48200,
    },
  },
  {
    id: 'save-contact',
    name: 'Save contact',
    group: 'profile',
    sample: {
      contact: {
        name: 'Asha Rao',
        org: 'Asha’s Kitchen',
        title: 'Recipe writer',
        email: 'hello@example.com',
        url: 'https://example.com',
      },
      title: 'Keep my details',
      detail: 'Save my number and email to your phone in one tap.',
    },
  },
  {
    id: 'local-time',
    name: 'Local time',
    group: 'contact',
    sample: {
      city: 'bengaluru',
      showOffset: true,
    },
  },

  {
    id: 'github-profile',
    name: 'GitHub profile',
    group: 'profile',
    sample: {
      profile: 'https://github.com/example',
      // What the app reads from GitHub and keeps; on a creator's page it
      // comes from their own profile.
      data: {
        login: 'example',
        name: 'Riya Sen',
        avatarUrl: pic('avatar'),
        bio: 'I build small tools for home cooks.',
        followers: 1840,
        publicRepos: 27,
        stars: 3120,
        url: 'https://github.com/example',
      },
    },
  },
  // The seven below are read by the app from the link, like the GitHub
  // profile: "data" is what it keeps, made up here.
  {
    id: 'repo-card',
    name: 'Repository',
    title: 'GitHub repository',
    group: 'profile',
    sample: {
      repo: 'https://github.com/example/meal-planner',
      data: {
        name: 'meal-planner',
        owner: 'example',
        description: 'Plans a week of meals from what is in the cupboard.',
        stars: 2140,
        forks: 186,
        language: 'TypeScript',
        languageColor: '#3178c6',
        url: 'https://github.com/example/meal-planner',
      },
    },
  },
  {
    id: 'repo-list',
    name: 'Repositories',
    title: 'GitHub repositories',
    group: 'profile',
    sample: {
      title: 'Open source',
      profile: 'https://github.com/example',
      data: [
        {
          name: 'meal-planner',
          owner: 'example',
          description: 'Plans a week of meals.',
          stars: 2140,
          forks: 186,
          language: 'TypeScript',
          languageColor: '#3178c6',
          url: 'https://github.com/example/meal-planner',
        },
        {
          name: 'cup-to-gram',
          owner: 'example',
          description: 'Turns cups into grams.',
          stars: 640,
          forks: 41,
          language: 'Python',
          languageColor: '#3572A5',
          url: 'https://github.com/example/cup-to-gram',
        },
      ],
    },
  },
  {
    id: 'package-stats',
    name: 'Package stats',
    title: 'npm package stats',
    group: 'profile',
    sample: {
      package: 'https://www.npmjs.com/package/cup-to-gram',
      data: {
        name: 'cup-to-gram',
        version: '3.2.0',
        weeklyDownloads: 18400,
        history: [
          9100, 9800, 11200, 10500, 12600, 13400, 12900, 14800, 15300, 16700,
          17200, 18400,
        ],
        url: 'https://www.npmjs.com/package/cup-to-gram',
      },
    },
  },
  {
    id: 'contribution-graph',
    name: 'Contributions',
    title: 'GitHub contributions',
    group: 'profile',
    sample: {
      title: 'My year on GitHub',
      profile: 'https://github.com/example',
      data: CONTRIBUTIONS,
    },
  },
  {
    id: 'tech-stack',
    name: 'Tools I use',
    group: 'profile',
    sample: {
      title: 'What I build with',
      items: [
        { name: 'TypeScript' },
        { name: 'Python' },
        { name: 'SQL' },
        { name: 'Figma' },
        { name: 'Markdown' },
      ],
    },
  },
  {
    id: 'link-list',
    name: 'Links',
    group: 'links',
    sample: {
      links: [
        {
          label: 'My new cookbook',
          href: 'https://example.com/cookbook',
          detail: 'Out now',
        },
        {
          label: 'Weekly newsletter',
          href: 'https://example.com/newsletter',
        },
        {
          label: 'Kitchen tools I use',
          href: 'https://example.com/tools',
        },
      ],
      look: 'text',
    },
  },
  {
    id: 'link-card',
    name: 'Link card',
    group: 'links',
    sample: {
      href: 'https://example.com/cookbook',
      title: 'My new cookbook',
      detail: '60 recipes for slow mornings',
      image: pic('sunrise'),
    },
  },
  {
    id: 'featured-link',
    name: 'Featured link',
    group: 'links',
    sample: {
      href: 'https://example.com/workshop',
      title: 'Bread workshop, this Saturday',
      detail: 'Three hours, all flour included. Twelve places left.',
      image: pic('desk'),
    },
  },
  {
    id: 'action-card',
    name: 'Action card',
    group: 'links',
    sample: {
      title: 'Cook with me, one to one',
      detail: 'An hour online, any recipe you like.',
      buttonLabel: 'Pick a time',
      href: 'https://example.com/lessons',
      ribbon: 'New',
    },
  },
  {
    id: 'locked-link',
    name: 'Locked link',
    group: 'links',
    sample: {
      label: 'Early access: the autumn recipes',
      mode: 'warning',
      href: 'https://example.com/early-recipes',
      message: 'These are drafts. Quantities may still change.',
    },
  },
  {
    id: 'top-picks',
    name: 'Top picks',
    group: 'links',
    sample: {
      title: 'What I cook with',
      picks: [
        {
          name: 'Cast iron pan',
          href: 'https://example.com/pan',
          note: 'The one I use every day',
          price: '$35',
          affiliate: true,
        },
        {
          name: 'Digital scale',
          href: 'https://example.com/scale',
          note: 'For bread, always weigh',
          price: '$20',
        },
      ],
    },
  },
  {
    id: 'logo-tile',
    name: 'Logo tile',
    group: 'links',
    sample: {
      href: 'https://example.com/podcast',
      title: 'The Slow Kitchen podcast',
      image: pic('studio'),
    },
  },
  {
    id: 'link-chip',
    name: 'Link chip',
    group: 'links',
    sample: {
      href: 'https://example.com/shop',
      title: 'Shop',
      look: 'text',
      tint: '#c2410c',
    },
    beside: [
      {
        href: 'https://example.com/recipes',
        title: 'Recipes',
        look: 'text',
        tint: '#15803d',
      },
      {
        href: 'https://example.com/classes',
        title: 'Classes',
        look: 'text',
        tint: '#1d4ed8',
      },
      {
        href: 'https://example.com/podcast',
        title: 'Podcast',
        look: 'text',
        tint: '#7e22ce',
      },
    ],
  },
  {
    id: 'app-badges',
    name: 'App badges',
    group: 'links',
    sample: {
      apps: [
        { store: 'app-store', href: 'https://apps.apple.com/app/id000000' },
        {
          store: 'google-play',
          href: 'https://play.google.com/store/apps/details?id=com.example',
        },
      ],
    },
  },
  {
    id: 'booking-card',
    name: 'Booking',
    title: 'Booking card',
    group: 'offers',
    sample: {
      title: 'A 30-minute recipe call',
      detail: 'Bring your questions, and I’ll help you plan a week of meals.',
      duration: '30 min',
      price: '$25',
      image: pic('sunrise'),
      href: 'https://example.com/book',
    },
  },
  {
    id: 'membership-card',
    name: 'Membership',
    group: 'offers',
    sample: {
      title: 'Kitchen club',
      price: '$6',
      period: 'month',
      perks: [
        'A new recipe card every week',
        'Live cook-along once a month',
        'Ask me anything in the members’ chat',
      ],
      href: 'https://example.com/join',
      featured: true,
      featuredLabel: 'Most loved',
    },
  },
  {
    id: 'event-list',
    name: 'Events',
    group: 'offers',
    sample: {
      title: 'Cook with me',
      data: [
        {
          title: 'Bread morning',
          date: 'Sat 5 Jan',
          dateTime: '2030-01-05T10:00',
          timeZone: 'Europe/London',
          venue: 'The Corner Kitchen',
          city: 'Bristol',
          href: 'https://example.com/bread-morning',
        },
        {
          title: 'Spice workshop',
          date: 'Sat 19 Jan',
          dateTime: '2030-01-19T14:00',
          timeZone: 'Europe/London',
          venue: 'Mill Hall',
          city: 'Bath',
          soldOut: true,
        },
      ],
    },
  },
  {
    id: 'event-card',
    name: 'Event card',
    group: 'offers',
    sample: {
      title: 'Harvest supper',
      start: '2030-09-21T18:30',
      end: '2030-09-21T22:00',
      timeZone: 'Europe/London',
      venue: 'The Corner Kitchen',
      city: 'Bristol',
      href: 'https://example.com/harvest-supper',
    },
  },
  {
    id: 'countdown',
    name: 'Countdown',
    group: 'offers',
    sample: {
      to: '2030-01-01T09:00:00Z',
      title: 'The baking course opens in',
      doneLabel: 'It’s open',
      doneContent: 'The baking course is open. Join from the link above.',
    },
  },
  {
    id: 'discount-code',
    name: 'Discount code',
    group: 'offers',
    sample: {
      code: 'SLOWCOOK10',
      detail: '10% off the baking course until Sunday',
    },
  },
  {
    id: 'collection',
    name: 'Collection',
    group: 'offers',
    sample: {
      title: 'Prints from the studio',
      items: [
        {
          title: 'Sunrise print',
          detail: 'A4, on cotton paper',
          image: pic('sunrise'),
          href: 'https://example.com/prints/sunrise',
        },
        {
          title: 'Forest print',
          detail: 'A4, on cotton paper',
          image: pic('forest'),
          href: 'https://example.com/prints/forest',
        },
        {
          title: 'Ocean print',
          detail: 'A3, framed',
          image: pic('ocean'),
          href: 'https://example.com/prints/ocean',
        },
      ],
    },
  },

  {
    id: 'booking-embed',
    name: 'Booking page',
    title: 'Booking calendar link',
    group: 'offers',
    sample: {
      src: 'https://example.com/book',
      title: 'Book a cooking lesson',
      detail: 'Pick a time that suits you.',
      duration: '45 min',
    },
  },
  {
    id: 'calendar-embed',
    name: 'Calendar',
    group: 'offers',
    sample: {
      src: 'https://calendar.google.com/calendar/embed?src=c_8f1e2d3c4b5a%40group.calendar.google.com',
      title: 'Upcoming classes',
      detail: 'Every class I teach, in your time zone.',
    },
  },
  {
    id: 'ticket-embed',
    name: 'Tickets',
    group: 'offers',
    sample: {
      src: 'https://www.eventbrite.com/e/summer-workshop-tickets-123456789012',
      title: 'Summer bread workshop',
      detail: 'Saturday mornings in June.',
    },
  },
  {
    id: 'site-image',
    name: 'Picture',
    title: 'Image or picture',
    group: 'media',
    sample: {
      src: pic('forest'),
      alt: 'Green hills under a soft sky',
      caption: 'Where I go to think up new recipes',
      ratio: 'video',
    },
  },
  {
    id: 'image-grid',
    name: 'Picture grid',
    group: 'media',
    sample: {
      images: [
        { src: pic('sunrise'), alt: 'A pink and orange sunrise' },
        { src: pic('ocean'), alt: 'Blue waves' },
        { src: pic('forest'), alt: 'Green hills' },
        { src: pic('studio'), alt: 'Soft lilac circles' },
        { src: pic('desk'), alt: 'A tidy desk' },
        { src: pic('night'), alt: 'A starry night' },
      ],
      itemLayout: 'grid',
      perPhone: 3,
      perTablet: 3,
      perComputer: 3,
    },
  },
  {
    id: 'reel-grid',
    name: 'Reel grid',
    group: 'media',
    sample: {
      reels: [
        {
          image: pic('sunrise'),
          label: 'Sunday dal in one pan',
          href: 'https://example.com/reels/dal',
        },
        {
          image: pic('forest'),
          label: 'Herbs from the balcony',
          href: 'https://example.com/reels/herbs',
        },
        {
          image: pic('desk'),
          label: 'Bread without a mixer',
          href: 'https://example.com/reels/bread',
        },
      ],
    },
  },
  {
    id: 'image-carousel',
    name: 'Pictures to swipe',
    group: 'media',
    sample: {
      title: 'From this week’s kitchen',
      slides: [
        {
          src: pic('sunrise'),
          alt: 'Warm orange morning light',
          caption: 'Slow breakfast, ready in ten minutes',
          button: {
            label: 'Get the recipe',
            href: 'https://example.com/recipes/breakfast',
          },
        },
        {
          src: pic('ocean'),
          alt: 'Blue waves under a dark sky',
          caption: 'A seaside fish curry',
        },
        {
          src: pic('night'),
          alt: 'Stars over a purple night',
          caption: 'Late-night cardamom tea',
        },
      ],
      counter: true,
    },
  },
  {
    id: 'before-after',
    name: 'Before and after',
    group: 'media',
    sample: {
      before: { src: pic('desk'), alt: 'The kitchen table before tidying' },
      after: { src: pic('studio'), alt: 'The same table, cleared and bright' },
      caption: 'My kitchen corner, before and after one weekend.',
    },
  },
  {
    id: 'now-playing',
    name: 'Now playing',
    group: 'media',
    sample: {
      kind: 'reading',
      title: 'The Slow Kitchen Notebook',
      by: 'A. Writer',
      image: pic('forest'),
      href: 'https://example.com/books/slow-kitchen',
    },
  },
  {
    id: 'tile-gallery',
    name: 'Tile gallery',
    group: 'media',
    sample: {
      title: 'From my kitchen',
      items: [
        {
          src: pic('sunrise'),
          alt: 'Warm orange morning light',
          span: '2x2',
          caption: 'Slow breakfasts',
        },
        { src: pic('forest'), alt: 'Green hills', caption: 'Balcony herbs' },
        { src: pic('desk'), alt: 'A wooden desk', caption: 'Bread days' },
        { src: pic('ocean'), alt: 'Blue waves', span: '2x1' },
      ],
    },
  },
  {
    id: 'video-tile',
    name: 'Video tile',
    group: 'media',
    sample: {
      src: 'https://example.com/videos/sunday-dal.mp4',
      title: 'Sunday dal in one pan',
      poster: pic('sunrise'),
      caption: 'Ready in 25 minutes',
    },
  },
  {
    id: 'audio-player',
    name: 'Audio player',
    group: 'media',
    sample: {
      src: 'https://example.com/audio/slow-kitchen-episode-12.mp3',
      title: 'Episode 12: Cooking for one',
      detail: 'The Slow Kitchen podcast',
      image: pic('studio'),
    },
  },
  {
    id: 'youtube-video',
    name: 'Video',
    title: 'YouTube video',
    group: 'media',
    sample: {
      video: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
      title: 'How I fold dumplings',
      poster: pic('studio'),
    },
  },
  {
    id: 'spotify-embed',
    name: 'Spotify',
    group: 'media',
    sample: {
      url: 'https://open.spotify.com/track/4uLU6hMCjMI75M1A2tKUQC',
      title: 'What I cook to',
      showTitle: true,
      poster: pic('night'),
    },
  },
  {
    id: 'soundcloud-embed',
    name: 'SoundCloud',
    group: 'media',
    sample: {
      url: 'https://soundcloud.com/desi-origins/chai-at-dawn',
      title: 'Chai at dawn',
      showTitle: true,
      poster: pic('sunrise'),
    },
  },
  {
    id: 'apple-music-embed',
    name: 'Apple Music',
    group: 'media',
    sample: {
      url: 'https://music.apple.com/us/album/monsoon-songs/1440857781',
      title: 'Monsoon songs',
      showTitle: true,
      poster: pic('ocean'),
    },
  },
  {
    id: 'deezer-embed',
    name: 'Deezer',
    group: 'media',
    sample: {
      url: 'https://www.deezer.com/en/playlist/908622995',
      title: 'Sunday kitchen playlist',
      showTitle: true,
      poster: pic('studio'),
    },
  },
  {
    id: 'amazon-music-embed',
    name: 'Amazon Music',
    group: 'media',
    sample: {
      // A made-up album: the address has the shape Amazon Music's have.
      url: 'https://music.amazon.com/albums/B0ABCDEFGH',
      title: 'Evening ragas',
      showTitle: true,
      poster: pic('sunrise'),
    },
  },
  {
    id: 'tiktok-video',
    name: 'TikTok video',
    group: 'media',
    sample: {
      url: 'https://www.tiktok.com/@chef/video/7212345678901234567',
      title: 'One-pan dal in a minute',
      poster: pic('desk'),
    },
  },
  {
    id: 'instagram-post',
    name: 'Instagram post',
    group: 'media',
    sample: {
      url: 'https://www.instagram.com/reel/C1a2B3c4D5e/',
      title: 'Morning bake',
      poster: pic('sunrise'),
    },
  },
  {
    id: 'link-embed',
    name: 'Player',
    title: 'Video and music player',
    group: 'media',
    sample: {
      url: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
      title: 'Kitchen tour',
      showTitle: true,
      poster: pic('forest'),
    },
  },
  {
    id: 'live-status',
    name: 'Live status',
    title: 'Live on Twitch',
    group: 'media',
    sample: {
      channel: 'https://www.twitch.tv/example',
      data: {
        live: true,
        channel: 'Example',
        url: 'https://www.twitch.tv/example',
        title: 'Cooking dinner with what’s in the fridge',
      },
    },
  },
  {
    id: 'latest-videos',
    name: 'Latest videos',
    title: 'Latest YouTube videos',
    group: 'media',
    sample: {
      title: 'New this month',
      channel: 'https://www.youtube.com/@example',
      channelHref: 'https://www.youtube.com/@example',
      data: [
        {
          title: 'One-pan dal in a minute',
          href: 'https://www.youtube.com/watch?v=example0001',
          thumbnail: pic('desk'),
          detail: '12 Nov 2026',
        },
        {
          title: 'Bread without a mixer',
          href: 'https://www.youtube.com/watch?v=example0002',
          thumbnail: pic('sunrise'),
          detail: '5 Nov 2026',
        },
        {
          title: 'A tour of my kitchen',
          href: 'https://www.youtube.com/watch?v=example0003',
          thumbnail: pic('studio'),
          detail: '29 Oct 2026',
        },
        {
          title: 'Cooking outdoors',
          href: 'https://www.youtube.com/watch?v=example0004',
          thumbnail: pic('forest'),
          detail: '22 Oct 2026',
        },
      ],
    },
  },
  {
    id: 'podcast-episodes',
    name: 'Podcast episodes',
    title: 'Latest podcast episodes',
    group: 'media',
    sample: {
      title: 'The slow kitchen',
      feed: 'https://example.com/podcast/rss',
      allHref: 'https://example.com/podcast',
      data: [
        {
          title: '12. Why recipes lie about onions',
          audioUrl: 'https://example.com/podcast/12.mp3',
          detail: '12 Nov 2026 · 42 min',
          href: 'https://example.com/podcast/12',
          image: pic('studio'),
        },
        {
          title: '11. Cooking for one',
          audioUrl: 'https://example.com/podcast/11.mp3',
          detail: '29 Oct 2026 · 35 min',
          href: 'https://example.com/podcast/11',
          image: pic('studio'),
        },
      ],
    },
  },
  {
    id: 'latest-posts',
    name: 'Latest posts',
    title: 'Latest blog posts',
    group: 'words',
    sample: {
      title: 'From the blog',
      feed: 'https://example.com/blog',
      data: [
        {
          title: 'What to cook when it rains',
          href: 'https://example.com/blog/rain',
          date: '12 Nov 2026',
          dateTime: '2026-11-12',
          excerpt: 'Three soups, one pot, and the window open.',
          image: pic('forest'),
        },
        {
          title: 'The only three knives you need',
          href: 'https://example.com/blog/knives',
          date: '3 Nov 2026',
          dateTime: '2026-11-03',
          excerpt: 'And how to keep them sharp.',
          image: pic('desk'),
        },
      ],
    },
  },
  {
    id: 'section-heading',
    name: 'Heading',
    group: 'words',
    sample: {
      title: 'Recipes',
      detail: 'Everything I cooked this month, newest first.',
    },
  },
  {
    id: 'text-block',
    name: 'Text',
    group: 'words',
    sample: {
      text: 'I write about **simple food** for busy weeks.\n\n- One-pan dinners\n- Bread without a mixer\n- Lunches that travel\n\nNew here? Start with the *Sunday dal*.',
    },
  },
  {
    id: 'quote-block',
    name: 'Quote',
    group: 'words',
    sample: {
      quote: 'Cook what you love, and share it while it’s warm.',
      name: 'My grandmother',
      detail: 'Who taught me everything',
    },
  },
  {
    id: 'testimonials',
    name: 'Testimonials',
    group: 'words',
    sample: {
      items: [
        {
          quote: 'The workshop was the best Saturday I’ve had in months.',
          name: 'Meera',
          detail: 'Bread workshop',
          rating: 5,
        },
        {
          quote: 'Every recipe works the first time. That never happens!',
          name: 'Jonas',
          detail: 'Kitchen club member',
          rating: 5,
        },
        {
          quote: 'Clear steps, kind answers and bread I’m proud of.',
          name: 'Lena',
          detail: 'Sourdough course',
          rating: 5,
        },
        {
          quote: 'Worth it.',
          name: 'Sam',
          detail: 'Bread workshop',
          rating: 5,
        },
      ],
      // A row to swipe: one on a phone, two on a tablet, three on a
      // computer, with part of the next one showing.
      itemLayout: 'carousel',
      perPhone: 1,
      perTablet: 2,
      perComputer: 3,
    },
  },
  {
    id: 'faq-list',
    name: 'Questions and answers',
    title: 'FAQ (questions and answers)',
    group: 'words',
    sample: {
      items: [
        {
          question: 'Do I need any special tools?',
          answer: 'No. A pot, a pan and a sharp knife are enough.',
        },
        {
          question: 'Are the recipes vegetarian?',
          answer: 'Most are, and each one says so at the top.',
        },
        {
          question: 'Can I cancel the club?',
          answer: 'Yes, any time, in one tap.',
        },
      ],
      defaultOpen: 1,
    },
  },
  {
    id: 'logo-strip',
    name: 'Logo strip',
    group: 'words',
    sample: {
      title: 'Brands I’ve cooked with',
      logos: [
        { src: pic('sunrise'), alt: 'Morning Mill' },
        { src: pic('ocean'), alt: 'Blue Spoon' },
        { src: pic('forest'), alt: 'Green Pantry' },
        { src: pic('studio'), alt: 'Copper Pot' },
      ],
      logoHeight: 40,
    },
  },
  {
    id: 'text-strip',
    name: 'Scrolling words',
    group: 'words',
    sample: {
      items: ['New recipes every Friday', 'Cooking classes', 'Free guides'],
      label: 'What’s on my page',
    },
  },
  {
    id: 'media-kit',
    name: 'Media kit',
    group: 'words',
    sample: {
      title: 'Work with me',
      intro: 'Home cooking for busy families, in English and Hindi.',
      numbers: [
        { value: '120K', label: 'Followers' },
        { value: '8%', label: 'Engagement' },
        { value: '45K', label: 'Newsletter readers' },
      ],
      asOf: 'March 2026',
      rates: [
        {
          name: 'Recipe reel',
          price: '$900',
          detail: 'One reel, cooked and shot by me',
        },
        { name: 'Newsletter feature', price: '$400' },
      ],
      partners: [
        { src: pic('sunrise'), alt: 'Morning Mill' },
        { src: pic('forest'), alt: 'Green Pantry' },
      ],
      href: 'mailto:hello@example.com',
      buttonLabel: 'Ask about a collaboration',
    },
  },
  {
    id: 'stats-row',
    name: 'Big numbers',
    group: 'words',
    sample: {
      title: 'Five years of cooking online',
      stats: [
        { value: 320, label: 'Recipes shared' },
        { value: 120, suffix: 'K', label: 'Followers' },
        { value: 48, label: 'Classes taught' },
      ],
      columns: 3,
    },
  },
  {
    id: 'timeline',
    name: 'Timeline',
    group: 'words',
    sample: {
      title: 'How I got here',
      items: [
        {
          date: '2021',
          title: 'First recipe online',
          detail: 'A Sunday dal, shot on my phone.',
        },
        {
          date: '2023',
          title: 'Started the newsletter',
        },
        {
          date: '2025',
          title: 'My first cooking class',
          detail: 'Twelve people in a borrowed kitchen.',
          href: 'https://example.com/classes',
        },
      ],
    },
  },
  {
    id: 'goal-tracker',
    name: 'Goal',
    group: 'words',
    sample: {
      title: 'A new oven for the studio',
      detail: 'Every class booked this month goes toward it.',
      target: 1200,
      current: 780,
      currency: 'USD',
    },
  },
  {
    id: 'progress-list',
    name: 'Progress bars',
    group: 'words',
    sample: {
      title: 'Languages I cook in',
      items: [
        { label: 'English', value: 95 },
        { label: 'Hindi', value: 90 },
        { label: 'Kannada', value: 60 },
      ],
    },
  },
  {
    id: 'spacer',
    name: 'Space',
    title: 'Space or divider',
    group: 'words',
    sample: { rows: 2, line: true },
  },
  {
    id: 'message-card',
    name: 'Message button',
    title: 'WhatsApp or message button',
    group: 'contact',
    sample: {
      channel: 'whatsapp',
      to: '+91 98765 43210',
      name: 'Asha',
      detail: 'Questions about a recipe? Send me a message.',
      message: 'Hi Asha, I have a question about',
      showTarget: false,
    },
  },
  {
    id: 'contact-form',
    name: 'Contact form',
    group: 'contact',
    sample: {
      title: 'Write to me',
      detail:
        'Recipe questions, cooking classes or brand work. I answer within two days.',
    },
  },
  {
    id: 'newsletter-band',
    name: 'Newsletter sign-up',
    group: 'contact',
    sample: {
      title: 'Friday recipes',
      detail: 'One new recipe in your inbox every Friday.',
      buttonLabel: 'Get Friday recipes',
    },
  },
  {
    id: 'form-section',
    name: 'Form',
    title: 'Custom form',
    group: 'contact',
    sample: {
      title: 'Book a cooking class',
      detail: 'Tell me a little and I’ll send dates that work.',
      fields: [
        { label: 'Your name', required: true },
        { label: 'Email', type: 'email', required: true },
        {
          label: 'Which class?',
          type: 'choice',
          options: [
            { label: 'South Indian breakfasts' },
            { label: 'Weeknight curries' },
          ],
        },
      ],
    },
  },

  {
    id: 'map-card',
    name: 'Map',
    group: 'contact',
    sample: {
      place: 'Asha’s Kitchen studio',
      address: '12 Market Street\nBengaluru',
      lat: 12.9716,
      lng: 77.5946,
      image: pic('desk'),
      hours: [
        { days: 'Mon to Fri', time: '9 am to 6 pm' },
        { days: 'Sat', time: '10 am to 2 pm' },
      ],
    },
  },
  {
    id: 'qr-code',
    name: 'QR code',
    group: 'contact',
    sample: {
      value: 'https://example.com',
      title: 'Scan to open my page',
      caption: 'example.com',
    },
  },
];

/** The gallery's entry for a block, or undefined. */
/** The sections the home page shows, one for most of what a page does. */
export const HOME_SECTIONS = [
  'creator-header',
  'link-list',
  'booking-card',
  'youtube-video',
  'testimonials',
  'faq-list',
];

export function galleryEntry(id: string): GalleryEntry | undefined {
  return GALLERY.find((entry) => entry.id === id);
}

/** The words for a section's page and card: its title, else its name. */
export const sectionTitle = (entry: GalleryEntry): string =>
  entry.title ?? entry.name;

/**
 * What a section loads and how it's used on a Levuche page, where that is
 * less than @levuche/ui's component can do. Live status can play the stream
 * in place, but only when it's given the page's hosts (`parents`), which the
 * app doesn't do: a page has the button to the channel and nothing from
 * Twitch. Drop the entry if the app starts to.
 */
const ON_A_PAGE: Record<
  string,
  Partial<Pick<BlockInfo, 'privacy' | 'accessibility'>>
> = {
  'live-status': {
    privacy: {
      services: [],
      cookies: 'none',
      reason:
        'Shows whether the channel is live from data Levuche fetched, so nothing loads from Twitch on your page. The button opens the channel on Twitch in a new tab.',
    },
    accessibility: {
      keyboard: 'Tab reaches the channel link; Enter opens it in a new tab.',
      screenReader:
        'The channel as a heading, “live” or “offline” in words, the stream’s title while live, and the link.',
    },
  },
};

const PAGE_BLOCKS = (BLOCKS as readonly BlockInfo[]).map((block) =>
  ON_A_PAGE[block.id] ? { ...block, ...ON_A_PAGE[block.id] } : block
);

/** The block's registry entry from @levuche/ui, as it is on a page. */
export function galleryInfo(id: string): BlockInfo | undefined {
  return PAGE_BLOCKS.find((block) => block.id === id);
}

/** One way a block can look: a setting and the values to show it with. */
export type Variation = {
  name: string;
  label: string;
  /** True for the shared look every block has. */
  look: boolean;
  options: { value: string | number | boolean; label: string }[];
};

/** Settings that change where a link goes or how it's counted, not looks. */
const NOT_A_LOOK = new Set(['newTab', 'sponsored', 'nofollow', 'editable']);

/** The shared look settings shown as variations, in this order. */
const LOOK_VARIATIONS = ['tone', 'size', 'radius', 'shadow', 'align'];

const words = (value: string) => {
  const spaced = value.replace(/([a-z])([A-Z0-9])/g, '$1 $2');
  return spaced.charAt(0).toUpperCase() + spaced.slice(1).replace(/-/g, ' ');
};

const ON_OFF: Variation['options'] = [
  { value: true, label: 'On' },
  { value: false, label: 'Off' },
];

function optionsOf(field: SettingField): Variation['options'] | null {
  if (field.type === 'toggle') return ON_OFF;
  if (field.type === 'choice' && !field.multiple) {
    const labels = (field.optionLabels ?? {}) as Record<string, string>;
    return field.options.map((option) => ({
      value: option,
      label: labels[String(option)] ?? words(String(option)),
    }));
  }
  return null;
}

/**
 * Every setting of a block that changes how it looks and has a few values:
 * its own choices and on/off settings, then the shared look (colours, size,
 * corners, shadow, alignment).
 */
export function variations(id: string): Variation[] {
  const info = galleryInfo(id);
  if (!info) return [];
  const own = info.settings
    .filter((field) => !NOT_A_LOOK.has(field.name) && !field.forApp)
    .flatMap((field) => {
      const options = optionsOf(field);
      return options && options.length > 1
        ? [{ name: field.name, label: field.label, look: false, options }]
        : [];
    });
  const lookSettings: readonly SettingField[] = LOOK_SETTINGS;
  const look = LOOK_VARIATIONS.flatMap((name) => {
    const field = lookSettings.find((setting) => setting.name === name);
    const options = field ? optionsOf(field) : null;
    return field && options
      ? [{ name, label: field.label, look: true, options }]
      : [];
  });
  return [...own, ...look];
}
