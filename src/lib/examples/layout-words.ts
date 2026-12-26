/*
 * The page of each layout the examples use (website#453): its address and
 * what it says beyond @levuche/ui's own name, summary and reasons. Plain
 * text, with no other company's name and no count that goes out of date.
 *
 * Keep this file free of `@/` imports, so `node --test` runs it
 * (category-words.test.ts).
 */

export interface LayoutWords {
  /** Its address: /examples/layouts/<slug>. Never change one. */
  slug: string;
  /** The H1 and the title in search, up to 50 characters. */
  heading: string;
  /** Who it's for and what it does for them. */
  intro: string;
  /** When another layout is the better pick, and which one. */
  instead: string;
}

/** By the layout's id in @levuche/ui. */
export const LAYOUT_WORDS: Record<string, LayoutWords> = {
  hub: {
    slug: 'link-hub',
    heading: 'Link hub: link in bio list templates',
    intro:
      'The classic link in bio, done with care: your newest thing on top, one tidy list under it and your social accounts as small icons. It suits anyone who posts in several places and wants one address for all of them.',
    instead:
      'If one of your links matters far more than the rest, look at Shop front or Book me, which give it the whole top of the page.',
  },
  shop: {
    slug: 'shop-front',
    heading: 'Shop front: link in bio store templates',
    intro:
      'A small shop with one main offer in the window. The offer comes first with a picture, then a few more things with their prices, what buyers say, and answers to the questions that stop people from buying. It suits a pack, a course, a guide or a print collection.',
    instead:
      'If you sell your time and not a product, Book me puts the session, its length and its price first.',
  },
  book: {
    slug: 'book-me',
    heading: 'Book me: link in bio booking templates',
    intro:
      'For people who are booked by the hour: trainers, tutors, stylists, photographers and consultants. A visitor sees what a session is, how long it lasts and what it costs, and can book or ask a question right there.',
    instead:
      'If customers come to a shop or a studio, Local spot adds the map and your opening hours at the top.',
  },
  portfolio: {
    slug: 'portfolio',
    heading: 'Portfolio: link in bio templates for your work',
    intro:
      'Pictures first, words second. A grid of your best work sits right under your name, then a few lines about you and one clear next step. It suits photographers, illustrators, designers, makeup artists and anyone else hired for how things look.',
    instead:
      'If your work moves, Video first starts with a clip and keeps the pictures for later.',
  },
  video: {
    slug: 'video-first',
    heading: 'Video first: link in bio templates for video',
    intro:
      'Your newest video plays at the top, with your links, pictures and a featured link below it. It suits creators whose visitors arrive from a clip and want to see the rest of it.',
    instead:
      'If you post more links than videos, Link hub keeps everything in one short list.',
  },
  story: {
    slug: 'story',
    heading: 'Story: link in bio templates that say who you are',
    intro:
      'For people who are followed for who they are: writers, founders, travellers and teachers. A picture and a short text come first, then a quote, then where to go next.',
    instead:
      'If visitors already know you and want one thing, start from Shop front or Book me and keep your story short.',
  },
  club: {
    slug: 'members-club',
    heading: 'Members club: link in bio membership templates',
    intro:
      'Built around one membership: what people get, what it costs each month, what members say, and answers for those who aren’t sure. The join button opens the place where you already run it.',
    instead:
      'If you sell something people buy once, Shop front is the simpler page.',
  },
  local: {
    slug: 'local-spot',
    heading: 'Local spot: link in bio templates for shops',
    intro:
      'What a neighbour wants to know: when you’re open, where you are, how to book and how to ask. It suits cafés, salons, studios, stalls and repair shops that people visit in person.',
    instead:
      'If you travel to your clients, Book me leaves the map out and starts with the appointment.',
  },
  tiles: {
    slug: 'page-of-tiles',
    heading: 'Page of tiles: bento grid link in bio templates',
    intro:
      'Links, pictures, accounts and a map as tiles of different sizes that line up in a grid, often called a bento grid. On a computer your profile stays beside them. It suits people with many small things to show and no single one that matters most.',
    instead:
      'If you want people to do one thing, a page in one column, such as Shop front, leads them there more clearly.',
  },
};

/** A layout's page on this site. */
export const layoutPath = (id: string) =>
  `/examples/layouts/${LAYOUT_WORDS[id]?.slug ?? id}`;

/** The id of the layout at this address, or undefined. */
export const layoutBySlug = (slug: string) =>
  Object.keys(LAYOUT_WORDS).find((id) => LAYOUT_WORDS[id]!.slug === slug);
