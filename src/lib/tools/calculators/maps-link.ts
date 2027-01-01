import type { Calculator } from '../calculator.ts';
import { bare } from '../words.ts';

const query = (text: string) => encodeURIComponent(text).replace(/%20/g, '+');

/** A link to a place on the map and one that shows the way. */
export const mapsLink: Calculator = {
  form: 'Your place',
  preview: 'Your page with the place on it',
  name: 'Your name or your shop’s',
  currencies: false,
  sample: 'The place and the way',
  panel: { ground: '#F2E2CE', ink: '#2E1B10' },
  fields: [
    {
      id: 'place',
      label: 'Its name on the map',
      kind: 'words',
      longest: 80,
      wide: true,
      hint: 'As Google shows it. Leave it empty for a stall or a door.',
      start: '',
    },
    {
      id: 'address',
      label: 'Address',
      kind: 'words',
      longest: 160,
      wide: true,
      hint: 'Street, number, town and postcode.',
      start: '',
    },
    {
      id: 'how',
      label: 'The last ten meters, in words',
      kind: 'words',
      longest: 120,
      wide: true,
      start: 'The green door behind the bakery. Ring twice.',
    },
    {
      id: 'by',
      label: 'Most people come',
      kind: 'choice',
      wide: true,
      start: '',
      options: [
        ['', 'Any way they like'],
        ['walking', 'On foot'],
        ['driving', 'By car'],
        ['transit', 'By bus or train'],
        ['bicycling', 'By bike'],
      ],
    },
  ],
  work({ text }) {
    const [place, address] = [bare(text('place')), bare(text('address'))];
    const where = [place, address].filter(Boolean).join(', ');
    const by = ['walking', 'driving', 'transit', 'bicycling'].includes(
      text('by')
    )
      ? text('by')
      : '';
    const show = where
      ? `https://www.google.com/maps/search/?api=1&query=${query(where)}`
      : '';
    const way = where
      ? `https://www.google.com/maps/dir/?api=1&destination=${query(where)}${by ? `&travelmode=${by}` : ''}`
      : '';
    const how = text('how');
    const message = where
      ? [where, how, `The way: ${way}`].filter(Boolean).join('\n')
      : '';
    return {
      label: where ? 'Your place' : 'Your links',
      words: true,
      big: where || 'Type your address',
      under: where
        ? 'A link that shows it, and one that leads there'
        : 'Then you get both links and a code',
      link: show
        ? { href: show, label: 'Try it', name: 'map-link' }
        : undefined,
      lists: where
        ? [
            {
              title: 'To copy',
              items: [
                {
                  label: 'Show the place',
                  note: 'With its hours and photos, if it has them',
                  value: '',
                  copy: show,
                },
                {
                  label: 'Show the way',
                  note: 'From wherever they are',
                  value: '',
                  copy: way,
                },
                {
                  label: message.replace(/\n/g, ' '),
                  note: 'A message to send',
                  value: '',
                  copy: message,
                },
              ],
            },
          ]
        : [],
      note: where
        ? 'Press Try it and look at the pin. If it’s in the wrong street, add the postcode or the name as Google writes it. Don’t trust it before you’ve seen it.'
        : 'If you work from home, think before you put the address on a public page. You can give only the street, and the number once someone has booked.',
      copy: show,
      copyLabel: 'Copy the link',
      advice: true,
      steps: [
        {
          title: 'Write down the last ten meters',
          how: 'The map ends at the street. “The green door behind the bakery” is what saves people the phone call.',
        },
        {
          title: 'Say where to park',
          how: 'One line. It’s what people with a car look for, and they’re already late.',
        },
        {
          title: 'Put the code on the flyer',
          how: 'Someone at a market scans it and is led to your shop next week.',
        },
      ],
      page: {
        group: 'local',
        person: 'cafe',
        layout: 'classic',
        sections: ['profile', 'note', 'links', 'gallery'],
        tagline: address || 'Easy to find, once you know',
        made: {
          links: ['Show me the way', 'Opening hours', 'Call us'],
          swap: {
            note: {
              type: 'text-block',
              props: {
                text: how || 'Come in, the door is open.',
                tone: 'plain',
                textStyles: { text: { size: 19, lineHeight: 1.45 } },
              },
            },
          },
        },
      },
    };
  },
};
