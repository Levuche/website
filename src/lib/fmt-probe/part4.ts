const pic = (name: string) => `/gallery/${name}.jpg`;

export const PART = [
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
    group: 'media',
    sample: {
      url: 'https://www.youtube.com/watch?v=M7lc1UVf-VE',
      title: 'Kitchen tour',
      showTitle: true,
      poster: pic('forest'),
    },
  },
];
