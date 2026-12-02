const pic = (name: string) => `/gallery/${name}.jpg`;

export const PART = [
  {
    id: 'spacer',
    name: 'Space',
    group: 'words',
    sample: { rows: 2, line: true },
  },
  {
    id: 'message-card',
    name: 'Message button',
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
