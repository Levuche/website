import { createHash } from 'node:crypto';
import { expect, test } from './fixtures';
import { expectNoA11yViolations } from './a11y';
import { legalPages } from '../src/lib/legal';
import { HERO_HEADLINE, HERO_PLATFORM_LINE } from '../src/lib/hero-copy';

/*
 * The marketing pages. Content comes from Buildbase where it is set up, so
 * these check the page structure, not the copy that editors change.
 */

test.describe('home page', () => {
  test('shows some real sections, with a way to see them all', async ({
    page,
  }) => {
    await page.goto('/');
    // The sections draw once they are near the screen (examples.spec.ts).
    await page.locator('#sections').scrollIntoViewIfNeeded();
    await expect(page.getByTestId('showcase-creator-header')).toBeVisible();
    await expect(
      page.getByRole('link', { name: /^See all \d+ sections$/ })
    ).toHaveAttribute('href', '/components');
  });

  test('the place line is whole in the HTML and stops on the last place', async ({
    page,
    request,
  }) => {
    // Search engines and screen readers get the whole sentence, "link in
    // bio" included; the moving words are hidden from screen readers.
    const html = await (await request.get('/')).text();
    expect(html).toContain(
      HERO_PLATFORM_LINE.replace('Your link in bio for ', '')
    );
    await page.goto('/');
    const line = page.locator('main p.lv-hero-platforms');
    expect((await line.textContent())?.startsWith(HERO_PLATFORM_LINE)).toBe(
      true
    );
    await expect(page.getByTestId('hero-platforms-moving')).toHaveAttribute(
      'aria-hidden',
      'true'
    );
    // The word keeps rotating through every place and round again, held
    // in a cell as wide as the longest word, and the pause button stops it.
    const word = page.getByTestId('word-rotate-word');
    await expect(word).toHaveText('Instagram');
    await expect(word).toHaveText('TikTok', { timeout: 4_000 });
    const sizer = await page.locator('.lv-word-rotate-sizer').boundingBox();
    const box = await word.boundingBox();
    expect(Math.abs((box?.x ?? -99) - (sizer?.x ?? 0))).toBeLessThan(1);
    await expect(word).toHaveText('YouTube', { timeout: 4_000 });
    const pause = page.getByTestId('hero-platforms-pause');
    await pause.click();
    await expect(pause).toHaveAccessibleName('Play the moving words');
    const held = await word.textContent();
    await page.waitForTimeout(3_000);
    await expect(word).toHaveText(held ?? '');
    await pause.click();
    await expect(pause).toHaveAccessibleName('Pause the moving words');
  });

  test('with reduced motion, the place line shows whole and nothing moves', async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const line = page.locator('main p.lv-hero-platforms');
    await expect(page.getByTestId('hero-platforms-moving')).toBeHidden();
    await expect(page.getByTestId('hero-platforms-pause')).toHaveCount(0);
    expect((await line.innerText()).trim()).toBe(HERO_PLATFORM_LINE);
  });

  test('shows the hero and the header, with Get started once in view', async ({
    page,
  }) => {
    const response = await page.goto('/');
    expect(response?.status()).toBe(200);
    await expect(
      page.getByRole('heading', { level: 1, name: HERO_HEADLINE })
    ).toBeVisible();
    await expect(page.getByRole('navigation', { name: 'Main' })).toBeVisible();
    await expect(
      page.getByRole('region', { name: 'Example pages with made-up creators' })
    ).toBeVisible();
    // Every "Get started" opens sign-up and lands in the dashboard. Levuche
    // is live, so there's no beta link or form.
    const getStarted = page.getByRole('link', { name: 'Get started' });
    await expect(getStarted.first()).toBeVisible();
    for (const link of await getStarted.all()) {
      await expect(link).toHaveAttribute('href', '/dashboard');
    }
    await expect(page.getByRole('link', { name: /beta/i })).toHaveCount(0);
    // Selling, downloads, forms and newsletters are live (owner, 10 Dec
    // 2026), so no part of the home page calls anything "coming soon".
    // Against real content (a preview) this also checks the home-features
    // collection in Buildbase, which the production copy once lagged.
    await expect(page.locator('main')).not.toContainText(/coming soon/i);
    // The hero's Get started is the one at the top, so the header leaves
    // its own out; the pricing card has the only other one.
    await expect(
      page
        .getByRole('navigation', { name: 'Main' })
        .getByRole('link', { name: 'Get started' })
    ).toHaveCount(0);
    await expect(getStarted).toHaveCount(2);
    // Only one h1: the creator names in the hero's phones are not headings.
    await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1);
  });

  test('the header’s Get started has no other words in its text', async ({
    page,
  }) => {
    // It keeps Dashboard's width, but says only its own words (website#356).
    await page.goto('/pricing');
    await expect(
      page
        .getByRole('navigation', { name: 'Main' })
        .getByRole('link', { name: 'Get started' })
    ).toHaveText('Get started');
  });

  test('skip link moves focus to the main content', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await skip.press('Enter');
    await expect(page.locator('#main-content')).toBeFocused();
  });

  test('has no serious accessibility problems, light and dark', async ({
    page,
  }) => {
    for (const colorScheme of ['light', 'dark'] as const) {
      await page.emulateMedia({ colorScheme });
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute(
        'data-lv',
        colorScheme
      );
      await expectNoA11yViolations(page);
    }
  });
});

