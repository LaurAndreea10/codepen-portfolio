# Farul Epocilor · Era Lighthouse

Un muzeu cu **patru diorame 3D construite doar din cod în Blender** (bpy, headless), redate live în browser prin **șapte epoci de grafică**: vector (1980), poligoane plate (1993), era PS1 (1995), PS2 (2001), PS3 (2007), PS4 (2013) și PS5 (2020).

Același fișier `.glb`, aceeași cameră. Se schimbă doar felul în care e redată geometria: rezoluția internă, LOD-ul, modelul de iluminare, filtrarea texturilor și post-procesarea.

**Autor:** Laura Andreea · **Status:** în dezvoltare

## Exponate
| Exponat | Skill-uri de stil | Link |
|---|---|---|
| Farul | lowpoly-style, prop-artist | `#ps1` |
| Cabana din pădure | psx-horror-style, folk-horror-style, lighting | `#cabana-ps1` |
| Ceainăria | cozy-wholesome-mood, stylized-style | `#ceainaria-ps4` |
| Neon 2084 | neon-retrofuturism, sci-fi-punk-worlds | `#neon-ps5` |

## Ce poți face
- Alegi epoca (tastele `1`–`7` sau banda de epoci); linkurile directe funcționează: `#vec`, `#flat`, `#ps1`, `#ps2`, `#ps3`, `#ps4`, `#ps5`
- **Compari două epoci** cu un separator glisant (`S`), care merge și cu mouse-ul, și cu atingerea, și cu săgețile
- Comuți zi/noapte (`N`): la noapte se aprind farul, ferestrele și fasciculul
- Comuți **Peisaj** (`P`): fără soclu, scena continuă până la orizont
- CRT (`C`): automat pe epocile SD (4:3), mereu sau oprit; VHS (`V`)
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

## Kygo animat

`blender/build_kygo_anim.py` pune un schelet pe articulațiile lui Kygo din jocuri și animează 7 acțiuni: `idle`, `walk`, `run`, `jump`, `sniff`, `sit`, `happy`. Le exportă pentru [Forge3D](../assets/forge3d/README.md) (`Forge3D.animate`), care le redă în Pe Urme și Kygo: Arhipelagul (în Kygo World cu `?kygo=3d`), cu blană în straturi. `blender/render_kygo_film.py` randează aceleași acțiuni în clipul „Kygo în toamnă”, cu blană din fire de păr adevărate (`blender/kygo_fur.py`).

![Kygo în toamnă](assets/kygo-film.gif)

## Fișiere
```
farul-epocilor/
├─ index.html              pagina pentru GitHub Pages
├─ index.pen.html          versiune într-un singur fișier pentru CodePen (GLB inclus în base64)
├─ assets/
│  ├─ farul-epocilor.glb   LOD0 + LOD1, COLOR_0 = AO (la fel: cabana, ceainaria, neon)
│  ├─ farul-epocilor.blend scena Blender
│  ├─ render-cycles.webp/.jpg/.png
│  ├─ stats.json, museum-stats.json   triunghiuri, raport LOD, timpi de build
│  ├─ kygo-blender.json    Kygo din Blender (copiat în assets/forge3d/)
│  ├─ kygo-animat.glb/.blend  Kygo cu schelet și cele 7 acțiuni
│  ├─ kygo-film.mp4/.webm/.gif, kygo-film-poster.jpg   clipul „Kygo în toamnă”
│  └─ kygo-portret.jpg     portret Cycles cu blană din fire de păr
├─ case-study.html         studiul de caz
├─ CODEPEN.md              titlu, descriere și tag-uri pentru pen
├─ blender/                build_diorama.py, build_museum.py, build_kygo.py, detail_pass.py, make_textures.py,
│                          build_kygo_anim.py, kygo_fur.py, kygo_portrait.py, render_kygo_film.py
└─ src/                    sursa paginii + make_pages.py
```

## Regenerare
```bash
pip install bpy                          # Blender 5.x ca modul Python
python3 blender/build_diorama.py         # farul: scena, bake, GLB, randare, stats (~20 s pe CPU)
python3 blender/build_museum.py          # cabana, ceainăria, neon (~20 s fiecare)
python3 blender/build_kygo.py            # Kygo pentru Forge3D -> assets/kygo-blender.json
python3 blender/build_kygo_anim.py       # schelet + 7 clipuri -> assets/forge3d/kygo-anim.json, assets/kygo-animat.glb
python3 blender/render_kygo_film.py      # clipul în Cycles, cu blană -> /tmp/kygo-film-frames-fur (~25 s/cadru pe 2 nuclee), apoi ffmpeg
python3 blender/kygo_portrait.py assets/kygo-portret.png 1   # portret cu blană
python3 blender/make_textures.py         # texturi fără cusături -> assets/tex/
sh src/optimize_glb.sh                   # cuantizare GLB (gltfpack)
python3 src/make_pages.py                # index.html + index.pen.html
```

Skill-urile de technical art: arjun988/blender-skills (MIT).
