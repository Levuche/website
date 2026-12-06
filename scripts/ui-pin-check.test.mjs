import assert from 'node:assert/strict';
import { test } from 'node:test';
import { comparePins, pinTag, uiPin } from './ui-pin-check.mjs';

test('reads the pin and its tag', () => {
  const pin = uiPin({
    dependencies: { '@levuche/ui': 'github:Levuche/ui#v0.13.0' },
  });
  assert.equal(pin, 'github:Levuche/ui#v0.13.0');
  assert.equal(pinTag(pin), 'v0.13.0');
  assert.equal(uiPin({}), null);
});

test('the same tag passes, another fails', () => {
  const a = 'github:Levuche/ui#v0.13.0';
  assert.equal(comparePins(a, a).ok, true);
  const different = comparePins(a, 'github:Levuche/ui#v0.14.0');
  assert.equal(different.ok, false);
  assert.match(different.line, /v0\.13\.0.*v0\.14\.0/);
  assert.equal(comparePins(null, a).ok, false);
});
