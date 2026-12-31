import type { NextConfig } from 'next';
import { initOpenNextCloudflareForDev } from '@opennextjs/cloudflare';
import { TAG_SCRIPT_ORIGINS } from '@buildbase/sdk/tracking';
import {
  MARKDOWN_ACCEPT,
  MARKDOWN_PAGES,
  discoveryLinkHeader,
} from './src/lib/agent-discovery';
import { CRISP_CONNECT_ORIGINS, CRISP_SCRIPT_ORIGIN } from './src/lib/crisp';
import {
  NEW_RELIC_CONNECT_ORIGINS,
  NEW_RELIC_SCRIPT_ORIGIN,
} from './src/lib/new-relic';
import { appUrl } from './src/lib/site';

/** Only the production host is indexed; previews and staging send noindex. */
const isIndexable =
  (process.env.NEXT_PUBLIC_SITE_URL?.trim() || 'https://levuche.com').replace(
    /\/+$/,
    ''
  ) === 'https://levuche.com';

/** The Buildbase API, which the browser calls for sign-in, buying and analytics. */
const buildbaseApi = new URL(
  process.env.NEXT_PUBLIC_BUILDBASE_SERVER_URL?.trim() ||
    'https://api.console.buildbase.app'
).origin;

/**
 * The hosts the tags from Buildbase's Tracking & tags load from and report
 * to (Buildbase's "Providers" doc). The script hosts come from the SDK, so
 * they follow the providers it supports. The others are the hosts Buildbase
 * measured for Google (GA4, Tag Manager, Google Ads), Meta and X; any other
 * pixel's reporting host shows as refused in the browser console on the dev
 * site, where the policy is report-only, and gets added here.
 */
const tagScriptHosts = [
  ...TAG_SCRIPT_ORIGINS,
  'https://googleads.g.doubleclick.net',
  // Microsoft Clarity, which the SDK's list misses (#125).
  'https://scripts.clarity.ms',
];
const tagConnectHosts = [
  'https://ad.doubleclick.net',
  'https://*.google-analytics.com',
  'https://*.analytics.google.com',
  'https://www.google.com',
  'https://*.clarity.ms',
  // Ahrefs Web Analytics, whose script posts page views back to its own host.
  'https://analytics.ahrefs.com',
  // Meta's pixel reports here as an image, which img-src already allows; a
  // send by beacon or fetch needs connect-src too.
  'https://www.facebook.com',
];

/**
 * Cloudflare Web Analytics, which Cloudflare adds to the levuche.com zone's
 * pages itself (the site has no code for it): the beacon script, and the host
 * it sends page views to. The app allows the same two hosts.
 */
const cloudflareAnalytics = {
  script: 'https://static.cloudflareinsights.com',
  connect: 'https://cloudflareinsights.com',
};

/**
 * New Relic Browser (src/lib/new-relic.ts): where its agent loads from and
 * the hosts it reports errors and timings to, in either account region.
 */
const newRelic = {
  script: NEW_RELIC_SCRIPT_ORIGIN,
  connect: NEW_RELIC_CONNECT_ORIGINS.join(' '),
};

/**
 * Crisp live chat (src/lib/crisp.ts), loaded when someone opens it: its
 * script, stylesheet and fonts come from one host, and it talks over https
 * and a websocket.
 */
const crisp = {
  script: CRISP_SCRIPT_ORIGIN,
  connect: CRISP_CONNECT_ORIGINS.join(' '),
};

/**
 * The Content-Security-Policy: only the hosts the site needs. Next.js and
 * next-themes put small scripts and styles inline, so those stay allowed.
 * Blog and docs images come from Buildbase Content, and tracking pixels are
 * images too, so any https image is allowed. Sign-in and Stripe Checkout are
 * full-page redirects and need no entry.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline' ${cloudflareAnalytics.script} ${newRelic.script} ${crisp.script} ${tagScriptHosts.join(' ')}`,
  `style-src 'self' 'unsafe-inline' ${crisp.script}`,
  "img-src 'self' data: blob: https:",
  `font-src 'self' data: ${crisp.script}`,
  `connect-src 'self' ${buildbaseApi} ${cloudflareAnalytics.connect} ${newRelic.connect} ${crisp.connect} ${tagConnectHosts.join(' ')}`,
  "frame-src 'self'",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // Where browsers report what the policy blocks (src/app/api/csp-report).
  // report-to is the current way; report-uri is for browsers without it.
  'report-uri /api/csp-report',
  'report-to csp',
].join('; ');

/**
 * Sent on every response. The dev site, previews and `next dev` send the
 * policy as report-only, so a host it misses shows in the browser console
 * instead of breaking the page; a levuche.com build enforces it.
 */
const enforceCsp = isIndexable && process.env.NODE_ENV === 'production';
const securityHeaders = [
  {
    key: enforceCsp
      ? 'Content-Security-Policy'
      : 'Content-Security-Policy-Report-Only',
    value: contentSecurityPolicy,
  },
  // The `csp` endpoint the policy's report-to names.
  { key: 'Reporting-Endpoints', value: 'csp="/api/csp-report"' },
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=63072000; includeSubDomains',
  },
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'DENY' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  {
    key: 'Permissions-Policy',
    value:
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()',
  },
];

