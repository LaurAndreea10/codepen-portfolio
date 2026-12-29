# FinFlow · Manual de utilizare / User guide

## Română

### Pornire

1. Deschide [FinFlow online](./) sau, pentru pachetul descărcat, `contabilitate-pro.html` într-un browser modern.
2. Pentru PWA și service worker, rulează fișierele prin HTTPS sau localhost.
3. Configurează forma juridică, activitatea, TVA și cotele de scenariu în **Setări & backup**.
4. Fă primul backup din **Centru producție** sau **Setări & backup**.

### Flux recomandat lunar

1. Introdu veniturile, cheltuielile și facturile.
2. Importă extrasul bancar în format CSV UTF-8.
3. Marchează mișcările bancare reconciliate.
4. Atașează/înregistrează documentele și asociază-le.
5. Verifică TVA, facturile restante și rapoartele.
6. Deschide **Rapoarte → Închide luna**.
7. Exportă backup JSON și raportul pentru contabil.

### Facturi

- `⎙` deschide versiunea tipăribilă/PDF din browser;
- `XML` exportă un XML de lucru;
- `✓` verifică câmpurile de bază;
- `✎` editează factura;
- `×` șterge după confirmare.

XML-ul exportat este un document de lucru și nu trebuie transmis fără validare în formatul cerut de sistemul RO e-Factura.

### Date și securitate

Datele sunt salvate în `localStorage` al browserului. Exportă backup periodic și nu folosi aplicația pe un dispozitiv partajat fără protecție. Conectorii externi nu sunt activi implicit.

## English

### Getting started

1. Open [FinFlow online](./) or, for the downloaded package, `contabilitate-pro.html` in a modern browser.
2. Use HTTPS or localhost for PWA installation and the service worker.
3. Configure legal form, activity, VAT status and scenario rates in **Settings & backup**.
4. Create a JSON backup before entering real data.

### Recommended monthly workflow

1. Record income, expenses and invoices.
2. Import a UTF-8 CSV bank statement.
3. Reconcile bank movements.
4. Register and associate supporting documents.
5. Review VAT, overdue invoices and reports.
6. Use **Reports → Close month**.
7. Export the JSON backup and the accountant report.

### Important limitation

FinFlow is an offline-first organization and estimation tool. It does not replace an authorized accountant, official filings, a qualified e-invoicing integration or legal/tax advice.
