import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const browser = await chromium.launch();
try {
  for (const [width, colorScheme] of [[360, 'dark'], [390, 'light']]) {
    const context = await browser.newContext({ viewport: { width, height: 844 }, isMobile: true, hasTouch: true, colorScheme, reducedMotion: 'reduce' });
    try {
      const page = await context.newPage();
      await page.goto('http://127.0.0.1:8000/juggle-arena-3d/', { waitUntil: 'domcontentloaded' });
      await page.locator('#startLanguage').selectOption(width === 360 ? 'ro' : 'en');
      await page.locator('#startMode').selectOption('training');
      await page.locator('#guestBtn').tap();
      await page.locator('#setupDialog').waitFor({ state: 'hidden' });
      assert.equal(await page.locator('#quickMode').inputValue(), 'training');
      assert.equal(await page.locator('#motionBtn').getAttribute('aria-pressed'), 'true');
      await page.locator('#contrastBtn').tap();
      assert.equal(await page.locator('#contrastBtn').getAttribute('aria-pressed'), 'true');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1));
      const kick = page.locator('#kickBtn');
      if (await kick.isVisible()) await kick.tap();
      else await page.locator('#joystickPad').tap();
      await page.waitForFunction(() => document.querySelector('#quickMode').disabled);
    } finally { await context.close(); }
  }
} finally { await browser.close(); }
