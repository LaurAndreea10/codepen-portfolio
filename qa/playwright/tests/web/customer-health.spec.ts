import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { CustomerHealthPage } from '../../pages/CustomerHealthPage';

// Teste pentru Customer Health Dashboard. CH-01…CH-03: bug-uri găsite la explorare, reparate în v1.1.0.
let app: CustomerHealthPage;

test.beforeEach(async ({ page }) => {
  app = new CustomerHealthPage(page);
  await app.goto();
});

test.describe('Încărcare și indicatori', () => {
  test('pornește cu 48 de clienți, ponderi care fac 100 și planul gol', async () => {
    await expect(app.rows).toHaveCount(48);
    await expect(app.tableNote).toHaveText('48 din 48 clienți afișați.');
    await expect(app.weightSum).toHaveText('Ponderile se normalizează automat (suma acum: 100).');
    await expect(app.plan).toContainText('Nicio acțiune încă.');
  });

  test('procentul de MRR la risc se potrivește cu sumele afișate', async ({ page }) => {
    const mrr = await app.euros('kMrr');
    const risk = await app.euros('kRisk');
    expect(mrr).toBeGreaterThan(0);
    await expect(page.locator('#kRiskPct')).toHaveText(`${Math.round((risk / mrr) * 100)}%`);
  });

  test('scorurile de sănătate sunt între 0 și 100, fără NaN', async ({ page }) => {
    await expect(page.locator('main')).not.toContainText('NaN');
    for (const s of await app.healthScores()) {
      expect(s).toBeGreaterThanOrEqual(0);
      expect(s).toBeLessThanOrEqual(100);
    }
  });
});

test.describe('Tabel: filtre și sortare', () => {
  test('filtrul „Critic” arată doar clienți critici', async ({ page }) => {
    await app.band('bad').click();
    await expect(app.band('bad')).toHaveAttribute('aria-pressed', 'true');
    const bands = await page.locator('#tbody .band').allTextContents();
    expect(bands.length).toBeGreaterThan(0);
    expect(new Set(bands)).toEqual(new Set(['Critic']));
    await expect(app.tableNote).toHaveText(`${bands.length} din 48 clienți afișați.`);
  });

  test('filtrul după responsabil arată doar clienții lui', async () => {
    await app.owner.selectOption({ label: 'Ana M.' });
    const n = await app.rows.count();
    expect(n).toBeGreaterThan(0);
    for (const row of await app.rows.all()) await expect(row).toContainText('Ana M.');
  });

  test('sortarea după nume e alfabetică și marcată cu aria-sort', async ({ page }) => {
    await page.locator('thead [data-sort="name"]').click();
    const th = page.locator('th', { has: page.locator('[data-sort="name"]') });
    await expect(th).toHaveAttribute('aria-sort', 'ascending');
    const names = await page.locator('#tbody .who').allTextContents();
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'ro')));
  });
});

test.describe('Model', () => {
  test('pragul „sănătos” rămâne peste pragul „critic” și se păstrează după reîncărcare', async ({ page }) => {
    await app.okThreshold.fill('30');
    await app.badThreshold.fill('50');
    expect(Number(await app.okThreshold.inputValue())).toBeGreaterThan(50);
    await page.reload();
    await expect(app.badThreshold).toHaveValue('50');
    expect(Number(await app.okThreshold.inputValue())).toBeGreaterThan(50);
  });

  test('schimbarea șablonului rescorează clienții', async () => {
    const before = await app.healthScores();
    await app.preset.selectOption('naive');
    await expect(app.weightSum).toContainText('suma acum: 100');
    expect(await app.healthScores()).not.toEqual(before);
  });
});

test.describe('Fișa clientului și planul', () => {
  test('Enter deschide fișa, Esc o închide, focusul revine pe rând', async ({ page }) => {
    const row = app.rows.first();
    await row.focus();
    await page.keyboard.press('Enter');
    await expect(app.detail).toBeVisible();
    await expect(page.locator('#dClose')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(app.detail).toBeHidden();
    await expect(row).toBeFocused();
  });

  test('o acțiune bifată în fișă apare în plan și rămâne după reîncărcare', async ({ page }) => {
    await app.rows.first().click();
    const first = app.detail.locator('input[data-plan]').first();
    await first.check();
    await expect(first.locator('xpath=..')).toContainText('În plan'); // eticheta din jurul căsuței
    await page.keyboard.press('Escape');
    await expect(app.planCount).toHaveText('0 din 1 făcute');
    await page.reload();
    await expect(app.planCount).toHaveText('0 din 1 făcute');
    await expect(app.plan).not.toContainText('Nicio acțiune încă.');
  });

  test('exportul CSV are un rând pe client și coloanele așteptate', async ({ page }) => {
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#expCsv').click()]);
    expect(download.suggestedFilename()).toBe('customer-health.csv');
    const lines = (await readFile(await download.path(), 'utf8')).replace(/^\uFEFF/, '').trim().split('\n');
    expect(lines).toHaveLength(49);
    expect(lines[0].split(',')).toEqual(expect.arrayContaining(['name', 'mrr', 'health', 'band', 'renewal_days', 'owner']));
  });
});

test.describe('Bug-uri reparate în v1.1.0', () => {
  test('CH-01 căutarea fără rezultat arată un mesaj și un buton care șterge filtrele', async ({ page }) => {
    await app.band('bad').click();
    await app.search.fill('zzzz-nimic');
    await expect(app.rows).toHaveCount(0);
    await expect(page.getByText('Niciun client găsit.')).toBeVisible();
    await page.getByRole('button', { name: 'Șterge filtrele' }).click();
    await expect(app.rows).toHaveCount(48);
    await expect(app.band('all')).toHaveAttribute('aria-pressed', 'true');
    await expect(app.search).toBeFocused();
  });

  test('CH-02 fără derulare orizontală la 390 px @mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.reload();
    await expect(app.rows.first()).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test('CH-03 cu toate ponderile pe 0, aplicația avertizează și nu marchează toți clienții critici', async ({ page }) => {
    for (const w of await app.weights.all()) await w.fill('0');
    await expect(app.weightSum).toHaveText('Toate ponderile sunt 0. Alege cel puțin o componentă; până atunci, toate contează la fel.');
    const bands = new Set(await page.locator('#tbody .band').allTextContents());
    expect(bands.size).toBeGreaterThan(1);
    await expect(page.locator('main')).not.toContainText('NaN');
  });
});
