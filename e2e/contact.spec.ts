import { createHash } from 'node:crypto';
import { expect, test } from './fixtures';

/*
 * The contact form. /api/contact is intercepted in every test, so nothing
 * reaches Buildbase or anyone's inbox.
 */

test.beforeEach(async ({ page }) => {
  await page.goto('/contact');
});

test('needs a name, an email and a message', async ({ page }) => {
  let posted = false;
  await page.route('**/api/contact', (route) => {
    posted = true;
    return route.fulfill({ status: 200, json: { ok: true } });
  });
  await page.getByRole('button', { name: 'Send message' }).click();
  // The browser's own validation stops the form; nothing is posted.
  await expect(page.getByLabel('Name')).toHaveJSProperty(
    'validity.valid',
    false
  );
  expect(posted).toBe(false);
});

test('sends and thanks the visitor', async ({ page }) => {
  let body: Record<string, string> | null = null;
  await page.route('**/api/contact', async (route) => {
    body = route.request().postDataJSON();
    await route.fulfill({ status: 200, json: { ok: true } });
  });
  await page.getByLabel('Name').fill('Test Person');
  await page.getByLabel('Email').fill('test@example.com');
  await page.getByLabel('Message').fill('Hello from the end-to-end tests.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('status')).toContainText('on its way');
  expect(body).toMatchObject({
    name: 'Test Person',
    email: 'test@example.com',
    message: 'Hello from the end-to-end tests.',
    company: '',
  });
});

test('shows the reason when sending fails', async ({ page }) => {
  await page.route('**/api/contact', (route) =>
    route.fulfill({ status: 429, json: { error: 'rate_limited' } })
  );
  await page.getByLabel('Name').fill('Test Person');
  await page.getByLabel('Email').fill('test@example.com');
  await page.getByLabel('Message').fill('Hello again.');
  await page.getByRole('button', { name: 'Send message' }).click();
  // Next.js has its own empty role="alert" route announcer, so look for ours.
  await expect(
    page.getByRole('alert').filter({ hasText: 'Too many messages' })
  ).toBeVisible();
  // The message stays in the form so the visitor can try again.
  await expect(page.getByLabel('Message')).toHaveValue('Hello again.');
});

test('solves the spam check and sends its answer', async ({ page }) => {
  // A built-in check whose answer is 42, as Buildbase would hand it on.
  const salt = 'e2e-salt-';
  const challenge = {
    algorithm: 'SHA-256',
    challenge: createHash('sha256').update(`${salt}42`).digest('hex'),
    maxnumber: 1000,
    salt,
    signature: 'e2e-signature',
  };
  await page.route('**/api/contact/challenge', (route) =>
    route.fulfill({ status: 200, json: { captcha: 'pow', challenge } })
  );
  let body: Record<string, string> | null = null;
  await page.route('**/api/contact', async (route) => {
    body = route.request().postDataJSON();
    await route.fulfill({ status: 200, json: { ok: true } });
  });
  await page.getByLabel('Name').fill('Test Person');
  await page.getByLabel('Email').fill('test@example.com');
  await page.getByLabel('Message').fill('Hello with a spam check.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByRole('status')).toContainText('on its way');
  const answer = JSON.parse(
    Buffer.from(
      (body as unknown as { captcha: string }).captcha,
      'base64'
    ).toString()
  );
  expect(answer).toMatchObject({
    number: 42,
    salt,
    signature: 'e2e-signature',
  });
});

test('asks to try again when the spam check fails', async ({ page }) => {
  await page.route('**/api/contact', (route) =>
    route.fulfill({ status: 400, json: { error: 'captcha_failed' } })
  );
  await page.getByLabel('Name').fill('Test Person');
  await page.getByLabel('Email').fill('test@example.com');
  await page.getByLabel('Message').fill('Hello again.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(
    page.getByRole('alert').filter({ hasText: 'not a bot' })
  ).toBeVisible();
});

test('says to wait when the spam check is rate limited', async ({ page }) => {
  await page.route('**/api/contact/challenge', (route) =>
    route.fulfill({ status: 429, json: { error: 'rate_limited' } })
  );
  let sent = false;
  await page.route('**/api/contact', (route) => {
    sent = true;
    return route.fulfill({ status: 200, json: { ok: true } });
  });
  await page.getByLabel('Name').fill('Test Person');
  await page.getByLabel('Email').fill('test@example.com');
  await page.getByLabel('Message').fill('Hello once more.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(
    page.getByRole('alert').filter({ hasText: 'Too many messages' })
  ).toBeVisible();
  expect(sent).toBe(false);
});

/*
 * A post that skips the page's own limits is refused, not cut short
 * (@levuche/kit 0.4.2). Nothing reaches Buildbase: the fields are checked
 * before anything is forwarded. A build with no Buildbase form (the CI
 * build) answers not_configured first, so the check only runs against a
 * site that has one, such as a preview or dev.levuche.com.
 */
test.describe('posts that skip the page', () => {
  async function post(
    request: import('@playwright/test').APIRequestContext,
    baseURL: string | undefined,
    data: Record<string, string>
  ) {
    return request.post('/api/contact', {
      headers: {
        'Content-Type': 'application/json',
        Origin: new URL(baseURL!).origin,
      },
      data,
    });
  }

  test('a message over 5,000 characters is refused', async ({
    request,
    baseURL,
  }) => {
    const response = await post(request, baseURL, {
      name: 'Test',
      email: 'test@example.com',
      message: 'a'.repeat(5001),
    });
    const body = (await response.json()) as { error?: string };
    test.skip(body.error === 'not_configured', 'No Buildbase form here');
    expect(response.status()).toBe(400);
    expect(body.error).toBe('invalid_fields');
  });

  test('an email with no real domain is refused', async ({
    request,
    baseURL,
  }) => {
    const response = await post(request, baseURL, {
      name: 'Test',
      email: 'a@b.c',
      message: 'Hello',
    });
    const body = (await response.json()) as { error?: string };
    test.skip(body.error === 'not_configured', 'No Buildbase form here');
    expect(response.status()).toBe(400);
    expect(body.error).toBe('invalid_fields');
  });
});

/*
 * Cloudflare Turnstile, when the Contact form in Buildbase uses it. The
 * check route and Cloudflare's script are both stood in for, so nothing
 * reaches Cloudflare: the stand-in draws a button that hands over a token,
 * as the real widget does once it is passed.
 */
test.describe('with Turnstile', () => {
  const STAND_IN = `
    window.__turnstileResets = 0;
    window.turnstile = {
      render(element, options) {
        const button = document.createElement('button');
        button.type = 'button';
        button.textContent = 'Verify you are human';
        button.onclick = () => options.callback('e2e-turnstile-token');
        element.appendChild(button);
        return 'e2e-widget';
      },
      reset() { window.__turnstileResets += 1; },
      remove() {},
    };`;

  test.beforeEach(async ({ page }) => {
    await page.route('**/api/contact/check', (route) =>
      route.fulfill({
        status: 200,
        json: { captcha: 'turnstile', siteKey: '1x00000000000000000000AA' },
      })
    );
    await page.route('https://challenges.cloudflare.com/**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'text/javascript',
        body: STAND_IN,
      })
    );
    await page.goto('/contact');
  });

  /** How many times the form asked the stand-in for a new check. */
  function resets() {
    return (window as unknown as { __turnstileResets: number })
      .__turnstileResets;
  }

  async function fill(page: import('@playwright/test').Page) {
    await page.getByLabel('Name').fill('Test Person');
    await page.getByLabel('Email').fill('test@example.com');
    await page.getByLabel('Message').fill('Hello with Turnstile.');
  }

  test('shows the check and sends its token', async ({ page }) => {
    let body: Record<string, string> | null = null;
    let challenged = false;
    await page.route('**/api/contact/challenge', (route) => {
      challenged = true;
      return route.fulfill({ status: 200, json: { captcha: null } });
    });
    await page.route('**/api/contact', async (route) => {
      body = route.request().postDataJSON();
      await route.fulfill({ status: 200, json: { ok: true } });
    });
    await fill(page);
    await page.getByRole('button', { name: 'Verify you are human' }).click();
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(page.getByRole('status')).toContainText('on its way');
    expect(body).toMatchObject({ captcha: 'e2e-turnstile-token' });
    // The widget's token is the answer: no built-in check is fetched.
    expect(challenged).toBe(false);
  });

  test('asks to finish the check before sending', async ({ page }) => {
    let sent = false;
    await page.route('**/api/contact', (route) => {
      sent = true;
      return route.fulfill({ status: 200, json: { ok: true } });
    });
    await fill(page);
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(
      page.getByRole('alert').filter({ hasText: 'finish the check above' })
    ).toBeVisible();
    expect(sent).toBe(false);
  });

  test('a failed send asks for a new check', async ({ page }) => {
    await page.route('**/api/contact', (route) =>
      route.fulfill({ status: 400, json: { error: 'captcha_failed' } })
    );
    await fill(page);
    await page.getByRole('button', { name: 'Verify you are human' }).click();
    await page.getByRole('button', { name: 'Send message' }).click();
    await expect(
      page.getByRole('alert').filter({ hasText: 'not a bot' })
    ).toBeVisible();
    await expect.poll(() => page.evaluate(resets)).toBe(1);
    // The message stays so the visitor can pass the check and send again.
    await expect(page.getByLabel('Message')).toHaveValue(
      'Hello with Turnstile.'
    );
  });

  test('says so when the check does not load', async ({ page }) => {
    await page.unroute('https://challenges.cloudflare.com/**');
    await page.route('https://challenges.cloudflare.com/**', (route) =>
      route.abort()
    );
    await page.goto('/contact');
    await expect(
      page.getByRole('alert').filter({ hasText: 'didn’t load' })
    ).toBeVisible();
  });
});
