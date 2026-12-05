// Checks what AI agents find on a running copy of levuche.com, from the
// report of the SDK's readiness check:
//
//   npx @buildbase/sdk agent-ready check <base URL> --json > agent-ready.json
//   node scripts/check-agent-ready.mjs agent-ready.json
//
// Fails when a scored check fails, except the ones listed in
// EXPECTED_FAILURES: those look for documents that belong to the app, where
// the MCP server is, or for things this site doesn't offer. CI runs it on
// the levuche.com build (.github/workflows/ci.yml, Search indexing).

import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/**
 * Scored checks levuche.com fails on purpose, and why. When one of these
 * starts to pass, the script says so: take it off the list then.
 */
export const EXPECTED_FAILURES = {
  oauthDiscovery:
    'agents sign in at the app, next to its MCP server, so its sign-in metadata is there',
  oauthProtectedResource:
    'the MCP server is in the app, so its protected-resource metadata is there',
  authMd: 'how an agent signs in is described by the app, where it signs in',
  mcpServerCard:
    'the server card is the app’s, at /mcp/server-card; the Link header and the catalogs point to it',
  agentSkills: 'the site publishes no Agent Skills',
  webMcp: 'the site registers no WebMCP tools, and this check needs a browser',
};

/**
 * The report's scored checks, split into failures, expected failures and
 * expected failures that now pass. Throws when it isn't a report.
 */
export function review(report) {
  const scored = report?.score?.scoredKeys;
  if (!Array.isArray(scored) || scored.length === 0) {
    throw new Error('Not an agent-ready report: it lists no scored checks.');
  }
  const checks = new Map();
  for (const group of Object.values(report.checks ?? {})) {
    for (const [key, check] of Object.entries(group ?? {})) {
      checks.set(key, check);
    }
  }
  const result = (key) => ({
    key,
    status: checks.get(key)?.status ?? 'missing',
    message: checks.get(key)?.message ?? 'no result',
  });
  const failing = scored.filter((key) => checks.get(key)?.status !== 'pass');
  return {
    level: report.level,
    levelName: report.levelName,
    passed: report.score.passed,
    total: report.score.total,
    failures: failing.filter((key) => !(key in EXPECTED_FAILURES)).map(result),
    expected: failing
      .filter((key) => key in EXPECTED_FAILURES)
      .map((key) => ({ ...result(key), why: EXPECTED_FAILURES[key] })),
    nowPassing: scored
      .filter((key) => key in EXPECTED_FAILURES && !failing.includes(key))
      .map(result),
  };
}

function main(file) {
  if (!file) {
    console.error('Usage: node scripts/check-agent-ready.mjs <report.json>');
    return 2;
  }
  let outcome;
  try {
    outcome = review(JSON.parse(readFileSync(file, 'utf8')));
  } catch (error) {
    console.error(
      `Could not read the agent-ready report in ${file}: ${error.message}`
    );
    return 1;
  }
  const { level, levelName, passed, total } = outcome;
  console.log(`Level ${level}: ${levelName}, ${passed} of ${total} pass.`);
  for (const { key, message } of outcome.failures) {
    console.log(`FAIL ${key}: ${message}`);
  }
  for (const { key, why } of outcome.expected) {
    console.log(`skip ${key}: ${why}`);
  }
  for (const { key } of outcome.nowPassing) {
    console.log(
      `note ${key} passes now: take it off EXPECTED_FAILURES in scripts/check-agent-ready.mjs`
    );
  }
  if (outcome.failures.length) {
    console.error(`\n${outcome.failures.length} check(s) failed.`);
    return 1;
  }
  console.log('\nEvery check levuche.com can pass passes.');
  return 0;
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  process.exit(main(process.argv[2]));
}
