import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  helpSectionId,
  isSharedHelpDescription,
  SECTION_HELP_FALLBACK,
  sectionHelpPath,
  sectionHelpTitle,
} from './section-help.ts';

test('sectionHelpPath puts the help in the components docs folder', () => {
  assert.equal(sectionHelpPath('link-list'), '/docs/components/link-list');
});

test('helpSectionId reads the section id from a help page path only', () => {
  assert.equal(helpSectionId('components/link-list'), 'link-list');
  assert.equal(helpSectionId('/components/qr-code/'), 'qr-code');
  assert.equal(helpSectionId('components'), null);
  assert.equal(helpSectionId('guides/editing'), null);
  assert.equal(helpSectionId('components/link-list/more'), null);
  assert.equal(helpSectionId('components/Link List'), null);
});

test('an unpublished section help falls back to the editing guide (#505)', () => {
  assert.equal(SECTION_HELP_FALLBACK, '/docs/guides/editing');
  assert.equal(
    helpSectionId(SECTION_HELP_FALLBACK.replace('/docs/', '')),
    null
  );
});

test('a bare SEO title gives way to one that says what the page is (#340)', () => {
  const own = 'How to add the Map section to your link in bio';
  assert.equal(sectionHelpTitle('Map', 'Map', 'Map'), own);
  assert.equal(sectionHelpTitle(' map ', 'Map', 'Your map'), own);
  assert.equal(sectionHelpTitle('Your map', 'Map', 'Your map'), own);
  assert.equal(sectionHelpTitle(undefined, 'Map', 'Map'), own);
  assert.equal(
    sectionHelpTitle('Show your shop on a map', 'Map', 'Map'),
    'Show your shop on a map'
  );
});

test('only the sentence every section shares counts as shared', () => {
  const rest =
    'on phones and computers, fixes for common problems, and answers to common questions.';
  assert.ok(
    isSharedHelpDescription(`Ways to set up Map, how it looks ${rest}`)
  );
  assert.ok(
    isSharedHelpDescription(
      `Ways to set up your Social icons, how they look ${rest}`
    )
  );
  assert.ok(!isSharedHelpDescription('Show visitors where to find your shop.'));
  assert.ok(!isSharedHelpDescription(''));
});
