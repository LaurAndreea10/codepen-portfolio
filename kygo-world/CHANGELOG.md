# Kygo World — istoric al versiunilor / Version history

## 2026-12-11 · Kygo: Pe Urme v1.3.0 · Regiunea 3: Pădurea înzăpezită / Region 3: the Snowy Forest
- RO: regiune nouă de iarnă în [`pe-urme/`](pe-urme/?region=winter), lângă cabana dintre fulgi, tot doar joacă, fără întrebări:
  - **6 cadouri îngropate** în nămeți: lătratul (B) le scoate la suprafață, le iei atingându-le.
  - **5 oameni de zăpadă** de îmbrăcat cu E: fular și nas de morcov, căciulă cu moț, joben și mătură, sau papion cu buline ca al lui Kygo (apeși din nou pentru altă ținută).
  - **18 turte dulci** de ronțăit.
- Pădurea pornește gri și se luminează pe măsură ce progresezi: ferestrele cabanei, felinarele de pe alee și beculețele bradului mare se aprind pe rând, iar steaua din vârf se aprinde la final. Ninge continuu (oprit în Mișcare redusă), lacul e înghețat, iar pe deal stă o sanie.
- Sunete și subtitrări de iarnă: clopoței de sanie, vânt, săpat în zăpadă; melodie pe gamă de clopoței. Evenimentul „❄️ Iarna lui Kygo” (decembrie – 7 ianuarie) dă insigna Iarna 2026; insignă nouă „⛄ Prietenul oamenilor de zăpadă”. Arena trimite acum mai departe spre Pădurea înzăpezită, iar harta lumii are trei regiuni.
- EN: new winter region in `pe-urme/` next to the snowbound cabin, pure play: dig up 6 presents (barking flushes them out), dress 5 snowmen with E (scarf and carrot, bobble hat, top hat and broom, or Kygo’s polka-dot bow tie) and munch 18 gingerbread biscuits. The forest lights up as you go (cabin windows, path lamps, tree lights, then the star). Continuous snowfall (off with reduced motion), winter sounds and captions, a December–7 January event badge and a new Snowman pal badge. The world map now has three regions.
- Verificat automat în Chromium (WebGL software): regiunea jucată doar cu mersul automat (toate cadourile și oamenii de zăpadă, apoi finalul pornind dintr-o salvare aproape completă), ecranul de final în RO și EN, harta cu progresul, fără erori JS. Telefonul fizic, vocile și cititorul de ecran rămân neconfirmate. / Automated Chromium checks with auto-follow; real devices remain unverified.

## 2026-12-10 · Intro complet pe telefon

- RO: Intro-ul nu mai apare doar 3 secunde pe telefon. Pornește abia după ce jocul s-a încărcat și ecranul se mișcă fluent. Dacă telefonul se blochează în timpul clipului, acesta reia de unde a rămas, ca să se vadă tot. Pe iPhone, o eroare la WebM nu mai închide intro-ul, ci trece la MP4. Clipul se oprește cât tab-ul e ascuns.
- EN: The intro no longer flashes for 3 seconds on phones: it starts once the game has loaded and frames are smooth, resumes where it left off after a freeze, falls back from WebM to MP4 instead of closing, and pauses while the tab is hidden.

## 2026-12-09 · Intro pe telefon

- RO: Intro-ul apare imediat după o actualizare: memoria offline cere mereu pagina nouă de la server și se încarcă din nou versiunea nouă a intro-ului. Dacă telefonul blochează pornirea automată a videoului (de exemplu în modul Economisire baterie), apare un buton mare ▶ peste imagine. Testele automate nu mai văd intro-ul.
- EN: The intro shows right after an update (the offline cache always revalidates the page and the intro script is versioned). If the phone blocks autoplay (e.g. Low Power Mode), a large ▶ button appears over the poster. Automated tests skip the intro.

## 2026-12-09 · Kygo animat în Blender

