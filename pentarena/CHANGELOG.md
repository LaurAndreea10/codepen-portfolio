# PentArena — Changelog

## 2.4.1 — 2026-12-20

- RO: Accesibilitate: Butonul de limbă are numele accesibil care începe cu codul afișat (EN/RO), ca la comanda vocală (WCAG 2.5.3).
- EN: Accessibility: The language button's accessible name starts with the code it shows (EN/RO), so voice control works (WCAG 2.5.3).
- Versiunea anterioară / previous version: [v2.4.0](versions/v2.4.0/)

## 2.4.0 — 2026-10-13

**RO.** Probă bonus nouă, **Carambol**: fuziune între air hockey și biliard. Crose pe jumătăți ca la hochei, o masă cu șase buzunare, șase bile colorate (trei ale tale, trei ale adversarului) și un puc care valorează triplu.

- Punctezi trimițând bile în colțurile adversarului: bila ta 2, a lui 1, pucul 3. Punctul e al celui care a trimis bila (ultima atingere de crosă, transmisă prin ricoșeuri între bile).
- Carambolaj: o bilă care intră lovită de altă bilă primește +1. Buzunarele din mijloc primesc doar carambolaje; orice altă bilă căzută acolo sau în propriul colț revine pe centru, fără punct.
- Modificator: bilă de aur ×2. Masă nouă când se golește sau după 22 s fără buzunar. Reluare pentru puc și carambolaje.
- AI: prezice ricoșeurile din mantinelă, se așază între bilă și colțul amenințat, degajează bilele lipite de mantinela din spate și se retrage încet ca să nu-și dea autogoluri.
- Integrare: card lat în meniu, antrenament ghidat (fă un carambolaj), statistici, ajutor, salvare/reluare partidă, backup, realizarea „Carambolist” (3 carambolaje într-un meci). Pe telefon vertical masa se rotește.
- Pentatlonul rămâne cu cinci probe: turneul, cariera, provocarea zilnică, cea săptămânală și realizarea „Pentatlonist” nu includ Carambolul. Cache offline 2.4.0-r1.

**EN.** New bonus event, **Carom Hockey**: a fusion of air hockey and pool. Mallets on halves like hockey, a six-pocket table, six coloured balls (three yours, three your rival’s) and a puck worth triple. You score by sending balls into the opponent’s corners: your colour 2, theirs 1, the puck 3, and a point belongs to whoever sent the ball. A ball sunk by another ball is a carom (+1); middle pockets accept caroms only and anything else dropped there or into your own corner is respotted. Golden-ball modifier ×2, fresh rack when the table empties or after 22 s without a pocket, replays for pucks and caroms. The AI predicts rail bounces, guards the threatened corner, digs balls off its back rail and retreats slowly to avoid own goals. Wide menu card, guided training, stats, help, checkpoints, backup and a new “Carom artist” achievement; portrait phones rotate the table. The pentathlon stays five events: tournament, career, daily and weekly challenges and Pentathlete exclude the bonus event. Offline cache 2.4.0-r1.

Verificare / Verification: new core checks for finishing on every difficulty, AI beating an idle player, every scoring rule, respots, carom ownership, gold, training, checkpoint validation, achievement and the five-event pentathlon; browser regression now covers six cards and runs and restores Carom at 360, 390, 844 and 1440 px with axe. Feel on real phones still unverified.


## 2.3.0 — 2026-10-05

**RO.** Continuarea partidei cu scor și pozițiile mingilor restaurate pe pauză; antrenament ghidat cu obiective detectate din joc; provocare săptămânală cu recompensă unică; AI echilibrat, defensiv și ofensiv; indicii de putere, posesie și timing; butoane tactile ajustabile, efecte vizuale și volum al efectelor configurabile.

- Partida se salvează la intervale de o secundă și la ascunderea paginii. Salvările incompatibile, expirate sau cu structuri invalide sunt respinse fără a șterge progresul. Reluarea păstrează și turneul/cariera în curs.
- Exerciții: primul coș, șut încărcat, ricoșeu de margine, spike și introducerea unei bile; fără recompense competitive.
- Săptămâna începe luni. Cinci victorii contra AI, una la fiecare sport, deblochează 200 XP, 200 monede și urma Scântei, o singură dată.
- Dimensiunea butoanelor: 80–140%; poziție stânga/dreapta. Mișcarea redusă dezactivează particulele, tremuratul și urmele.
- Intrările tactile și tastatura se resetează la schimbarea partidei. Pauza oprește și reluările. Cache offline 2.3.0-r1.

**EN.** Resume matches with scores and ball positions restored on pause; practical training with objectives detected from gameplay; a weekly challenge with a one-time reward; balanced, defensive and offensive AI; power, possession and timing cues; adjustable touch buttons, visual effects and sound-effects volume. Saves run once per second and when hiding the page; invalid, expired or incompatible snapshots are rejected without clearing progression. Tournament/career position and pool cue-ball identity are restored. Weekly progress starts Monday; practice and two-player games do not count. Input resets between matches and pause also stops replays. Offline cache 2.3.0-r1.


## 2.2.0 — 2026-10-05

**RO.** Teren extins după alegerea probei, scor lateral pe mobil orizontal, fullscreen opțional, ghid în trei pași cu pauză, antrenament fără timer la baschet/fotbal, mute în meci și temă dark/light/automată. Backupuri vechi compatibile; validare nested mai strictă. Antrenamentul nu oferă recompense sau statistici competitive. Revenirea la meniu restaurează focusul; dialogurile de joc rețin focusul. Resetarea progresului cere confirmare. Cache offline 2.2.0-r1.