/**
 * Sent with every page so agents find what's there without guessing paths
 * (#173): llms.txt, the sitemap, llms-full.txt, the API catalog and the
 * app's MCP server card (src/lib/agent-discovery.ts). The Markdown twins
 * (*.md) leave it out: they point at their page instead.
 */
const discoveryLink = discoveryLinkHeader({ appUrl, indexable: isIndexable });

/**
 * Docs and section pages, which have Markdown twins too (#208): any doc or
 * folder under /docs (not search or the feedback thanks page, nor a twin's
 * own .md address), and any section under /components.
 */
const DOC_PAGES =
  '/docs/:path((?!search(?:/|$)|feedback(?:/|$))(?!.*\\.md$).+)';
const SECTION_PAGES = '/components/:id([a-z0-9-]+)';

/** Guessed legal addresses and the page each one means (see redirects). */
const GUESSED_LEGAL_ADDRESSES: readonly (readonly [string, string])[] = [
  ['/refund-policy', '/refunds'],
  ['/refund', '/refunds'],
  ['/privacy-policy', '/privacy'],
  ['/cookie-policy', '/cookies'],
  ['/terms-of-service', '/terms'],
  ['/terms-and-conditions', '/terms'],
];

const nextConfig: NextConfig = {
  // No `x-powered-by: Next.js` header.
  poweredByHeader: false,
  // Browser source maps only for New Relic (#127): the deploy job sends them
  // and deletes them before deploying (scripts/new-relic-sourcemaps.mjs).
  productionBrowserSourceMaps: Boolean(
    process.env.NEW_RELIC_USER_API_KEY?.trim()
  ),
  // Both packages ship TypeScript source (github.com/Levuche/ui and
  // github.com/Levuche/kit).
  transpilePackages: ['@levuche/ui', '@levuche/kit'],
  // Legal pages that were replaced keep their old address working. The
  // `pack-terms` doc read as if Levuche set the terms of creators' sales;
  // the creator is the seller, so buyers now read Buying from a creator.
  async redirects() {
    return [
      {
        source: '/pack-terms',
        destination: '/buying-from-a-creator',
        permanent: true,
      },
      // The layouts are listed on /examples; each has its own page.
      {
        source: '/examples/layouts',
        destination: '/examples#layouts',
        permanent: false,
      },
      // Addresses people guess for the legal pages (17 Dec 2026: someone
      // typed /refund-policy and got a 404; the Refund policy is /refunds).
      // The menus link the real addresses; these only catch the guesses.
      ...GUESSED_LEGAL_ADDRESSES.map(([source, destination]) => ({
        source,
        destination,
        permanent: true,
      })),
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: isIndexable
          ? securityHeaders
          : [
              ...securityHeaders,
              { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
            ],
      },
      // Not on a Markdown twin, asked for by .md or by Accept: the twin
      // sends its own Link with rel="canonical" (src/lib/page-markdown.ts),
      // and a header set here would replace it.
      {
        source: '/:path((?!.*\\.md$).*)',
        missing: [
          { type: 'header' as const, key: 'accept', value: MARKDOWN_ACCEPT },
        ],
        headers: [{ key: 'Link', value: discoveryLink }],
      },
      // A page with a Markdown twin answers by the Accept header, so caches
      // keep the HTML and the Markdown apart.
      ...[
        ...MARKDOWN_PAGES.map(({ page }) => page),
        DOC_PAGES,
        SECTION_PAGES,
      ].map((source) => ({
        source,
        headers: [{ key: 'Vary', value: 'Accept' }],
      })),
    ];
  },
  // An agent asking for one of these pages as Markdown (an Accept header
  // naming text/markdown) gets its twin, such as /pricing.md; browsers
  // still get HTML (src/lib/agent-discovery.ts, src/lib/page-markdown.ts).
  // Before the pages themselves, or the page would answer first.
  async rewrites() {
    return {
      beforeFiles: [
        ...[
          ...MARKDOWN_PAGES.map(({ page, twin }) => ({
            source: page,
            destination: twin,
          })),
          // Docs and section pages (#208), served by src/app/markdown.
          { source: DOC_PAGES, destination: '/markdown/docs/:path' },
          { source: SECTION_PAGES, destination: '/markdown/components/:id' },
        ].map((rewrite) => ({
          ...rewrite,
          has: [
            { type: 'header' as const, key: 'accept', value: MARKDOWN_ACCEPT },
          ],
        })),
        // Each doc's and section's twin at its own address too, such as
        // /docs/guides/editing.md and /components/creator-header.md.
        { source: '/docs/:path(.+)\\.md', destination: '/markdown/docs/:path' },
        {
          source: '/components/:id([a-z0-9-]+)\\.md',
          destination: '/markdown/components/:id',
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;

// Gives `next dev` the Cloudflare bindings from wrangler.jsonc. Only the ones
// that run on this computer: Workers AI (/start's photo reader) has no local
// copy, and asking for it would need a Cloudflare token for every build.
initOpenNextCloudflareForDev({ remoteBindings: false });