- RO: Kygo: Pe Urme folosește Kygo 3D din Blender, cu blană creață în straturi și clipuri animate în Blender: aleargă (merge la viteză mică), adulmecă lângă o țintă și țopăie la victorie. Modelul vechi rămâne cu `?kygo=classic`. Cache-ul offline include clipurile.
- RO: La începutul jocului (Kygo World și Pe Urme) rulează intro-ul „Kygo în toamnă”, clipul randat în Blender: o dată pe sesiune, fără sunet, cu „Sari peste”. Kygo 3D e refăcut după poză: cap mare și pufos, urechi lungi, gura deschisă cu limba scoasă, papion crem cu buline.
- RO: În Kygo World rămâne imaginea realistă a lui Kygo. Kygo 3D animat, cu blană, se poate încerca în modul 3D cu `?kygo=3d`: merge, aleargă, sare și se așază după 6 s pe loc.
- EN: The "Kygo in autumn" Blender clip now plays as a skippable, silent intro at the start (once per session); the 3D Kygo is remade after his photo. Pe Urme uses the Blender-made 3D Kygo with curly shell fur and Blender-animated clips: runs, sniffs near a target and hops on a win (`?kygo=classic` for the old model). Kygo World keeps its realistic sprite; the animated, furry 3D Kygo can be tried in 3D mode with `?kygo=3d`.

## 2026-12-09 · Salon 3: analiză și îmbunătățiri / Salon 3: review and improvements
- RO: după o analiză de accesibilitate, de folosire pe telefon și de echilibru, salonul are scenă verticală pe telefon (ținte cu ~50% mai mari), ținte de minimum ~24 px, lupă care găsește căpușa fără atingere exactă, reacții ale lui Kygo, indiciu vizual după 6 secunde, patru teme de murdărie și stele care țin mai mult cont de greșeli.
- EN: portrait phone stage, larger touch targets, hover magnifier, Kygo reactions, idle hint, dirt themes and rebalanced stars.
- [Istoric detaliat / Release notes](salon/CHANGELOG.md)

## 2026-12-09 · Salon 2: iarnă, provocarea zilei, album / Salon 2: winter, daily, album
- RO: clinica primește cazul **❄️ Lăbuțe înghețate**, salonul are **📅 Provocarea zilei**, iar sesiunile adaugă insigne (✂️ 🛁 📅 🩺 ❄️ 🏥) în albumul din Kygo World. În Poveste, ecranul de rezultat propune salonul la finalul fiecărui capitol și clinica după un nivel pierdut. Salonul are și versiune CodePen (`salon/index.pen.html`) și o listă de verificat pe telefon.
- EN: “Frozen paws” winter case, daily salon challenge, World album badges, salon/clinic links on Story results, a CodePen build and a phone checklist.
- [Istoric detaliat / Release notes](salon/CHANGELOG.md)

## 2026-12-09 · Salonul și clinica lui Kygo / Kygo’s Salon & Vet Clinic
- RO: joc nou cu două moduri: **✂️ Salon de grooming** (perie, apă călduță, șampon, clătire, uscare, tuns, unghii, accesoriu; trei dificultăți, stele după buna dispoziție) și **🩺 Clinica veterinară** (șase cazuri cu examinare, diagnostic și tratament: control și vaccin, spin în lăbuță, ureche, dinți, căpușă, burtică). Mod asistat cu „Fă pasul pentru mine”, tastatură completă, RO/EN, progres în pașaport și în backupul comun.
- EN: new game with two modes — an eight-stage grooming salon and a six-case vet clinic — with assisted mode, full keyboard play, RO/EN, passport rewards and shared backup.
- [Joacă / Play](salon/) · [Istoric detaliat / Release notes](salon/CHANGELOG.md). Kygo World are două linkuri noi în bara de aventuri. / Two new links on the World adventure bar.

## 2026-12-09 · Forge3D

- RO: Stâncile sunt sculptate procedural, norii sunt 14 obiecte în loc de 70 (aceeași formă, mai puține draw call-uri). Mediu de lumină PBR, contur și rezoluție adaptivă și în Kygo: Pe Urme (lună, ceață). Modelul lui Kygo din aceste jocuri rămâne cel original. Copia de dinainte rămâne jucabilă în `arhiva-3d-kygo-world/`, iar ramura git `claude/pre-3d-2026-12-09` (commit `4060e3f`) marchează punctul exact de revenire.
- EN: Stones are sculpted procedurally; clouds are 14 objects instead of 70 (same shape, fewer draw calls). PBR light environment, rim light and adaptive resolution, also in Kygo: Pe Urme (moonlight, fog). Kygo's own model in these games is unchanged. The previous version stays playable in `arhiva-3d-kygo-world/`; the git branch `claude/pre-3d-2026-12-09` (commit `4060e3f`) marks the exact restore point.

