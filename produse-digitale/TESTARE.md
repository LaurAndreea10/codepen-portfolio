# Test de mână cu cititorul de ecran — Widgets și Dashboard Kit

Lista de pași pentru verificarea reală, pe telefon. Deschide `widgets/` (apoi `dashboard-kit/`) în browserul telefonului, pornește cititorul de ecran și treci prin fiecare widget doar cu gesturi.

- **iPhone · VoiceOver:** Configurări → Accesibilitate → VoiceOver. Glisezi la dreapta / stânga ca să treci de la un element la altul, atingi de două ori ca să activezi.
- **Android · TalkBack:** Setări → Accesibilitate → TalkBack. Aceleași gesturi: glisare pentru navigare, atingere dublă pentru activare.

Notează lângă fiecare punct: ✅ merge, ⚠️ merge, dar sună ciudat, ❌ blocat.

## Roata norocului

- [ ] Roata se anunță ca imagine, cu lista premiilor.
- [ ] Butonul „Învârte roata” se poate activa; în timpul rotirii se aude „Se învârte…” sau butonul apare inactiv.
- [ ] La final se aude rezultatul: „Ai câștigat: …” sau „Nu de data asta — …”.
- [ ] Codul e citit ca „Codul tău: …”.
- [ ] După „Copiază codul” se aude „Copiat”; codul chiar ajunge în clipboard (lipește-l în Notițe).

## Card de răzuit

- [ ] Înainte de dezvăluire, cardul se anunță ca acoperit și premiul **nu** se aude.
- [ ] Butonul „Dezvăluie” funcționează; după el, focusul ajunge pe „Copiază codul”.
- [ ] Se aud premiul, „Codul tău: …” și apoi „Copiat”.

## Quiz

- [ ] După fiecare răspuns, focusul trece pe întrebarea următoare și ea e citită.
- [ ] La final se aude „Recomandarea noastră” și numele recomandării.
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

## Dashboard Kit

- [ ] Fiecare card KPI se citește ca grup cu numele lui, valoarea și nota; săgeata nu se aude ca „triunghi”, iar direcția apare în cuvinte doar când valoarea sau nota n-o spun deja.
- [ ] Graficul cu bare spune titlul, bara cea mai mare și pe cea mai mică, în cuvinte.
- [ ] Donutul spune sursele de la cea mai mare la cea mai mică; legenda se citește ca listă.
- [ ] Pipeline-ul citește etapele, fără bare goale anunțate ca imagini.
- [ ] În tabel: căutarea anunță „Tabel actualizat” sau „Niciun rezultat”; sortarea spune „crescător / descrescător” la antetul coloanei; după „Pagina următoare”, focusul rămâne pe buton.
- [ ] „Date noi” și schimbarea perioadei anunță „Date noi în dashboard”.

Ce găsești cu ⚠️ sau ❌ trece într-un issue sau într-un mesaj, cu widgetul, telefonul și ce s-a auzit.
