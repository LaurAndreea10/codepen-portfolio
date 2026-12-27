import { test, expect } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { LeadScoringPage } from '../../pages/LeadScoringPage';

// ID-urile TC-xx și BUG-xx sunt aceleași ca în foaia de testare manuală.
const fixture = (name: string) => fileURLToPath(new URL(`../../fixtures/${name}`, import.meta.url));

let app: LeadScoringPage;

test.beforeEach(async ({ page }) => {
  app = new LeadScoringPage(page);
  await app.goto();
});

test.describe('Încărcare și model', () => {
  test('TC-01 pornește cu 64 de lead-uri demo și pragurile 30 / 50', async () => {
    await expect(app.leadsKpi).toHaveText('64');
    await expect(app.rows).toHaveCount(64);
    await expect(app.mqlSlider).toHaveValue('30');
    await expect(app.sqlSlider).toHaveValue('50');
    await expect(app.tableNote).toHaveText('64 din 64 lead-uri afișate.');
  });

  test('TC-02 pragul MQL rămâne mereu sub pragul SQL', async () => {
    await app.setRange(app.mqlSlider, 90);
    await app.setRange(app.sqlSlider, 20);
    const mql = Number(await app.mqlSlider.inputValue());
    expect(mql).toBeLessThan(20);
  });

  test('TC-03 punctele unei reguli sunt limitate la 50', async () => {
    await app.rulePoints(0).fill('500');
    await app.rulePoints(0).press('Tab');
    await expect(app.rulePoints(0)).toHaveValue('50');
  });

  test('TC-04 punctele șterse devin 0, fără NaN în tabel', async ({ page }) => {
    await app.rulePoints(0).fill('');
    await app.rulePoints(0).press('Tab');
    await expect(page.locator('#tbody')).not.toContainText('NaN');
    for (const score of await app.scores()) expect(Number.isFinite(score)).toBe(true);
  });

  test('TC-05 timp de înjumătățire 0 înseamnă fără scădere, fără NaN sau Infinity', async ({ page }) => {
    await app.setRange(app.halfLife, 0);
    await expect(page.locator('#tbody')).not.toContainText(/NaN|Infinity/);
    for (const score of await app.scores()) {
      expect(score).toBeGreaterThanOrEqual(0);
      expect(score).toBeLessThanOrEqual(100);
    }
  });

  test('pragurile se păstrează după reîncărcare (localStorage)', async ({ page }) => {
    await app.setRange(app.sqlSlider, 70);
    await page.reload();
    await expect(app.sqlSlider).toHaveValue('70');
  });
});

test.describe('Tabel: căutare, filtre, sortare', () => {
  test('filtrul SQL arată doar lead-uri SQL', async ({ page }) => {
    await app.stageButton('SQL').click();
    await expect(app.stageButton('SQL')).toHaveAttribute('aria-pressed', 'true');
    const stages = await page.locator('#tbody .stage').allTextContents();
    expect(stages.length).toBeGreaterThan(0);
    expect(new Set(stages)).toEqual(new Set(['SQL']));
    await expect(app.tableNote).toContainText(`${stages.length} din 64`);
  });

  test('sortarea după nume e alfabetică și marcată cu aria-sort', async ({ page }) => {
    await page.locator('[data-sort="name"]').click();
    const th = page.locator('th', { has: page.locator('[data-sort="name"]') });
    const dir = await th.getAttribute('aria-sort');
    const names = await app.names();
    const sorted = [...names].sort((a, b) => a.localeCompare(b, 'ro'));
    expect(names).toEqual(dir === 'descending' ? sorted.reverse() : sorted);
  });

  test('BUG-01 căutarea fără rezultat arată un mesaj și un buton care șterge filtrele', async ({ page }) => {
    await app.search.fill('zzzz-nimic');
    await expect(app.rows).toHaveCount(0);
    await expect(page.getByText('Niciun lead găsit.')).toBeVisible();
    await page.getByRole('button', { name: 'Șterge filtrele' }).click();
    await expect(app.rows).toHaveCount(64);
    await expect(app.search).toHaveValue('');
    await expect(app.search).toBeFocused();
    await expect(page.getByText('Niciun lead găsit.')).toBeHidden();
  });
});

