# Marketing Lab — Istoric versiuni / Version History

## 1.0.1 — 2026-12-20

- RO: Accesibilitate: Butonul de limbă are numele accesibil care începe cu codul afișat (EN/RO), ca la comanda vocală (WCAG 2.5.3); butonul de istoric include numărul afișat.
- EN: Accessibility: The language button's accessible name starts with the code it shows (EN/RO), so voice control works (WCAG 2.5.3); the history button includes the count it shows.
- Versiunea anterioară / previous version: [v1.0.0](versions/v1.0.0/)

## 2026-11-07 — v1.0.0 · Finalizat / Completed

- RO: 15 instrumente funcționale de marketing, date și front-end într-o singură aplicație: UTM Builder & Campaign Tracker, calculator A/B testing (test z, intervale de încredere, mărimea eșantionului), Email Template Builder (tabele, CSS inline, buton VML pentru Outlook), Customer Journey Mapper, Lead Scoring Simulator, Cohort Retention Heatmap, Marketing Mix Dashboard (optimizare de buget), Design System & Component Library, mini-CRM în TypeScript strict (13 teste Vitest), Web Components (`<kpi-card>`, `<month-range-picker>`), PWA offline-first (IndexedDB + BroadcastChannel), SEO Inspector ca extensie Chrome Manifest V3, Performance Lab cu studiu de caz, audit de accesibilitate WCAG AA și „De la Canva la cod” (suprapunere, diferență, swipe, extragerea paletei).
- EN: 15 working marketing, data and front-end tools in one app: UTM Builder & Campaign Tracker, A/B testing calculator (z-test, confidence intervals, sample size), Email Template Builder (tables, inline CSS, VML button for Outlook), Customer Journey Mapper, Lead Scoring Simulator, Cohort Retention Heatmap, Marketing Mix Dashboard (budget optimiser), Design System & Component Library, strict TypeScript mini-CRM (13 Vitest tests), Web Components (`<kpi-card>`, `<month-range-picker>`), offline-first PWA (IndexedDB + BroadcastChannel), SEO Inspector as a Manifest V3 Chrome extension, Performance Lab with a case study, WCAG AA accessibility audit and “From Canva to code” (overlay, difference, swipe, palette extraction).
- Istoric de navigare: fiecare proiect are adresa lui (`#utm`, `#cohort`…), săgețile ← → sunt sincronizate cu Înapoi/Înainte din browser și rezistă la reîncărcare, panoul Istoric (tasta H) arată vizitele cu ora și timpul petrecut, iar pagina de start are „Continuă de unde ai rămas”.
- RO/EN, dark/light, navigare cu tastatura. `index.pen.html` = aceeași versiune într-un singur fișier, pentru CodePen.
- Teste automate în Chromium la 1366 și 390 px: toate cele 15 pagini se încarcă fără erori, istoricul (aplicație, browser, reîncărcare) funcționează, aplicația trece propriul audit WCAG AA în ambele teme. Telefonul fizic și cititorul de ecran rămân de verificat.
- Limite declarate: parametrii curbelor din Marketing Mix sunt ilustrativi; sincronizarea PWA e simulată (fără server); studiul de caz Performance nu are cifre precompletate.
