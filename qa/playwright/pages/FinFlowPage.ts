import { expect, type Locator, type Page } from '@playwright/test';

/** Page Object pentru FinFlow Contabilitate Pro: navigare, date demo, modal, calculatoare, backup. */
export class FinFlowPage {
  readonly page: Page;
  readonly navButtons: Locator;
  readonly main: Locator;
  readonly modal: Locator;
  readonly modalBox: Locator;
  readonly closeModal: Locator;
  readonly toast: Locator;
  readonly transactionRows: Locator;

  constructor(page: Page) {
    this.page = page;
    this.navButtons = page.locator('.nav .nav-btn');
    this.main = page.locator('main');
    this.modal = page.locator('#modalBackdrop');
    this.modalBox = page.locator('#modalBackdrop .modal');
    this.closeModal = page.locator('#closeModal');
    this.toast = page.locator('#toast');
    this.transactionRows = page.locator('#transactionsTable tbody tr');
  }

  async goto() {
    await this.page.goto('finflow/');
    await expect(this.navButtons.first()).toBeVisible();
  }

  async open(view: string) {
    await this.page.locator(`.nav [data-view="${view}"]`).click();
    await expect(this.page.locator(`#view-${view}`)).toBeVisible();
  }

  /** Încarcă baza demo; aplicația cere confirmare, iar `answer` spune ce răspundem. */
  async loadDemo(answer: 'accept' | 'dismiss' = 'accept') {
    await this.open('production');
    this.page.once('dialog', d => (answer === 'accept' ? d.accept() : d.dismiss()));
    await this.page.locator('#loadDemoBtn').click();
  }

  stored<T = unknown>(): Promise<T> {
    return this.page.evaluate(() => JSON.parse(localStorage.getItem('finflow-accounting-v1') || '{}'));
  }

  /** 0 dacă nu e nimic salvat încă; null dacă datele salvate nu mai au deloc registrul (date stricate). */
  async transactionCount(): Promise<number | null> {
    const raw = await this.page.evaluate(() => localStorage.getItem('finflow-accounting-v1'));
    if (raw === null) return 0;
    const d = JSON.parse(raw) as { transactions?: unknown[] };
    return Array.isArray(d.transactions) ? d.transactions.length : null;
  }

  /** Importă un backup din memorie (setInputFiles cu buffer: fără căi pe disc cu diacritice). */
  async restore(json: string) {
    await this.page.setInputFiles('#restoreFile', { name: 'backup.json', mimeType: 'application/json', buffer: Buffer.from(json) });
  }
}