## 2026-11-22 · performanță / performance
- Three.js r128 găzduit local și încărcat la prima interacțiune (înainte se descărca de pe cdnjs imediat la deschidere); până atunci jocul rulează pe canvasul 2D.
- Etichetele de deasupra jocului au textul inițial în HTML, ca zona de joc să nu mai coboare la încărcare; ilustrația din panoul lateral se încarcă leneș (`loading="lazy"`).
- Self-hosted Three.js loaded on first interaction; pre-filled HUD labels (no layout shift); lazy side illustration.

## 2026-11-12 · Parcul lui Kygo v2026.11.12.3 · Opt extinderi / Eight extensions
- Plimbare liberă, patru decoruri, competiție cu toate cele patru probe și medalii, animații dedicate și accesorii desenate pe Kygo.
- Comenzi mai mari, grupare pentru mâna stângă/dreaptă, ritm reglabil și reluarea rundei salvate, inclusiv etapa competiției.
- Trei portaluri din parc către World, Arhipelagul și Pe Urme. / Free walk, four scenes, a four-stage championship with medals, visible accessories, adjusted controls and resumable rounds; three park portals link the adventures.
- [Joacă / Play](joaca/) · [Istoric și verificări / Release notes](joaca/CHANGELOG.md).

## 2026-11-12 · Design realist / Realistic design
- RO: Kygo World, Pe Urme 3D și Kygo Arhipelagul au un aspect nou în tema implicită: fundal foto cu Insulele din Nori, panouri din sticlă mată, accent auriu cald, butoane principale aurii și titluri Fraunces cu text Nunito. Tema luminoasă, contrastul ridicat, fontul lizibil și mișcarea redusă rămân neschimbate. Logica, nivelurile și salvările nu sunt atinse.
- EN: Kygo World, On the Trail 3D and Kygo Archipelago get a new default look: photo backdrop of the Sky Islands, frosted-glass panels, warm gold accent and buttons, Fraunces headings with Nunito text. Light theme, high contrast, legible font and reduced motion are unchanged; game logic, levels and saves are untouched.
- Verificat în Chromium la 1280 și 390 px, fără erori JS și fără scroll orizontal. Telefonul fizic rămâne neconfirmat. / Checked in Chromium at 1280 and 390 px with no JS errors or horizontal scroll; real phones remain unverified.

## 2026-11-12 · v2026.11.12.2 · Parcul lui Kygo / Kygo’s Park
- Patru moduri noi: **Sapă după os**, **Aleargă**, **Prinde discul**, **Sari peste obstacole**. Cinci niveluri pentru fiecare, mod asistat, RO/EN și controale tactile/tastatură.
- Four distinct play modes, five stages each, assistance, separate personal records and shared-passport wins.
- [Joacă / Play](joaca/) · [Istoric detaliat / Detailed changelog](joaca/CHANGELOG.md). Salvarea parcului este inclusă în backupul și profilurile comune; backupurile anterioare rămân compatibile.

## 2026-11-12 · v2026.11.12.1 · Universul Kygo / Shared local universe
- Pașaport local, campanie între trei jocuri, realizări, provocări, profiluri separate și backup comun. / Local passport, cross-game campaign, achievements, challenges, separate profiles and shared backup.
- Preferințe RO/EN, cameră și calitate 3D, volume separate și taste configurabile. / Shared preferences, 3D camera/quality, separate audio channels and remappable keys.
- Linkul Arhipelagul nu mai este rescris de schimbarea limbii; edițiile sezoniere pot fi rejucate oricând. / Language changes no longer overwrite the Archipelago link; seasonal editions can be replayed anytime.
- [Istoric complet / Full release notes](../kygo-universe/CHANGELOG.md) · [Starea tuturor celor 126 de puncte / 126-item status](../kygo-universe/roadmap.html). Programul complet nu este încă finalizat. / The complete programme is not finished.

