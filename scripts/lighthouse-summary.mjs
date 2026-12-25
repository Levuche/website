// Writes the Lighthouse scores of each page as a table, for the job summary,
// with the measures behind the performance score: LCP (when the largest part
// showed), CLS (how much the page moved) and TBT (how long scripts held it).
// Usage: node scripts/lighthouse-summary.mjs [.lighthouseci/reports]
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const dir = process.argv[2] || '.lighthouseci/reports';
const runs = JSON.parse(await readFile(join(dir, 'manifest.json'), 'utf8'));
const pct = (n) => (typeof n === 'number' ? Math.round(n * 100) : '–');

const measures = async (path) => {
  try {
    const { audits } = JSON.parse(await readFile(path, 'utf8'));
    return [
      'largest-contentful-paint',
      'cumulative-layout-shift',
      'total-blocking-time',
    ].map((id) => audits?.[id]?.displayValue ?? '–');
  } catch {
    return ['–', '–', '–'];
  }
};

const rows = await Promise.all(
  runs
    .filter((run) => run.isRepresentativeRun)
    .map(async ({ url, summary, jsonPath }) => {
      const cells = [
        new URL(url).pathname,
        pct(summary.performance),
        ...(await measures(jsonPath)),
        pct(summary.accessibility),
        pct(summary.seo),
        pct(summary['best-practices']),
      ];
      return `| ${cells.join(' | ')} |`;
    })
);

console.log(
  [
    '### Lighthouse (median of 3 runs, budget 90)',
    '',
    '| Page | Performance | LCP | CLS | TBT | Accessibility | SEO | Best practices |',
    '| --- | --- | --- | --- | --- | --- | --- | --- |',
    ...rows,
  ].join('\n')
);
