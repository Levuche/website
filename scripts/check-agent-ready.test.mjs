/**
 * Tests for scripts/check-agent-ready.mjs. Run with `npm run test:unit`.
 */
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, describe, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { EXPECTED_FAILURES, review } from './check-agent-ready.mjs';

const SCRIPT = fileURLToPath(
  new URL('./check-agent-ready.mjs', import.meta.url)
);

/** The checks in each group of the SDK's report. */
const GROUPS = {
  discoverability: ['robotsTxt', 'sitemap', 'linkHeaders', 'dnsAid'],
  contentAccessibility: ['markdownNegotiation'],
  botAccessControl: ['robotsTxtAiRules', 'contentSignals', 'webBotAuth'],
  discovery: [
    'apiCatalog',
    'oauthDiscovery',
    'oauthProtectedResource',
    'authMd',
    'mcpServerCard',
    'a2aAgentCard',
    'agentSkills',
    'webMcp',
    'ard',
  ],
};

/**
 * A report shaped like the SDK's: each check has the status `statuses`
 * gives it, or passes. Neutral checks and the A2A card aren't scored.
 */
function report(statuses = {}) {
  const status = (key) => statuses[key] ?? 'pass';
  const checks = Object.fromEntries(
    Object.entries(GROUPS).map(([group, keys]) => [
      group,
      Object.fromEntries(
        keys.map((key) => [
          key,
          { status: status(key), message: `${key} said so` },
        ])
      ),
    ])
  );
  const scoredKeys = Object.values(GROUPS)
    .flat()
    .filter((key) => key !== 'a2aAgentCard' && status(key) !== 'neutral');
  const passed = scoredKeys.filter((key) => status(key) === 'pass').length;
  return {
    url: 'http://localhost:3200',
    level: 4,
    levelName: 'Agent-Integrated',
    checks,
    score: {
      passed,
      total: scoredKeys.length,
      percent: Math.round((passed / scoredKeys.length) * 100),
      scoredKeys,
      profile: 'all',
    },
  };
}

/** levuche.com on a local build: the app's documents aren't here. */
const LEVUCHE = {
  dnsAid: 'neutral',
  webBotAuth: 'neutral',
  oauthDiscovery: 'fail',
  oauthProtectedResource: 'fail',
  authMd: 'fail',
  mcpServerCard: 'fail',
  a2aAgentCard: 'fail',
  agentSkills: 'fail',
  webMcp: 'unableToCheck',
};

const dir = mkdtempSync(join(tmpdir(), 'agent-ready-'));
after(() => rmSync(dir, { recursive: true, force: true }));

function run(value) {
  const file = join(dir, `${Math.random().toString(36).slice(2)}.json`);
  writeFileSync(
    file,
    typeof value === 'string' ? value : JSON.stringify(value)
  );
  return spawnSync(process.execPath, [SCRIPT, file], { encoding: 'utf8' });
}

describe('review', () => {
  test('levuche.com as it is: only the expected failures', () => {
    const outcome = review(report(LEVUCHE));
    assert.deepEqual(outcome.failures, []);
    assert.deepEqual(
      outcome.expected.map((check) => check.key).sort(),
      Object.keys(EXPECTED_FAILURES).sort()
    );
    assert.equal(outcome.passed, 8);
    assert.equal(outcome.total, 14);
    assert.deepEqual(outcome.nowPassing, []);
  });

  test('a failing check of the site’s own fails', () => {
    const outcome = review(
      report({ ...LEVUCHE, markdownNegotiation: 'fail', apiCatalog: 'fail' })
    );
    assert.deepEqual(
      outcome.failures.map((check) => check.key),
      ['markdownNegotiation', 'apiCatalog']
    );
    assert.equal(outcome.failures[0].message, 'markdownNegotiation said so');
  });

  test('a check that could not run counts as failing', () => {
    const outcome = review(report({ ...LEVUCHE, sitemap: 'unableToCheck' }));
    assert.deepEqual(
      outcome.failures.map((check) => check.key),
      ['sitemap']
    );
  });

  test('an expected failure that passes now is pointed out', () => {
    const outcome = review(report({ ...LEVUCHE, mcpServerCard: 'pass' }));
    assert.deepEqual(outcome.failures, []);
    assert.deepEqual(
      outcome.nowPassing.map((check) => check.key),
      ['mcpServerCard']
    );
  });

  test('something that is not a report is refused', () => {
    assert.throws(() => review({}), /no scored checks/);
    assert.throws(() => review(null), /no scored checks/);
  });
});

describe('the command', () => {
  test('passes on levuche.com as it is, and says why it skips', () => {
    const result = run(report(LEVUCHE));
    assert.equal(result.status, 0, result.stderr);
    assert.match(result.stdout, /Level 4: Agent-Integrated, 8 of 14 pass\./);
    assert.match(result.stdout, /^skip mcpServerCard: /m);
  });

  test('fails on a failing check of the site’s own', () => {
    const result = run(report({ ...LEVUCHE, contentSignals: 'fail' }));
    assert.equal(result.status, 1);
    assert.match(
      result.stdout,
      /^FAIL contentSignals: contentSignals said so$/m
    );
  });

  test('fails when the report is not JSON', () => {
    const result = run('');
    assert.equal(result.status, 1);
    assert.match(result.stderr, /Could not read the agent-ready report/);
  });

  test('needs a file', () => {
    const result = spawnSync(process.execPath, [SCRIPT], { encoding: 'utf8' });
    assert.equal(result.status, 2);
  });
});