## 2026-10-31 · v2026.10.31.2 · Kygo dinainte, cu papion / The original Kygo with the bow tie
- RO: în vizualizarea 3D, Kygo e din nou cel dinainte: imaginea originală cu papionul cu buline, așezată în lumea 3D ca un panou care se întoarce mereu spre cameră, cu umbră pe sol. Se oglindește când merge spre stânga, sare și alunecă la fel ca în 2D și poartă accesoriile de sezon (🧙 🐰 🎅). În Labirint rămâne vizibil peste ziduri.
- EN: in the 3D view Kygo is the original again — the familiar image with the polka-dot bow tie, shown as a camera-facing billboard with a ground shadow, mirrored when walking left, with the same jump, slide and seasonal accessories; it stays visible above maze walls.

## 2026-10-31 · v2026.10.31 · Kygo World 3D
- RO: tot jocul are acum vizualizare 3D (Three.js), pornită implicit, cu butonul **🧊 3D** în bara de sus pentru a reveni oricând la 2D. Logica, nivelurile, salvările și comenzile rămân aceleași; 3D-ul desenează aceeași stare:
  - **Poveste**: insule plutitoare pe trei benzi, monede-trofeu care se rotesc, relicve de cristal, pietre, bușteni, stropi, spini, dovleci, crengi joase sub care aluneci, norul furtunii cu fulger și poarta de aur.
  - **Cursă / Campionat / Endless**: pistă cu trei benzi care curge, pietre, arcade (aluneci), rampe (sari) și lăbuțe de prins.
  - **Labirint**: ziduri 3D, ceața ascunde zidurile depărtate, cheia și jucăria la final.
  - **Comoară**: nuferi pe apă, insule mobile și pod, chei de aur.
  - **Grădină / Zen / Duo**: insulă de iarbă cu copaci și iaz, flori plantate, mingea, oase și prietenul pasăre.
- Kygo e același toy poodle roșcat cu tunsoare teddy și papion cu buline ca în logo, cu pălărie de vrăjitoare la Halloween, căciulă de Moș Crăciun și urechi de iepuraș de Paște. Cerul și culorile urmează lumea și ediția.
- Camera se adaptează pe telefon vertical; pe ecrane mici randarea e limitată la 30 FPS și fără umbre. Contrastul ridicat și mișcarea redusă sunt respectate. Fotografia 📷 salvează imaginea 3D. Dacă WebGL nu e disponibil, jocul rămâne în 2D.
- EN: the whole game now has a 3D view (Three.js), on by default with a 🧊 3D toggle back to 2D. Same logic, levels, saves and controls; every mode is rendered in 3D, Kygo matches the logo with seasonal hats, and the camera adapts to portrait phones.
- Verificat automat în Chromium la 1200 și 390 px pentru Poveste, Cursă, Labirint, Comoară, Grădină și Duo, fără erori JS. Telefonul fizic rămâne neconfirmat. / Automated Chromium checks at 1200 and 390 px; real phones remain unverified.

## 2026-10-31 · Kygo: Pe Urme v1.2.0 · Doar joacă, Kygo ca în logo / Pure play, Kygo like the logo
- RO: Kygo are acum corpul din logo: toy poodle roșcat cu tunsoare teddy, cap rotund și pufos, urechi mari, coadă pompon, papion alb cu buline și limbuța afară.
- Am scos toate panourile cu întrebări; totul se joacă direct în lumea 3D:
  - **Conacul bântuit**: 6 fantome ascunse (lătratul le scoate din ascunzătoare, le prinzi atingându-le; în Aventură fug puțin), 5 dovleci de decorat cu E (zâmbăreț, fioros, pisicuță, steluțe — apeși din nou pentru alt model) și 18 oase-recompensă de mâncat.
  - **Arena sporturilor**: 5 mingi ascunse prin tufișuri, 3 goluri date împingând mingea cu botul în poartă și 18 biscuiți. Reflectoarele și tabela se aprind pe măsură ce progresezi.
