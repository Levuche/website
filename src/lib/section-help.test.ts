import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  helpSectionId,
  SECTION_HELP_FALLBACK,
  sectionHelpPath,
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
