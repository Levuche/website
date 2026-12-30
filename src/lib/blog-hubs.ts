/*
 * What the blog's own page and its folders say about themselves, for
 * readers and for search (website#336, #384): a title, a description of up
 * to 155 characters and a short intro. Keyed by the folder's path in
 * Buildbase; a folder with nothing here shows its name and lists its posts
 * in its description, so a new folder works before its words are written.
 *
 * Plain text only, and nothing that goes out of date: no counts, prices or
 * other companies' names. Those live in the posts.
 */

import { DEFAULT_CURRENCY } from './currency.ts';

export interface HubWords {
  /** The page's heading and its title in search, up to 50 characters. */
  title: string;
  /** The meta description, up to 155 characters. */
  description: string;
  /** Shown under the heading. */
  intro: string;
  /** Shown under the posts on page 1, one paragraph each. */
  about: string[];
}

export const BLOG_HOME: HubWords = {
  title: 'Link in bio guides, comparisons and tips',
  description:
    'Guides, comparisons and answers for creators: choose a link in bio tool, set up a page that sells, and know what each option costs before you pay.',
  intro:
    'Practical help for creators who share one link: how to choose a link in bio tool, how to set up a page that sells, and what each option costs.',
  about: [],
};

export const BLOG_HUBS: Record<string, HubWords> = {
  compare: {
    title: 'Link in bio tools compared',
    description:
      'Link in bio and creator store tools compared with Levuche, side by side: what each costs, what it takes from a sale and who each one suits.',
    intro:
      'Link in bio tools can look alike at first. These posts set them side by side with Levuche: how you pay, what a sale costs you, and who each one suits.',
    about: [
      'We make Levuche, one of the tools compared here, so read these posts with that in mind. Most say when the other tool is the better pick, and link to its own site, so you can check a price before you decide.',
      'Not sure where to start? Begin with a post on alternatives, which covers several tools at once, then open the comparison for the one you use now.',
    ],
  },
  guides: {
    title: 'Guides to selling from one page',
    description:
      'Step-by-step guides for creators: what to sell, how to set up a page that sells it, how to take payments safely and how to find your first buyers.',
    intro:
      'Step-by-step guides for creators who want to sell something of their own: choosing a first product, setting up the page, taking payments safely and finding the first buyers.',
    about: [
      'Each guide covers one job and can be read on its own. For the buttons and settings in the Levuche editor, see the docs.',
    ],
  },
  explainers: {
    title: 'Link in bio questions, explained',
    description:
      'Short, plain answers to questions creators ask about links, shops and selling from a page of their own, and what to do next in each case.',
    intro:
      'Short, plain answers to questions that come up when you share links and sell online: what something is, how it works, and whether you need it.',
    about: ['When you’re ready to set it up, the guides take you through it.'],
  },
  'use-cases': {
    title: 'Link in bio pages for your kind of work',
    description:
      'What teachers, local businesses and other creators can put on a link in bio page, in what order, and what they can leave out.',
    intro:
      'What to put on your page depends on what you do. These posts take one kind of work at a time: the sections that help, and the order to put them in.',
    about: [
      'To see pages like these drawn out, open the example pages. The people and shops on them are made up.',
    ],
  },
};

/** A folder's words, or null when none are written yet. */
export function hubWords(path: string): HubWords | null {
  return Object.hasOwn(BLOG_HUBS, path) ? BLOG_HUBS[path]! : null;
}

/** The block of new posts on the home page and /pricing. */
export const FROM_THE_BLOG = {
  title: 'From the blog',
  intro: 'Guides and comparisons for creators, the newest first.',
  more: 'See every post',
  count: 3,
} as const;

/** The posts that block shows, from a list that is newest first. */
export function newestPosts<T>(posts: readonly T[]): T[] {
  return posts.slice(0, FROM_THE_BLOG.count);
}

/**
 * The posts to show beside prices in `currency`. Posts are written with
 * dollar prices, ours and other tools', so a visitor who sees another
 * currency gets the ones whose title and description name none. The posts
 * themselves stay as written.
 */
export function postsBeside<
  T extends { title: string; description?: string | null },
>(posts: readonly T[], currency: string): T[] {
  return currency === DEFAULT_CURRENCY
    ? [...posts]
    : posts.filter(
        ({ title, description }) =>
          !/\$\d/.test(`${title} ${description ?? ''}`)
      );
}

/**
 * A description made from a list's own posts, for a folder with no words
 * and for page 2 and on, so no two pages share one (website#336): `lead`,
 * then as many whole titles as fit in 155 characters. Null when not even
 * one does.
 */
export function listDescription(lead: string, titles: string[]): string | null {
  const [first, ...rest] = titles;
  if (!first) return null;
  let text = `${lead}: ${first}`;
  for (const title of rest) {
    if (`${text}; ${title}; and more.`.length > 155) {
      text = `${text}; and more`;
      break;
    }
    text = `${text}; ${title}`;
  }
  return text.length + 1 > 155 ? null : `${text}.`;
}
