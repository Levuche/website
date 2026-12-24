// The pricing card's "For which page?" picker: a page already paid for is
// shown but can't be picked, and the purchase defaults to one that isn't.
// Run with `npm run test:unit`.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import type { IWorkspace } from '@buildbase/sdk';
import {
  addOnFeatures,
  choiceLabel,
  holdsAddOn,
  oncePer,
  pageChoices,
  pageToBuy,
  pageToResume,
} from './page-choice.ts';

type Page = Pick<IWorkspace, '_id' | 'name' | 'entitlement'>;

const page = (id: string, features?: Record<string, boolean>): Page => ({
  _id: id,
  name: `Page ${id}`,
  entitlement: features
    ? {
        subject: { type: 'workspace', id },
        planSlug: null,
        standing: 'none',
        features,
        limits: {},
      }
    : undefined,
});

const SITE = ['site'];

describe('addOnFeatures', () => {
  test('lists the features an add-on switches on, not its limits', () => {
    assert.deepEqual(
      addOnFeatures({
        items: [
          {
            itemSlug: 'site',
            itemKind: 'feature',
            quantityPerUnit: 1,
            mode: 'add',
          },
          {
            itemSlug: 'storage',
            itemKind: 'limit',
            quantityPerUnit: 5,
            mode: 'add',
          },
        ],
      }),
      ['site']
    );
  });

  test('an add-on with no items grants nothing', () => {
    assert.deepEqual(addOnFeatures({ items: [] }), []);
  });
});

describe('holdsAddOn', () => {
  test('a page whose entitlement has the feature on is bought', () => {
    assert.equal(holdsAddOn(page('a', { site: true }), SITE), true);
  });

  test('off, missing or not yet known is not bought', () => {
    assert.equal(holdsAddOn(page('a', { site: false }), SITE), false);
    assert.equal(holdsAddOn(page('a', {}), SITE), false);
    assert.equal(holdsAddOn(page('a'), SITE), false);
  });

  test('every feature the add-on grants must be on', () => {
    assert.equal(
      holdsAddOn(page('a', { one: true, two: false }), ['one', 'two']),
      false
    );
  });

  test('a page paid for is never sold again with several pages', () => {
    const several = ['site', 'pages'];
    // Bought at the one-page price: more pages are added in the app.
    assert.equal(
      holdsAddOn(page('a', { site: true, pages: false }), several),
      true
    );
    assert.equal(
      holdsAddOn(page('a', { site: false, pages: false }), several),
      false
    );
  });

  test('an add-on that grants no feature never reads as bought', () => {
    assert.equal(holdsAddOn(page('a', { site: true }), []), false);
  });
});

describe('oncePer', () => {
  test('one page, a site with several, or a person', () => {
    assert.equal(
      oncePer({ payerType: 'workspace', grants: SITE }),
      'once per page'
    );
    assert.equal(
      oncePer({ payerType: 'workspace', grants: ['site', 'pages'] }),
      'once per site'
    );
    assert.equal(oncePer({ payerType: 'user', grants: [] }), 'once');
  });
});

describe('pageToBuy', () => {
  const choices = pageChoices(
    [page('paid', { site: true }), page('one'), page('two', { site: false })],
    SITE
  );

  test('marks the paid page', () => {
    assert.deepEqual(
      choices.map((c) => [c.id, c.bought]),
      [
        ['paid', true],
        ['one', false],
        ['two', false],
      ]
    );
  });

  test('never starts on a paid page, even the one open in the dashboard', () => {
    assert.equal(pageToBuy(choices, null, 'paid'), 'one');
  });

  test('keeps the page open in the dashboard when it is not paid', () => {
    assert.equal(pageToBuy(choices, null, 'two'), 'two');
  });

  test('keeps the page picked, unless it is paid or gone', () => {
    assert.equal(pageToBuy(choices, 'two', 'one'), 'two');
    assert.equal(pageToBuy(choices, 'paid', 'two'), 'two');
    assert.equal(pageToBuy(choices, 'gone', null), 'one');
  });

  test('none left when every page is paid, or there is no page', () => {
    const allPaid = pageChoices(
      [page('a', { site: true }), page('b', { site: true })],
      SITE
    );
    assert.equal(pageToBuy(allPaid, null, 'a'), null);
    assert.equal(pageToBuy([], null, null), null);
  });
});

describe('pageToResume', () => {
  test('carries on for the one page left to buy for', () => {
    const one = pageChoices([page('paid', { site: true }), page('one')], SITE);
    assert.equal(pageToResume(one), 'one');
  });

  test('stops for a choice when several pages are left', () => {
    const two = pageChoices([page('one'), page('two')], SITE);
    assert.equal(pageToResume(two), null);
  });

  test('stops when every page is paid, or there is none', () => {
    const paid = pageChoices([page('a', { site: true })], SITE);
    assert.equal(pageToResume(paid), null);
    assert.equal(pageToResume([]), null);
  });
});

test('a paid page says so in the picker', () => {
  assert.equal(
    choiceLabel({ id: 'a', name: 'E2E check', bought: true }),
    'E2E check (already paid)'
  );
  assert.equal(choiceLabel({ id: 'b', name: 'Shop', bought: false }), 'Shop');
});
