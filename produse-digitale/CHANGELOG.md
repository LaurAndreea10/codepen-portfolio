# Changelog — Produse digitale

## 1.4.0 — schiță: Verificator de accesibilitate

- RO: Pagină nouă, deocamdată schiță (`accesibilitate/`, `noindex`, nelegată din studio și din sitemap): o listă pe pași, în română, pentru magazinele online mici: fotografii și conținut, navigare, citire, coș-cont-plată, informații și ajutor. Fiecare rând are „Cum verifici”, cu un test pe care îl faci singur, și răspunsurile Da / Parțial / Nu / Nu știu. Lista „De reparat mai întâi” se completează singură, iar răspunsurile rămân în browser.
- RO: Pagina spune clar că nu înlocuiește un audit sau un sfat juridic și trimite la textele oficiale (legea română, directiva europeană, Europa ta). Fără cifre pe ecran, RO/EN, temă, contrast ridicat, tastatură și cititoare de ecran (fieldset/legend, regiune de stare care vorbește doar la schimbări importante).
- RO: Urmează în prototip: raport descărcabil, declarație de accesibilitate generată, apoi test cu proprietari de magazine.
- EN: New draft page: a plain-language accessibility checklist for small online shops, with self-tests, a “fix first” list and links to the official texts. Not indexed or linked yet.

## 1.3.3 — iconițele din Memory au nume clare

- RO: În Memory, cartonașele întoarse nu mai au ca nume emoji-ul, care pe telefon se citea cu numele lui oficial („om de zăpadă fără zăpadă”) sau deloc. Acum se aude un nume scurt, în limba widgetului: brad, cadou, om de zăpadă, fulg de nea, clopoțel, ren, iar pentru varianta standard căpșună, lămâie, kiwi, afine, piersică, struguri. La fel în anunțuri („Carte întoarsă: clopoțel”, „Pereche găsită: brad”).
- RO: Atribut nou, opțional: `icon-names="nume|nume|…"`, pentru iconițe proprii, în aceeași ordine ca `icons`. Fără el, iconițele necunoscute se citesc ca înainte.
- RO: Verificat în Chromium, prin arborele de accesibilitate, pe varianta Crăciun (RO și EN): roata, cardul de răzuit, quizul, memory, butonul ❄ și ninsoarea la mișcare redusă. Testul de mână cu VoiceOver și TalkBack rămâne de făcut. index.pen.html e sincronizat.
- EN: Memory cards now have short spoken names in the widget's language instead of the raw emoji, plus an optional `icon-names` attribute for custom icons.

## 1.3.2 — fără „Istoric” în subsol, listă de test pentru Crăciun

- RO: Subsolul studioului nu mai trimite la CHANGELOG.md: fișierul se deschidea ca text brut, cu numere de versiune pe ecran. Istoricul rămâne în repo, la legătura GitHub din subsol. Același lucru și în index.pen.html.
- RO: TESTARE.md are o secțiune nouă pentru varianta Crăciun a widgeturilor și pentru butonul ❄ (decorul de iarnă), de verificat cu VoiceOver și TalkBack.
- EN: The studio footer no longer links to the raw CHANGELOG.md (version numbers on screen); TESTARE.md gains a Christmas-preset and winter-decor section for the manual screen-reader test.

## 1.3.1 — roata păstrează focusul, paletele au nume

- RO: Roata nu mai pierde focusul cât se învârte: butonul rămâne focalizat și anunțat ca inactiv, iar o a doua apăsare nu o repornește.
- RO: Pagina Widgets are un titlu pentru zona de configurare, vizibil doar pentru cititoarele de ecran, ca ordinea titlurilor să fie corectă.
- RO: Template Hub: paletele au nume de culori („Cyan și amber”, „Violet și roz”) în loc de numere, în RO și EN.
- EN: The wheel keeps focus while spinning, the Widgets configurator has a screen-reader heading, and Template Hub palettes are named by colour instead of numbered.

## 1.3.0 — ediția de iarnă

- RO: Decor de iarnă pe toate paginile: ghirlandă de beculețe sub antet și ninsoare discretă. Pornește singur în decembrie și se oprește după Bobotează; butonul ❄ din antet îl oprește (alegerea rămâne salvată). Ninsoarea nu apare la mișcare redusă, la contrast ridicat și la printare. Pentru test: `?iarna=1` sau `?iarna=0`.
- RO: Studioul are o secțiune „Gata de sărbători”, vizibilă doar în sezon, cu legături spre variantele de mai jos.
- RO: Template Hub: șablon nou „Felicitare de Crăciun” (filtrul Sărbători) și o paletă verde cu amber; în sezon se deschide primul.
- RO: Widgets: varianta „Crăciun” — roata și cardul de răzuit cu premii de sărbători, memory cu iconițe de iarnă, quizul „Ce cadou i se potrivește?” și codul CRACIUN. Se alege din butoanele Standard / Crăciun sau cu `?preset=craciun`.
- RO: Fișe printabile: „Scrisoare către Moș Crăciun” (scris și desen) și „Numără podoabele” (cu răspunsuri).
- RO: Game Jam Kit: Star Catch de iarnă — prinzi cadouri cu sania, eviți cărbunii, ninge (fulgii stau pe loc la mișcare redusă). Proiectul de pornire rămâne varianta clasică.
- RO: Pagina principală: cardurile din „Cum sunt construite” au un romb în loc de numerotare.
- EN: Winter edition: automatic seasonal decor in December with an off switch, a holiday section on the studio page, a Christmas card template, a Christmas widget preset and gift quiz, two Christmas printables and a winter skin for Star Catch. The "How they are built" cards no longer show numbers.

