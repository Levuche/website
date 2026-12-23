// Reading every page of a Buildbase list (website#202).
// Run with `npm run test:unit`.
import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import {
  MAX_PAGES,
  PAGE_SIZE,
  readAllPages,
  readTogether,
  type ListPage,
} from './read-all.ts';

/** A stand-in for Buildbase: `total` entries served `size` a page. */
function server(total: number, size = PAGE_SIZE) {
  const entries = Array.from({ length: total }, (_, i) => `entry-${i + 1}`);
  const asked: number[] = [];
  const readPage = async (page: number): Promise<ListPage<string>> => {
    asked.push(page);
    const start = (page - 1) * size;
    return {
      docs: entries.slice(start, start + size),
      hasNextPage: start + size < total,
    };
  };
  return { entries, asked, readPage };
}

describe('readAllPages', () => {
  test('returns all 250 entries over 3 pages, in order', async () => {
    const { entries, asked, readPage } = server(250);
    assert.deepEqual(await readAllPages(readPage), entries);
    assert.deepEqual(asked, [1, 2, 3]);
  });

  test('stops after one page when there is no next page', async () => {
    const { entries, asked, readPage } = server(40);
    assert.deepEqual(await readAllPages(readPage), entries);
    assert.deepEqual(asked, [1]);
  });

  test('a list of exactly one page asks once', async () => {
    const { asked, readPage } = server(PAGE_SIZE);
    assert.equal((await readAllPages(readPage))?.length, PAGE_SIZE);
    assert.deepEqual(asked, [1]);
  });

  test('a failed first page gives null', async () => {
    assert.equal(await readAllPages(async () => null), null);
  });

  test('a failed later page keeps the pages already read', async () => {
    const { readPage } = server(250);
    const result = await readAllPages(async (page) =>
      page === 3 ? null : readPage(page)
    );
    assert.equal(result?.length, 200);
  });

  test('stops at the ceiling when the server always says there is more', async () => {
    let asked = 0;
    const result = await readAllPages(async () => {
      asked += 1;
      return { docs: ['same'], hasNextPage: true };
    });
    assert.equal(asked, MAX_PAGES);
    assert.equal(result?.length, MAX_PAGES);
  });

  test('stops on an empty page even if it says there is more', async () => {
    let asked = 0;
    const result = await readAllPages(async () => {
      asked += 1;
      return { docs: [], hasNextPage: true };
    });
    assert.equal(asked, 1);
    assert.deepEqual(result, []);
  });
});

describe('readTogether', () => {
  test('asks for the page while the tree is still on its way', async () => {
    const steps: string[] = [];
    let arrive: (tree: string) => void = () => {};
    const both = readTogether(
      () => {
        steps.push('tree asked');
        return new Promise<string>((resolve) => (arrive = resolve));
      },
      async () => {
        steps.push('page asked');
        return 'page';
      }
    );
    assert.deepEqual(steps, ['tree asked', 'page asked']);
    arrive('tree');
    assert.deepEqual(await both, ['tree', 'page']);
  });

  test('gives the page the same tree, read once, when it needs it', async () => {
    let reads = 0;
    const both = await readTogether(
      async () => {
        reads += 1;
        return ['a', 'b'];
      },
      async (coming) => (await coming).find((entry) => entry === 'b') ?? null
    );
    assert.deepEqual(both, [['a', 'b'], 'b']);
    assert.equal(reads, 1);
  });
});
