# Changelog · Farul Epocilor

## 1.2.0 — 2026-12-09 · Kygo animat

- RO: `blender/build_kygo_anim.py`: schelet pe articulațiile lui Kygo, skinning rigid pe părți, 7 acțiuni (idle, walk, run, jump, sniff, sit, happy), export în `assets/forge3d/kygo-anim.json` pentru Forge3D 1.2 și în `assets/kygo-animat.glb` / `.blend`.
- RO: Kygo v2 după poză în `build_kygo.py` și `build_kygo_anim.py`: cap mai mare cu obraji, urechi lungi, piept bogat, picioare groase, coadă pompon; ochi adânciți, nas mare, gura deschisă cu limba scoasă, papion crem cu buline (Voronoi). În clip, Kygo se întoarce spre cameră la final, iar camera se apropie de fața lui; clipul e și intro-ul jocurilor cu Kygo.
- RO: `blender/kygo_fur.py`: blană realistă cu fire de păr (particule hair, copii cu bucle „curl”, aglomerare, Principled Hair BSDF caisă-roșcat), mai scurtă pe bot și fără fire peste ochi și nas. `blender/kygo_portrait.py`: portret de test.
- RO: `blender/render_kygo_film.py`: clipul „Kygo în toamnă” randat în Cycles (960×540, 24 fps, 10,5 s), cu blana din `kygo_fur.py`, pajiște, frunze, copaci și dovleci; pus în studiul de caz. Culoarea caldă a părului cere 6 reflexii de lumină prin păr (cu 1, blana iese maro-cenușie).
- EN: A Blender rig and seven actions for Kygo, exported for Forge3D 1.2 and as a skinned GLB, plus "Kygo in autumn", a Cycles-rendered film shown in the case study.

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
