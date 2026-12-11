# Changelog · Farul Epocilor

## 1.4.0 — 2026-12-11 · Kygo în Farul Epocilor

- RO: Kygo animat din Blender (`assets/kygo-animat.glb`, 7 acțiuni) se plimbă acum prin oricare exponat: Farul, Cabana, Ceainăria sau Neon 2084. Butonul „🐩 Kygo” (tasta K) îl pornește; pe insula farului îi ia locul lui Kygo static.
- RO: Traseul se calculează singur pentru fiecare exponat: din raze trase de sus se alege cel mai liber cerc din jurul centrului, fără clădiri, apă sau pante bruște. Kygo merge pe el, se întoarce adulmecând când dă de un obstacol și, din când în când, adulmecă, se așază sau se bucură.
- RO: Kygo se schimbă odată cu epoca: sârmă de fosfor la Vector, fețe plate la 1993, Gouraud la PS1–PS2, Phong la PS3, PBR la PS4, iar la PS5 PBR fizic cu „sheen” pe blană și reflexii din cer. Blana își păstrează culorile din vertecși; umbrele apar doar în epocile care le au.
- RO: „Turul lui Kygo prin epoci” (tasta T sau `?tur=1`): camera îl urmărește de aproape, iar epoca se schimbă la fiecare 5 secunde (6,5 cu mișcare redusă), de la Vector la PS5, cu descrierea fiecărei epoci anunțată pentru cititoarele de ecran. Orice alegere manuală a epocii oprește turul.
- RO: Atingere sau clic pe Kygo (ori tasta B): sare de bucurie. Link direct `?kygo=1`. Dacă modelul nu se poate încărca, butoanele dispar și restul muzeului merge ca înainte.
- EN: The Blender-animated Kygo now walks through any exhibit, on a path computed per exhibit with downward raycasts (the freest circle, avoiding buildings, water and steep steps), turning back when blocked and stopping to sniff, sit or celebrate. He is re-rendered in every era’s style (phosphor wireframe, flat, Gouraud, Phong, PBR, physical PBR with fur sheen). “Kygo’s tour of the eras” (T, `?tur=1`) follows him with the camera through all seven eras, announcing each one. Tap him (or press B) and he jumps.
- Verificat automat în Chromium (WebGL software): turul complet pe Farul, Ceainăria și Neon 2084, Kygo pornit în fiecare exponat și în epocile Vector, PS1, PS4 și PS5, fără erori JS. GPU real, telefonul și cititorul de ecran rămân de verificat. Versiunea pentru CodePen (`index.pen.html`) nu include încă modelul animat.

## 1.3.0 — 2026-12-09 · Kygo animat

- RO: `blender/build_kygo_anim.py`: schelet pe articulațiile lui Kygo, skinning rigid pe părți, 7 acțiuni (idle, walk, run, jump, sniff, sit, happy), export în `assets/forge3d/kygo-anim.json` pentru Forge3D 1.2 și în `assets/kygo-animat.glb` / `.blend`.
- RO: Kygo v2 după poză în `build_kygo.py` și `build_kygo_anim.py`: cap mai mare cu obraji, urechi lungi, piept bogat, picioare groase, coadă pompon; ochi adânciți, nas mare, gura deschisă cu limba scoasă, papion crem cu buline (Voronoi). În clip, Kygo se întoarce spre cameră la final, iar camera se apropie de fața lui; clipul e și intro-ul jocurilor cu Kygo.
- RO: `blender/kygo_fur.py`: blană realistă cu fire de păr (particule hair, copii cu bucle „curl”, aglomerare, Principled Hair BSDF caisă-roșcat), mai scurtă pe bot și fără fire peste ochi și nas. `blender/kygo_portrait.py`: portret de test.
- RO: `blender/render_kygo_film.py`: clipul „Kygo în toamnă” randat în Cycles (960×540, 24 fps, 10,5 s), cu blana din `kygo_fur.py`, pajiște, frunze, copaci și dovleci; pus în studiul de caz. Culoarea caldă a părului cere 6 reflexii de lumină prin păr (cu 1, blana iese maro-cenușie).
- EN: A Blender rig and seven actions for Kygo, exported for Forge3D 1.2 and as a skinned GLB, plus "Kygo in autumn", a Cycles-rendered film shown in the case study.

