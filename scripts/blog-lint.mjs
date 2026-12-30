#!/usr/bin/env node
/**
 * Checks a blog draft before it goes into Buildbase (docs/BLOG.md).
 *
 * Drafts live in .blog-drafts/<slug>.md (git-ignored): front matter that maps
 * to the Buildbase blog fields, then the post in Markdown. This script reads
 * them and reports two kinds of issue:
 *
 * - block: breaks a brand, legal or SEO rule. Fix it before the post goes in.
 * - warn: worth a look. Fix it or keep it on purpose.
 *
 *   npm run blog:lint                      every draft in .blog-drafts/
 *   npm run blog:lint -- path/to/draft.md  one or more drafts
 *   node scripts/blog-lint.mjs --hook      Claude Code hook (.claude/settings.json)
 *
 * In hook mode it reads the hook's JSON on stdin, checks the draft that was
 * just written and exits 2 with the blocks on stderr, so the writer fixes them
 * straight away. Warnings come back as context. Anything unexpected exits 0,
 * so a broken hook never stops other work.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** Folders the site knows, matching docs/BLOG.md. */
export const FOLDERS = [
  'guides',
  'use-cases',
  'compare',
  'explainers',
  'updates',
];

const DRAFT_PATH = /(^|[\\/])\.blog-drafts[\\/][^\\/]+\.md$/;

/* ------------------------------------------------------------------ */
/* Word lists                                                          */
/* ------------------------------------------------------------------ */

/** Words and phrases that make copy read as machine-written. */
const KILL_LIST = [
  'delve',
  'leverag(e|es|ed|ing)',
  'utili[sz](e|es|ed|ing)',
  'facilitat(e|es|ed|ing)',
  'foster(s|ed|ing)?',
  'harness(es|ed|ing)?',
  'underscor(e|es|ed|ing)',
  'showcas(e|es|ed|ing)',
  'streamlin(e|es|ed|ing)',
  'empower(s|ed|ing)?',
  'unlock(s|ed|ing)?',
  'unveil(s|ed|ing)?',
  'elevat(e|es|ed|ing)',
  'spearhead(s|ed|ing)?',
  'seamless(ly)?',
  'robust',
  'comprehensive',
  'holistic',
  'multifaceted',
  'pivotal',
  'crucial',
  'vital',
  'cutting-edge',
  'game-changing',
  'revolutionary',
  'world-class',
  'tapestry',
  'realm',
  'landscape',
  'ecosystem',
  'journey',
  'beacon',
  'testament',
  'cornerstone',
  'treasure trove',
  'furthermore',
  'moreover',
  'additionally',
  'in conclusion',
  'ultimately',
  'in essence',
  'that being said',
  "in today[’']s fast-paced world",
  "it[’']s worth noting",
  'at the end of the day',
  'the key takeaway is',
  'when it comes to',
  'in this post',
  "let[’']s",
].map((term) => new RegExp(`\\b${term}\\b`, 'i'));

const HEDGES = [
  'may potentially',
  'might possibly',
  'could potentially',
  'it seems that',
  'arguably',
  'generally speaking',
  "it[’']s important to note",
].map((term) => new RegExp(`\\b${term}\\b`, 'i'));

const US_SPELLINGS =
  /\b(colors?|colored|favorites?|center(s|ed)?|behaviors?|gray|customiz\w*|organiz\w*|analyz\w*|optimiz\w*|realiz\w*|catalogs?|traveled|traveling|canceled|canceling|labeled|labeling)\b/i;

/** Proper nouns a sentence-case title can still capitalise. */
const TITLE_ALLOW = new Set(
  [
    'Levuche',
    'Instagram',
    'TikTok',
    'YouTube',
    'WhatsApp',
    'Google',
    'India',
    'Indian',
    'UPI',
    'Canva',
    'ChatGPT',
    'Claude',
    'QR',
    'SEO',
    'AI',
  ].map((word) => word.toLowerCase())
);

/** Features that work on dev but not yet in production (docs/BLOG.md). */
const DEV_ONLY =
  /\b(starting layouts?|start from an example|section packs?|page stats|MCP|AI agents?)\b/i;

const DEV_LINK =
  /(dev\.levuche\.com|app-dev\.|sites-dev\.|localhost|127\.0\.0\.1|\.workers\.dev|\.pages\.dev)/i;

