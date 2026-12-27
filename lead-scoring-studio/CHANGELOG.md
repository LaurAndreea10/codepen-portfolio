# Lead Scoring Studio — Istoric versiuni / Version History

## 2026-12-27 — v1.1.0 · Import sigur / Safe import

- RO: Importul unui CSV cere confirmare înainte să înlocuiască lead-urile existente („Înlocuiești cele 64 de lead-uri actuale cu 2 din fișier?”); la Anulează, datele rămân neschimbate.
- EN: Importing a CSV now asks before replacing existing leads; Cancel leaves the data unchanged.
- Mesaje de import care spun ce e greșit: fișier doar cu antet, coloana „name” lipsă, format invalid.
- Avertismente după import pentru rânduri duplicate (același nume și companie) și pentru valori neobișnuite (negative, nenumerice sau foarte mari), cu numerele rândurilor.
- Căutarea fără rezultat arată „Niciun lead găsit.” și un buton care șterge filtrele.
- Repară BUG-01…BUG-06 din foaia de testare; verificat cu testele Playwright din `qa/playwright` (29/29).

## 2026-12-10 — v1.0.0 · Finalizat / Completed

- RO: Studio de lead scoring într-o singură pagină: reguli vizuale de fit (rol, mărimea companiei, industrie, țară, sursă, e-mail personal) și de implicare (e-mailuri, clicuri, vizite pe Prețuri, demo, webinar, cont de probă, dezabonare), cu puncte pozitive sau negative și reguli care se pot opri sau porni. Implicarea scade în timp (timp de înjumătățire reglabil), iar pragurile MQL și SQL se mută cu glisoare.
- EN: Single-page lead scoring studio: visual fit rules (role, company size, industry, country, source, personal email) and engagement rules (emails, clicks, pricing visits, demo, webinar, trial, unsubscribe), with positive or negative points and rules you can switch on and off. Engagement decays over time (adjustable half-life) and the MQL and SQL thresholds move with sliders.
- Explicația scorului: pentru fiecare lead, ce regulă a adus câte puncte, cât a scăzut implicarea și ce acțiuni l-ar aduce până la SQL.
- Calitatea modelului, pe istoricul de conversii: AUC, precizie și recall SQL, lift și rata de conversie pe intervale de scor. Compararea a două modele (A salvat vs. modelul curent) și revenirea la A.
- 64 de lead-uri demonstrative generate determinist, patru șabloane (B2B SaaS, e-commerce, agenție, gol), import CSV (virgulă sau punct și virgulă) și JSON, export CSV cu scor și etapă, export JSON al modelului. Totul se salvează local în browser.
- RO/EN, dark/light, tabel sortabil și filtrabil din tastatură, dialog accesibil, mișcare redusă respectată.
- Teste automate în Chromium la 1280 și 390 px: fără erori în consolă, fără derulare orizontală, toate șabloanele, comparația, dialogul, limba și tema verificate. Telefonul fizic și cititorul de ecran rămân de verificat.
- Limite declarate: datele sunt fictive; conversiile istorice sunt simulate, deci cifrele de calitate arată cum funcționează metoda, nu performanța unui model real.
