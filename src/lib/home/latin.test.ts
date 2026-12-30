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
    ['தமிழ்', 'thamil'],
    ['முருகன் ஸ்டோர்ஸ்', 'murugan-stors'],
    ['அம்மா மெஸ்', 'amma-mes'],
    ['பச்சை தங்கம்', 'pachai-thangam'],
    ['மாலை டீக்கடை', 'malai-tikkadai'],
    ['মায়ের রান্না', 'mayer-ranna'],
    ['উৎসব', 'utsab'],
    ['ভোরের যোগ', 'bhorer-yog'],
    ['ॲप कॅफे', 'ap-kaphe'],
    ['ಕನ್ನಡ', 'kannada'],
    ['ਪੰਜਾਬੀ', 'panjabi'],
  ])
    assert.equal(handleFor(name), address, name);
});

test('other names are left as they are', () => {
  for (const name of ['Asha Yoga', 'Café Olé', '東京', '', '24x7'])
    assert.equal(inLatin(name).normalize('NFC'), name);
  assert.equal(handleFor('Asha आशा 24'), 'asha-asha-24');
});
