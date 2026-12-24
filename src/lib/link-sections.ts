/*
 * The sections only a pasted link adds: their pages, their cards on
 * /components and the Markdown twins say so. Kept apart from
 * section-use.ts, which reads every example page, so the browser can load
 * this alone.
 */

/**
 * The players a pasted link adds: the app's PLAYER_BLOCKS (Levuche/app
 * src/lib/blocks.ts). A live page runs no scripts, and since @levuche/ui
 * 0.30.0 a player plays on the page itself (Levuche/app#1223): it shows its
 * cover with a play button, and the player loads from its own site only
 * once a visitor presses it.
 */
export const PLAYER_SECTIONS = [
  'youtube-video',
  'spotify-embed',
  'soundcloud-embed',
  'apple-music-embed',
  'deezer-embed',
  'amazon-music-embed',
  'tiktok-video',
  'instagram-post',
  'link-embed',
] as const;

/**
 * The sections only a pasted link adds: the app's LINK_BLOCKS. Keep the two
 * lists the same. Beyond the players, a calendar, tickets and a booking
 * page need a script or a frame, so on a live page each shows as a link
 * out; what the other site shows inside the page is in the editor only.
 */
export const LINK_SECTIONS = [
  ...PLAYER_SECTIONS,
  'calendar-embed',
  'ticket-embed',
  'booking-embed',
] as const;

export const isLinkSection = (id: string) =>
  (LINK_SECTIONS as readonly string[]).includes(id);

export const isPlayerSection = (id: string) =>
  (PLAYER_SECTIONS as readonly string[]).includes(id);
