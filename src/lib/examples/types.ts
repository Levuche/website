import type { Goal } from '@/lib/gallery-guide';

/*
 * The example pages (/examples): whole creator pages made from the editor's
 * sections, each in a brand theme, to show what a Levuche page can look like.
 * Everything here is made up: names, offers and quotes are examples, links
 * go to example.com, and pictures are the illustrations in public/examples.
 */

export type CategoryId =
  | 'food'
  | 'fitness'
  | 'music'
  | 'art'
  | 'beauty'
  | 'coaching'
  | 'digital'
  | 'writers'
  | 'local'
  | 'travel';

export type RecipeId =
  'hub' | 'shop' | 'book' | 'portfolio' | 'video' | 'story' | 'club' | 'local';

/** One section of an example page: a block id and its settings. */
export type ExampleBlock = { type: string; props: Record<string, unknown> };

export type Social =
  | 'instagram'
  | 'youtube'
  | 'tiktok'
  | 'spotify'
  | 'soundcloud'
  | 'pinterest'
  | 'twitch'
  | 'website'
  | 'email';

type Titled = { title: string; detail: string };

/** What a category's pages are made of: its words, offers and pictures. */
export type CategoryContent = {
  id: CategoryId;
  /** The category's name, as filters and headings show it. */
  title: string;
  /** Who its pages are for, in the plural ("food creators"). */
  people: string;
  /** One line under the category's heading. */
  summary: string;
  /** A longer paragraph for the category's page. */
  intro: string;
  /** The layouts its pages use, in turn. */
  recipes: RecipeId[];
  /** The themes its pages use, in turn. */
  themes: string[];
  /** Each made-up brand: name, tagline and the words to highlight. */
  brands: [name: string, tagline: string, highlight: string][];
  socials: Social[];
  links: { label: string; detail?: string }[];
  products: Titled[];
  bookings: (Titled & { duration: string; price: string })[];
  memberships: {
    title: string;
    price: string;
    period: string;
    perks: string[];
  }[];
  testimonials: { quote: string; name: string; detail: string }[];
  faqs: { question: string; answer: string }[];
  quotes: { quote: string; name: string; detail: string }[];
  /** Short About texts, in the editor's Markdown. */
  about: string[];
  headings: Titled[];
  videos: string[];
  /** A place for pages with a map. */
  place?: { place: string; address: string; lat: number; lng: number };
  message: string;
  /** Picture names in public/examples, without .jpg. */
  pictures: string[];
};

export type Example = {
  /** Its address under /examples/<category>/. */
  slug: string;
  name: string;
  tagline: string;
  category: CategoryId;
  recipe: RecipeId;
  theme: string;
  goals: Goal[];
  blocks: ExampleBlock[];
};
