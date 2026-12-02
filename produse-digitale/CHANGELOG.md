# Changelog — Produse digitale

## 1.2.2 — cod fără cifre pe ecran

- RO: Exemplul de cod din Game Jam Kit nu mai are cifre. GameKit primește nume fără cifre pentru aceleași funcții: `createLang` (alias `createI18n`), `access` (alias `a11y`) și atributele `data-t` / `data-t-label` (`data-i18n` merge în continuare). Demo-ul și starterul ZIP folosesc numele noi.
- RO: Dashboard Kit are variabile de culoare cu nume: `--lwd-brand`, `--lwd-accent`, `--lwd-pink`, `--lwd-green`, `--lwd-violet`. Vechile `--lwd-c1…--lwd-c5` sunt păstrate ca rezervă.
- EN: On-screen code samples no longer contain digits. GameKit adds digit-free aliases (`createLang`, `access`, `data-t`); Dashboard Kit adds named colour variables. Old names keep working.

## 1.2.1 — fără „A4” și „GA4” în texte

- RO: Fișele printabile și pagina principală spun „fișe printabile” și „formatul standard de hârtie” în loc de „A4”; widgeturile trimit evenimentul în „Google Analytics” în loc de „GA4”. Formatul de printare din CSS rămâne neschimbat.
- EN: Copy no longer shows “A4” or “GA4”: printables say “printable sheets” and “the standard paper size”, widgets say “Google Analytics”. The print CSS is unchanged.

## 1.2.0 — imagini Open Graph dedicate

- RO: Fiecare pagină are acum propria imagine de previzualizare (`assets/og/`), în estetica navy/cyan cu accent amber, Fraunces + Inter + JetBrains Mono, fără cifre. Paginile produselor au primit și `og:type`, `og:image:alt`, `twitter:card` și `twitter:image`.
- RO: Descrierea Open Graph a Game Jam Kit nu mai folosește prescurtarea cu cifre pentru accesibilitate.
- EN: Each page now has its own Open Graph image, plus `og:image:alt` and Twitter card tags; the Game Jam Kit description no longer uses the numeronym for accessibility.

## 1.1.0 — fără cifre pe ecran

- RO: Demo-urile nu mai afișează cifre: dashboard-ul arată tendințe și cuvinte (noile atribute `note`, `direction`, `hide-values`, `hide-counts`), widgeturile au premii în cuvinte, coduri din litere și progres vizual la memory, șabloanele au puncte în loc de numerotare, jocul arată stelele și timpul ca simboluri și bară, Starter Kit alege lansarea dintr-o listă, fișele au niveluri în cuvinte. Formulele și exercițiile de calcul din fișe rămân, pentru că sunt conținutul în sine.
- EN: Demos no longer show figures on screen; formulas and maths drills in the printables are kept as content.

## 1.0.0 — 2026-11-26

- RO: Pagină nouă „Produse digitale” (catalog bento, filtre pe categorii, roata norocului live, întrebări frecvente) și șase produse gratuite: Template Hub (6 șabloane Canva ca HTML/CSS editabil, export HTML și PNG), Gamified Marketing Widgets (4 Web Components cu eveniment `lw-win`), CRM Dashboard UI Kit (7 Web Components, 3 teme, ZIP), Marketing Starter Kit (ZIP cu 8 fișiere generat în browser), Fișe printabile (7 tipuri A4, PDF, răspunsuri) și Game Jam Kit (`gamekit.js`, joc demo Star Catch, ZIP de pornire).
- RO: Bază comună: RO/EN, dark/light, contrast ridicat, ZIP writer fără dependențe. Versiune într-un singur fișier: `index.pen.html`.
- RO: Testat în Chromium la 1366 și 390 px: fără erori în consolă, fără derulare laterală, ZIP-urile trec `zipfile.testzip()`, PNG și PDF se generează. Safari, Firefox, telefonul fizic și cititorul de ecran rămân de verificat.
- EN: New "Digital products" page and six free products combining Canva, front-end, marketing, games and education, all running in the browser with no backend. Shared RO/EN, theme, contrast and a dependency-free ZIP writer; single-file `index.pen.html`.