test('header link opens the pricing page', async ({ page, isMobile }) => {
  test.skip(isMobile, 'Same link on phones; covered on desktop.');
  await page.goto('/');
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Pricing' })
    .click();
  await expect(page).toHaveURL(/\/pricing$/);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('/dashboard sends people on to the Levuche app', async ({ request }) => {
  const response = await request.get('/dashboard', { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers()['location']).toMatch(
    /^https:\/\/app(-dev)?\.levuche\.com\/?$/
  );
});

test('/dashboard passes an affiliate code on to the app', async ({
  request,
}) => {
  const kept = await request.get('/dashboard?ref=MAYA_1', { maxRedirects: 0 });
  expect(kept.status()).toBe(307);
  const target = new URL(kept.headers()['location']);
  expect(target.hostname).toMatch(/^app(-dev)?\.levuche\.com$/);
  expect(target.searchParams.get('ref')).toBe('MAYA_1');

  // Anything that is not an affiliate code is dropped.
  const dropped = await request.get('/dashboard?ref=%3Cx%3E', {
    maxRedirects: 0,
  });
  expect(dropped.headers()['location']).toMatch(
    /^https:\/\/app(-dev)?\.levuche\.com\/?$/
  );
});

test('/dashboard opens a new page from an example in the app', async ({
  request,
}) => {
  const response = await request.get(
    '/dashboard?example=music%2Fsitar-and-sub&ref=MAYA_1',
    { maxRedirects: 0 }
  );
  expect(response.status()).toBe(307);
  const target = new URL(response.headers()['location']);
  expect(target.hostname).toMatch(/^app(-dev)?\.levuche\.com$/);
  expect(target.pathname).toBe('/new');
  expect(target.searchParams.get('example')).toBe('music/sitar-and-sub');
  expect(target.searchParams.get('ref')).toBe('MAYA_1');

  // Anything that is not an example's address is dropped.
  const dropped = await request.get('/dashboard?example=%3Cx%3E', {
    maxRedirects: 0,
  });
  expect(dropped.headers()['location']).toMatch(
    /^https:\/\/app(-dev)?\.levuche\.com\/?$/
  );
});

test('signing out clears a cookie for this host only off levuche.com', async ({
  request,
  baseURL,
}) => {
  const response = await request.post('/api/auth/signout', {
    headers: {
      'Content-Type': 'application/json',
      Origin: new URL(baseURL!).origin,
    },
    data: {},
  });
  expect(response.status()).toBe(200);
  const cookies = response
    .headersArray()
    .filter((h) => h.name.toLowerCase() === 'set-cookie')
    .map((h) => h.value);
  expect(cookies.some((c) => /^bb-session-id[^=]*=;/.test(c))).toBe(true);
  for (const cookie of cookies) {
    expect(cookie).toMatch(/Max-Age=0/i);
    // levuche.com hosts share it; a test host keeps its own.
    const host = new URL(baseURL!).hostname;
    if (host !== 'levuche.com' && !host.endsWith('.levuche.com')) {
      expect(cookie).not.toMatch(/Domain=/i);
    }
  }
});

test('the session check prefers the shared cookie over an old per-host one', async ({
  request,
  baseURL,
}) => {
  // The cookie's name, from what signing out clears.
  const signedOut = await request.post('/api/auth/signout', {
    headers: {
      'Content-Type': 'application/json',
      Origin: new URL(baseURL!).origin,
    },
    data: {},
  });
  const cleared = signedOut
    .headersArray()
    .find(
      (h) => /^set-cookie$/i.test(h.name) && /^bb-session-id/.test(h.value)
    );
  const name = cleared!.value.split('=')[0];

  // A browser sends the older per-host cookie first, then the shared one.
  const response = await request.get('/api/auth/session', {
    headers: { Cookie: `${name}=old-per-host; ${name}=shared` },
  });
  expect(await response.json()).toEqual({ sessionId: 'shared' });

  const none = await request.get('/api/auth/session', {
    headers: { Cookie: 'other=1' },
  });
  expect(await none.json()).toEqual({ sessionId: null });
});

test('footer links lead to real pages', async ({ page, request }) => {
  await page.goto('/');
  const footer = page.getByRole('navigation', { name: 'Footer' });
  const hrefs = await footer
    .getByRole('link')
    .evaluateAll((links) => links.map((a) => a.getAttribute('href') ?? ''));
  expect(hrefs.length).toBeGreaterThan(3);
  for (const href of hrefs) {
    // Paths on this site go through `request`, which can pass the team
    // sign-in; other sites never get its token.
    const response = href.startsWith('/')
      ? await request.get(href)
      : await page.request.get(href);
    expect(response.status(), href).toBe(200);
  }
});

test('footer badge links to BuildBase with every tracking tag', async ({
  page,
}) => {
  await page.goto('/');
  const badge = page.locator('footer').getByTestId('buildbase-badge');
  await expect(badge).toBeVisible();
  await expect(badge).toHaveAttribute('target', '_blank');
  // noopener only: noreferrer would hide levuche.com from BuildBase.
  await expect(badge).toHaveAttribute('rel', 'noopener');
  const url = new URL((await badge.getAttribute('href')) ?? '');
  expect(url.origin).toBe('https://www.buildbase.app');
  expect(Object.fromEntries(url.searchParams)).toEqual({
    utm_source: 'badge',
    utm_medium: 'built-with',
    utm_campaign: 'levuche',
    utm_content: 'website-footer',
    utm_term: 'built-with-buildbase',
    utm_id: 'levuche-badge',
    utm_source_platform: 'levuche',
    utm_creative_format: 'badge',
    utm_marketing_tactic: 'referral',
    ref: 'levuche',
    via: 'levuche',
  });
});

test('an unknown address shows one header and one footer, and answers 404', async ({
  page,
}) => {
  // #165: a top-level address with no page used to draw not-found inside
  // the legal layout, with a second header, footer and the legal menu.
  const response = await page.goto('/no-such-page');
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole('heading', { level: 1, name: 'Page not found' })
  ).toBeVisible();
  await expect(page.getByRole('banner')).toHaveCount(1);
  await expect(page.getByRole('contentinfo')).toHaveCount(1);
  await expect(
    page.getByRole('navigation', { name: 'Legal and security' })
  ).toHaveCount(0);
  // It names itself and points somewhere useful (website#358).
  await expect(page).toHaveTitle(/^Page not found/);
  const places = page.getByRole('navigation', { name: 'Pages you might want' });
  await expect(places.getByRole('link')).toHaveCount(5);
  await expect(page.getByRole('searchbox')).toBeVisible();
});

test('a legal page still has the legal menu', async ({ page }) => {
  await page.goto('/terms');
  await expect(page.getByRole('banner')).toHaveCount(1);
  await expect(page.getByRole('contentinfo')).toHaveCount(1);
  await expect(
    page.getByRole('navigation', { name: 'Legal and security' })
  ).toBeVisible();
});

test('legal page renders with its own heading', async ({ page }) => {
  await page.goto('/terms');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('each contact purpose has its own address', async ({ page, request }) => {
  await page.goto('/contact');
  for (const address of [
    'support@levuche.com',
    'privacy@levuche.com',
    'security@levuche.com',
  ]) {
    await expect(
      page.locator(`a[href="mailto:${address}"]`).first()
    ).toBeVisible();
  }
  await expect(page.locator('a[href="mailto:hello@levuche.com"]')).toHaveCount(
    0
  );

  const securityTxt = await (
    await request.get('/.well-known/security.txt')
  ).text();
  expect(securityTxt).toContain('Contact: mailto:security@levuche.com');
  // A fixed date, not one a year from each request (website#360).
  expect(securityTxt).toMatch(/^Expires: \d{4}-12-01T00:00:00\.000Z$/m);

  await page.goto('/terms');
  await expect(
    page.locator('#contact + p a[href="mailto:legal@levuche.com"]')
  ).toBeVisible();
  await page.goto('/refunds');
  await expect(
    page.locator('#contact + p a[href="mailto:billing@levuche.com"]')
  ).toBeVisible();
  for (const path of ['/seller-terms', '/buying-from-a-creator']) {
    await page.goto(path);
    await expect(
      page.locator('#contact + p a[href="mailto:legal@levuche.com"]')
    ).toBeVisible();
  }
});

test('unknown address shows the not-found page', async ({ page }) => {
  const response = await page.goto('/this-page-does-not-exist');
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole('heading', { name: 'Page not found' })
  ).toBeVisible();
});

test('pages send the security headers', async ({ request }) => {
  for (const path of ['/', '/pricing', '/contact']) {
    const headers = (await request.get(path)).headers();
    // Enforced on levuche.com, report-only on the dev site and previews.
    const csp =
      headers['content-security-policy'] ??
      headers['content-security-policy-report-only'];
    expect(csp, path).toContain("default-src 'self'");
    expect(csp, path).toContain("frame-ancestors 'none'");
    expect(csp, path).toContain("object-src 'none'");
    // The hosts of the tags attached in the Buildbase console.
    expect(csp, path).toContain('https://www.googletagmanager.com');
    expect(csp, path).toContain('https://connect.facebook.net');
    // Blocked scripts and requests are reported to the site's own route.
    expect(csp, path).toContain('report-uri /api/csp-report');
    expect(csp, path).toContain('report-to csp');
    expect(headers['reporting-endpoints'], path).toBe('csp="/api/csp-report"');
    expect(headers['strict-transport-security'], path).toContain('max-age=');
    expect(headers['x-content-type-options'], path).toBe('nosniff');
    expect(headers['x-frame-options'], path).toBe('DENY');
    expect(headers['referrer-policy'], path).toBe(
      'strict-origin-when-cross-origin'
    );
    expect(headers['permissions-policy'], path).toContain('camera=()');
  }
});

// The header's Get started is a real link in the server HTML on every page,
// static ones too, so it works before the script loads; there's no spinner
// while sign-in is checked (website#366).
test.describe('header Get started before the script loads', () => {
  test.use({ javaScriptEnabled: false });
  for (const path of ['/components', '/docs', '/pricing']) {
    test(`${path} has the link`, async ({ page }) => {
      await page.goto(path);
      const action = page
        .getByRole('navigation', { name: 'Main' })
        .getByRole('link', { name: 'Get started' });
      await expect(action).toBeVisible();
      await expect(action).toHaveAttribute('href', '/dashboard');
      await expect(page.getByTestId('header-action-loading')).toHaveCount(0);
    });
  }
});

test('robots.txt and the sitemap answer', async ({ request }) => {
  const robots = await request.get('/robots.txt');
  expect(robots.status()).toBe(200);
  // levuche.com has a sitemap; the dev site and preview links block every
  // crawler and have none.
  const isPrivate = /disallow:\s*\/\s*$/im.test(await robots.text());
  expect((await request.get('/sitemap.xml')).status()).toBe(
    isPrivate ? 404 : 200
  );
});

test.describe('what AI agents find', () => {
  test('robots.txt says how crawlers may use the site', async ({ request }) => {
    const robots = await (await request.get('/robots.txt')).text();
    test.skip(
      /disallow:\s*\/\s*$/im.test(robots),
      'The dev site and previews shut every crawler out instead.'
    );
    expect(robots).toMatch(
      /^Content-Signal: search=yes, ai-input=yes, ai-train=no$/m
    );
  });

  test('pages name the documents for agents in their Link header', async ({
    request,
  }) => {
    for (const path of ['/', '/pricing', '/agents', '/blog']) {
      const link = (await request.get(path)).headers()['link'] ?? '';
      expect(link, path).toContain('</llms.txt>; rel="service-doc"');
      expect(link, path).toContain('</llms-full.txt>; rel="llms-full-txt"');
      expect(link, path).toContain(
        '</.well-known/api-catalog>; rel="api-catalog"'
      );
      expect(link, path).toMatch(
        /<https:\/\/[^>]+\/mcp\/server-card>; rel="mcp-server"/
      );
    }
  });

  test('llms.txt and llms-full.txt answer with the intro and point to each other', async ({
    request,
  }) => {
    const short = await request.get('/llms.txt');
    expect(short.status()).toBe(200);
    expect(short.headers()['cache-control']).toBe('public, max-age=600');
    expect(await short.text()).toMatch(/^# Levuche\n[\s\S]*\/llms-full\.txt/);
    const full = await request.get('/llms-full.txt');
    expect(full.status()).toBe(200);
    expect(full.headers()['cache-control']).toBe('public, max-age=600');
    const text = await full.text();
    expect(text).toMatch(/^# Levuche\n\n> /);
    expect(text).toMatch(/\/llms\.txt\./);
  });

  test('the API catalog lists the MCP server', async ({ request }) => {
    const response = await request.get('/.well-known/api-catalog');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain(
      'application/linkset+json'
    );
    const { linkset } = await response.json();
    expect(linkset).toHaveLength(1);
    expect(linkset[0].anchor).toMatch(/^https:\/\/[^/]+\/mcp$/);
  });

  test('the AI catalog lists the MCP server by its card', async ({
    request,
  }) => {
    const response = await request.get('/.well-known/ai-catalog.json');
    expect(response.status()).toBe(200);
    expect(response.headers()['content-type']).toContain(
      'application/ai-catalog+json'
    );
    const catalog = await response.json();
    expect(catalog.specVersion).toBe('1.0');
    expect(catalog.entries[0].url).toMatch(/\/mcp\/server-card$/);
    expect(catalog.entries[0].representativeQueries.length).toBeGreaterThan(0);
  });

  test('levuche.com serves a copy of the MCP server card', async ({
    request,
  }) => {
    const response = await request.get('/.well-known/mcp/server-card.json');
    expect(response.status()).toBe(200);
    const card = await response.json();
    expect(card.serverInfo.name).toBe('levuche');
    expect(card.transport.endpoint).toMatch(/^https:\/\/[^/]+\/mcp$/);
  });

  test('the Agent Skills index lists a skill whose digest matches', async ({
    request,
  }) => {
    const response = await request.get('/.well-known/agent-skills/index.json');
    expect(response.status()).toBe(200);
    const { skills } = await response.json();
    expect(skills).toHaveLength(1);
    const path = new URL(skills[0].url).pathname;
    const skill = await request.get(path);
    expect(skill.status()).toBe(200);
    const text = await skill.text();
    const hex = createHash('sha256').update(text).digest('hex');
    expect(skills[0].digest).toBe(`sha256:${hex}`);
  });

  test('pages register WebMCP tools for an agent in the browser', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const names: string[] = [];
      (window as unknown as { webMcpNames: string[] }).webMcpNames = names;
      Object.defineProperty(document, 'modelContext', {
        value: {
          registerTool: (tool: { name: string }) => {
            names.push(tool.name);
            return Promise.resolve();
          },
        },
      });
    });
    await page.goto('/pricing');
    await expect
      .poll(() =>
        page.evaluate(
          () => (window as unknown as { webMcpNames: string[] }).webMcpNames
        )
      )
      .toEqual(
        expect.arrayContaining(['get_levuche_mcp_server', 'read_levuche_page'])
      );
  });

  const twins = [
    { path: '/', twin: '/index.md' },
    { path: '/pricing', twin: '/pricing.md' },
    { path: '/agents', twin: '/agents.md' },
    { path: '/agents/tools', twin: '/agents/tools.md' },
  ];
  for (const { path, twin } of twins) {
    test(`${path} is Markdown for an agent and HTML for a browser`, async ({
      page,
      request,
    }) => {
      const response = await page.goto(path);
      expect(response?.headers()['content-type']).toContain('text/html');
      expect(response?.headers()['vary']).toMatch(/\baccept\b/i);
      const title = await page.locator('main h1').first().textContent();

      const markdown = await request.get(path, {
        headers: { Accept: 'text/markdown' },
      });
      expect(markdown.status()).toBe(200);
      expect(markdown.headers()['content-type']).toContain('text/markdown');
      expect(markdown.headers()['vary']).toMatch(/\baccept\b/i);
      const text = await markdown.text();
      // The twin starts with the page's own title.
      expect(text.split('\n')[0]).toBe(`# ${title?.trim()}`);
      // The guide and pricing show the same sections either way.
      if (path === '/agents' || path === '/pricing') {
        for (const heading of await page.locator('main h2').allTextContents())
          expect(text).toContain(`\n## ${heading.trim()}\n`);
      }

      const own = await request.get(twin);
      expect(own.status()).toBe(200);
      expect(own.headers()['content-type']).toContain('text/markdown');
    });
  }
});

test.describe('every page fits phone, tablet and desktop screens', () => {
  const widths = [
    { name: 'phone', width: 390, height: 844 },
    { name: 'tablet', width: 820, height: 1180 },
    { name: 'desktop', width: 1440, height: 900 },
  ];
  const pages = [
    '/',
    '/pricing',
    '/blog',
    '/docs',
    '/contact',
    '/terms',
    '/agents',
    '/agents/tools',
    '/components',
    '/components/creator-header',
  ];

  for (const { name, width, height } of widths) {
    test(`no page scrolls sideways at ${name} width`, async ({
      page,
      isMobile,
    }) => {
      test.skip(isMobile, 'Widths are set here; one run is enough.');
      await page.setViewportSize({ width, height });
      for (const path of pages) {
        await page.goto(path);
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth
        );
        expect(
          overflow,
          `${path} is wider than the screen`
        ).toBeLessThanOrEqual(0);
      }
    });
  }
});

test('the CSP report route takes both report shapes', async ({ request }) => {
  const older = await request.post('/api/csp-report', {
    headers: { 'Content-Type': 'application/csp-report' },
    data: JSON.stringify({
      'csp-report': {
        'document-uri': 'https://levuche.com/',
        'effective-directive': 'script-src-elem',
        'blocked-uri': 'https://example.com/tag.js',
      },
    }),
  });
  expect(older.status()).toBe(204);
  const current = await request.post('/api/csp-report', {
    headers: { 'Content-Type': 'application/reports+json' },
    data: JSON.stringify([
      {
        type: 'csp-violation',
        body: {
          documentURL: 'https://levuche.com/',
          effectiveDirective: 'connect-src',
          blockedURL: 'https://example.com/collect',
        },
      },
    ]),
  });
  expect(current.status()).toBe(204);
  const junk = await request.post('/api/csp-report', { data: 'not json' });
  expect(junk.status()).toBe(204);
});

test('each page has its own share image', async ({ page, request }) => {
  const pages = {
    '/': '/og.png',
    '/pricing': '/og/pricing.png',
    '/blog': '/og/blog.png',
    '/docs': '/og/docs.png',
    '/contact': '/og/contact.png',
    '/affiliates': '/og/affiliates.png',
    '/agents': '/og/agents.png',
    '/agents/tools': '/og/agents.png',
    '/components': '/og/components.png',
    '/components/link-list': '/og/components/link-list.png',
    '/examples': '/og/examples.png',
    '/examples/food': '/og/examples-food.png',
    '/examples/food/crumb-theory': '/og/examples/food/crumb-theory.png',
    '/examples/layouts/shop-front': '/og/examples.png',
    '/terms': '/og/terms.png',
  };
  for (const [path, image] of Object.entries(pages)) {
    await page.goto(path);
    const og = page.locator('meta[property="og:image"]').first();
    await expect(og, path).toHaveAttribute('content', new RegExp(`${image}$`));
    const twitter = page.locator('meta[name="twitter:image"]').first();
    await expect(twitter, path).toHaveAttribute(
      'content',
      new RegExp(`${image}$`)
    );
    const file = await request.get(image);
    expect(file.status(), image).toBe(200);
    expect(file.headers()['content-type'], image).toBe('image/png');
  }
});

test('every legal and trust page has a share image', async ({ request }) => {
  for (const { slug } of legalPages) {
    const file = await request.get(`/og/${slug}.png`);
    expect(file.status(), slug).toBe(200);
  }
});

test('the blog has an RSS feed, linked from every page', async ({
  page,
  request,
}) => {
  const feed = await request.get('/blog/rss.xml');
  expect(feed.status()).toBe(200);
  expect(feed.headers()['content-type']).toContain('application/rss+xml');
  const xml = await feed.text();
  expect(xml).toContain('<rss version="2.0"');
  expect(xml).toContain('<channel>');
  expect(xml).toMatch(/<link>[^<]*\/blog<\/link>/);

  for (const path of ['/', '/blog']) {
    await page.goto(path);
    await expect(
      page.locator('link[rel="alternate"][type="application/rss+xml"]'),
      path
    ).toHaveAttribute('href', /\/blog\/rss\.xml$/);
  }
  await page.goto('/blog');
  await expect(page.getByRole('link', { name: 'RSS feed' })).toHaveAttribute(
    'href',
    '/blog/rss.xml'
  );
});

test.describe('blog and docs search', () => {
  for (const [base, label] of [
    ['/blog', 'Search the blog'],
    ['/docs', 'Search the docs'],
  ] as const) {
    test(`${base}/search shows a search box and stays out of search engines`, async ({
      page,
    }) => {
      const response = await page.goto(`${base}/search`);
      expect(response?.status()).toBe(200);
      const form = page.getByRole('search');
      await expect(form).toHaveAttribute('action', `${base}/search`);
      await expect(page.getByRole('searchbox', { name: label })).toBeVisible();
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
        'content',
        /noindex/
      );
    });

    test(`${base}/search says when nothing matches`, async ({ page }) => {
      await page.goto(`${base}/search?q=zzqxnomatchzzqx`);
      await expect(page.getByRole('heading', { level: 1 })).toContainText(
        'zzqxnomatchzzqx'
      );
      await expect(page.getByRole('status')).toContainText('Nothing matched');
      await expect(page.getByRole('searchbox', { name: label })).toHaveValue(
        'zzqxnomatchzzqx'
      );
    });

    test(`${base}/search copes with an unknown tag or folder and a long query`, async ({
      request,
    }) => {
      for (const query of [
        'tag=no-such-tag',
        'in=no/such/folder&q=hello',
        `q=${'a'.repeat(500)}`,
      ]) {
        const response = await request.get(`${base}/search?${query}`);
        expect(response.status(), query).toBe(200);
      }
    });
  }

  test('a search from the box lands on the results page', async ({ page }) => {
    await page.goto('/docs/search');
    const box = page.getByRole('searchbox', { name: 'Search the docs' });
    await box.fill('levuche');
    await box.press('Enter');
    await expect(page).toHaveURL(/\/docs\/search\?q=levuche/);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(
      'levuche'
    );
  });
});

