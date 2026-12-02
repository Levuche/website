const pic = (name: string) => `/gallery/${name}.jpg`;

export const PART = [
  {
    id: 'site-image',
    name: 'Picture',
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
      columns: 3,
    },
  },
  {
    id: 'youtube-video',
    name: 'Video',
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
];
