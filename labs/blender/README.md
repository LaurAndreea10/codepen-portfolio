# Laborator: Blender cu Python

Scripturi `bpy` pentru pașii care se repetă: auditul scenei, exportul pentru web, LOD-uri pentru jocuri, randări de produs și turntable. Completează scripturile de construcție din `farul-epocilor/blender/`.

| Script | Ce face | Direcția |
| --- | --- | --- |
| `scripts/audit_scene.py` | triunghiuri (după modificatori), scale neaplicat, UV-uri lipsă, materiale, texturi; verifică un buget și iese cu cod 1 dacă e depășit | web, jocuri |
| `scripts/export_web.py` | `.glb` cu modificatori aplicați, Y-up, opțional cu limită de mărime | web |
| `scripts/make_lods.py` | copii decimate `_LOD1`, `_LOD2` în colecții separate; originalul rămâne neatins | jocuri, web |
| `scripts/product_shots.py` | randări din mai multe unghiuri, pe fundal transparent, cu cameră și lumini puse automat | produs |
| `scripts/turntable.py` | camera face un cerc complet în jurul obiectului; iese MP4 sau PNG-uri | animație, produs |
| `budgets/*.json` | limite pentru web și pentru un asset de joc | |

## Rulare

În Blender (testat pe 5.3; scris să meargă și pe 4.2+, dar acolo netestat):

```bash
blender -b scena.blend -P scripts/audit_scene.py -- --budget budgets/web.json
blender -b scena.blend -P scripts/export_web.py -- --out export/scena.glb
blender -b asset.blend -P scripts/make_lods.py -- --ratios 0.5 0.2 --save asset_lods.blend
blender -b produs.blend -P scripts/product_shots.py -- --out renders --size 1080 1080
blender -b produs.blend -P scripts/turntable.py -- --out renders/turntable.mp4 --seconds 6
```

Fără Blender instalat, cu modulul Python (gratuit, are nevoie de Python 3.13 pentru `bpy` 5.x):

```bash
pip install bpy pytest
python scripts/audit_scene.py --blend ../../farul-epocilor/assets/cabana.blend --budget budgets/web.json
pytest tests/        # 10 teste, scene generate din cod, randări mici
```

## Comprimare pentru web

Blender nu comprimă geometria la export. Pasul de după, gratuit:

```bash
npx @gltf-transform/cli meshopt scena.glb scena.min.glb
```

În three.js, loader-ul trebuie să știe să decomprime:

```js
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
loader.setMeshoptDecoder(MeshoptDecoder);
```

Pe dioramele din Farul Epocilor, `meshopt` reduce fișierele de la 1,3–2,3 MB la 0,4–0,6 MB (vezi planul de învățare pentru cifrele complete).

**Autor:** Laura Andreea
