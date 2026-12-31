// Lighthouse budget for pull request previews (.github/workflows/preview.yml,
// job "Lighthouse"). Fails when performance, accessibility or SEO on the
// home, pricing, blog (the index, a post), example (the gallery, a category, an example) or
// section pages (the gallery, two sections) drops below 90.
//
// PREVIEW_URL is the preview link. Never name it LHCI_ anything: Lighthouse
// CI reads variables that start so as its own settings, and LHCI_URL there
// took the place of the whole list below, so only the home page was ever
// measured (website#354). Previews sit behind Cloudflare Access, so the
// service token (if set) goes along as headers. They also send noindex and
// block crawlers on purpose, so the two audits that check for that are
// skipped: they would fail on every preview and say nothing about the page.

const base = (process.env.PREVIEW_URL || 'http://localhost:3000').replace(
  /\/+$/,
  ''
);

const extraHeaders = {};
if (process.env.CF_ACCESS_CLIENT_ID && process.env.CF_ACCESS_CLIENT_SECRET) {
  extraHeaders['CF-Access-Client-Id'] = process.env.CF_ACCESS_CLIENT_ID;
  extraHeaders['CF-Access-Client-Secret'] = process.env.CF_ACCESS_CLIENT_SECRET;
}

const atLeast90 = ['error', { minScore: 0.9 }];

module.exports = {
  ci: {
    collect: {
      url: [
        '/',
        '/pricing',
        '/blog',
        // The newest post, picked by preview.yml.
        ...(process.env.PREVIEW_POST ? [process.env.PREVIEW_POST] : []),
        '/examples',
        '/examples/food',
        '/examples/food/crumb-theory',
        '/components',
        '/components/local-time',
        '/components/link-chip',
        // What ads open.
        '/start/gu?for=tiffin',
      ].map((path) => `${base}${path}`),
      numberOfRuns: 3,
      settings: {
        chromeFlags: '--no-sandbox --headless=new',
        extraHeaders,
        skipAudits: ['is-crawlable', 'robots-txt'],
      },
    },
    assert: {
      assertions: {
        'categories:performance': atLeast90,
        'categories:accessibility': atLeast90,
        'categories:seo': atLeast90,
      },
    },
    // Reports stay on the runner: the previews are private.
    upload: { target: 'filesystem', outputDir: '.lighthouseci/reports' },
  },
};
