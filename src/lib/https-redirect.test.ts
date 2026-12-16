import assert from 'node:assert/strict';
import { test } from 'node:test';
import { httpsRedirect } from './https-redirect.ts';

test('http answers with a permanent redirect to the same https address', () => {
  const response = httpsRedirect(
    new Request('http://levuche.com/affiliates?ref=abc#top')
  );
  assert.ok(response);
  assert.equal(response.status, 301);
  assert.equal(
    response.headers.get('location'),
    'https://levuche.com/affiliates?ref=abc'
  );
});

test('the home page and other hosts redirect too', () => {
  for (const [from, to] of [
    ['http://levuche.com/', 'https://levuche.com/'],
    ['http://www.levuche.com/docs', 'https://www.levuche.com/docs'],
    ['http://dev.levuche.com/pricing', 'https://dev.levuche.com/pricing'],
    ['http://levuche.com:80/blog', 'https://levuche.com/blog'],
  ]) {
    assert.equal(
      httpsRedirect(new Request(from))?.headers.get('location'),
      to,
      from
    );
  }
});

test('HEAD gets 301, other methods 308 so they keep their method', () => {
  const head = httpsRedirect(
    new Request('http://levuche.com/', { method: 'HEAD' })
  );
  assert.equal(head?.status, 301);
  const post = httpsRedirect(
    new Request('http://levuche.com/api/contact', {
      method: 'POST',
      body: '{}',
    })
  );
  assert.equal(post?.status, 308);
  assert.equal(
    post?.headers.get('location'),
    'https://levuche.com/api/contact'
  );
});

test('https and local addresses pass through', () => {
  for (const url of [
    'https://levuche.com/affiliates',
    'http://localhost:8787/',
    'http://127.0.0.1:3000/docs',
    'http://[::1]:8787/',
  ]) {
    assert.equal(httpsRedirect(new Request(url)), null, url);
  }
});
