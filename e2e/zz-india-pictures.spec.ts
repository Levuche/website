import { test } from '@playwright/test';
import { PACKS } from '../src/lib/india';
import { KINDS } from '../src/lib/india/pack';

const out = 'shots';
test.skip(({ isMobile }) => isMobile, 'Widths are set here.');
test.use({ contextOptions: { reducedMotion: 'reduce' } });

for (const { language, words } of PACKS.slice(3)) {
  for (const [name, width, height] of [
    ['phone', 390, 844],
    ['small', 320, 568],
    ['tablet', 820, 1180],
    ['computer', 1440, 900],
  ] as const)
    test(`${language} ${name}`, async ({ page }) => {
      test.setTimeout(120_000);
      const shot = (what: string) =>
        page.screenshot({ path: `${out}/${language}-${name}-${what}.png` });
      await page.setViewportSize({ width, height });
      await page.goto(`/india/${language}`, { waitUntil: 'networkidle' });
      await page.waitForTimeout(2500);
      await shot('1-start');
      for (const [i, id] of ['what', 'price', 'questions', 'terms'].entries()) {
        await page.locator(`#${id}`).evaluate((el) => {
          window.scrollTo({
            top: el.getBoundingClientRect().top + window.scrollY - 70,
            behavior: 'instant',
          });
        });
        await page.waitForTimeout(1500);
        await shot(`${i + 2}-${id}`);
      }
      await page.goto(`/india/${language}?for=tuition`, {
        waitUntil: 'networkidle',
      });
      await page.waitForTimeout(2000);
      await page
        .getByLabel(words.yourName)
        .fill({ mr: 'आशा क्लास', bn: 'আশা ক্লাস', ta: 'ஆஷா வகுப்பு' }[language]!);
      await page
        .getByRole('button', { name: new RegExp(`^${words.look}`) })
        .click();
      await page.waitForTimeout(1500);
      await shot('6-look');
      await page.keyboard.press('Escape');
      await page
        .locator('main')
        .getByRole('link', { name: words.keep })
        .first()
        .click();
      await page.waitForTimeout(1500);
      await shot('7-keep');
    });

  test(`${language} businesses`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 1440, height: 900 });
    for (const kind of KINDS) {
      await page.goto(`/india/${language}?for=${kind}`, {
        waitUntil: 'networkidle',
      });
      await page.waitForTimeout(1200);
      await page
        .getByRole('group', { name: words.phone })
        .screenshot({ path: `${out}/${language}-business-${kind}.png` });
    }
  });
}
test('english start', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/india', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  await page.screenshot({ path: `${out}/en-phone-1-start.png` });
});
