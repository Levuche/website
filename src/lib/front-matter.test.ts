// The front matter reader shared by legal docs and help docs
// (src/lib/front-matter.ts, #204). Run with `npm run test:unit`.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  byOrder,
  docMeta,
  readFrontMatter,
  withoutFrontMatter,
} from './front-matter.ts';

const DOC = `---
order: 2
kind: How-to
reviewed: "2026-12-06"
owner: docs
components: [links, video]
appVersion: 3f2c9a1
---

## Add your links

Choose **Add a section**.
`;

describe('readFrontMatter', () => {
  test('reads each line and takes the block off', () => {
    const { fields, body } = readFrontMatter(DOC);
    assert.equal(fields.get('order'), '2');
    assert.equal(fields.get('reviewed'), '2026-12-06');
    assert.equal(fields.get('appversion'), '3f2c9a1');
    assert.equal(body.startsWith('\n## Add your links'), true);
  });

  test('without a block the whole text is the body', () => {
    const text = '## Hello\n\n---\n\nA rule, not front matter.';
    assert.equal(readFrontMatter(text).fields.size, 0);
    assert.equal(withoutFrontMatter(text), text);
    assert.equal(withoutFrontMatter(undefined), '');
  });

  test('a block with Windows line ends is read too', () => {
    const { fields, body } = readFrontMatter('---\r\norder: 1\r\n---\r\nText');
    assert.equal(fields.get('order'), '1');
    assert.equal(body, 'Text');
  });
});

describe('docMeta', () => {
  test('reads every help doc line', () => {
    assert.deepEqual(docMeta(readFrontMatter(DOC).fields), {
      order: 2,
      kind: 'how-to',
      reviewed: '2026-12-06',
      owner: 'docs',
      components: ['links', 'video'],
      appVersion: '3f2c9a1',
    });
  });

  test('unusable values are null, not guessed', () => {
    const meta = docMeta(
      readFrontMatter(
        '---\norder: first\nkind: story\nreviewed: 2026-02-30\ncomponents: Links, ok-id\n---\n'
      ).fields
    );
    assert.equal(meta.order, null);
    assert.equal(meta.kind, null);
    assert.equal(meta.reviewed, null);
    assert.deepEqual(meta.components, ['ok-id']);
    assert.equal(meta.owner, null);
  });

  test('no front matter means no order', () => {
    assert.equal(docMeta(readFrontMatter('Just text').fields).order, null);
  });
});

describe('byOrder', () => {
  test('by order, then title, with unordered docs last', () => {
    const docs = [
      { order: null, title: 'Zebra' },
      { order: 2, title: 'Publish' },
      { order: null, title: 'apple' },
      { order: 1, title: 'Make a page' },
      { order: 2, title: 'Edit' },
    ];
    assert.deepEqual(
      docs.sort(byOrder).map((doc) => doc.title),
      ['Make a page', 'Edit', 'Publish', 'apple', 'Zebra']
    );
  });
});
