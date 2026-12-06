import type { EntryLink } from '@/lib/content';
import { plainText } from '@/lib/content';

/*
 * The parts of a blog post the page builds from the post itself, so writers
 * only write Markdown in Buildbase (docs/BLOG.md):
 *
 * - Questions: a `## Frequently asked questions` section (or `## FAQ`,
 *   `## FAQs`, `## Questions and answers`, or `## Questions` in a doc) whose `### ` headings are the
 *   questions and whose text under each is the answer. They show as written
 *   and also go into FAQPage JSON-LD.
 * - Related posts: the ones picked under Suggested blogs in Buildbase first,
 *   then the same folder, then shared tags, newest first.
 */

export interface PostQuestion {
  question: string;
  /** The answer as plain text, for JSON-LD. */
  answer: string;
}

const FAQ_HEADING =
  /^##\s+(frequently asked questions|faqs?|questions and answers|questions)\s*#*\s*$/i;

/** The questions and answers in a post's FAQ section, in order. */
export function questionsOf(
  markdown: string | null | undefined
): PostQuestion[] {
  const lines = (markdown ?? '').split(/\r?\n/);
  const out: PostQuestion[] = [];
  let inSection = false;
  let inFence = false;
  let current: { question: string; lines: string[] } | null = null;
  const flush = () => {
    if (!current) return;
    const answer = plainText(current.lines.join('\n'));
    if (current.question && answer) {
      out.push({ question: current.question, answer });
    }
    current = null;
  };
  for (const line of lines) {
    if (/^\s{0,3}(```|~~~)/.test(line)) inFence = !inFence;
    if (!inFence && /^#{1,2}\s/.test(line)) {
      flush();
      inSection = FAQ_HEADING.test(line.trim());
      continue;
    }
    if (!inSection) continue;
    const question = !inFence && /^###\s+(.+?)\s*#*\s*$/.exec(line);
    if (question) {
      flush();
      current = { question: plainText(question[1]), lines: [] };
      continue;
    }
    current?.lines.push(line);
  }
  flush();
  return out;
}

/**
 * Up to `limit` posts to read next: the suggested ones (in the order picked),
 * then posts in the same folder, then posts sharing the most tags, then the
 * newest. Ties keep the list's order, newest first.
 */
export function relatedPosts(
  post: EntryLink,
  all: EntryLink[],
  suggestedIds: readonly string[] = [],
  limit = 3
): EntryLink[] {
  const suggested = new Map(suggestedIds.map((id, i) => [id, i]));
  const tags = new Set(post.tagIds);
  const score = (other: EntryLink) => {
    const pick = suggested.get(other.id);
    if (pick !== undefined) return 1000 - pick;
    const sameFolder =
      post.folder && other.folder?.id === post.folder.id ? 10 : 0;
    const shared = other.tagIds.filter((id) => tags.has(id)).length;
    return sameFolder + shared * 3;
  };
  return all
    .map((other, index) => ({ other, index, score: score(other) }))
    .filter(({ other }) => other.id !== post.id)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map(({ other }) => other);
}

/** True when the post was edited a day or more after it was published. */
export function wasUpdated(
  publishedAt: string | null | undefined,
  updatedAt: string | null | undefined
): boolean {
  if (!publishedAt || !updatedAt) return false;
  const published = Date.parse(publishedAt);
  const updated = Date.parse(updatedAt);
  return (
    Number.isFinite(published) &&
    Number.isFinite(updated) &&
    updated - published >= 24 * 60 * 60 * 1000
  );
}
