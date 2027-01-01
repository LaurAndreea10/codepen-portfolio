# Specificație: confirmare înainte de import (Lead Scoring Studio, BUG-04)

## Ce vreau
Când imporți un CSV cu lead-uri, aplicația te întreabă înainte să înlocuiască lead-urile existente și îți dă o șansă să anulezi.

## De ce
Acum importul înlocuiește toate lead-urile fără nicio întrebare, iar schimbarea rămâne după reîncărcare. Un fișier greșit șterge datele cuiva.

## Unde
- Fișiere: `lead-scoring-studio/index.html` (handlerul `#impFile` și textele RO/EN din obiectul `T`)
- Nu atinge: importul de reguli JSON, exportul, scoring-ul

## Criterii de acceptare
- [ ] Dat fiind că am 64 de lead-uri, când import un CSV cu 2, atunci văd o confirmare care spune „Înlocuiești 64 de lead-uri cu 2?”
- [ ] Când apăs Anulează, atunci rămân cele 64 de lead-uri și mesajul spune că importul a fost anulat
- [ ] Când confirm, atunci am 2 lead-uri, ca acum
- [ ] Textele există în RO și EN; confirmarea merge din tastatură

## Cum verificăm
- Test automat: `qa/playwright`, testul „BUG-04 importul cere confirmare…”. Când e reparat, Playwright îl raportează „expected to fail, but passed”: ștergi linia `test.fail` din el.
- Manual: importă `qa/playwright/fixtures/two-leads.csv`, apasă Anulează, apoi repetă și confirmă.

## În afara sarcinii
Anulare după import („undo”), detectarea duplicatelor (BUG-06), mesajele de eroare (BUG-02, BUG-03).
