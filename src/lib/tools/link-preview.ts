import { headOf } from './page-check.ts';

/*
 * What an app shows of a page when someone sends its link: read from the
 * page's head, as the apps do. Pure code, so the tests need no real site.
 */

/** The fields of the tool's form that a page fills in. */
export type LinkPreview = { title: string; text: string; picture: string };

/** The picture's whole address, or nothing when it isn't a public one. */
function pictureAt(typed: string, page: string): string {
  if (!typed) return '';
  try {
    const url = new URL(typed, page);
    return url.protocol === 'https:' && url.href.length <= 1000 ? url.href : '';
  } catch {
    return '';
  }
}

export function previewOf(html: string, page: string): LinkPreview {
  const { title, meta } = headOf(html);
  return {
    title: (meta('og:title') || title).slice(0, 300),
    text: (meta('og:description') || meta('description')).slice(0, 500),
    picture: pictureAt(meta('og:image') || meta('twitter:image'), page),
  };
}
