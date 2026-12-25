import { expect, type Page } from '@playwright/test';

/**
 * Draws every section preview on the page (`BlockPreview`), as someone who
 * scrolls all the way down would see them: each draws only once it comes near
 * the screen (website#351). Call it before a check of the whole page, such as
 * the layout or accessibility checks, or the parts far down are checked
 * empty. Ends at the top of the page; does nothing on a page without any.
 */
export async function drawPreviews(page: Page) {
  const waiting = '[data-gallery-preview]:not([data-drawn])';
  await page.evaluate(async (selector) => {
    const end = Date.now() + 15_000;
    let next = document.querySelector(selector);
    while (next && Date.now() < end) {
      next.scrollIntoView({ block: 'start', behavior: 'instant' });
      await new Promise((done) => setTimeout(done, 50));
      next = document.querySelector(selector);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, waiting);
  await expect(page.locator(waiting)).toHaveCount(0);
}
