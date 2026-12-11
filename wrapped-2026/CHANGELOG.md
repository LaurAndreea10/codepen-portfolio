# Wrapped 2026 — Istoric versiuni / Version History

## 2026-12-11 — v1.0.0 · Finalizat / Completed

- RO: Recapitularea anului 2026 ca pagină de povestit, cu secțiuni care apar la derulare: commit-uri, zile active și pull request-uri îmbinate, graficul lunar (commit-uri și pagini noi), cea mai plină zi și cea mai lungă serie, ora și zilele în care lucrez, numărul de proiecte și împărțirea pe categorii, toate CodePen Challenges și proiectele terminate recent.
- EN: The 2026 year in review as a scroll story: commits, active days and merged pull requests, the monthly chart (commits and new pages), the busiest day and longest streak, the hours and weekdays I work, the project count and categories, every CodePen Challenge and the recently finished projects.
- Cifrele vin doar din surse reale: `git log` al repository-ului, `projects.json` și `portfolio-config.js`, adunate de `scripts/build-wrapped.mjs` în `data/wrapped-2026.json`. Nimic nu e estimat sau scris de mână.
- Pentru actualizare (de exemplu la 31 decembrie): `git fetch --shallow-since=2026-01-01 origin main`, apoi `node scripts/build-wrapped.mjs origin/main`.
- Grafice SVG cu descrieri pentru cititoarele de ecran, numere care cresc la apariție (oprite cu mișcare redusă), bară de progres, butoane de distribuire (Web Share sau copiere link). RO/EN, temă întunecată implicit și luminoasă.
- Teste automate în Chromium la 1280 și 390 px (cu mișcare redusă la 390): fără erori în consolă, fără derulare orizontală, toate secțiunile vizibile după derulare. Telefonul fizic și cititorul de ecran rămân de verificat.
