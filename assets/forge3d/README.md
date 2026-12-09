# Forge3D

Kit 3D comun pentru jocurile Three.js din portofoliu. Pornește de la ideile din pachetul [blender-skills](https://github.com/arjun988/blender-skills) (modelare, lookdev, iluminare, optimizare, stil unitar), dar totul se generează procedural direct în browser: fără Blender, fără fișiere de modele, fără backend. Merge cu Three r128 până la r170.

Autor: Laura Andreea · MIT

## Ce face

- **Modele** (`Forge3D.models` / `Forge3D.geo`): brad (și cu zăpadă), copac cu coroană, tufiș, stâncă, nor, grup de cristale, zar cu muchii rotunjite, minge de fotbal și Kygo, toy poodle roșu tuns teddy, cu blană creață, cap mare și papion. Fiecare parte e o singură geometrie unită, cu culori pe vârfuri, deci puține draw call-uri.
- **Lumină și materiale** (`Forge3D.enhance`): un mediu de lumină PBR procedural (cer, orizont, sol și două softbox-uri), lumină de contur rece opusă luminii principale, umbre mai fine pe desktop, dithering pe materiale.
- **Optimizare**: rezoluție adaptivă după FPS (coboară sub 44 FPS, urcă înapoi peste 57), `Forge3D.scatter` pentru instancing și `Forge3D.lod` pentru niveluri de detaliu.
- **Stil unitar**: aceeași paletă și același limbaj de lumină în toate jocurile, prin cinci „mood”-uri: `day`, `dusk`, `night`, `neon`, `studio`. Plus o vinietă discretă, care dispare la Contrast ridicat și la `prefers-contrast: more`.

`enhance()` nu schimbă logica jocului: se atașează renderer-ului existent și lucrează pe fiecare scenă pe care o randează jocul. Dacă scriptul nu se încarcă, jocul rulează exact ca înainte.

```js
Forge3D.enhance({ THREE, renderer, mood: 'day' });          // o singură dată, după new WebGLRenderer
const brad = Forge3D.models.pine(THREE, { snow: true });     // Mesh gata de pus în scenă
const geo  = Forge3D.geo.rock(THREE, { seed: 7 });           // doar geometria, pentru InstancedMesh
const kygo = Forge3D.models.kygo(THREE, { coat: '#c8623a' }); // userData: b, head, legs, tail, ears
```

## Unde e folosit

| Joc | Ce s-a schimbat | Mood |
|---|---|---|
| Carpați Enduro | brazi, bolovani și pietre sculptate, tot instanțiate | day |
| DICE DRIFT 3D | cristale hexagonale, zaruri rotunjite cu puncte | neon |
| Kygo: Arhipelagul | modelul nou al lui Kygo, cutii rotunjite | day |
| Kygo World + Pe Urme | stânci sculptate, nori 14 în loc de 70 de obiecte | day / night |
| Juggle Arena 3D | scaune de tribună rotunjite | night |
| GENOBOARD: Evo Rush | munți fațetați, obstacole-stâncă, placă rotunjită | dusk |

## Cum revii la versiunea veche

Fiecare joc are o copie neatinsă, jucabilă, în `arhiva-3d-<joc>/` (de exemplu `arhiva-3d-carpati-enduro/`). Copiile sunt blocate în `robots.txt`, ca să nu apară ca duplicate în Google.

- **Un singur joc:** copiază conținutul din `arhiva-3d-<joc>/` peste folderul jocului.
- **Exact cum era tot repo-ul:** ramura git `claude/pre-3d-2026-12-09` (commit `4060e3f`), de exemplu `git checkout 4060e3f -- carpati-enduro/`.
- **Doar fără kit, fără să ștergi nimic:** scoate linia `<script src="../assets/forge3d/forge3d.js">` din pagina jocului; codul are peste tot varianta veche ca rezervă.

---

**EN.** Shared 3D kit for the portfolio's Three.js games, inspired by the blender-skills pack but generated procedurally in the browser. It provides sculpted low-poly models (pines, trees, bushes, rocks, clouds, crystals, dice, a football and Kygo the poodle), a procedural PBR light environment with a rim light, FPS-adaptive resolution, instancing/LOD helpers and five shared moods. `enhance()` attaches to an existing renderer without touching game logic. Untouched playable backups live in `arhiva-3d-<game>/`, and the git branch `claude/pre-3d-2026-12-09` (commit `4060e3f`) marks the exact restore point.
