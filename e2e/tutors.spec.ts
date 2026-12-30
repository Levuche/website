import { expectNoA11yViolations } from './a11y';
import { expect, test } from './fixtures';
import { MADE_FOR_YOU_HEADLINE, TUTORS_FEE } from '../src/lib/tutors-copy';

/*
 * /tutors, one page for one price, and /tutors/made-for-you, the page we make
 * for someone. /api/contact is intercepted, so nothing reaches Buildbase or
 * anyone's inbox.
 */

test('/tutors says the price, the whole fee and that the teachers are made up', async ({
  page,
}) => {
  const response = await page.goto('/tutors');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    /^Your tutoring website\. \S+, once\.$/
  );
  const main = page.locator('main');
  await expect(main).toContainText(TUTORS_FEE);
  await expect(main).toContainText('The teachers are made up.');
  // One Get started at a time (website-pages): the hero's.
  await expect(
    page.getByRole('link', { name: 'Make my page' }).filter({ visible: true })
  ).toHaveCount(1);
  await expectNoA11yViolations(page);
  await main.getByRole('link', { name: 'See how that works' }).click();
  await expect(page).toHaveURL(/\/tutors\/made-for-you$/);
});

test('the six answers go as one message, and the page says what comes next', async ({
  page,
}) => {
  let body: Record<string, string> | null = null;
  await page.route('**/api/contact', async (route) => {
    body = route.request().postDataJSON();
    await route.fulfill({ status: 200, json: { ok: true } });
  });
  await page.goto('/tutors/made-for-you');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(
    MADE_FOR_YOU_HEADLINE
  );
  await expectNoA11yViolations(page);
  await page.getByLabel('Your name').fill('Test Person');
  await page.getByLabel('Your email').fill('test@example.com');
  await page.getByLabel('What do you teach').fill('Algebra, grade 8');
  await page.getByLabel('main button').selectOption('Message me');
  await page.getByRole('button', { name: 'Ask for my page' }).click();
  await expect(
    page.getByRole('status').filter({ hasText: 'on their way' })
  ).toContainText('3 working days');
  expect(body).toMatchObject({ name: 'Test Person', company: '' });
  const { message } = body as unknown as { message: string };
  expect(message).toContain('Algebra, grade 8');
  expect(message).toContain('Message me');
  expect(message).toContain('free times: No answer');
});

test('a form that doesn’t send says why and keeps the answers', async ({
  page,
}) => {
  await page.route('**/api/contact', (route) =>
    route.fulfill({ status: 429, json: { error: 'rate_limited' } })
  );
  await page.goto('/tutors/made-for-you');
  await page.getByLabel('Your name').fill('Test Person');
  await page.getByLabel('Your email').fill('test@example.com');
  await page.getByLabel('What do you teach').fill('Piano');
  await page.getByRole('button', { name: 'Ask for my page' }).click();
  await expect(
    page.getByRole('alert').filter({ hasText: 'Too many messages' })
  ).toBeVisible();
  await expect(page.getByLabel('What do you teach')).toHaveValue('Piano');
});
