/*
 * "Was this helpful?" on docs and section pages (#214): what a post must
 * hold, and where the answer goes after. The route is
 * src/app/api/docs-feedback/route.ts; the form, DocFeedback.
 *
 * Nothing personal is asked or kept: the page's path, yes or no, and an
 * optional note. No cookies.
 *
 * Keep this file free of `@/` imports and Node-only APIs, so `node --test`
 * runs it (docs-feedback.test.ts).
 */

/** The longest note kept. */
export const NOTE_MAX = 1000;

/** The pages that ask: a doc, or a section's page. */
const PAGE =
  /^\/(?:docs\/[a-z0-9][a-z0-9/-]{0,200}|components\/[a-z0-9-]{1,80})$/;

export interface Feedback {
  /** The page's path, such as /docs/guides/publishing. */
  page: string;
  helpful: boolean;
  note: string;
}

export type FeedbackError = 'invalid_fields';

/** The page a post names, or null when it isn't a docs or section page. */
export function feedbackPage(value: unknown): string | null {
  const page = typeof value === 'string' ? value.trim() : '';
  return PAGE.test(page) && !page.includes('//') ? page : null;
}

/**
 * Reads a post: `page`, `helpful` (`yes` or `no`) and an optional `note`.
 * Refuses a note over its limit rather than cut it.
 */
export function readFeedback(
  fields: Record<string, unknown>
): Feedback | FeedbackError {
  const page = feedbackPage(fields.page);
  const helpful = fields.helpful;
  const note = typeof fields.note === 'string' ? fields.note.trim() : '';
  if (!page || (helpful !== 'yes' && helpful !== 'no')) return 'invalid_fields';
  if (note.length > NOTE_MAX) return 'invalid_fields';
  return { page, helpful: helpful === 'yes', note };
}

/** What became of a post, as the thanks page says it. */
export type FeedbackResult = 'sent' | 'closed' | 'busy' | 'failed';

/** Where a post with no scripts lands after: the thanks page. */
export function thanksHref(page: string | null, result: FeedbackResult) {
  const params = new URLSearchParams({ result });
  if (page) params.set('from', page);
  return `/docs/feedback?${params}`;
}
