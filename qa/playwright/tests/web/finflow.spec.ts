import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { FinFlowPage } from '../../pages/FinFlowPage';

// FinFlow Contabilitate Pro. FF-01…FF-04: bug-uri găsite la testarea exploratorie (test.fail până la reparare).
let app: FinFlowPage;
const RON = (v: string) => new RegExp(v.replace('.', '\\.') + ',00\\s?RON');

test.beforeEach(async ({ page }) => {
  app = new FinFlowPage(page);
  await app.goto();
});

test.describe('Pornire și navigare', () => {
  test('are toate cele 19 secțiuni și niciuna nu afișează NaN sau undefined', async () => {
    await app.loadDemo();
    const views = await app.navButtons.evaluateAll(b => b.map(x => (x as HTMLElement).dataset.view!));
    expect(views).toHaveLength(19);
    for (const v of views) {
      await app.open(v);
      await expect(app.main).not.toContainText(/NaN|undefined|Infinity|\[object Object\]/);
    }
  });

  test('baza demo se încarcă doar după confirmare', async () => {
    await app.loadDemo('dismiss');
    expect(await app.transactionCount()).toBe(0);
    await app.loadDemo('accept');
    const d = await app.stored<{ transactions: unknown[]; invoices: unknown[] }>();
    expect(d.transactions).toHaveLength(5);
    expect(d.invoices).toHaveLength(3);
  });

  test('fără derulare orizontală la 390 px, în toate secțiunile @mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await app.loadDemo();
    const views = await app.navButtons.evaluateAll(b => b.map(x => (x as HTMLElement).dataset.view!));
    for (const v of views) {
      await page.locator(`.nav [data-view="${v}"]`).click({ force: true });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, v).toBeLessThanOrEqual(0);
    }
  });
});

test.describe('Calculatoare', () => {
  test.beforeEach(async () => app.open('calculators'));

  test('factură: 1.000 net, 10% reducere, TVA 21% → 900 + 189 = 1.089', async ({ page }) => {
    await page.fill('#calcNet', '1000');
    await page.fill('#calcDiscount', '10');
    await page.selectOption('#calcVat', '21');
    const result = page.locator('#invoiceCalcResult');
    await expect(result).toContainText(RON('900'));
    await expect(result).toContainText(RON('189'));
    await expect(result).toContainText(RON('1.089'));
  });

  test('impozit pe profit: 100.000 venituri, 65.000 deductibile, 16% → 35.000 profit, 5.600 impozit', async ({ page }) => {
    await page.fill('#calcProfitRevenue', '100000');
    await page.fill('#calcDeductible', '65000');
    await page.fill('#calcNonDeductible', '0');
    await page.fill('#calcProfitRate', '16');
    const panel = page.locator('#calculatorPanel');
    await expect(panel).toContainText(RON('35.000'));
    await expect(panel).toContainText(RON('5.600'));
  });

  test('impozit micro: 100.000 × 1% = 1.000', async ({ page }) => {
    await page.fill('#calcRevenue', '100000');
    await page.fill('#calcMicroRate', '1');
    await expect(page.locator('#calculatorPanel')).toContainText(RON('1.000'));
  });
});

