import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const browser = await chromium.launch();
try {
  for (const width of [360, 390]) for (const colorScheme of ['dark', 'light']) {
    for (const forcedColors of ['active', 'none']) {
      const context = await browser.newContext({ viewport: { width, height: 820 }, hasTouch: true, colorScheme, forcedColors, reducedMotion: 'reduce' });
      try {
        const page = await context.newPage();
        await page.goto('http://127.0.0.1:8000/cornerlab/?lang=en#game');
        const root = page.locator('html');
        assert.equal(await root.getAttribute('lang'), 'en');
        assert.equal(new URL(page.url()).hash, '#game');
        const other = colorScheme === 'light' ? 'dark' : 'light';
        const theme = page.locator('#themeToggle');
        if (await root.getAttribute('data-theme') === other) await theme.click();
        assert.equal(await root.getAttribute('data-theme'), colorScheme);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
        assert.ok(await page.locator('#gamePath').evaluate(el =>
          getComputedStyle(el).transitionDuration.split(',').every(x => parseFloat(x) <= .001)));
        const start = page.locator('#gameStart');
        await start.scrollIntoViewIfNeeded();
        await start.focus();
        await page.keyboard.press('Enter');
        const option = page.locator('#gameOptions button').first();
        await option.waitFor({ state: 'visible' });
        assert.ok(await option.evaluate(e => e.matches(':focus-visible') && getComputedStyle(e).outlineStyle !== 'none'));
        await page.keyboard.press('Enter');
        const feedback = page.locator('#gameFeedback');
        await page.waitForFunction(() => document.querySelector('#gameFeedback').textContent.trim().length > 0);
        await page.waitForFunction(() => !document.querySelector('#gameOptions button')?.disabled);
        await option.tap();
        await page.waitForFunction(() => document.querySelector('#gameOptions button')?.disabled);
        assert.ok(await feedback.textContent());
      } finally { await context.close(); }
    }
  }
} finally { await browser.close(); }
console.log('Corner Lab mobile: keyboard, touch, focus, themes, forced colors and reduced motion passed.');
