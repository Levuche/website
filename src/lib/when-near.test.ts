import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { NEAR, whenNear } from './when-near.ts';

/** The browser parts it uses, worked by hand. */
class Observer {
  static last: Observer;
  watching = false;
  report: (entries: { isIntersecting: boolean }[]) => void;
  options: { rootMargin: string };
  constructor(report: Observer['report'], options: Observer['options']) {
    this.report = report;
    this.options = options;
    Observer.last = this;
  }
  observe() {
    this.watching = true;
  }
  disconnect() {
    this.watching = false;
  }
}

const node = {} as Element;
const globals = globalThis as Record<string, unknown>;

beforeEach(() => {
  globals.IntersectionObserver = Observer;
  globals.window = new EventTarget();
});
afterEach(() => {
  delete globals.IntersectionObserver;
  delete globals.window;
});

test('waits until the part is near, then goes once', () => {
  let went = 0;
  whenNear(node, () => (went += 1));
  const { last } = Observer;
  // The first report always comes, near or not.
  last.report([{ isIntersecting: false }]);
  assert.equal(went, 0);
  assert.equal(last.watching, true);
  last.report([{ isIntersecting: true }]);
  assert.equal(went, 1);
  assert.equal(last.watching, false);
  window.dispatchEvent(new Event('keydown'));
  assert.equal(went, 1);
});

test('counts anything above the window as near', () => {
  whenNear(node, () => {});
  assert.equal(Observer.last.options.rootMargin, `1000000px 0px ${NEAR} 0px`);
});

test('a key press loads it before the focus can reach it', () => {
  let went = 0;
  whenNear(node, () => (went += 1));
  window.dispatchEvent(new Event('keydown'));
  window.dispatchEvent(new Event('keydown'));
  assert.equal(went, 1);
  assert.equal(Observer.last.watching, false);
});

test('stopping the watch leaves nothing behind', () => {
  let went = 0;
  const stop = whenNear(node, () => (went += 1));
  stop();
  assert.equal(Observer.last.watching, false);
  window.dispatchEvent(new Event('keydown'));
  assert.equal(went, 0);
});

test('goes at once where the browser cannot watch', () => {
  delete globals.IntersectionObserver;
  let went = 0;
  whenNear(node, () => (went += 1));
  assert.equal(went, 1);
});