- Urma de miros duce la cea mai apropiată țintă; Spațiu (sau modul un singur buton) îl lasă pe Kygo să facă singur totul, inclusiv decoratul și golurile. Stelele vin acum din timp în Aventură; Plimbare n-are cronometru.
- EN: Kygo now has the logo's body: a red teddy-cut toy poodle with a polka-dot bow tie. All quiz panels are gone; everything is played in 3D — catch hidden ghosts, decorate pumpkins and eat treats in the Manor; find hidden balls, nose the football into the goal and munch biscuits in the Arena. Auto-follow and one-switch mode can complete everything.
- Verificat automat în Chromium: ambele regiuni terminate cap-coadă doar cu mersul automat, fără erori JS. Telefonul fizic, vocile și cititorul de ecran rămân neconfirmate. / Both regions completed headlessly via auto-follow; real devices remain unverified.

## 2026-10-31 · Kygo: Pe Urme v1.1.0 · Finalizat / Completed
- RO: joc nou în Kygo World, la [`pe-urme/`](pe-urme/), accesibil din bara de moduri (🐩 Pe Urme 3D). Kygo, toy poodle roșcat, explorează în 3D (Three.js) și găsește jucării pe urma mirosului, care e transmisă în trei feluri deodată: dâră vizuală, bipuri stereo mai rapide pe măsură ce se apropie și vibrații. Lătratul-sonar (B) spune vocal ce e în jur, la câți pași și în ce direcție; Spațiu pornește mersul automat.
  - **Regiunea 1 · Conacul bântuit** (eveniment Halloween): conacul pornește gri și se colorează cu fiecare jucărie. Provocări: numărătoarea BooScary, traducătorul Ghost Talk, cântarul Pumpkin Weigh-In și memoria Candy Route (cu indicii după două greșeli).
  - **Regiunea 2 · Arena sporturilor** (Olimpiada lui Kygo): fiecare probă aprinde un reflector și urcă scorul pe tabelă. Provocări: aruncarea la coș (Basket vs AI, cu zonă verde auzită și simțită), loviturile de departajare (PentArena, portarul se trădează aplecându-se), lovitura de biliard cu pucul (Puck & Pool, țintire „cald-rece” după înălțimea sunetului) și toboganul cu colaci (SlideStorm, banda se aude în stânga, la mijloc sau în dreapta).
  - Harta lumii (G) cu progres separat pe regiune; Coasta, Grădina și Livada și Bucătăria apar ca regiuni viitoare.
  - Accesibilitate: narațiune vocală, subtitrări pentru sunete, contrast ridicat, mod daltonism, mișcare redusă, text mare, fontul Atkinson Hyperlegible, mod un singur buton (scanare automată a opțiunilor), viteză reglabilă și mod Plimbare fără cronometru și fără eșec. RO/EN, dark/light, tastatură, touch cu joystick.
- EN: new game inside Kygo World at [`pe-urme/`](pe-urme/), linked from the mode bar. Kygo, a red toy poodle, explores in 3D and finds toys by scent (visual trail, stereo beeps, vibration) and a spoken bark sonar. Two regions — the Haunted Manor and the Sports Arena — with 8 challenges inspired by BooScary, Ghost Talk, Pumpkin Weigh-In, Candy Route, Basket vs AI, PentArena, Puck & Pool and SlideStorm. World map with per-region progress; narration, captions, high contrast, colour-blind mode, reduced motion, one-switch mode and a no-fail Stroll mode.
- Verificat automat în Chromium (WebGL software): toate cele 8 provocări jucate cap-coadă, ecranele de final, harta și călătoria între regiuni, fără erori JS. Telefonul fizic, vocile de sinteză și cititorul de ecran rămân neconfirmate. / Automated Chromium checks of all 8 challenges, win screens and region travel; real phone, speech voices and screen reader remain unverified.

