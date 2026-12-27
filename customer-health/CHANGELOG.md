# Customer Health Dashboard — Istoric versiuni / Version History

## 2026-12-27 — v1.1.0 · Reparații din testare / Fixes from testing

- RO: Căutarea fără rezultat arată „Niciun client găsit.” și un buton care șterge toate filtrele (căutare, etapă, reînnoiri, responsabil) și mută focusul în căutare. (CH-01)
- RO: Pe telefon (390 px), formularul de intervenții nu mai iese din ecran; câmpurile se așază pe rânduri. (CH-02)
- RO: Cu toate ponderile pe 0, aplicația avertizează și componentele contează egal, în loc să marcheze toți clienții „Critic” cu scorul 0. (CH-03)
- EN: Empty search state with a clear-filters button, no horizontal scroll on phones, and a warning (with equal weights as fallback) when every weight is 0.
- Verificat cu testele Playwright din `qa/playwright` (43/43) și în browser la 390 px.

## 2026-12-10 — v1.0.0 · Finalizat / Completed

- RO: Dashboard de customer health pentru echipele de Customer Success: scor de sănătate 0–100 pentru 48 de clienți, din șapte componente (utilizare, tendință pe 4 săptămâni, adopția a 6 funcții cheie, suport, NPS, relație, facturare) cu ponderi reglabile și patru profiluri (echilibrat, produs pe bază de utilizare, enterprise, doar NPS ca contraexemplu). Praguri „Sănătos” și „Critic” reglabile.
- EN: Customer health dashboard for Customer Success teams: a 0–100 health score for 48 customers from seven components (usage, 4-week trend, adoption of 6 key features, support, NPS, relationship, billing) with adjustable weights and four profiles (balanced, product-led, enterprise, NPS-only as a counter-example). Adjustable "Healthy" and "Critical" thresholds.
- Indicatori: MRR total, MRR la risc, sănătate medie, reînnoiri în 90 de zile la risc, NPS. Harta clienților (sănătate × MRR pe scară logaritmică, mărime = licențe, contur = reînnoire în 90 de zile), cu puncte care se pot deschide din tastatură.
- Tabel cu utilizarea pe 8 săptămâni (sparkline), filtre după categorie, responsabil și reînnoiri apropiate. Fișa clientului explică fiecare componentă, ce trage scorul în jos și acțiunea potrivită; acțiunile se adaugă într-un plan care se salvează în browser. Export CSV.
- Verificare pe 120 de reînnoiri trecute (simulate): rata de plecare pe categorie, AUC, plecări prinse, alarme false și MRR pierdut, recalculate la fiecare schimbare de pondere.
- RO/EN, dark/light, mișcare redusă respectată, dialog accesibil, fără derulare orizontală la 390 px.
- Teste automate în Chromium la 1280 și 390 px: fără erori în consolă; profiluri, filtre, fișa clientului, planul (inclusiv după reîncărcare), limba și tema verificate. Telefonul fizic și cititorul de ecran rămân de verificat.
- Limite declarate: clienții și istoricul de reînnoiri sunt fictive, deci cifrele arată metoda, nu rezultatele unei companii reale.
