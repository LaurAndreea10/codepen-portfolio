import { test, expect, type Page, type Dialog } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { FinFlowPage } from '../../pages/FinFlowPage';

// FinFlow Contabilitate Pro. FF-01…FF-04: bug-uri găsite la testarea exploratorie, reparate în v1.1.0.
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
    page.once('dialog', d => d.accept()); // importul cere confirmare (FF-03)
    await app.restore(backup);
    await expect.poll(() => app.transactionCount()).toBe(5);
    expect(await app.stored()).toEqual(JSON.parse(backup));
    await page.reload();
    expect(await app.stored()).toEqual(JSON.parse(backup));
  });
});

test.describe('Bug-uri reparate în v1.1.0', () => {
  test('FF-01 modalul e un dialog accesibil: rol, focus mutat, Esc închide, focusul revine', async ({ page }) => {
    await app.open('transactions');
    const opener = page.locator('#quickAdd');
    await opener.click();
    await expect(app.modalBox).toHaveAttribute('role', 'dialog');
    await expect(app.modalBox).toHaveAttribute('aria-modal', 'true');
    await expect(page.locator('#entityForm [name="date"]')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(app.modal).toBeHidden();
    await expect(opener).toBeFocused();
  });

  test('FF-02 butonul × și câmpurile din formular au nume accesibile', async ({ page }) => {
    await page.locator('#quickAdd').click();
    await expect(page.getByRole('button', { name: 'Închide' })).toBeVisible();
    await expect(page.getByLabel('Descriere')).toBeVisible();
    await expect(page.getByLabel('Sumă', { exact: false })).toBeVisible();
  });

  const invalidMessage = 'Fișierul nu e un backup FinFlow complet și valid. Datele au rămas neschimbate.';
  const storedRaw = (page: Page) =>
    page.evaluate(() => localStorage.getItem('finflow-accounting-v1'));

  test('FF-03 JSON străin, incomplet sau cu rânduri invalide nu atinge datele', async ({ page }) => {
    await app.loadDemo();
    await app.open('settings');
    const before = await storedRaw(page);
    const complete = JSON.parse(before!);
    const { invoices: _invoices, ...missingInvoices } = complete;
    const cases = [
      { data: '{"foo":1}', message: invalidMessage },
      { data: '{', message: 'Fișierul nu e un JSON valid. Datele au rămas neschimbate.' },
      { data: JSON.stringify(missingInvoices), message: invalidMessage },
      { data: JSON.stringify({ ...complete, invoices: [null] }), message: invalidMessage },
      { data: JSON.stringify({ ...complete, invoices: [{ ...complete.invoices[0], amount: 'invalid' }] }), message: invalidMessage },
      { data: JSON.stringify({ ...complete, transactions: [{ ...complete.transactions[0], date: '2026-02-31' }] }), message: invalidMessage },
      { data: JSON.stringify({ ...complete, settings: { ...complete.settings, companyCurrency: '??' } }), message: invalidMessage },
      { data: JSON.stringify({ ...complete, products: null }), message: invalidMessage },
    ];
    let dialogs = 0;
    const unexpected = (d: Dialog) => { dialogs++; return d.dismiss(); };
    page.on('dialog', unexpected);
    for (const fixture of cases) {
      await app.toast.evaluate(el => { el.textContent = ''; }); // wait for this read, not the previous matching toast
      await app.restore(fixture.data);
      await expect(app.toast).toHaveText(fixture.message);
      expect(await storedRaw(page)).toBe(before);
      await expect(page.locator('#restoreFile')).toHaveValue('');
    }
    page.off('dialog', unexpected);
    expect(dialogs).toBe(0);
    await page.reload();
    expect(await storedRaw(page)).toBe(before);
  });

  test('FF-03 anularea restaurării păstrează backupul existent octet cu octet', async ({ page }) => {
    await app.loadDemo();
    await app.open('settings');
    const before = await storedRaw(page);
    const backup = JSON.stringify({ ...JSON.parse(before!), transactions: [], invoices: [] });
    let preview = '';
    page.once('dialog', d => { preview = d.message(); return d.dismiss(); });
    await app.restore(backup);
    await expect(app.toast).toHaveText('Import anulat. Datele au rămas neschimbate.');
    expect(preview).toContain('5 tranzacții, 3 facturi');
    expect(preview).toContain('0 tranzacții, 0 facturi');
    expect(await storedRaw(page)).toBe(before);
    await page.reload();
    expect(await storedRaw(page)).toBe(before);
  });

  test('FF-03 backup complet cu liste goale se restaurează exact, fără date demo', async ({ page }) => {
    await app.loadDemo();
    await app.open('settings');
    const backup = { ...JSON.parse((await storedRaw(page))!), invoices: [], contacts: [], products: [] };
    backup.settings.companyName = 'Companie test';
    // A manually added bank row does not require the optional match property.
    const { match: _match, ...bankRow } = backup.bank[0];
    backup.bank = [bankRow];
    let preview = '';
    page.once('dialog', d => { preview = d.message(); return d.accept(); });
    await app.restore(JSON.stringify(backup));
    await expect(app.toast).toHaveText('Backup importat');
    expect(preview).toContain('5 tranzacții, 0 facturi');
    expect(await app.stored()).toEqual(backup);
    await page.reload();
    expect(await app.stored()).toEqual(backup);
    await app.open('invoices');
    await expect(page.locator('#invoicesTable')).toContainText('Nicio factură găsită');
  });

  test('FF-03 eroarea de salvare păstrează datele și interfața anterioară', async ({ page }) => {
    await app.loadDemo();
    await app.open('settings');
    const before = await storedRaw(page);
    const backup = { ...JSON.parse(before!), transactions: [], invoices: [] };
    await page.evaluate(() => {
      const original = Storage.prototype.setItem;
      Storage.prototype.setItem = function(key, value) {
        if (key === 'finflow-accounting-v1') throw new DOMException('Test quota', 'QuotaExceededError');
        return original.call(this, key, value);
      };
    });
    page.once('dialog', d => d.accept());
    await app.restore(JSON.stringify(backup));
    await expect(app.toast).toHaveText('Backup-ul nu a putut fi restaurat. Datele au rămas neschimbate.');
    expect(await storedRaw(page)).toBe(before);
    await app.open('transactions');
    await expect(app.transactionRows).toHaveCount(5);
    await page.reload();
    expect(await storedRaw(page)).toBe(before);
  });

  test('FF-04 o reducere negativă nu mărește baza facturii', async ({ page }) => {
    await app.open('calculators');
    await page.fill('#calcNet', '1000');
    await page.fill('#calcDiscount', '-50');
    await expect(page.locator('#invoiceCalcResult')).toContainText(RON('1.000'));
    await expect(page.locator('#invoiceCalcResult')).toContainText(RON('1.210'));
  });
});