## 2026-10-16 · v2026.10.16.2 · Randare fluidă și atlas reparat / Smoother rendering and repaired atlas
- Povestea rulează la până la 30 FPS pe mobil (înainte 20) și 60 FPS pe ecrane mari (înainte 30); timpul simulării rămâne independent de ritmul desenării. / Story rendering now targets up to 30 FPS on mobile (was 20) and 60 FPS on larger screens (was 30); simulation timing stays independent of rendering cadence.
- Atlasul de colecționabile corupt a fost înlocuit cu un WebP transparent valid, optimizat la 768×576; decuparea ține cont separat de lățimea și înălțimea celulelor. / Replaced the corrupt collectible atlas with a valid optimized 768×576 transparent WebP; sprite cropping now uses each cell's actual width and height.
- Ecranul static nu mai redesenează inutil în meniu sau pe pauză; scena se actualizează la comenzi și în timpul jocului. / Static scenes no longer redraw in the menu or while paused; input and active gameplay still refresh immediately.
- Progresul salvat, modurile RO/EN, contrastul ridicat și mișcarea redusă rămân păstrate. / Saved progress, RO/EN, high contrast, and reduced-motion support are preserved.

## 2026-10-16 · Obiecte realiste și randare mai rapidă / Realistic objects and faster rendering
- Obiectele de colecție, obstacolele și poarta folosesc atlasuri foto-realiste cu fundal transparent, în aceeași lumină caldă ca sprite-ul lui Kygo. / Collectibles, hazards, and the finish gate now use photorealistic transparent sprites lit to match Kygo.
- Sprite-urile și benzile de cursă sunt pregătite o singură dată și refolosite; au fost eliminate umbrele blurate calculate la fiecare cadru. / Sprites and racing lanes are pre-rendered and reused; per-frame blurred shadows were removed.
- În contrast ridicat rămâne randarea simplă cu contururi clare. / High-contrast mode keeps the simple high-visibility shapes.


