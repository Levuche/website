import assert from 'node:assert/strict';
import { test } from 'node:test';
import { handleFor } from './demo.ts';
import { inLatin } from './latin.ts';

test('a name in an Indian script makes an address people can read', () => {
  for (const [name, address] of [
    ['आशा योग', 'asha-yog'],
    ['कमला बेकरी', 'kamla-bekri'],
    ['गुप्ता किराना स्टोर', 'gupta-kirana-stor'],
    ['मेहता मैथ्स', 'mehta-maiths'],
    ['પટેલ કરિયાણા', 'patel-kariyana'],
    ['નૂરની મહેંદી', 'nurni-mahendi'],
    ['தமிழ்', 'tamil'],
    ['ಕನ್ನಡ', 'kannad'],
    ['ਪੰਜਾਬੀ', 'panjabi'],
  ])
    assert.equal(handleFor(name), address, name);
});

test('other names are left as they are', () => {
  for (const name of ['Asha Yoga', 'Café Olé', '東京', '', '24x7'])
    assert.equal(inLatin(name).normalize('NFC'), name);
  assert.equal(handleFor('Asha आशा 24'), 'asha-asha-24');
});