test.describe('Import și export', () => {
  test('TC-09 CSV cu „;”, BOM, virgulă și ghilimele în celule e citit corect', async ({ page }) => {
    await app.importFile(fixture('edge-semicolon-bom.csv'));
    await expect(app.ioMessage).toContainText('Am importat 2 lead-uri.');
    await expect(app.rows).toHaveCount(2);
    expect(await app.names()).toEqual(expect.arrayContaining(['Pop, Ana', 'Ion Ionescu']));
    await expect(page.locator('#tbody')).toContainText('Firma "X"');
    await expect(page.locator('#tbody')).not.toContainText('NaN');
  });

  test('TC-13 un JSON invalid arată eroare și păstrează datele', async () => {
    await app.importFile(fixture('invalid.json'));
    await expect(app.ioMessage).toHaveText('Fișierul nu are formatul așteptat.');
    await expect(app.leadsKpi).toHaveText('64');
  });

  test('TC-16 exportul CSV se poate importa înapoi, cu aceleași scoruri', async ({ page }) => {
    const before = (await app.scores()).sort((a, b) => a - b);
    const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#expCsv').click()]);
    expect(download.suggestedFilename()).toBe('lead-scoring-studio-leads.csv');
    const buffer = await readFile(await download.path());

    // setInputFiles primește și un fișier din memorie, fără să-l salvezi pe disc
    page.once('dialog', d => d.accept());
    await app.fileInput.setInputFiles({ name: 'export.csv', mimeType: 'text/csv', buffer });
    await expect(app.ioMessage).toHaveText('Am importat 64 de lead-uri.');
    expect((await app.scores()).sort((a, b) => a - b)).toEqual(before);
  });

  test('BUG-04 importul cere confirmare și, confirmat, înlocuiește lead-urile (și după reîncărcare)', async ({ page }) => {
    let question = '';
    page.once('dialog', d => { question = d.message(); return d.accept(); });
    await app.fileInput.setInputFiles(fixture('two-leads.csv'));
    await expect(app.leadsKpi).toHaveText('2');
    expect(question).toBe('Înlocuiești cele 64 de lead-uri actuale cu 2 din fișier? Cele actuale se pierd; le poți exporta întâi în CSV.');
    await page.reload();
    await expect(app.leadsKpi).toHaveText('2');
  });

  test('BUG-04 importul anulat păstrează lead-urile', async () => {
    await app.importFile(fixture('two-leads.csv'), 'dismiss');
    await expect(app.ioMessage).toHaveText('Import anulat. Lead-urile au rămas neschimbate.');
    await expect(app.leadsKpi).toHaveText('64');
  });

  test('BUG-02 un CSV doar cu antet spune că nu are rânduri', async () => {
    await app.importFile(fixture('header-only.csv'));
    await expect(app.ioMessage).toHaveText('Fișierul nu are niciun rând de lead-uri, doar antetul.');
    await expect(app.leadsKpi).toHaveText('64');
  });

  test('BUG-03 un CSV fără coloana name spune ce coloană lipsește', async () => {
    await app.importFile(fixture('no-name.csv'));
    await expect(app.ioMessage).toHaveText('Lipsește coloana „name” din antet; e obligatorie.');
  });

  test('BUG-05 valorile neobișnuite sunt semnalate, cu rândurile lor', async () => {
    await app.importFile(fixture('edge-semicolon-bom.csv'));
    await expect(app.ioMessage).toContainText('Am importat 2 lead-uri.');
    await expect(app.ioMessage).toContainText('2 rânduri au valori neobișnuite');
    await expect(app.ioMessage).toContainText('rândurile 2, 3');
  });

  test('BUG-06 duplicatele sunt semnalate la import', async () => {
    await app.importFile(fixture('duplicates.csv'));
    await expect(app.ioMessage).toHaveText('Am importat 2 lead-uri. 1 rând e duplicat (același nume și aceeași companie).');
  });
});

test.describe('Model A, limbă, accesibilitate', () => {
  test('TC-17 „Revino la A” readuce exact regulile și cifrele lui A', async () => {
    await app.page.locator('#saveA').click();
    const sqlA = await app.sqlKpi.textContent();
    const pointsA = await app.rulePoints(0).inputValue();

    await app.rulePoints(0).fill('-50');
    await app.rulePoints(0).press('Tab');
    await app.setRange(app.sqlSlider, 90);
    await expect(app.sqlKpi).not.toHaveText(sqlA!);

    await app.page.locator('#restoreA').click();
    await expect(app.sqlKpi).toHaveText(sqlA!);
    await expect(app.rulePoints(0)).toHaveValue(pointsA);
  });

  test('TC-18 filtrul rămâne activ după schimbarea limbii', async () => {
    await app.stageButton('SQL').click();
    const shown = await app.rows.count();
    await app.langButton.click();
    await expect(app.page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(app.stageButton('SQL')).toHaveAttribute('aria-pressed', 'true');
    await expect(app.rows).toHaveCount(shown);
    await expect(app.tableNote).toHaveText(`Showing ${shown} of 64 leads.`);
  });

  test('TC-14 Enter deschide detaliile, Esc le închide, focusul revine pe rând', async ({ page }) => {
    const row = app.rows.first();
    await row.focus();
    await page.keyboard.press('Enter');
    await expect(app.detail).toBeVisible();
    await expect(page.locator('#dClose')).toBeFocused();
    await page.keyboard.press('Escape');
    await expect(app.detail).toBeHidden();
    await expect(row).toBeFocused();
  });

  test('TC-15 fără derulare orizontală și fără erori în consolă @mobile', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', e => errors.push(e.message));
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    await page.reload();
    await expect(app.rows.first()).toBeVisible();
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
});
