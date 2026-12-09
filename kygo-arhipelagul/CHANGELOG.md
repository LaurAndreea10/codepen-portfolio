# Kygo: Arhipelagul — Version History

## 2026-12-09 — v2.2.0 · animații din Blender

- RO: Intro „Kygo în toamnă” la început (o dată pe sesiune, fără sunet, cu „Sari peste”). Kygo e refăcut după poză, cu fața nouă și papion cu buline.
- RO: Kygo are blană creață în straturi și aleargă și stă pe loc cu clipurile animate în Blender (galop, respirație, coada și urechile), în loc de animația scrisă în cod. Dacă fișierul cu clipuri nu se încarcă, rămâne animația veche. Cache-ul offline include clipurile.
- EN: Kygo gets curly shell fur and runs and idles with Blender-animated clips (gallop, breathing, tail and ears) instead of coded motion; the old animation stays as the fallback. The offline cache includes the clips.

## 2026-12-09 — v2.1.0 · Forge3D

- RO: Kygo are un model nou: toy poodle roșu tuns teddy, cu blană creață din bucle sculptate, cap mare, urechi lungi, papion cu buline și ochi cu reflex. Culorile de blană și accesoriile din magazin funcționează ca înainte. Cutiile din toate jocurile au muchii rotunjite; lumină PBR, contur și rezoluție adaptivă. Același lucru în `index.pen.html`. Copia de dinainte rămâne jucabilă în `arhiva-3d-kygo-arhipelagul/`, iar ramura git `claude/pre-3d-2026-12-09` (commit `4060e3f`) marchează punctul exact de revenire.
- EN: Kygo gets a new model: a red teddy-cut toy poodle with sculpted curls, a big head, long ears, a polka-dot bow tie and glinting eyes. Shop coats and hats work as before. Boxes in every mini-game have rounded edges; PBR light, rim light and adaptive resolution. Same in `index.pen.html`. The previous version stays playable in `arhiva-3d-kygo-arhipelagul/`; the git branch `claude/pre-3d-2026-12-09` (commit `4060e3f`) marks the exact restore point.

## 2026-11-24 — v2.0.2 · prima afișare mai rapidă

- RO: Fonturile (Nunito, Fraunces, JetBrains Mono, Inter) sunt declarate inline, iar `fonts.css`, care era inclus de două ori, nu mai blochează randarea. Scripturile universului Kygo se cer după primul paint, în aceeași ordine, iar fundalul cu insule se încarcă după `load`. Local, LCP 3,8 → 3,2 s, CLS 0.
- EN: Inline font faces (duplicate fonts.css removed), Kygo Universe scripts requested after first paint, island backdrop after load; LCP 3.8 → 3.2 s locally.

## 2026-11-22 — v2.0.1 · performanță și contrast

- RO: Three.js r128 e găzduit local (`assets/vendor/three/`) și se încarcă abia la prima interacțiune sau la pornirea unui joc. Până atunci harta e în 2D, iar dacă pornești un joc înainte să sosească, jocul trece în 3D imediat ce e gata. Pagina nu mai așteaptă 600 KB înainte de prima afișare, iar vizitatorul nu mai trimite IP-ul către cdnjs (Cloudflare).
- RO: Tema luminoasă: cyan `#0a7489` și amber `#a35800` (contrast ≥ 4,9:1).
- EN: Three.js r128 is self-hosted and loaded on the first interaction or game start (2D until then, upgrading mid-run); no more request to cdnjs. Light theme accents darkened for WCAG AA.

## 2026-11-11 — v2.0.0

- RO: Șase insule noi: Creasta (Carpați Enduro), Turnul (BlockForge), Zarurile (DICE DRIFT), Coșul (Basket vs AI), Circuitul (VELOCITY X) și Pârtia (GENOBOARD). Acum sunt 12 insule, 5 niveluri pe insulă și 180 de stele.
- RO: Boși la nivelul 5 pe cele șase insule clasice (Rechinul, Ochiul în două faze, Hidra, Campionul, Regina viespilor, Stăpânul umbrelor), mod Fără sfârșit, hartă 3D pe care Kygo sare între insule, poveste scurtă și tutorial la prima intrare pe fiecare insulă.
- RO: Arbore de abilități cu 7 noduri (scut, a doua șansă, două lătraturi, oase de aur duble), provizii pentru un nivel, 5 accesorii (trei sunt cadou în sezon), evenimente de sezon cu +20% oase, prestigiu.
- RO: Provocarea săptămânii, coduri de provocare pentru aceeași hartă, diferența față de record afișată în timp real, medalia „Tăcutul”, 16 realizări.
- RO: Particule 3D, cameră care reacționează la lovituri și goluri, melodie proprie pe fiecare insulă, temă deschisă pentru meniuri.
- RO: Gamepad, joc cu un singur buton (scanare), mod fără eșec, vibrații, export și import de progres, PWA instalabil cu offline, studiu de caz, imagine de previzualizare, legături spre jocurile-sursă și portal din Kygo World.
- EN: Six new islands (12 total, 5 levels each, 180 stars), level-5 bosses on the six classic islands, endless mode, 3D hub map, story and first-visit tutorial, 7-node skill tree, supplies, accessories, seasonal events, prestige, weekly challenge, challenge codes, live delta against your best, 16 achievements, 3D particles, reactive camera, a tune per island, light menu theme, gamepad, one-switch scanning, no-fail mode, vibration, progress export/import, installable offline PWA, case study, preview image, links to the source games and a portal from Kygo World.
- Nu sunt incluse / Not included: clasament global (cere backend), lătrat înregistrat, trailer video, boși pe insulele noi.
- Teste automate în Chromium la 390 px: toate cele 12 jocuri la nivelurile 1 și 5 în 3D și la nivelul 5 în 2D, Fără sfârșit, provocarea săptămânii, coduri, joc cu un singur buton, magazin, prestigiu și import, fără erori. Dificultatea nu a fost calibrată prin joc real; telefonul fizic, Safari, gamepadul, instalarea PWA și cititorul de ecran rămân de verificat.

## 2026-11-11 — v1.0.0

- RO: Joc nou care unește șase mecanici din jocurile mele: Valul (surf), Vidul (shooter cu boss), Șarpele-Prismă, Arena (air hockey), Livada (tăiat de fructe) și Conacul (labirint cu fantome). 3 niveluri pe insulă, 54 de stele, lătrat cu efect diferit pe fiecare insulă, magazin, Oracolul (toate jocurile la rând), provocarea zilei și 12 realizări.
- EN: New game uniting six mechanics from my games: The Wave (surf), The Void (boss shooter), Prism Serpent, The Arena (air hockey), The Orchard (fruit slicing) and The Manor (ghost maze). 3 levels per island, 54 stars, a bark with a different effect per island, a shop, the Oracle gauntlet, a daily challenge and 12 achievements.
- Grafică 3D cu Three.js r128, ca în Kygo World, cu fallback pe canvas 2D / 3D graphics with Three.js r128, as in Kygo World, with a 2D canvas fallback.
- RO/EN, tastatură/atingere, contrast ridicat, viteză reglabilă, mișcare redusă, sunet comutabil, progres local.
- Teste automate în Chromium la 390 px: fiecare joc la nivelurile 1 și 3 (2D) și la nivelul 3 (3D), Oracolul, provocarea zilei, pauza și meniurile, fără erori. Dificultatea nu a fost calibrată prin joc real; telefonul fizic, Safari și cititorul de ecran rămân de verificat.
