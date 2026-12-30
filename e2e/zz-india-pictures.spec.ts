import { test } from '@playwright/test';

const out = 'shots';

test.skip(({ isMobile }) => isMobile, 'Widths are set here.');
test.use({ contextOptions: { reducedMotion: 'reduce' } });

for (const [name, width, height] of [
  ['phone', 390, 844],
  ['small-phone', 320, 568],
  ['tablet', 820, 1180],
  ['computer', 1440, 900],
] as const)
  test(`pictures ${name}`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width, height });
    await page.goto('/india?for=tuition', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);
    await page.screenshot({ path: `${out}/${name}-1-tuition.png` });
    for (const [id, says] of [
      ['what', 'what'],
      ['price', 'price'],
      ['questions', 'questions'],
    ]) {
      await page.locator(`#${id}`).evaluate((el) => {
        window.scrollTo({
          top: el.getBoundingClientRect().top + window.scrollY - 70,
          behavior: 'instant',
        });
      });
      await page.waitForTimeout(1500);
      await page.screenshot({ path: `${out}/${name}-2-${says}.png` });
    }
    await page.goto('/india', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    await page.screenshot({ path: `${out}/${name}-3-restaurant.png` });
    await page.getByLabel('Your name or brand').fill('Patel Kitchen');
    await page.getByRole('button', { name: /^Look/ }).click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${out}/${name}-4-look.png` });
    await page.keyboard.press('Escape');
    await page
      .locator('main')
      .getByRole('link', { name: 'Keep this page' })
      .first()
      .click();
    await page.waitForTimeout(1500);
    await page.screenshot({ path: `${out}/${name}-5-keep.png` });
  });

test('the page in the phone, for each business', async ({ page }) => {
  test.setTimeout(180_000);
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const id of [
    'restaurant',
    'cafe',
    'baker',
    'tiffin',
    'shop',
    'welder',
    'mehendi',
    'online-seller',
    'yoga',
    'tuition',
    'video-editor',
    'musician',
  ]) {
    await page.goto(`/india?for=${id}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1200);
    await page
      .getByRole('group', { name: 'Your page on a phone' })
      .screenshot({ path: `${out}/business-${id}.png` });
  }
});