## 1.2.0 — 2026-12-09 · Mai realist

- RO: Modele mai detaliate (`blender/detail_pass.py`): muchii teșite cu normale ponderate pe clădiri și vehicule, smocuri de iarbă și pietriș cu Geometry Nodes, teren mai fin, molizi pe etaje zimțate. LOD0: 49–69 mii de triunghiuri pe exponat.
- RO: Texturi realiste fără cusături (`blender/make_textures.py`): iarbă, piatră, nisip, pământ, lemn, scoarță, țiglă, tencuială, asfalt, dale și metal, fiecare cu hartă normală; 64 px pentru PS1, 128 px pentru PS2, 512 px pentru PS3–PS5.
- RO: Epoci mai fidele: 4:3 cu benzi negre pentru epocile SD, CRT automat pe ele cu o linie de baleiaj pe fiecare linie internă, cadre pe secundă tipice (15/30/60), fosfor cu persistență la vector, PS3 sub-HD (1152×640).
- RO: PS5 fotorealist: cer fizic și lumină de mediu din cer, GTAO, umbre 4K, tilt-shift ca la fotografiile de machetă, ceață atmosferică; PS4 primește cer și AO în ecran.
- RO: Mod Peisaj (tasta P): fără soclu, scena continuă până la orizont (ocean cu insule, pădure, dealuri sau oraș).
- RO: GLB-uri cuantizate cu gltfpack (`src/optimize_glb.sh`), 1,4–2,3 MB.
- EN: More detailed models, seamless textures with normal maps, more faithful eras (4:3, auto CRT, per-era frame rates, phosphor persistence, sub-HD PS3), a photoreal PS5 (physical sky, sky IBL, GTAO, 4K shadows, tilt-shift, atmospheric fog), a Landscape mode and quantised GLBs.

## 1.1.0 — 2026-12-09 · Muzeul Epocilor

- RO: Trei exponate noi construite în Blender cu `blender/build_museum.py`: Cabana din pădure (psx-horror-style, folk-horror-style), Ceainăria (cozy-wholesome-mood, stylized-style) și Neon 2084 (neon-retrofuturism, sci-fi-punk-worlds). Fiecare are LOD0/LOD1, AO copt, GLB și randare Cycles.
- RO: Viewer-ul devine muzeu: selector de exponate, galerie, statistici pe exponat, linkuri directe de tipul `#cabana-ps1`, noapte implicită pentru cabană și oraș, palele morii și mașina zburătoare animate.
- RO: Kygo modelat în Blender (`blender/build_kygo.py`), folosit de Forge3D 1.1 în jocuri, cu modelul procedural ca rezervă.
- RO: Studiu de caz (`case-study.html`) și articol în Insights.
- EN: Three new Blender-built exhibits (Forest Cabin, Tea House, Neon 2084), an exhibit picker and gallery, per-exhibit stats and deep links, a Blender-made Kygo for the Forge3D games, a case study and an Insights article.

## 1.0.0 — 2026-12-09

- RO: Prima versiune. Diorama construit din cod în Blender 5 (bpy, headless) după skill-urile din arjun988/blender-skills: teren și roci procedurale, pădure cu Geometry Nodes, LOD0 (22 162 tris) și LOD1 (4 298 tris), AO copt în vertex colors, export GLB și randare Cycles.
- RO: Viewer three.js cu 7 epoci (vector, poligoane plate, PS1, PS2, PS3, PS4, PS5), comparație cu separator, zi/noapte, CRT, VHS, captură, linkuri directe pe epocă, RO/EN, tastatură, mișcare redusă, light/dark.
- EN: First release. A diorama built from code in Blender 5 (bpy, headless) following the arjun988/blender-skills pack: procedural terrain and rocks, a Geometry Nodes forest, LOD0 (22,162 tris) and LOD1 (4,298 tris), AO baked into vertex colours, GLB export and a Cycles render.
- EN: three.js viewer with 7 eras (vector, flat polygons, PS1, PS2, PS3, PS4, PS5), split comparison, day/night, CRT, VHS, snapshot, per-era deep links, RO/EN, keyboard, reduced motion, light/dark.
