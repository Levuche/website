/**
 * A legal doc's version and effective date, read from a front matter block
 * at the very top of its Markdown in Buildbase (Content, Docs, `legal/<slug>`):
 *
 *     ---
 *     version: 1.0
 *     effective: 2026-12-15
 *     ---
 *
 *     The text of the page...
 *
 * Buildbase docs have no fields of their own for these, so they travel with
 * the text they describe. The block is taken off before the text is drawn.
 * The page shows them as its version line; e2e/legal-versions.spec.ts checks
 * that a text never changes under a version already listed in
 * content/legal-versions.json.
 *
 * Keep this file free of `@/` imports and Node-only APIs: it runs in the
 * Worker, and the e2e specs may import it.
 */

import { isRealDate, readFrontMatter } from './front-matter.ts';

export interface LegalVersion {
  /** As the doc writes it, such as `1.0` or `2026-12`. */
  version: string;
  /** `YYYY-MM-DD`. */
  effective: string;
}

export interface LegalDocParts {
  version: LegalVersion | null;
  /** The Markdown without the front matter block. */
  body: string;
}

const VERSION = /^[A-Za-z0-9][A-Za-z0-9._-]{0,31}$/;

/**
 * Splits a legal doc into its version (null when the block is missing or
 * either value is not usable) and its body. Without a block the whole text
 * is the body.
 */
export function readLegalDoc(
  markdown: string | null | undefined
): LegalDocParts {
  const { fields, body } = readFrontMatter(markdown);
  const version = fields.get('version') ?? '';
  const effective = fields.get('effective') ?? '';
  return {
    version:
      VERSION.test(version) && isRealDate(effective)
        ? { version, effective }
        : null,
    body,
  };
}

/** The text that is hashed: line ends made `\n`, ends trimmed. */
export function legalHashInput(body: string): string {
  return body.replace(/\r\n?/g, '\n').trim();
}

/**
 * SHA-256 of a legal doc's body (without its front matter), as lowercase
 * hex. Web Crypto, so it runs the same in Node and the Worker. To work one
 * out by hand: the body with `\r\n` made `\n`, trimmed, UTF-8, SHA-256.
 */
export async function legalTextHash(body: string): Promise<string> {
  const bytes = new TextEncoder().encode(legalHashInput(body));
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, '0')
  ).join('');
}