test('the header’s Menu opens the other pages on a phone', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Wide screens show every link on the row.');
  await page.goto('/pricing');
  const menu = page.getByRole('button', { name: 'Menu' });
  await menu.click();
  await expect(menu).toHaveAttribute('aria-expanded', 'true');
  const nav = page.getByRole('navigation', { name: 'Main' });
  await expect(nav.getByRole('link', { name: 'AI agents' })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Docs' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(menu).toHaveAttribute('aria-expanded', 'false');
  await expect(menu).toBeFocused();
  await menu.click();
  await nav.getByRole('link', { name: 'Components' }).click();
  await expect(page).toHaveURL(/\/components$/);
});

test('the header keeps Docs in Menu, and marks it on a docs page', async ({
  page,
  isMobile,
}) => {
  test.skip(!isMobile, 'Wide screens keep Docs in the footer only.');
  await page.goto('/docs');
  await page.getByRole('button', { name: 'Menu' }).click();
  await expect(
    page
      .getByRole('navigation', { name: 'Main' })
      .getByRole('link', { name: 'Docs', exact: true })
  ).toHaveAttribute('aria-current', 'page');
});

test('the header links AI agents and Log in, and keeps Blog and Docs in the footer', async ({
  page,
  isMobile,
}) => {
  await page.goto('/pricing');
  const nav = page.getByRole('navigation', { name: 'Main' });
  if (isMobile) {
    // Phones keep every page and Log in in Menu, so the header stays one row.
    await page.getByRole('button', { name: 'Menu' }).click();
  } else {
    // Wide screens: Blog and Docs are off the row (they're in the footer).
    await expect(nav.getByRole('link', { name: 'Blog' })).toHaveCount(0);
    await expect(
      nav.getByRole('link', { name: 'Docs', exact: true })
    ).toHaveCount(0);
  }
  await expect(nav.getByRole('link', { name: 'AI agents' })).toBeVisible();
  const logIn = nav.getByRole('link', { name: 'Log in' });
  await expect(logIn).toBeVisible();
  await expect(logIn).toHaveAttribute('href', '/dashboard');
  const footer = page.getByRole('navigation', { name: 'Footer' });
  for (const name of ['Blog', 'Docs', 'Fees'])
    await expect(footer.getByRole('link', { name, exact: true })).toBeVisible();
});

