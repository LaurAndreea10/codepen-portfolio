import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const browser = await chromium.launch();
try {
  for (const width of [360, 390]) {
    const context = await browser.newContext({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: 'reduce' });
    try {
      const page = await context.newPage();
      await page.goto('http://127.0.0.1:8000/winter-snacks/');
      assert.ok(await page.evaluate(() => matchMedia('(prefers-reduced-motion: reduce)').matches));
      await page.locator('#toGame').tap();
      await page.locator('#tabs [data-zone="7"]').tap();
      const contrast = page.locator('#view').getByRole('button', { name: /Contrast/ });
      if (!(await page.locator('body').evaluate(e => e.classList.contains('hc')))) await contrast.tap();
      assert.ok(await page.locator('body').evaluate(e => e.classList.contains('hc')));
      const dark = await page.locator('body').evaluate(e => e.classList.contains('dark'));
      await page.locator('#view').getByRole('button', { name: /Noapte|Night/ }).tap();
      assert.notEqual(await page.locator('body').evaluate(e => e.classList.contains('dark')), dark);
      await page.locator('#tabs [data-zone="4"]').tap();
      const game = page.locator('#view').getByRole('button', { name: /Candy Memory/ });
      if (width === 360) await game.tap();
      else {
        await game.focus();
        await page.keyboard.press('Tab');
        await page.keyboard.press('Shift+Tab');
        assert.ok(await game.evaluate(el => el.matches(':focus-visible')));
        await page.keyboard.press('Enter');
      }
      const tile = page.locator('#field button').first();
      await tile.waitFor();
      const before = await tile.textContent();
      if (width === 360) await tile.tap();
      else await tile.press('Enter');
      await page.waitForFunction(before => document.querySelector('#field button').textContent !== before, before);
      await page.locator('#view').getByRole('button', { name: 'Ⅱ / ▶' }).tap();
      assert.match(await page.locator('#result').textContent(), /^Ⅱ/);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
