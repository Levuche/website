const pic = (name: string) => `/gallery/${name}.jpg`;

export const PART = [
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
];
