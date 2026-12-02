const pic = (name: string) => `/gallery/${name}.jpg`;

export const PART = [
  {
    id: 'creator-header',
    name: 'Profile',
    group: 'profile',
    sample: {
      name: 'Asha Rao',
      tagline:
        'Home cooking, slow mornings and the recipes my readers ask for.',
      highlight: 'slow mornings',
      avatar: pic('avatar'),
      verified: true,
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
        { href: 'https://www.tiktok.com/@example', label: 'TikTok' },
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
      verified: true,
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
];
