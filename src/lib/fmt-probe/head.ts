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

export type GalleryGroup =
  | 'profile'
  | 'links'
  | 'offers'
  | 'media'
  | 'words'
  | 'contact';

export const GALLERY_GROUPS: { id: GalleryGroup; title: string }[] = [
  { id: 'profile', title: 'Profile' },
  { id: 'links', title: 'Links' },
  { id: 'offers', title: 'Offers and bookings' },
  { id: 'media', title: 'Pictures, video and music' },
  { id: 'words', title: 'Words and trust' },
  { id: 'contact', title: 'Contact and places' },
];

export type GalleryEntry = {
  /** The block's id in @levuche/ui, as in a component link. */
  id: string;
  /** Its name in the editor. */
  name: string;
  group: GalleryGroup;
  /** What the sample shows: the block's settings. */
  sample: Record<string, unknown>;
};

const pic = (name: string) => `/gallery/${name}.jpg`;