## 1.2.5 — widgeturi care se aud o singură dată

- RO: Rezultatele widgeturilor nu mai sunt regiuni live cu buton înăuntru. Câștigul se anunță într-o singură propoziție („Ai câștigat: … Codul tău: …”), iar „Copiat” nu mai repetă tot rezultatul.
- RO: Roata anunță „Se învârte…” și „Nu de data asta — …”. Când are o singură încercare, focusul trece pe „Copiază codul” în loc să se piardă pe butonul inactiv.
- RO: Cardul de răzuit nu mai citește premiul de două ori după dezvăluire.
- RO: Quiz: întrebarea următoare se aude o singură dată (prin focus), iar recomandarea se citește împreună cu numele ei. Cadrul quiz-ului nu se mai redesenează la fiecare pas, ca anunțurile să ajungă la cititorul de ecran. Numele recomandării are contrast suficient (subliniere cyan, text închis). „Reia” mută focusul pe prima întrebare.
- RO: Memory anunță câștigul cu tot cu cod și mesajul „Aproape!”; „Reia” mută focusul pe prima carte.
- RO: `TESTARE.md` notează ce a trecut deja în verificarea automată și ce rămâne pentru telefon. `index.pen.html` e sincronizat.
- EN: Widgets are heard once: results are announced as one sentence, copy no longer re-reads the result, quiz questions are read only through focus, the scratch prize is not repeated, focus is kept after a single-try spin and after restart; quiz result contrast fixed.

## 1.2.4 — widgeturi pregătite pentru testul cu VoiceOver și TalkBack

- RO: Roata și cardul de răzuit au acum regiunea lor de anunțuri, ca „Copiat” să fie citit la fel ca în quiz și memory; bifa din „Copiat” nu mai e citită cu voce.
- RO: Codul e anunțat „Codul tău: …”. Dacă browserul nu permite copierea, codul rămâne selectat și se anunță că trebuie copiat manual, în loc să spună „Copiat”.
- RO: Memory anunță prima carte întoarsă, spune ce carte a fost a doua când nu se potrivesc, iar perechile găsite se citesc „…, Pereche găsită”. Contoarele vizuale de mutări și perechi nu mai sunt citite fără conținut.
- RO: Pagina Widgets: jurnalul de evenimente nu mai afișează ora (fără cifre pe ecran) și nu mai e regiune live, ca să nu vorbească peste rezultatul widgetului.
- RO: Listă nouă de pași pentru testul de mână pe telefon: `TESTARE.md`. `index.pen.html` e sincronizat.
- EN: Widgets ready for the VoiceOver/TalkBack hand test: copy is announced in every widget, failed copies are honest, Memory announces turned and matched cards, the event log shows no time and no longer speaks over the widget; new `TESTARE.md` checklist.

## 1.2.3 — exemple de cod fără cifre pe ecran

- RO: Dashboard Kit: culorile de temă au nume — `--lwd-brand`, `--lwd-accent`, `--lwd-tint-a`, `--lwd-tint-b`, `--lwd-tint-c`. Vechile variabile numerotate funcționează în continuare, ca rezervă.
- RO: Game Jam Kit: aliasuri noi `createLang` și `access` (pentru `createI18n` și `a11y`), atributele `data-text` / `data-text-label` alături de cele vechi și `util.clear(ctx)`; exemplul de pe pagină nu mai conține cifre.
- RO: Widgets: fragmentul de integrare folosește `id="promo"`.
- EN: Digit-free names in on-screen code samples (named dashboard colour variables, `createLang`, `access`, `data-text`, `util.clear`), with the old names kept for compatibility.

## 1.2.2 — widgeturi mai prietenoase cu cititoarele de ecran

- RO: Cardul de răzuit nu mai lasă cititorul de ecran să spună premiul înainte de Dezvăluie; după dezvăluire, focusul trece pe butonul de copiere.
- RO: Quizul nu mai ține butoanele într-o regiune live: după fiecare răspuns, focusul merge pe întrebare și întrebarea e anunțată; la final se anunță recomandarea. Răspunsurile implicite nu mai au cifre („O echipă mică”, „O echipă mare”).
- RO: Memory anunță „Pereche găsită” și „Nu se potrivesc”, perechile găsite sunt marcate ca inactive, iar iconițele cartonașelor ascunse nu se mai văd în niciun browser (și nu mai apar în oglindă).
- RO: Copierea codului e anunțată; selectorul de widget de pe pagină folosește butoane apăsate, nu file fără panou.
- EN: Screen reader fixes for the scratch card, quiz and memory widgets; quiz defaults without numbers; copy is announced; the widget picker uses pressed buttons instead of tabs.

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
