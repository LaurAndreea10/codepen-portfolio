# EnduRo — istoric / changelog

## 2.1.3 — 2026-12-20

- RO: Accesibilitate: Butonul de limbă are numele accesibil care începe cu codul afișat (EN/RO), ca la comanda vocală (WCAG 2.5.3).
- EN: Accessibility: The language button's accessible name starts with the code it shows (EN/RO), so voice control works (WCAG 2.5.3).
- Versiunea anterioară / previous version: [v2.1.2](versions/v2.1.2/)

## 2.1.2 — 2026-12-09 · Forge3D

- Brazii (inclusiv cei cu zăpadă), bolovanii și pietrele de pe traseu sunt sculptate procedural, cu gradient de culoare; fiecare tip rămâne un singur InstancedMesh. Mediu de lumină PBR, contur rece, umbre mai fine pe desktop și rezoluție adaptivă după FPS. Kitul e precache-uit de service worker (cache v2.1.2). Copia de dinainte rămâne jucabilă în `arhiva-3d-carpati-enduro/`, iar ramura git `claude/pre-3d-2026-12-09` (commit `4060e3f`) marchează punctul exact de revenire.
- Pines (snowy ones too), boulders and track stones are sculpted procedurally with colour gradients; each type is still one InstancedMesh. PBR light environment, cool rim light, finer desktop shadows and FPS-adaptive resolution. The kit is precached by the service worker (cache v2.1.2). The previous version stays playable in `arhiva-3d-carpati-enduro/`; the git branch `claude/pre-3d-2026-12-09` (commit `4060e3f`) marks the exact restore point.

## 2.1.0 — 2026-10-29 · Advanced trails and online server

- Completes additional code across all 24 directions: moving lifts/seesaws, physical forks, shallow deformation, wheel-physics AI, RPM/torque transmission, progressive wetness and day/night sky blending.
- Adds leagues, class licenses, trophy display, champion stories/liveries, equipment/decal controls, regional missions, a tracked objective, school reference ghosts and a control exam.
- Adds real simultaneous split-screen/co-op, placed objects/custom checkpoints, comparison ghosts, replay highlights, crash heatmap, single-switch controls and opt-in adaptive graphics.
- Adds a dependency-free Node server and browser client for accounts, revision-protected cloud saves, four-player private lobbies, synchronized starts, live pose exchange and a bounded community leaderboard. No production host is configured; the server is not advertised as publicly active.
- Adds anniversary rides, yearly event rewards, photo filters, an exported WebM tutorial and an itch.io-ready HTML package. The package is not uploaded to an itch.io account.
- Keeps earlier progress/history and separate ranking rules. Physical device, complete 3D and deployed cross-device checks remain unconfirmed; see QA.md.

## 2.0.0 — 2026-10-29 · Expedition Studio

- Păstrează meniul, cariera de 24 niveluri și progresul V1; adaugă un centru cu zece secțiuni RO/EN.
- Zece discipline noi, trei variante de rută, serii de trei etape, misiuni și contract săptămânal cu recompense unice.
- Editor cu 18 tipuri de teren, profil modelabil prin drag sau valori numerice, Undo/Redo, validare și JSON portabil.
- Presiune/suspensie cu efect în fizică, distribuție de frânare, trepte/ambreiaj opționale, șase bonusuri și categorii de record după reguli.
- Joc pe rând pentru 2–4 jucători, ghost/replay cu seek și camere, analiză și card PNG.
- Confort: poziții individuale ale comenzilor, sensibilitate, grupare pentru o mână și mod economic.
- Backup validat, recuperare, patru sloturi și reluare de la checkpoint ca antrenament; recompense idempotente și cronometre legate de cursă.
- Service worker limitat la cache-urile EnduRo; actualizările așteaptă închiderea paginilor vechi.
- Studiu de caz RO/EN, arhivă evenimente și bridge de rezultate pentru integrarea Arcade World într-un PR separat.
- Livrarea este un folder static (`index.html` + `expedition-core.js` + PWA), fără build.
- Nu sunt conectate multiplayer live, lobby, clasament global sau cloud. Fotografia folosește randarea 2D. Vezi FEATURE-COVERAGE.md pentru subpunctele rămase și QA.md pentru limitele verificării.

## 1.0.0 — 2026-10-29 · Finalizat

- RO: joc moto 3D (Three.js 0.170 ca ES module, rezervă 2D clasic) care combină enduro, motocross și trial.
  - Carieră pe 24 de niveluri, de la Nivelul 1, în 8 regiuni, cu duel cu campionul la final de regiune.
  - 9 moduri: Cursă, Contratimp cu ghost, Trial, Hill Climb, Supraviețuire, Stunt, Eliminare, Duel, Antrenament liber; provocarea zilei și coduri de provocare.
  - Școala de pilotaj: 7 lecții ghidate cu obiective bifate pe ecran și duel cu antrenorul AI.
  - Evenimente sezoniere: Halloween, Ziua României, Crăciun, Mărțișor, Paște (dată ortodoxă calculată), Vacanța de vară — câte trei provocări și un model exclusiv.
  - Vreme: ploaie cu bălți, ninsoare, ceață, frunze; zi, apus, noapte cu far.
  - Magazin (12 modele, 5 căști, 5 efecte), recompense (bonus zilnic pe 7 zile, rang, realizări), garaj cu 5 motociclete și upgrade-uri.
  - Camere: Lateral, Cinematic, Urmărire, Cască (POV); sunet de motor, vânt și ploaie; vibrații pe mobil cu intensitate reglabilă.
  - Accesibilitate: tastatură, controller, butoane mari repoziționabile, mod cu 2 butoane, accelerație automată, asistență la echilibru, viteză de joc redusă, contrast ridicat, mișcare redusă, RO/EN, dark/light.
  - PWA: manifest, service worker, joc offline după prima vizită.
  - Teste automate în Chromium (desktop și telefon emulat, 3D și fallback 2D). Telefonul fizic și cititorul de ecran rămân de verificat.
- EN: 3D motorcycle game mixing enduro, motocross and trial: 24-level career from Level 1, 9 modes, riding school, seasonal events, weather, shop and rewards, four cameras, haptics, full accessibility options and an offline PWA. Automated Chromium checks; real phone and screen reader remain unverified.

