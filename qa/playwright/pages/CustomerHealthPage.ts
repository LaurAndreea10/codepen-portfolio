import { expect, type Locator, type Page } from '@playwright/test';

/** Page Object pentru Customer Health Dashboard: același tipar ca LeadScoringPage. */
export class CustomerHealthPage {
  readonly page: Page;
  readonly rows: Locator;
  readonly tableNote: Locator;
  readonly search: Locator;
  readonly weightSum: Locator;
  readonly weights: Locator;
  readonly okThreshold: Locator;
  readonly badThreshold: Locator;
  readonly preset: Locator;
  readonly owner: Locator;
  readonly plan: Locator;
  readonly planCount: Locator;
  readonly detail: Locator;

  constructor(page: Page) {
    this.page = page;
    this.rows = page.locator('#tbody tr');
    this.tableNote = page.locator('#tableNote');
    this.search = page.locator('#q');
    this.weightSum = page.locator('#wSum');
    this.weights = page.locator('#weights input[type=range]');
    this.okThreshold = page.locator('#tOk');
    this.badThreshold = page.locator('#tBad');
    this.preset = page.locator('#preset');
    this.owner = page.locator('#owner');
    this.plan = page.locator('#plan');
    this.planCount = page.locator('#planCount');
    this.detail = page.locator('#detail');
  }

  async goto() {
    await this.page.goto('customer-health/');
    await expect(this.rows.first()).toBeVisible();
  }

  band(b: 'all' | 'bad' | 'warn' | 'ok') {
    return this.page.locator(`#bandFilter [data-band="${b}"]`);
  }

  /** Suma în euro dintr-un KPI afișat în format românesc („148.938 EUR”). */
  async euros(id: string): Promise<number> {
    const text = await this.page.locator(`#${id}`).innerText();
    return Number(text.replace(/[^\d]/g, ''));
  }

  async healthScores(): Promise<number[]> {
    return (await this.page.locator('#tbody .hs b').allTextContents()).map(Number);
  }
}
