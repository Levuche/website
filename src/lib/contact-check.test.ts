import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readContactCheck } from './contact-check.ts';

test('a form with no captcha needs no check', () => {
  assert.deepEqual(readContactCheck({ captcha: null }), { captcha: null });
  assert.deepEqual(readContactCheck({}), { captcha: null });
  assert.deepEqual(readContactCheck(null), { captcha: null });
});

test('the built-in check is pow, at the top or under data', () => {
  assert.deepEqual(readContactCheck({ captcha: { widget: 'pow' } }), {
    captcha: 'pow',
  });
  assert.deepEqual(
    readContactCheck({ data: { captcha: { widget: 'pow' } } }),
    { captcha: 'pow' }
  );
});

test('Turnstile comes with its site key', () => {
  assert.deepEqual(
    readContactCheck({
      captcha: { widget: 'turnstile', siteKey: '0x4AAAAAAAtestKey_1' },
    }),
    { captcha: 'turnstile', siteKey: '0x4AAAAAAAtestKey_1' }
  );
});

test('Turnstile without a usable site key is unsupported', () => {
  for (const siteKey of [undefined, '', 'short', 'has spaces in it', 42]) {
    assert.deepEqual(
      readContactCheck({ captcha: { widget: 'turnstile', siteKey } }),
      { captcha: 'unsupported' }
    );
  }
});

test('hCaptcha and reCAPTCHA are unsupported here', () => {
  for (const widget of ['hcaptcha', 'recaptcha', 'something-new']) {
    assert.deepEqual(
      readContactCheck({ captcha: { widget, siteKey: 'abcdefghijk' } }),
      { captcha: 'unsupported' }
    );
  }
});
