import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Page Object pentru Lead Scoring Studio.
 * Testele vorbesc în limbajul aplicației (importă, caută, filtrează),
 * iar selectorii stau într-un singur loc.
 */
export class LeadScoringPage {
  readonly page: Page;
  readonly leadsKpi: Locator;
  readonly mqlKpi: Locator;
  readonly sqlKpi: Locator;
  readonly mqlSlider: Locator;
  readonly sqlSlider: Locator;
  readonly halfLife: Locator;
  readonly search: Locator;
  readonly rows: Locator;
  readonly tableNote: Locator;
  readonly ioMessage: Locator;
  readonly fileInput: Locator;
  readonly detail: Locator;
  readonly langButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.leadsKpi = page.locator('#kLeads');
    this.mqlKpi = page.locator('#kMql');
    this.sqlKpi = page.locator('#kSql');
    this.mqlSlider = page.locator('#mqlT');
    this.sqlSlider = page.locator('#sqlT');
    this.halfLife = page.locator('#halfLife');
    this.search = page.getByRole('searchbox');
    this.rows = page.locator('#tbody tr');
    this.tableNote = page.locator('#tableNote');
    this.ioMessage = page.locator('#ioMsg');
    this.fileInput = page.locator('#impFile');
    this.detail = page.getByRole('dialog');
    this.langButton = page.locator('#langBtn');
  }

  /** Deschide pagina cu memoria browserului goală (fiecare test are oricum context nou). */
  async goto() {
    await this.page.goto('lead-scoring-studio/');
    await expect(this.rows.first()).toBeVisible();
  }

  async setRange(slider: Locator, value: number) {
    await slider.fill(String(value)); // pe input[type=range], fill setează valoarea și declanșează input/change
  }

  /**
   * Importă un fișier. Peste lead-uri existente, aplicația cere confirmare (confirm());
   * `answer` spune ce răspundem: 'accept' (implicit) sau 'dismiss'.
   */
  async importFile(path: string, answer: 'accept' | 'dismiss' = 'accept') {
    this.page.once('dialog', d => (answer === 'accept' ? d.accept() : d.dismiss()));
    await this.fileInput.setInputFiles(path);
  }

  stageButton(stage: 'all' | 'SQL' | 'MQL' | 'Lead') {
    return this.page.locator(`#stageFilter [data-stage="${stage}"]`);
  }

  rulePoints(index: number) {
    return this.page.locator('#rules .pts').nth(index);
  }

  /** Scorul afișat pe fiecare rând, în ordinea din tabel. */
  async scores(): Promise<number[]> {
    return (await this.page.locator('#tbody .score b').allTextContents()).map(Number);
  }

  async names(): Promise<string[]> {
    return this.page.locator('#tbody .who').allTextContents();
  }
}
