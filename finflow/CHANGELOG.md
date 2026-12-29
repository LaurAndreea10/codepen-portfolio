# FinFlow Contabilitate Pro · Istoric versiuni

## 2026-12-29 — v1.1.0 · Reparații din testare

- RO: Importul unui backup verifică întâi fișierul. Un JSON care nu e backup FinFlow (fără setări sau registru) e refuzat, cu mesaj clar, iar datele rămân neschimbate. Înainte, un astfel de fișier ștergea toate datele. (FF-03)
- RO: Un backup valid cere confirmare înainte să înlocuiască datele și arată câte tranzacții și facturi sunt acum și câte aduce backup-ul. (FF-03)
- RO: Modalul de adăugare e un dialog accesibil: `role="dialog"`, focus pe primul câmp, Esc îl închide, Tab rămâne în dialog, iar la închidere focusul revine pe butonul care l-a deschis. (FF-01)
- RO: Butonul „×” are nume accesibil („Închide”), toate etichetele din formulare sunt legate de câmpurile lor, iar mesajele scurte (toast) sunt anunțate de cititoarele de ecran. (FF-02)
- RO: În calculatorul de factură, o reducere negativă nu mai mărește baza. (FF-04)
- EN: Backup import is validated and confirmed before replacing data; the add dialog is keyboard- and screen-reader-accessible; negative discounts are ignored.
- Verificat cu testele Playwright din `qa/playwright` (43/43), testele service worker (`sw.test.cjs`, 6/6) și testul offline (`offline.browser.test.mjs`).

## v1.0.0

- Versiunea publicată înainte de testare: registru, facturi, TVA, calculatoare, reconciliere, rapoarte, închidere de lună, backup JSON, PWA offline.
- Arhivă: [versions/v1.0.0.html](versions/v1.0.0.html). Copia nu are service worker și își ține datele separat (cheie proprie în localStorage), ca să nu atingă datele din aplicația actuală.
