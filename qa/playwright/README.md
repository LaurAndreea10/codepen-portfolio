# Teste automate: Playwright + TypeScript

Teste web și API pentru portofoliu. Proiecte acoperite: **Lead Scoring Studio** și **Customer Health Dashboard** (`tests/web/customer-health.spec.ts`, bug-uri CH-01…CH-03); ID-urile `TC-xx` și `BUG-xx` sunt aceleași ca în foaia de testare manuală.

## Pornire

```bash
cd qa/playwright
npm ci
npx playwright install chromium
npm test              # toate testele (pornește singur un server local)
npm run test:ui       # modul UI: rulezi și urmărești pas cu pas
npm run report        # raportul HTML al ultimei rulări
```

Alte comenzi:

| Comandă | Ce face |
| --- | --- |
| `npm run test:web` | doar testele din browser (desktop + mobil) |
| `npm run test:api` | doar testele de API pe `projects.json` |
| `npm run test:live` | aceleași teste pe site-ul publicat pe GitHub Pages |
| `npx playwright test -g "TC-16"` | un singur test, după nume |
| `npx playwright codegen http://127.0.0.1:4173/lead-scoring-studio/` | înregistrează clicuri și generează cod |

## Structură

```
playwright.config.ts      proiectele web, mobile și api; serverul local
pages/LeadScoringPage.ts  Page Object: selectorii și acțiunile într-un singur loc
tests/web/                testele din browser
tests/api/                testele de API (fără browser, doar request)
fixtures/                 fișierele CSV/JSON folosite la import
scripts/serve.mjs         server static fără dependențe
```

## Bug-uri cunoscute

Testele marcate cu `test.fail(...)` descriu comportamentul corect pentru un bug încă nereparat (BUG-01, 02, 03, 04, 06). Ele trec cât timp bug-ul există. Când repari bug-ul, Playwright le raportează ca „expected to fail, but passed”: atunci ștergi linia `test.fail` și testul devine un test de regresie obișnuit.