test('the header stays at the top while the page scrolls', async ({
  page,
  isMobile,
}) => {
  await page.goto('/');
  const header = page.locator('body > div > header').first();
  await page.evaluate(() => window.scrollTo(0, 2000));
  await expect
    .poll(async () => (await header.boundingBox())?.y)
    .toBeCloseTo(0, 0);
  // A header link to a section lands the section below the header, not
  // under it.
  if (isMobile) {
    await page.getByRole('button', { name: 'Menu' }).click();
  }
  await page
    .getByRole('navigation', { name: 'Main' })
    .getByRole('link', { name: 'Features' })
    .filter({ visible: true })
    .click();
  await expect(page).toHaveURL(/#features$/);
  await expect
    .poll(async () => {
      const section = await page.locator('#features').boundingBox();
      const bar = await header.boundingBox();
      return section && bar ? section.y - (bar.y + bar.height) : -1;
    })
    .toBeGreaterThanOrEqual(0);
  // Phones show Pricing in the Menu, so the header stays one row.
  if (isMobile) {
    expect((await header.boundingBox())?.height).toBeLessThan(100);
  }
});

test.describe('keyboard and touch (app#1241)', () => {
  test('main buttons show the focus ring when reached with Tab', async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, 'Tab is a keyboard’s; the phone run has none.');
    await page.goto('/examples/music/amber-reverb');
    // Tailwind 4's outline-none keeps the style "none" in a variable, so a
    // ring with a width and a colour but no style never draws.
    for (const words of ['Start from', 'Copy prompt for your AI agent']) {
      const button = page.locator('a, button', { hasText: words });
      await expect(button.first()).toBeVisible();
      let reached = false;
      for (let i = 0; i < 60 && !reached; i++) {
        await page.keyboard.press('Tab');
        reached = await button
          .first()
          .evaluate((el) => el === document.activeElement);
      }
      expect(reached, words).toBe(true);
      const ring = await button
        .first()
        .evaluate((el) => getComputedStyle(el).outlineStyle);
      expect(ring, words).toBe('solid');
    }
  });

  test('footer and breadcrumb links are targets at least 24 px tall', async ({
    page,
  }) => {
    await page.goto('/docs/search');
    const footer = page.getByRole('navigation', { name: 'Footer' });
    const crumbs = page.getByRole('navigation', { name: 'Breadcrumb' });
    for (const target of [
      ...(await footer.getByRole('link').all()),
      ...(await footer.getByRole('button').all()),
      ...(await crumbs.getByRole('link').all()),
    ]) {
      const box = await target.boundingBox();
      expect(box?.height, await target.innerText()).toBeGreaterThanOrEqual(24);
    }
    // The footer's buttons are the size of its links.
    const sizes = new Set(
      await footer
        .locator('a, button')
        .evaluateAll((all) => all.map((el) => getComputedStyle(el).fontSize))
    );
    expect([...sizes]).toHaveLength(1);
  });

  test('the phone Menu button is 48 px each way', async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, 'Wide screens show every link on the row.');
    await page.goto('/pricing');
    const box = await page.getByRole('button', { name: 'Menu' }).boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(48);
    expect(box?.height).toBeGreaterThanOrEqual(48);
  });
});
