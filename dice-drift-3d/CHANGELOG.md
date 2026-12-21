# DICE DRIFT 3D — Version History

## 1.1.1 — 2026-12-20

- RO: Accesibilitate: Butonul de limbă are numele accesibil care începe cu codul afișat (EN/RO), ca la comanda vocală (WCAG 2.5.3); butonul de pauză folosește simbolul ⏸ în locul literelor „II”.
- EN: Accessibility: The language button's accessible name starts with the code it shows (EN/RO), so voice control works (WCAG 2.5.3); the pause button uses the ⏸ symbol instead of the letters "II".
- Versiunea anterioară / previous version: [v1.1.0](versions/v1.1.0/)

## 2026-12-09 — v1.1.0 · Forge3D

- RO: Cristalele devin grupuri de prisme hexagonale sculptate, iar zarurile au muchii rotunjite și puncte gravate (instanțiate, un draw call). Mediu de lumină procedural în stil neon, contur rece, vinietă discretă și rezoluție adaptivă după FPS. Același lucru în `index.pen.html`. Copia de dinainte rămâne jucabilă în `arhiva-3d-dice-drift-3d/`, iar ramura git `claude/pre-3d-2026-12-09` (commit `4060e3f`) marchează punctul exact de revenire.
- EN: Crystals become sculpted hexagonal prism clusters; dice get rounded edges and instanced pips. Procedural neon light environment, cool rim light, subtle vignette and FPS-adaptive resolution. Same in `index.pen.html`. The previous version stays playable in `arhiva-3d-dice-drift-3d/`; the git branch `claude/pre-3d-2026-12-09` (commit `4060e3f`) marks the exact restore point.

## 2026-11-03 — v1.0.0 · Finalizat / Completed

- RO: Joc 3D de zbor pentru CodePen Challenge CSS random(). CSS calculează valori `random()` în proprietăți `@property`, jocul le citește cu `getComputedStyle` și construiește din ele valurile de cristale, porțile, paleta lumii și evenimentele Oracolului. Zarul 3D al Oracolului, scânteile de la lovituri și praful de stele din meniu sunt plasate tot de `random()`.
- EN: 3D flight game for the CodePen CSS random() challenge. CSS computes `random()` values in `@property` custom properties; the game reads them with `getComputedStyle` and builds crystal waves, gates, the world palette and Oracle events from them. The Oracle's 3D die, hit sparks and menu stardust are placed by `random()` too.
- Gameplay: cristale, porți cu combo, pereți cu gaură, spirale; zaruri care aruncă unul din 8 mutatori (Nuanță nouă, Furtună de cristale, Timp încetinit, Goana după aur, Fantomă, Oglindă, Porți uriașe, Scut reparat); Oracol la fiecare 25 s; boost cu warp; 3 scuturi (5 în modul asistat).
- Moduri: Zbor clasic (CSS random()) și Oracolul zilei (aceeași lume pentru toți în ziua respectivă, clasament separat).
- Three.js 0.170 din CDN, bloom (UnrealBloomPass), grilă și soare synthwave în shadere, particule, muzică și efecte WebAudio generate.
- RO/EN (și `?lang=`), tastatură/mouse/atingere cu buton BOOST, mod asistat, mișcare redusă, anunțuri pentru cititor de ecran, grafică ÎNALTĂ/ECO cu trecere automată pe ECO, 8 realizări, clasament local, distribuire.
- `index.pen.html` = aceeași versiune într-un singur fișier, pentru CodePen.
- Teste automate în Chromium (calea de fallback JS) la 1280 și 390 px: start, pauză, Oracol, mutatori, game over, salvare în clasament. Calea nativă `random()` (Safari 26+), telefonul fizic și cititorul de ecran rămân de verificat.
