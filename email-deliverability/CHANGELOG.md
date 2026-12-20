# Email Deliverability Checker — Istoric versiuni / Version History

## 1.0.1 — 2026-12-20

- RO: Accesibilitate: Butonul de limbă are numele accesibil care începe cu codul afișat (EN/RO), ca la comanda vocală (WCAG 2.5.3); al doilea e-mail din inbox-ul de previzualizare are contrast complet și e ascuns cititoarelor de ecran (e decor).
- EN: Accessibility: The language button's accessible name starts with the code it shows (EN/RO), so voice control works (WCAG 2.5.3); the second email in the inbox preview has full contrast and is hidden from screen readers (decoration).
- Versiunea anterioară / previous version: [v1.0.0](versions/v1.0.0/)

## 2026-12-11 — v1.0.0 · Finalizat / Completed

- RO: Verificator de livrabilitate e-mail care lucrează complet în browser, pe textul lipit: SPF (sintaxă, înregistrări duble, limita de 10 căutări DNS, `+all`/`?all`/`~all`/`-all`, `ptr`, șiruri peste 255 de caractere), DKIM (cheie goală sau revocată, lungimea aproximativă a cheii, mod de test, selector) și DMARC (sintaxă, politică, rapoarte `rua`, `pct`).
- EN: Email deliverability checker that works entirely in the browser on pasted text: SPF (syntax, duplicate records, the 10 DNS lookup limit, `+all`/`?all`/`~all`/`-all`, `ptr`, strings over 255 characters), DKIM (empty or revoked key, approximate key length, test mode, selector) and DMARC (syntax, policy, `rua` reports, `pct`).
- Alinierea SPF și DKIM cu domeniul din From (domeniu organizațional simplificat, inclusiv .co.uk și .com.ro).
- Conținut: lungimea subiectului, majuscule, „!!!”, emoji, RE:/FWD: fals, preheader, mărimea mesajului față de tăierea de ~102 KB, imagini fără `alt`, mesaje aproape numai din imagini, linkuri `http://`, scurtătoare de linkuri, text de link care arată alt domeniu decât destinația, formulare și scripturi, link de dezabonare, formulări riscante în RO și EN.
- Cerințele Gmail și Yahoo din 2024 pentru expeditorii de volum: SPF și DKIM, DMARC, aliniere, dezabonare dintr-un clic și rata de reclamații spam sub 0,3%.
- Scor 0–100, verdict, fiecare problemă cu explicația și remedierea; raport copiabil sau descărcabil în Markdown.
- Previzualizare în inbox pe desktop și telefon, mesajul într-un cadru izolat fără scripturi, în mod luminos, întunecat simulat sau la lățime de telefon. Imaginile externe apar ca înlocuitori cu textul alternativ, deci previzualizarea nu face cereri către alte servere.
- Exemple cu domeniile rezervate `example.com` / `example.net`: configurare corectă, greșeli tipice și formular gol. RO/EN, dark/light.
- Teste automate în Chromium la 1280 și 390 px: fără erori în consolă și fără derulare orizontală; exemplele, editarea, limba și exportul verificate. Telefonul fizic și cititorul de ecran rămân de verificat.
- Limite declarate: nu interoghează DNS-ul real și nu trimite e-mailuri, deci nu vede reputația IP-ului sau a domeniului; lungimea cheii DKIM e estimată din textul cheii.
