# Farul Epocilor · Era Lighthouse

Un diorama 3D construit **doar din cod în Blender** (bpy, headless) și redat live în browser prin **șapte epoci de grafică**: vector (1980), poligoane plate (1993), era PS1 (1995), PS2 (2001), PS3 (2007), PS4 (2013) și PS5 (2020).

Același fișier `.glb`, aceeași cameră. Se schimbă doar felul în care e redată geometria: rezoluția internă, LOD-ul, modelul de iluminare, filtrarea texturilor și post-procesarea.

**Autor:** Laura Andreea · **Status:** în dezvoltare

## Ce poți face
- Alegi epoca (tastele `1`–`7` sau banda de epoci); linkurile directe funcționează: `#vec`, `#flat`, `#ps1`, `#ps2`, `#ps3`, `#ps4`, `#ps5`
- **Compari două epoci** cu un separator glisant (`S`), care merge și cu mouse-ul, și cu atingerea, și cu săgețile
- Comuți zi/noapte (`N`): la noapte se aprind farul, ferestrele și fasciculul
- Adaugi filtre de afișaj **CRT** (`C`) și **VHS** (`V`)
- Faci o captură PNG a vederii curente
- RO/EN, navigare completă din tastatură, `prefers-reduced-motion`, temă light/dark, layout pentru mobil

## Cum e construit
| Pas | Skill din [blender-skills](https://github.com/arjun988/blender-skills) |
|---|---|
| Brief de producție și bugete | `blender-director` |
| Teren polar cu zgomot, faleză, plajă, roci procedurale | `procedural-modeling`, `environment-artist` |
| Far, căsuță, debarcader, barcă, Kygo | `prop-artist`, `lowpoly-style` |
| Pădure: `GN_Scatter_Pines_v01` (Poisson → Instance on Points → Realize) | `geometry-nodes`, `vegetation-artist` |
| LOD0 (22 162 tris) / LOD1 (4 298 tris, ~19%) | `lod-pipeline` |
| UV box + bake AO în vertex colors (Cycles) | `texture-workflow`, `uv-workflow` |
| Export GLB Y-up + randare de referință Cycles | `export-pipeline`, `rendering`, `lighting` |

Viewer-ul web: three.js r170 (WebGL2), câte un `EffectComposer` pentru fiecare epocă, un shader PS1 scris de mână (snapping de vertecși, texturi afine, Gouraud per vertex, dither Bayer pe 15 biți) și un pass final pentru split-screen, CRT și VHS.

## Fișiere
```
farul-epocilor/
├─ index.html              pagina pentru GitHub Pages
├─ index.pen.html          versiune într-un singur fișier pentru CodePen (GLB inclus în base64)
├─ assets/
│  ├─ farul-epocilor.glb   LOD0 + LOD1, COLOR_0 = AO
│  ├─ farul-epocilor.blend scena Blender
│  ├─ render-cycles.webp/.jpg/.png
│  └─ stats.json           triunghiuri, raport LOD, timpi de build
├─ blender/build_diorama.py  scriptul care generează tot
└─ src/                    sursa paginii + make_pages.py
```

## Regenerare
```bash
pip install bpy                          # Blender 5.x ca modul Python
python3 blender/build_diorama.py         # scena, bake, GLB, randare, stats (~20 s pe CPU)
python3 src/make_pages.py                # index.html + index.pen.html
```

Skill-urile de technical art: arjun988/blender-skills (MIT).
