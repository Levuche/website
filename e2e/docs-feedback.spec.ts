import { expectNoA11yViolations } from './a11y';
import { expect, test } from './fixtures';
import { standIn } from './stand-in-content';

/*
 * "Was this page helpful?" at the foot of docs and section pages (#214).
 * The form's posts are intercepted, so no answer reaches Buildbase; the
 * route's own checks are tried with posts it refuses before sending.
 */
const DOC = '/docs/guides/make-your-first-page';

test.describe('docs feedback', () => {
  test.skip(!standIn, 'Needs the stand-in docs.');

  test('a doc asks, and the answer shows in place', async ({ page }) => {
    let sent: string | null = null;
    await page.route('**/api/docs-feedback', async (route) => {
      sent = route.request().postData();
      expect(route.request().headers().accept).toContain('application/json');
      await route.fulfill({ status: 200, json: { ok: true } });
    });
    await page.goto(DOC);
    const form = page.locator('[data-doc-feedback]');
    await expect(
      form.getByRole('group', { name: 'Was this page helpful?' })
    ).toBeVisible();
    await form.getByText('Add a note (optional)').click();
    await form
      .getByLabel('What was missing or unclear?')
      .fill('More about custom domains.');
    await expectNoA11yViolations(page, '[data-doc-feedback]');
    await form.getByRole('button', { name: 'No' }).click();
    await expect(form.getByRole('status')).toHaveText(
      'Thanks for your answer.'
    );
    const fields = new URLSearchParams(sent ?? '');
    expect(fields.get('page')).toBe(DOC);
    expect(fields.get('helpful')).toBe('no');
    expect(fields.get('note')).toBe('More about custom domains.');
    expect(fields.get('company')).toBe('');
  });

  test('a refused answer says nothing was sent', async ({ page }) => {
    await page.route('**/api/docs-feedback', (route) =>
      route.fulfill({ status: 503, json: { error: 'closed' } })
    );
    await page.goto(DOC);
    await page
      .locator('[data-doc-feedback]')
      .getByRole('button', { name: 'Yes' })
      .click();
    await expect(page.locator('[data-doc-feedback]')).toContainText(
      'Answers aren’t open yet. Nothing was sent.'
    );
  });

  test('a section page asks too', async ({ page }) => {
    await page.goto('/components/creator-header');
    await expect(
      page.locator('[data-doc-feedback] input[name="page"]')
    ).toHaveValue('/components/creator-header');
  });
});

test.describe('docs feedback with no scripts', () => {
  test.skip(!standIn, 'Needs the stand-in docs.');
  test.use({ javaScriptEnabled: false });

  test('a plain post lands on the thanks page', async ({ page }) => {
    let sent: string | null = null;
    await page.route('**/api/docs-feedback', async (route) => {
      sent = route.request().postData();
      await route.fulfill({
        status: 303,
        headers: {
          location: `/docs/feedback?result=sent&from=${encodeURIComponent(DOC)}`,
        },
      });
    });
    await page.goto(DOC);
    await page
      .locator('[data-doc-feedback]')
      .getByRole('button', { name: 'Yes' })
      .click();
    await expect(page).toHaveURL(/\/docs\/feedback\?result=sent/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(
      'Thanks for your answer'
    );
    await expect(
      page.getByRole('link', { name: 'Back to the page' })
    ).toHaveAttribute('href', DOC);
    expect(new URLSearchParams(sent ?? '').get('helpful')).toBe('yes');
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
      'content',
      /noindex/
    );
  });
});

test('the thanks page never links off the site', async ({ page }) => {
  await page.goto(
    '/docs/feedback?result=sent&from=https%3A%2F%2Fexample.com%2Fdocs%2Fx'
  );
  await expect(
    page.getByRole('link', { name: 'Back to the docs' })
  ).toHaveAttribute('href', '/docs');
});

test.describe('the docs feedback route', () => {
  test('refuses a post from another site', async ({ request }) => {
    const res = await request.post('/api/docs-feedback', {
      headers: { Accept: 'application/json', Origin: 'https://example.com' },
      form: { page: DOC, helpful: 'yes' },
    });
    expect(res.status()).toBe(403);
  });

  test('refuses a page that is not a doc', async ({ request, baseURL }) => {
    const res = await request.post('/api/docs-feedback', {
      headers: {
        Accept: 'application/json',
        Origin: new URL(baseURL!).origin,
      },
      form: { page: '/pricing', helpful: 'yes' },
    });
    expect(res.status()).toBe(400);
    expect(await res.json()).toEqual({ error: 'invalid_fields' });
  });
});