## 2026-10-15 · Grafică realistă / Realistic graphics
- Scena Poveste folosește un peisaj panoramic realist; fundalul nu mai este acoperit de un filtru albastru și de un câmp plat. / Story mode now uses a realistic panoramic landscape without the blue tint and flat grass overlay.
- Traseul, obiectele de colecție, obstacolele, fanioanele și poarta sunt desenate cu texturi, umbre și forme canvas; sprite-ul lui Kygo rămâne neschimbat. / The path, collectibles, obstacles, flags, and gate use canvas shading and textures; Kygo’s sprite stays unchanged.
- Contrastul ridicat, edițiile sezoniere și modul RO/EN rămân compatibile. / High contrast, seasonal editions, and RO/EN remain supported.
- Integrat în `main` prin [PR #99](https://github.com/LaurAndreea10/codepen-portfolio/pull/99) pe 15 octombrie 2026. / Merged into `main` through [PR #99](https://github.com/LaurAndreea10/codepen-portfolio/pull/99) on 15 October 2026.


Acest fișier rezumă etapele importante. Fiecare link duce la commitul GitHub cu codul exact al acelei versiuni. Istoricul complet al tuturor modificărilor rămâne în GitHub. Datele sunt în fusul Europe/Bucharest. / This file summarizes major milestones; linked commits preserve the exact code.

## 2026-10-15 · Poveste și mișcare / Story and movement
- Povestea primește cinci acte bilingve afișate în panoul de capitol și în rezultatul nivelului. / Added five bilingual story acts in the chapter panel and level result.
- Crengile joase introduc o eschivă nouă: butonul „Alunecă” pe touch și tasta Shift; în modul fără eșec, Kygo alunecă automat pentru a evita impactul. / Low branches add a slide dodge with a touch button or Shift; safe mode auto-slides to avoid impact.
- S-au păstrat progresul local existent, structura salvărilor și trecerea manuală prin „Următorul nivel”. / Existing local progress, save shape, and manual Next-level transition are preserved.
- Verificări locale: sintaxa JavaScript, maparea celor cinci acte, controalele de alunecare și forma salvării. / Local checks cover JavaScript syntax, all five acts, slide controls, and unchanged save shape.
- Integrat în `main` prin [PR #98](https://github.com/LaurAndreea10/codepen-portfolio/pull/98) pe 15 octombrie 2026. / Merged into `main` through [PR #98](https://github.com/LaurAndreea10/codepen-portfolio/pull/98) on 15 October 2026.

## 2026-09-29 · v1.4.1 · Încărcare mai rapidă / Faster loading
- Imaginile au dimensiunea folosită efectiv în joc (828 KB → 348 KB la prima încărcare; Lighthouse performanță 79 → 95), cu aceeași scenă desenată. Bifele și glisoarele din Setări au zone de atingere mai mari. / Images resized to what the game draws; larger touch targets in Settings. [Cod / Code](https://github.com/LaurAndreea10/codepen-portfolio/commit/db840adda2cb7dfb440e5a14601fef8d1ce4cc32)

## 2026-09-27 · v1.4 · 100 de niveluri / 100 levels
- Story are 100 de niveluri în 25 de capitole, cu trasee generate după nivel, obstacole graduale și bonus la fiecare 10 niveluri. Progresul existent rămâne salvat. [Cod / Code](https://github.com/LaurAndreea10/codepen-portfolio/commit/cc3dbb74f0dd3afb80526851864d068ea7e31898)
- Ecran de rezultat cu „Următorul nivel”, „Reîncearcă nivelul” și „Joacă din nou”. [Cod / Code](https://github.com/LaurAndreea10/codepen-portfolio/commit/5a6a0c6ffa4e9fdaef859712c7b8502597fed79f)

## 2026-09-27 · v1.3 · Recompense canine / Dog rewards
- Oasele înlocuiesc moneda afișată; biscuiții sunt recompense de traseu, iar salvările vechi sunt păstrate. [Cod / Code](https://github.com/LaurAndreea10/codepen-portfolio/commit/9961681508572297076c7bef5e489e07e3b19eca)
- Colecție de biscuiți și frisbee-uri, cu obiective repetabile și bonusuri. [Cod / Code](https://github.com/LaurAndreea10/codepen-portfolio/commit/3e8cebebc291a648c30717f7745721a3bdeccde1)

## 2026-09-27 · v1.2 · Calendar de evenimente / Event calendar
- Edițiile de Paște, Halloween și Crăciun au intervale active și numărătoare inversă. [Cod / Code](https://github.com/LaurAndreea10/codepen-portfolio/commit/98d596530b030f3a4184ac160b988308d58c12a2)

## 2026-09-26 · v1.1 · Ediții și mobil / Editions and mobile
- Edițiile Halloween, Paște și Crăciun. [Cod / Code](https://github.com/LaurAndreea10/codepen-portfolio/commit/cf44e278b7b11999c683ea1f4d7af6c58759bb3a)
- Vedere de joc dedicată pe mobil, fără text peste imagine. [Cod / Code](https://github.com/LaurAndreea10/codepen-portfolio/commit/83ffb14ded9ff8f6ff3d9c7f87db4864aa42e054)
- Butonul Start tactil și randarea Story corectate. [Cod / Code](https://github.com/LaurAndreea10/codepen-portfolio/commit/2ba1de16a138a98b7b5e29669f0968a779915499)
- Cele patru lumi tematice originale. [Cod / Code](https://github.com/LaurAndreea10/codepen-portfolio/commit/ae04e881300ba274572ac2352104879628033e52)

## 2026-09-24–25 · v1.0 · Lansare / Launch
- Jocul Kygo World adăugat în portofoliu. [Cod / Code](https://github.com/LaurAndreea10/codepen-portfolio/commit/6622a823bb7da4fecb76e2e5c7dbe8e04ca4f9c1)
- Grafică ilustrată și personajul Kygo. [Cod / Code](https://github.com/LaurAndreea10/codepen-portfolio/commit/3c1505e7dea07160eb6420c4b39387e9a0f92490)
- Spațiu de joc și interacțiune mobilă îmbunătățite. [Cod / Code](https://github.com/LaurAndreea10/codepen-portfolio/commit/4caf86f5b6d93c35f9881e4c20ec974bce1f81a2)

## Cum revii la o versiune / How to restore
Deschide commitul dorit și inspectează fișierele din acel punct. Pentru a reveni efectiv, creează un commit nou care restaurează fișierele selectate; nu reseta ramura principală și nu șterge salvările LocalStorage ale jucătorilor. / Open a linked commit to inspect the exact files, then restore selected files in a new commit.
