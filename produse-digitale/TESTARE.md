# Test de mână cu cititorul de ecran — Gamified Widgets

Lista de pași pentru verificarea reală, pe telefon. Deschide `widgets/` în browserul telefonului, pornește cititorul de ecran și treci prin fiecare widget doar cu gesturi.

- **iPhone · VoiceOver:** Configurări → Accesibilitate → VoiceOver. Glisezi la dreapta / stânga ca să treci de la un element la altul, atingi de două ori ca să activezi.
- **Android · TalkBack:** Setări → Accesibilitate → TalkBack. Aceleași gesturi: glisare pentru navigare, atingere dublă pentru activare.

> Verificarea automată (Chromium, arborele de accesibilitate, axe-core) a trecut pe toate punctele de mai jos: anunțurile se aud o singură dată, focusul nu se pierde, codul ajunge în clipboard. Ce nu poate prinde ea e cum sună totul în VoiceOver și TalkBack, pe un telefon adevărat, așa că lista rămâne pentru testul de mână.

Notează lângă fiecare punct: ✅ merge, ⚠️ merge, dar sună ciudat, ❌ blocat.

## Roata norocului

- [ ] Roata se anunță ca imagine, cu lista premiilor.
- [ ] Butonul „Învârte roata” se poate activa; în timpul rotirii se aude „Se învârte…”.
- [ ] La final se aude rezultatul, o singură dată: „Ai câștigat: …” sau „Nu de data asta — …”.
- [ ] Cu „O singură încercare” bifat, după câștig focusul ajunge pe „Copiază codul”.
- [ ] Codul e citit ca „Codul tău: …”.
- [ ] După „Copiază codul” se aude „Copiat”; codul chiar ajunge în clipboard (lipește-l în Notițe).

## Card de răzuit

- [ ] Înainte de dezvăluire, cardul se anunță ca acoperit și premiul **nu** se aude.
- [ ] Butonul „Dezvăluie” funcționează; după el, focusul ajunge pe „Copiază codul”.
- [ ] Premiul se aude o singură dată, apoi „Codul tău: …” și, după copiere, „Copiat”.

## Quiz

- [ ] După fiecare răspuns, focusul trece pe întrebarea următoare și ea e citită o singură dată.
- [ ] La final se aude „Recomandarea noastră” împreună cu numele recomandării.
- [ ] După „Reia”, focusul ajunge pe prima întrebare.
- [ ] Copierea codului și butonul „Reia” funcționează.

## Memory

- [ ] Cartonașele ascunse se citesc „Carte ascunsă”.
- [ ] La prima carte întoarsă se aude „Carte întoarsă: …” (numele iconiței).
- [ ] La a doua: „Pereche găsită: …” sau iconița ei urmată de „Nu se potrivesc”.
- [ ] Perechile găsite se citesc „…, Pereche găsită” și apar ca inactive.
- [ ] La final se aude mesajul de câștig și codul se poate copia.

## Pagina de configurare

- [ ] Butoanele Roată / Răzuit / Quiz / Memory se anunță ca butoane apăsate sau neapăsate.
- [ ] Jurnalul de evenimente nu mai vorbește singur după un câștig; îl poți citi când ajungi la el.
- [ ] Butoanele EN, temă și contrast ridicat se pot folosi; widgetul trece pe limba aleasă.

Ce găsești cu ⚠️ sau ❌ trece într-un issue sau într-un mesaj, cu widgetul, telefonul și ce s-a auzit.