test.describe('Registru și backup', () => {
  test('o tranzacție adăugată din modal apare în registru și rămâne după reîncărcare', async ({ page }) => {
    await app.open('transactions');
    await page.locator('#view-transactions button', { hasText: 'Tranzacție' }).first().click();
    await expect(app.modal).toBeVisible();
    const form = page.locator('#entityForm');
    await form.locator('[name="type"]').selectOption('income');
    await form.locator('[name="partner"]').fill('Client Test SRL');
    await form.locator('[name="description"]').fill('Test Playwright: consultanță');
    await form.locator('[name="amount"]').fill('1234.5');
    await form.getByRole('button', { name: 'Salvează' }).click();
    await expect(app.modal).toBeHidden();
    await expect(page.locator('#transactionsTable')).toContainText('Test Playwright: consultanță');
    await page.reload();
    await app.open('transactions');
    await expect(page.locator('#transactionsTable')).toContainText('Test Playwright: consultanță');
  });

  test('exportul CSV are BOM, antet și un rând pe tranzacție', async ({ page }) => {
    await app.loadDemo();
    await app.open('transactions');
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#exportCsv').click()]);
    expect(download.suggestedFilename()).toBe('finflow-tranzactii.csv');
    const text = await readFile(await download.path(), 'utf8');
    expect(text.charCodeAt(0)).toBe(0xfeff);
    const lines = text.slice(1).trim().split('\n');
    expect(lines[0]).toBe('"Data","Tip","Descriere","Categorie","Partener","Suma","TVA","Plata"');
    expect(lines).toHaveLength(6);
  });

  test('backup exportat, date șterse, backup importat: datele revin', async ({ page }) => {
    await app.loadDemo();
    await app.open('settings');
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#backupBtn').click()]);
    expect(download.suggestedFilename()).toMatch(/^finflow-backup-\d{4}-\d{2}-\d{2}\.json$/);
    const backup = await readFile(await download.path(), 'utf8');
    page.once('dialog', d => d.accept());
    await page.locator('#clearDataBtn').click();
    expect(await app.transactionCount()).toBe(0);
    page.once('dialog', d => d.accept()); // din v-ul reparat, importul cere confirmare
    await app.restore(backup);
    await expect.poll(() => app.transactionCount()).toBe(5);
  });
});

test.describe('Bug-uri găsite la explorare', () => {
  test('FF-01 modalul e un dialog accesibil: rol, focus mutat, Esc închide, focusul revine', async ({ page }) => {
    test.fail(true, 'FF-01: fără role="dialog", focusul rămâne pe buton, Esc nu închide');
    await app.open('transactions');
    const opener = page.locator('#quickAdd');
    await opener.click();
    await expect(app.modalBox).toHaveAttribute('role', 'dialog', { timeout: 2_000 });
    await expect(app.modalBox).toHaveAttribute('aria-modal', 'true');
    await expect(page.locator('#entityForm [name="date"]')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(app.modal).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('FF-02 butonul × și câmpurile din formular au nume accesibile', async ({ page }) => {
    test.fail(true, 'FF-02: × fără aria-label; etichetele nu sunt legate de câmpuri');
    await page.locator('#quickAdd').click();
    await expect(page.getByRole('button', { name: 'Închide' })).toBeVisible({ timeout: 2_000 });
    await expect(page.getByLabel('Descriere')).toBeVisible();
    await expect(page.getByLabel('Sumă', { exact: false })).toBeVisible();
  });

  test('FF-03 un JSON care nu e backup FinFlow nu șterge datele', async ({ page }) => {
    test.fail(true, 'FF-03: datele sunt înlocuite cu {"foo":1}, iar mesajul spune doar „Fișier JSON invalid”');
    await app.loadDemo();
    await app.open('settings');
    page.once('dialog', d => d.accept());
    await app.restore('{"foo":1}');
    await expect(app.toast).toContainText(/nu e un backup FinFlow/i, { timeout: 2_000 });
    expect(await app.transactionCount()).toBe(5);
  });

  test('FF-03 importul unui backup cere confirmare înainte să înlocuiască datele', async ({ page }) => {
    test.fail(true, 'FF-03: backup-ul înlocuiește datele fără nicio întrebare');
    await app.loadDemo();
    await app.open('settings');
    const backup = JSON.stringify({ ...(await app.stored<object>()), transactions: [] });
    let asked = false;
    page.once('dialog', d => { asked = true; return d.dismiss(); });
    await app.restore(backup);
    await page.waitForTimeout(500);
    expect(asked).toBe(true);
    expect(await app.transactionCount()).toBe(5);
  });

  test('FF-04 o reducere negativă nu mărește baza facturii', async ({ page }) => {
    test.fail(true, 'FF-04: -50% reducere dă o bază de 1.500 RON din 1.000');
    await app.open('calculators');
    await page.fill('#calcNet', '1000');
    await page.fill('#calcDiscount', '-50');
    await expect(page.locator('#invoiceCalcResult')).toContainText(RON('1.000'), { timeout: 2_000 });
  });
});