/*
 * Selling, instant downloads, forms and newsletters are live. A sentence
 * that talks about one of them must not say it is coming soon.
 */
const SELLING =
  /\b(sell|sells|selling|(take|taking|accept|accepting) payments?|get(ting)? paid|checkout|payouts?|(instant|digital) downloads?|newsletters?|(email|mailing) lists?|(contact|sign-?up) forms?|storefront)\b/i;
const SOON =
  /\b(coming soon|not (open|live|here|available) yet|(once|when) (it|selling) (opens|ships|arrives|is live))\b|n[’']t (open|live|here|available) yet\b|\b(can[’']t|cannot) (sell|take payments)\b[^.!?]*\byet\b/i;
const NEGATION = /\b(not|never|no)\b|n[’']t\b/i;
/*
 * Own domains are on sale, but one doesn't rank a page higher, and nobody can
 * promise a place in Google.
 */
const SEARCH_PROMISE = [
  /\bdomains?\b[^.!?]{0,80}\b(ranks?|ranking) (you |your page |it )?(higher|better)\b/i,
  /\b(ranks?|ranking) (higher|better)\b[^.!?]{0,80}\bdomains?\b/i,
  /\b(guarantees?|guaranteed|promises?) [^.!?]{0,60}\b(google|search results|first page)\b/i,
  /\b(first page|top|number one|#1) (of|on|in) google\b/i,
];

const FEE_WORD = /\b(fees?|per sale|commission|cut|take rate)\b/i;
const PERCENT = /\d+(\.\d+)?\s?%/;
// Levuche's seller fee (src/lib/seller-fee.ts). A sentence that gives
// Levuche's fee as a number must give this one; rivals' fees are fine.
const LEVUCHE_FEE = /(^|[^\d.])5\s?%/;
const LEVUCHE_SUBJECT = /\b(levuche|we|our|us)\b/i;

const FAIRNESS = [
  /\b(when|where|if)\b[^.!?]{0,80}\b(wins?|is better|better fit|makes more sense|suits|is enough|fits better|is the better)\b/i,
  /\b(wins?|is better|better fit|makes more sense|suits you|is enough|fits better|is the better choice)\b[^.!?]{0,80}\b(when|where|if)\b/i,
  /\bin [\w’' ]{1,40}favou?r\b/i,
  /\bhonestly,/i,
  /\bto be fair\b/i,
  /\bchoose (it|them|one|a|an|the)\b[^.!?]{0,60}\bif\b/i,
];

const FAQ_HEADING =
  /^##\s+(frequently asked questions|faqs?|questions and answers)\s*#*\s*$/i;

/* Keeping people reading (docs/BLOG.md, Keep them reading). */
const WARM_UP =
  /^(have you ever|in today[’']s|are you looking|if you[’']re like|did you know|welcome to|in this (post|article|guide)|when it comes to|as (a|an) [a-z]+, you)/i;
const LABEL_HEADING =
  /^(introduction|intro|overview|background|conclusion|summary|final thoughts|wrapping up|wrap-up|the end|tl;?dr|more|other|misc(ellaneous)?|details|notes)$/i;
const CLICKBAIT =
  /\b(you won[’']t believe|shocking|this one trick|mind-?blowing|insane|secret (trick|hack)|nobody tells you)\b/i;

/* ------------------------------------------------------------------ */
/* Parsing                                                             */
/* ------------------------------------------------------------------ */

function unquote(value) {
  const trimmed = value.trim();
  const quoted = /^(["'])(.*)\1$/.exec(trimmed);
  return quoted ? quoted[2] : trimmed;
}

/**
 * Reads simple YAML front matter: `key: value`, `key: [a, b]` or a key with
 * `- item` lines under it. Returns the fields, the line each key is on, the
 * body and how many lines came before it.
 */
export function parseFrontMatter(text) {
  const lines = text.split(/\r?\n/);
  const none = { data: {}, keyLines: {}, body: text, offset: 0, found: false };
  if (lines[0]?.trim() !== '---') return none;
  const end = lines.findIndex((line, i) => i > 0 && line.trim() === '---');
  if (end === -1) return none;
  const data = {};
  const keyLines = {};
  let listKey = null;
  lines.slice(1, end).forEach((raw, i) => {
    if (!raw.trim() || raw.trim().startsWith('#')) return;
    const item = /^\s*-\s+(.*)$/.exec(raw);
    if (item && listKey) {
      data[listKey].push(unquote(item[1]));
      return;
    }
    const pair = /^([A-Za-z][\w-]*):\s*(.*)$/.exec(raw);
    if (!pair) return;
    const [, key, value] = pair;
    keyLines[key] = i + 2;
    listKey = null;
    if (value.trim() === '') {
      data[key] = [];
      listKey = key;
    } else if (/^\[.*\]$/.test(value.trim())) {
      data[key] = value
        .trim()
        .slice(1, -1)
        .split(',')
        .map(unquote)
        .filter(Boolean);
    } else {
      data[key] = unquote(value);
    }
  });
  return {
    data,
    keyLines,
    body: lines.slice(end + 1).join('\n'),
    offset: end + 1,
    found: true,
  };
}

function textOf(value) {
  if (typeof value === 'string') return value;
  return Array.isArray(value) ? value.join(', ') : '';
}

function listOf(value) {
  if (Array.isArray(value)) return value.filter(Boolean);
  return typeof value === 'string' && value
    ? value
        .split(',')
        .map((part) => part.trim())
        .filter(Boolean)
    : [];
}

function wordsOf(text) {
  return text.split(/\s+/).filter((word) => /[\p{L}\p{N}]/u.test(word));
}

function sentencesOf(text) {
  return text
    .split(/(?<=[.!?])\s+/)
    .map((sentence) => sentence.trim())
    .filter((sentence) => wordsOf(sentence).length > 0);
}

/** A line with code, link targets and bare addresses taken out. */
function proseOf(line) {
  return line
    .replace(/`[^`]*`/g, ' ')
    .replace(/<!--[\s\S]*?--!?>/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/<https?:\/\/[^>]+>/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ');
}

/**
 * Body lines with fenced code and HTML comments blanked, so line numbers
 * still match. A comment may run over several lines.
 */
function bodyLinesOf(body, offset) {
  let inFence = false;
  let inComment = false;
  return body.split(/\r?\n/).map((text, i) => {
    const fence = !inComment && /^\s{0,3}(```|~~~)/.test(text);
    const code = inFence || fence;
    if (fence) inFence = !inFence;
    if (code) return { text: '', raw: text, code, line: offset + i + 1 };
    let prose = '';
    let rest = text;
    while (rest) {
      if (inComment) {
        const end = rest.search(/--!?>/);
        if (end === -1) break;
        rest = rest.slice(end + rest.slice(end).indexOf('>') + 1);
        inComment = false;
      } else {
        const start = rest.indexOf('<!--');
        if (start === -1) {
          prose += rest;
          break;
        }
        prose += `${rest.slice(0, start)} `;
        rest = rest.slice(start + 4);
        inComment = true;
      }
    }
    return { text: prose, raw: text, code, line: offset + i + 1 };
  });
}

/**
 * The body as blocks: paragraphs, list items, table cells, quotes and
 * headings, each with the line it starts on.
 */
function blocksOf(lines) {
  const blocks = [];
  let open = null;
  const close = () => {
    if (open) blocks.push(open);
    open = null;
  };
  for (const { text, code, line } of lines) {
    const trimmed = text.trim();
    if (code || !trimmed) {
      close();
      continue;
    }
    const heading = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(trimmed);
    if (heading) {
      close();
      blocks.push({
        kind: 'heading',
        level: heading[1].length,
        text: heading[2],
        line,
      });
      continue;
    }
    if (trimmed.startsWith('|')) {
      close();
      if (/^[\s|:-]+$/.test(trimmed)) continue;
      for (const cell of trimmed.split('|')) {
        if (cell.trim())
          blocks.push({ kind: 'table', text: cell.trim(), line });
      }
      continue;
    }
    const item = /^([-*+]|\d+[.)])\s+(.*)$/.exec(trimmed);
    if (item) {
      close();
      open = { kind: 'list', text: item[2], line };
      continue;
    }
    const quote = /^>\s?(.*)$/.exec(trimmed);
    if (quote) {
      if (open?.kind !== 'quote') {
        close();
        open = { kind: 'quote', text: quote[1], line };
      } else {
        open.text += ` ${quote[1]}`;
      }
      continue;
    }
    if (open) {
      open.text += ` ${trimmed}`;
      continue;
    }
    open = { kind: 'para', text: trimmed, line };
  }
  close();
  return blocks;
}

/** True when every main word of the phrase is in the text. */
function mentions(text, phrase) {
  const stem = (word) => word.toLowerCase().replace(/(es|s)$/, '');
  const have = new Set(
    (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).map(stem)
  );
  const want = (phrase.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [])
    .filter((word) => word.length > 2)
    .map(stem);
  return want.length > 0 && want.every((word) => have.has(word));
}

/* ------------------------------------------------------------------ */
/* Checks                                                              */
/* ------------------------------------------------------------------ */

/**
 * Checks one draft. Returns the blocks (must fix) and warnings (look at),
 * each with the line it is on (0 when it is about the whole post).
 */
export function lintPost(text) {
  const blocks = [];
  const warnings = [];
  const block = (line, message) => blocks.push({ line, message });
  const warn = (line, message) => warnings.push({ line, message });

  const { data, keyLines, body, offset, found } = parseFrontMatter(text);
  if (!found) {
    block(1, 'No front matter: start the draft with --- and the post fields.');
  }
  const field = (key) => textOf(data[key]).trim();
  const lineOf = (key) => keyLines[key] ?? 1;

  const title = field('title');
  const seoTitle = field('seoTitle');
  const description = field('description');
  const seoDescription = field('seoDescription');
  const slug = field('slug');
  const folder = field('folder');
  const keywords = listOf(data.keywords);
  const authors = listOf(data.authors);
  const tags = listOf(data.tags);

  /* Fields ---------------------------------------------------------- */

  if (!title) block(lineOf('title'), 'Missing title.');
  if (title.length > 60 && !seoTitle) {
    block(
      lineOf('title'),
      `Title is ${title.length} characters: add a seoTitle of 60 or fewer for search.`
    );
  }
  if (seoTitle.length > 60) {
    block(
      lineOf('seoTitle'),
      `seoTitle is ${seoTitle.length} characters: keep it to 60 or fewer.`
    );
  }
  if (!seoDescription) {
    block(
      lineOf('seoDescription'),
      'Missing seoDescription: search shows it under the title (70 to 160 characters).'
    );
  } else if (seoDescription.length > 160) {
    block(
      lineOf('seoDescription'),
      `seoDescription is ${seoDescription.length} characters: keep it to 160 or fewer.`
    );
  } else if (seoDescription.length < 70) {
    warn(
      lineOf('seoDescription'),
      `seoDescription is ${seoDescription.length} characters: 70 to 160 uses the space search gives it.`
    );
  }

  const descriptionWords = wordsOf(description).length;
  if (descriptionWords < 35 || descriptionWords > 70) {
    block(
      lineOf('description'),
      `description is ${descriptionWords} words: it is the "In short" answer at the top, so write 40 to 60.`
    );
  } else if (descriptionWords < 40 || descriptionWords > 60) {
    warn(
      lineOf('description'),
      `description is ${descriptionWords} words: 40 to 60 reads best as the short answer.`
    );
  }

  if (!slug) {
    block(lineOf('slug'), 'Missing slug.');
  } else if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    block(
      lineOf('slug'),
      `Slug "${slug}" should be lowercase words joined by hyphens.`
    );
  }
  if (!folder) {
    block(lineOf('folder'), `Missing folder: one of ${FOLDERS.join(', ')}.`);
  } else if (!FOLDERS.includes(folder)) {
    warn(
      lineOf('folder'),
      `Folder "${folder}" is new: add it to docs/BLOG.md if it should stay.`
    );
  }
  if (authors.length === 0) {
    block(lineOf('authors'), 'No authors: name at least one.');
  }
  if (!field('image')) {
    warn(
      lineOf('image'),
      'No cover image: add a 1200x630 cover, or the post shares the default picture.'
    );
  }
  if (tags.length < 1 || tags.length > 3) {
    warn(lineOf('tags'), `${tags.length} tags: use 1 to 3.`);
  }

  const capitalised = title
    .split(/\s+/)
    .slice(1)
    .filter(
      (word) =>
        /^[A-Z][a-z]/.test(word) &&
        word.replace(/\W/g, '').length > 3 &&
        !TITLE_ALLOW.has(word.replace(/[^\p{L}]/gu, '').toLowerCase())
    );
  if (capitalised.length >= 2) {
    warn(
      lineOf('title'),
      `Title looks like Title Case (${capitalised.join(', ')}): use sentence case.`
    );
  }

  /* Lines: field values and the body, for words and links ------------ */

  const bodyLines = bodyLinesOf(body, offset);
  const fieldLines = ['title', 'seoTitle', 'description', 'seoDescription']
    .filter((key) => field(key))
    .map((key) => ({ text: field(key), raw: field(key), line: lineOf(key) }));
  const proseLines = [...fieldLines, ...bodyLines.filter((l) => !l.code)];

  const firstLine = new Map();
  const note = (key, line) => {
    if (!firstLine.has(key)) firstLine.set(key, line);
  };
  let straightQuotes = 0;
  let prices = 0;

  for (const { text: rawText, line } of proseLines) {
    if (!rawText.trim()) continue;
    const text = proseOf(rawText);
    if (/—/.test(text) || / – /.test(text) || / -- /.test(text)) {
      block(line, 'Dash: use a full stop, comma, colon or brackets instead.');
    }
    if (/\bbeta\b|\bearly access\b/i.test(text)) {
      block(line, 'Says beta or early access: Levuche is live.');
    }
    const banned =
      /\b(buildbase|stripe connect|merchant of record|platform fees?|levu che)\b|®|\bwe approve\b/i.exec(
        text
      );
    if (banned) {
      block(line, `"${banned[0]}" is not visitor copy (docs/BLOG.md, Words).`);
    }
    if (/\bwaitlist\b/i.test(text)) {
      warn(line, 'Says waitlist: selling is live, with no list.');
    }
    if (/Coming Soon|coming Soon/.test(text)) {
      warn(line, 'Write "coming soon" in lowercase.');
    }
    if (/\byour packs?\b/i.test(text)) {
      warn(line, 'A creator sells a "product", not a pack.');
    }
    if (/\bper connected (social )?account\b/i.test(text)) {
      warn(line, 'Pages are per account (up to 5), not per social account.');
    }
    const usSpelling = US_SPELLINGS.exec(text);
    if (usSpelling) {
      warn(line, `"${usSpelling[0]}" is US spelling: use British spelling.`);
    }
    const devOnly = DEV_ONLY.exec(text);
    if (devOnly) {
      warn(
        line,
        `"${devOnly[0]}" is not live in production yet: check before claiming it.`
      );
    }
    KILL_LIST.forEach((pattern) => {
      const match = pattern.exec(text);
      if (match) note(`kill:${match[0].toLowerCase()}`, line);
    });
    HEDGES.forEach((pattern) => {
      const match = pattern.exec(text);
      if (match) note(`hedge:${match[0].toLowerCase()}`, line);
    });
    prices += (
      text.match(
        /[$₹€£]\s?\d|\bRs\.?\s?\d|\b\d[\d,.]*\s?(USD|INR|rupees|dollars)\b/gi
      ) ?? []
    ).length;
  }

  for (const { text, line, raw } of bodyLines) {
    if (!raw.trim()) continue;
    const devLink = DEV_LINK.exec(text);
    if (devLink) {
      block(line, `Links to a dev or local address (${devLink[0]}).`);
    }
    if (/^#\s/.test(text)) {
      block(line, 'Heading level 1 in the body: the title is the only h1.');
    }
    if (/!\[\s*\]\(/.test(text)) {
      block(line, 'Image with no alt text: describe what it shows.');
    }
    for (const match of text.matchAll(/\b([a-z0-9-]+)\.levuche\.page\b/gi)) {
      const handle = match[1].toLowerCase();
      if (!['yourname', 'your-name', 'www'].includes(handle)) {
        warn(
          line,
          `"${match[0]}" is a real page address: use yourname.levuche.page unless the owner said yes.`
        );
      }
    }
    if (!/^\s*</.test(text)) {
      straightQuotes += (proseOf(text).match(/["']/g) ?? []).length;
    }
  }

  const kills = [...firstLine].filter(([key]) => key.startsWith('kill:'));
  if (kills.length >= 2) {
    warn(
      kills[0][1],
      `Stock words: ${kills
        .map(([key, line]) => `"${key.slice(5)}" (line ${line})`)
        .join(', ')}. One is fine; together they read as machine-written.`
    );
  }
  const hedges = [...firstLine].filter(([key]) => key.startsWith('hedge:'));
  if (hedges.length > 0) {
    warn(
      hedges[0][1],
      `Hedges: ${hedges
        .map(([key, line]) => `"${key.slice(6)}" (line ${line})`)
        .join(', ')}. Say it or cut it.`
    );
  }
  if (straightQuotes > 0) {
    warn(
      0,
      `${straightQuotes} straight quote marks in the body: use curly ones (‘ ’ “ ”).`
    );
  }

  /* Blocks: sentences, paragraphs, rhythm --------------------------- */

  const parts = blocksOf(bodyLines);
  const fieldParts = fieldLines.map(({ text, line }) => ({
    kind: 'field',
    text,
    line,
  }));
  let lengths = [];
  const checkRhythm = () => {
    for (let i = 0; i + 3 < lengths.length;) {
      let j = i;
      let low = lengths[i].words;
      let high = low;
      while (j + 1 < lengths.length) {
        const next = lengths[j + 1].words;
        if (Math.max(high, next) - Math.min(low, next) > 4) break;
        low = Math.min(low, next);
        high = Math.max(high, next);
        j += 1;
      }
      if (j - i + 1 >= 4) {
        warn(
          lengths[i].line,
          `${j - i + 1} sentences in a row of about the same length: vary them.`
        );
        i = j + 1;
      } else {
        i += 1;
      }
    }
    lengths = [];
  };

  let bodyWords = 0;
  let plain = { words: 0, line: 0, told: false };
  for (const part of [...fieldParts, ...parts]) {
    const prose = proseOf(part.text);
    if (part.kind !== 'field') bodyWords += wordsOf(prose).length;
    if (part.kind === 'para' && !/^!\[/.test(part.text.trim())) {
      if (plain.words === 0) plain.line = part.line;
      plain.words += wordsOf(prose).length;
      if (plain.words > 300 && !plain.told) {
        warn(
          plain.line,
          'Over 300 words with nothing to look at: add a heading, list, picture or example.'
        );
        plain.told = true;
      }
    } else if (part.kind !== 'field') {
      plain = { words: 0, line: 0, told: false };
    }
    if (part.kind === 'para') {
      const words = wordsOf(prose).length;
      if (words > 100) {
        warn(part.line, `Paragraph of ${words} words: split it.`);
      }
    }
    for (const sentence of sentencesOf(prose)) {
      if (part.kind === 'para') {
        lengths.push({ words: wordsOf(sentence).length, line: part.line });
      }
      if (SELLING.test(sentence) && SOON.test(sentence)) {
        block(
          part.line,
          `Says selling is coming soon, but it is live: "${sentence.slice(0, 90)}".`
        );
      }
      if (
        SEARCH_PROMISE.some((claim) => claim.test(sentence)) &&
        !NEGATION.test(sentence) &&
        !/\b(nobody|no one)\b/i.test(sentence)
      ) {
        block(
          part.line,
          `Promises a place in search: an own domain doesn't rank higher, and Google decides what it lists. "${sentence.slice(0, 90)}".`
        );
      }
      if (
        PERCENT.test(sentence) &&
        FEE_WORD.test(sentence) &&
        LEVUCHE_SUBJECT.test(sentence) &&
        !LEVUCHE_FEE.test(sentence)
      ) {
        block(
          part.line,
          `Levuche's fee as the wrong number: it is 5% of each sale, never more than $149 a year from one page, plus Stripe's card fee. "${sentence.slice(0, 90)}".`
        );
      }
    }
    if (part.kind !== 'para') checkRhythm();
  }
  checkRhythm();

  if (bodyWords < 500) {
    warn(
      0,
      `${bodyWords} word${bodyWords === 1 ? '' : 's'}: a post under 500 rarely answers the question fully.`
    );
  }
  if (prices > 0) {
    const linksPricing =
      /\]\((https:\/\/(www\.)?levuche\.com)?\/pricing\b/.test(body);
    warn(
      0,
      `${prices} price${prices === 1 ? '' : 's'}: check each against /pricing${
        linksPricing ? '' : ' and link it'
      }.`
    );
  }

  /* Headings and questions ------------------------------------------ */

  const headings = parts.filter((part) => part.kind === 'heading');
  if (headings.filter((h) => h.level === 2).length < 2) {
    warn(0, 'Fewer than 2 h2 headings: give readers and search a structure.');
  }
  for (const heading of headings) {
    const text = proseOf(heading.text)
      .replace(/[?:.!]+$/, '')
      .trim();
    if (
      heading.level === 2 &&
      !FAQ_HEADING.test(`## ${heading.text}`) &&
      (LABEL_HEADING.test(text) || wordsOf(text).length === 1)
    ) {
      warn(
        heading.line,
        `Heading "${text}" is a label: make it a promise or the question the section answers.`
      );
    }
  }

  const opening = parts.find((part) => part.kind === 'para');
  if (!opening || (headings[0] && headings[0].line < opening.line)) {
    warn(
      0,
      'The post starts with a heading: open with a line or two that answers the title and gives a reason to read on.'
    );
  } else {
    const openingProse = proseOf(opening.text);
    const first = sentencesOf(openingProse)[0] ?? '';
    if (WARM_UP.test(first)) {
      warn(
        opening.line,
        'Warm-up opening: start with the answer, the problem or a surprising fact.'
      );
    } else if (wordsOf(first).length > 30) {
      warn(
        opening.line,
        `Opening sentence of ${wordsOf(first).length} words: make the first line short enough to read at a glance.`
      );
    }
    const key = (text) =>
      new Set(
        (text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? []).filter(
          (word) => word.length > 3
        )
      );
    const said = key(description);
    const openingWords = [...key(openingProse)];
    const repeated = openingWords.filter((word) => said.has(word)).length;
    if (openingWords.length >= 8 && repeated / openingWords.length > 0.7) {
      warn(
        opening.line,
        'The opening repeats the In short box: give the reason it matters or the step people miss instead.'
      );
    }
  }
  if (CLICKBAIT.test(`${title} ${seoTitle}`)) {
    warn(
      lineOf('title'),
      'Title reads as clickbait: promise exactly what the post gives.'
    );
  }
  if (bodyWords > 600 && !/!\[[^\]]*\]\(/.test(body)) {
    warn(
      0,
      'No picture in the post: show the step or the result with a screenshot.'
    );
  }

  let level = 1;
  for (const heading of headings) {
    if (heading.level > level + 1) {
      warn(
        heading.line,
        `Heading jumps from h${level} to h${heading.level}: don't skip a level.`
      );
    }
    level = heading.level;
  }

  const questions = [];
  let inFaq = false;
  let current = null;
  for (const part of parts) {
    if (part.kind === 'heading' && part.level <= 2) {
      inFaq = FAQ_HEADING.test(`## ${part.text}`) && part.level === 2;
      current = null;
      continue;
    }
    if (!inFaq) continue;
    if (part.kind === 'heading' && part.level === 3) {
      current = { line: part.line, words: 0 };
      questions.push(current);
      continue;
    }
    if (current) current.words += wordsOf(proseOf(part.text)).length;
  }
  if (questions.length < 3 || questions.length > 8) {
    warn(
      0,
      `${questions.length} questions in the FAQ: 3 to 8, as "## Frequently asked questions" with "### " questions.`
    );
  }
  for (const question of questions) {
    if (question.words > 80) {
      warn(
        question.line,
        `Answer of ${question.words} words: keep FAQ answers to 2 or 3 sentences.`
      );
    }
  }

  /* Links ------------------------------------------------------------ */

  const links = bodyLines.flatMap(({ text, line }) =>
    [...text.matchAll(/\]\(([^)\s]+)/g)].map((match) => ({
      url: match[1],
      line,
    }))
  );
  const internal = links.filter(({ url }) =>
    /^(\/(?!\/)|https:\/\/(www\.)?levuche\.com\b)/.test(url)
  );
  if (internal.length < 2) {
    warn(0, `${internal.length} internal links: link 2 to 4 related pages.`);
  }
  const firstThird = offset + Math.ceil(bodyLines.length / 3);
  const hub = internal.find(
    ({ url, line }) =>
      line <= firstThird &&
      /^(https:\/\/(www\.)?levuche\.com)?\/(blog|docs)\b/.test(url)
  );
  if (!hub) {
    warn(0, 'No link to /blog or /docs in the first third of the post.');
  }
  const lastThird = offset + Math.floor((bodyLines.length * 2) / 3);
  if (internal.length > 0 && !internal.some(({ line }) => line > lastThird)) {
    warn(
      0,
      'No link in the last third: point readers to the next thing to read or do.'
    );
  }
  const appLinks = links.filter(({ url }) => /app\.levuche\.com/.test(url));
  if (appLinks.length > 2) {
    warn(
      appLinks[2].line,
      `${appLinks.length} links to the app: the page already has a sign-up button.`
    );
  }

  /* Keyword, comparison fairness ------------------------------------ */

  const primary = keywords[0];
  if (!primary) {
    warn(lineOf('keywords'), 'No keywords: put the main search phrase first.');
  } else {
    if (!mentions(`${title} ${seoTitle}`, primary)) {
      warn(lineOf('title'), `Title doesn't use the main keyword "${primary}".`);
    }
    const opening = wordsOf(
      bodyLines.map(({ text }) => proseOf(text)).join(' ')
    )
      .slice(0, 100)
      .join(' ');
    if (!mentions(`${description} ${opening}`, primary)) {
      warn(
        lineOf('description'),
        `The short answer and first 100 words don't use "${primary}".`
      );
    }
  }

  if (folder === 'compare') {
    const prose = bodyLines.map(({ text }) => proseOf(text)).join('\n');
    if (!FAIRNESS.some((pattern) => pattern.test(prose))) {
      block(
        0,
        'A comparison with no fair word for the other option: say when it is the better choice.'
      );
    }
  }

  const byLine = (a, b) => a.line - b.line;
  return { blocks: blocks.sort(byLine), warnings: warnings.sort(byLine) };
}

/* ------------------------------------------------------------------ */
/* Running it                                                          */
/* ------------------------------------------------------------------ */

function format(file, { blocks, warnings }) {
  const at = (line) => (line ? `${file}:${line}` : file);
  return [
    ...blocks.map(({ line, message }) => `block  ${at(line)}  ${message}`),
    ...warnings.map(({ line, message }) => `warn   ${at(line)}  ${message}`),
  ];
}

function runHook(input) {
  try {
    const event = JSON.parse(input);
    const path = event?.tool_input?.file_path ?? event?.tool_response?.filePath;
    if (typeof path !== 'string' || !DRAFT_PATH.test(path)) return 0;
    const file = resolve(event.cwd ?? process.cwd(), path);
    if (!existsSync(file)) return 0;
    const result = lintPost(readFileSync(file, 'utf8'));
    const name = relative(process.cwd(), file) || file;
    if (result.blocks.length > 0) {
      process.stderr.write(
        `Blog lint: ${result.blocks.length} to fix in ${name} (docs/BLOG.md).\n${format(name, result).join('\n')}\n`
      );
      return 2;
    }
    if (result.warnings.length > 0) {
      process.stdout.write(
        JSON.stringify({
          hookSpecificOutput: {
            hookEventName: 'PostToolUse',
            additionalContext: `Blog lint: nothing to fix in ${name}; ${result.warnings.length} to look at.\n${format(name, result).join('\n')}`,
          },
        })
      );
    }
    return 0;
  } catch {
    return 0;
  }
}

function runCli(args) {
  const draftsDir = fileURLToPath(new URL('../.blog-drafts/', import.meta.url));
  const files =
    args.length > 0
      ? args
      : existsSync(draftsDir)
        ? readdirSync(draftsDir)
            .filter((name) => name.endsWith('.md'))
            .sort()
            .map((name) => join(draftsDir, name))
        : [];
  if (files.length === 0) {
    console.log('No drafts in .blog-drafts/. Nothing to check.');
    return 0;
  }
  let blockCount = 0;
  let warnCount = 0;
  for (const file of files) {
    const result = lintPost(readFileSync(file, 'utf8'));
    blockCount += result.blocks.length;
    warnCount += result.warnings.length;
    const lines = format(relative(process.cwd(), file) || file, result);
    if (lines.length > 0) console.log(lines.join('\n'));
  }
  console.log(
    `\n${files.length} draft${files.length === 1 ? '' : 's'}: ${blockCount} to fix, ${warnCount} to look at.`
  );
  return blockCount > 0 ? 1 : 0;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  const args = process.argv.slice(2);
  if (args.includes('--hook')) {
    let input = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => (input += chunk));
    process.stdin.on('end', () => process.exit(runHook(input)));
  } else {
    process.exit(runCli(args));
  }
}