**EN.** Expanded court after event selection, side scoreboard on landscape phones, optional fullscreen, paused three-step guide, untimed basketball/football practice, in-match mute and dark/light/system theme. Compatible old backups and stricter nested validation. Practice cannot award rewards or competitive stats. Returning to the menu restores focus; game dialogs trap focus. Progress reset requires confirmation. Offline cache 2.2.0-r1.


## 2.1.0 — 2026-10-05

**RO.** Teren pe verticală pentru telefoanele ținute în picioare: fotbalul, air hockey-ul și biliardul se rotesc automat (poarta ta jos, a adversarului sus) și ocupă tot ecranul în loc de o bandă îngustă. Textele, numerele bilelor și bannerele rămân drepte; atingerile, multitouch-ul pentru 2 jucători (J1 jos, J2 sus) și săgețile urmează direcțiile de pe ecran. Baschetul și voleiul rămân pe orizontală, pentru că sunt văzute din lateral, și păstrează sugestia de rotire. Cache-ul offline a fost redenumit ca instalările existente să primească noua versiune.

**EN.** Vertical field for phones held upright: football, air hockey and pool rotate automatically (your goal at the bottom, the opponent at the top) and fill the screen instead of a thin strip. Text, ball numbers and banners stay upright; touches, two-player multitouch (P1 bottom, P2 top) and arrow keys follow on-screen directions. Basketball and volleyball stay landscape because they are side views, and keep the rotate hint. Offline cache renamed so installed copies pick up the new version.

Verificare / Verification: new core check for screen-relative keys when rotated; browser regression now asserts a vertical field at 360×800 and 390×844 and checks that each finger drives its own mallet in both orientations. Real phones still unverified.

## 2.0.0 — 2026-10-05

**RO.** PentArena intră în portofoliu ca joc complet, nu doar ca demo:

- **Carieră în trei ligi** (Bronz, Argint, Aur), fiecare un pentatlon contra unui rival cu viteză și precizie proprii; liga următoare se deblochează când strângi mai multe puncte decât rivalul.
- **2 jucători pe același dispozitiv** la toate cele cinci probe: tastatură separată (W A S D + Space / săgeți + Enter), jumătăți de ecran pe touch, ture alternative la baschet și biliard.
- **Mecanici noi:** fotbal cu sprint, șut încărcat și gol de aur; air hockey cu patru bonusuri (turbo, scut, crosă mare, îngheț) și regula pucului oprit; volei cu spike la fileu, ași și raliuri; baschet cu vânt, coș mobil și ceas de aruncare; biliard cu efect pe bila albă și bilă în mână după fault.
- **AI refăcut:** la baschet calculează traiectoria cu vânt și coș mobil; la biliard alege poziția pentru bila în mână și folosește efect ca să evite scăparea albei.
- **Reluări** cu încetinitorul la goluri și la punctele spectaculoase (se pot sări).
- **Progres:** XP și niveluri, monede, vestiar cu 6 culori și 3 urme ale mingii, 16 realizări, statistici pe sport, provocare zilnică cu semințe pe dată (o singură recompensă pe zi).
- **Accesibilitate:** anunțuri de scor pentru cititoare de ecran, contrast ridicat, mișcare redusă, dialoguri native, butoane de minimum 44 px.
- **PWA offline**, fonturi găzduite local (Fraunces, Inter, JetBrains Mono, licență OFL), backup JSON validat.

**EN.** PentArena joins the portfolio as a full game rather than a demo:

- **Three-league career** (Bronze, Silver, Gold), each a pentathlon against a rival with their own speed and accuracy; the next league unlocks when you out-score the rival.
- **Local two-player** in all five events: split keyboard (W A S D + Space / arrows + Enter), screen halves on touch, alternating turns in basketball and pool.
- **New mechanics:** football sprint, charged shot and golden goal; air hockey with four power-ups (turbo, shield, big mallet, freeze) and a stalled-puck rule; volleyball spikes, aces and rallies; basketball wind, moving hoop and shot clock; pool cue-ball spin and ball in hand after a foul.
- **Reworked AI:** basketball solves the trajectory under wind and a moving hoop; pool chooses a ball-in-hand position and uses draw to avoid scratches.
- **Slow-motion replays** for goals and highlight points (skippable).
- **Progression:** XP and levels, coins, a locker with 6 colours and 3 ball trails, 16 achievements, per-sport stats, date-seeded daily challenge (one reward per day).
- **Accessibility:** screen-reader score announcements, high contrast, reduced motion, native dialogs, 44 px minimum targets.
- **Offline PWA**, self-hosted fonts (Fraunces, Inter, JetBrains Mono, OFL), validated JSON backup.

Verificare / Verification: `test-core.cjs` (headless simulation of all sports, AI, progression, backup) and `test-browser.mjs` (4 viewports, touch and multitouch, dialogs, offline, axe) pass locally in Chromium. Real phones, tablets and screen readers have not been tested yet.

## 1.0.0 — 2026-10-05

- Prima versiune, ca artefact de sine stătător: cinci sporturi contra AI, turneu Pentatlon, trei dificultăți, 8 realizări, RO/EN. / First version as a standalone artifact: five sports against the AI, Pentathlon tournament, three difficulties, 8 achievements, RO/EN.

