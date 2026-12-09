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

## Kygo modelat în Blender (1.1)

Din versiunea 1.1, `Forge3D.models.kygo` și `kygoHead` își schimbă singure blana cu cea din `kygo-blender.json`: Kygo modelat în Blender 5 cu scriptul [`farul-epocilor/blender/build_kygo.py`](../../farul-epocilor/blender/build_kygo.py) (metaball, bucle teddy sculptate pe normală, decimat la ~10 800 triunghiuri, AO copt în Blender). Fișierul are părțile în aceleași pivoturi ca modelul procedural (corp, cap, urechi, picioare, coadă), deci animațiile din jocuri merg neschimbate. Culorile de blană alese în joc se aplică în continuare, pentru că fișierul ține tipul de blană și umbrirea, nu culoarea finală.

- Modelul procedural apare imediat și rămâne dacă fișierul nu se încarcă (offline, `file://`).
- Dezactivare: `Forge3D.models.kygo(THREE, { blender: false })` sau, global, `Forge3D.config.blenderKygo = false`.
- Pentru CodePen (fără fișiere locale), fișierul se încarcă de pe GitHub Pages.

## Kygo animat în Blender (1.2)

Din versiunea 1.2, Kygo are și animații făcute în Blender. Scriptul [`farul-epocilor/blender/build_kygo_anim.py`](../../farul-epocilor/blender/build_kygo_anim.py) pune un schelet pe exact articulațiile modelului (`body`, `head`, `earL`, `earR`, `tail`, `leg0`–`leg3`), animează 7 acțiuni și le exportă în `kygo-anim.json` (28 KB):

| Clip | Durată | Unde apare |
|---|---|---|
| `idle` | 2,4 s, buclă | stă pe loc, respiră, înclină capul |
| `walk` | 0,8 s, buclă | mers în diagonală (Kygo World, Grădină) |
| `run` | 0,42 s, buclă | galop (curse, Pe Urme, Arhipelagul) |
| `jump` | 0,9 s | ghemuire, săritură, aterizare (Kygo World) |
| `sniff` | 1,6 s, buclă | adulmecă urma lângă o țintă (Pe Urme) |
| `sit` | 2,0 s, buclă | se așază după 6 s pe loc (Kygo World) |
| `happy` | 0,5 s, buclă | țopăie la victorie (Pe Urme) |

```js
const kygo = Forge3D.models.kygo(THREE, {});
const anim = Forge3D.animate(THREE, kygo);   // anim.ready devine true când s-a încărcat fișierul
anim.play('run', { fade: 0.2, speed: 1 });   // tranziție lină între clipuri
anim.update(dt);                             // în bucla jocului
```

- Rotațiile sunt relative la poza de repaus, deci se aplică peste rotațiile de repaus ale modelului (de exemplu înclinarea urechilor).
- Până se încarcă fișierul, `anim.ready` e `false` și jocul își păstrează animația scrisă în cod. Același lucru dacă fișierul lipsește sau dacă e setat `{ blender: false }`.
- Exportul citește poza evaluată din Blender la fiecare cadru, deci o acțiune ajustată de mână în `kygo-animat.blend` ajunge în jocuri rulând din nou scriptul.
- Același schelet și aceleași acțiuni sunt și în `farul-epocilor/assets/kygo-animat.glb`, pentru alte unelte.

## Kygo v2, după poză (1.3)

Modelul din Blender e refăcut după poza lui Kygo: cap mai mare și pufos, cu obraji, urechi lungi până sub bărbie, piept bogat, picioare groase și coada un pompon mare. Fața e nouă: ochi mai mici și adânciți în blană, nas mare, gura deschisă cu limba scoasă. Papionul e crem cu buline maro, sub bărbie. Pivoturile au rămas aceleași, deci animațiile și jocurile merg neschimbate.

## Blană în straturi (1.3)

Din versiunea 1.3, Kygo din Blender are și blană în timp real, după principiul firelor de păr din clipul randat. Peste fiecare parte a blănii se adaugă 10 straturi (6 pe telefon), umflate pe normală. Fiecare strat păstrează doar buclele, iar buclele se subțiază spre vârf. Rădăcinile sunt mai închise și vârfurile mai deschise. Pe bot blana e mai scurtă, iar ochii și nasul rămân liberi.

- Un singur draw call în plus pentru fiecare parte (9 în total); straturile nu aruncă umbre.
- Dezactivare: `Forge3D.models.kygo(THREE, { fur: false })` sau, global, `Forge3D.config.shellFur = false`. Opțiuni: `furLayers`, `furLength`.
- Se aplică doar modelului din Blender, deci și doar după ce se încarcă `kygo-blender.json`.

## Intro: „Kygo în toamnă” (`kygo-intro.js`)

Clipul randat în Blender rulează la începutul jocurilor cu Kygo (Kygo World, Pe Urme, Kygo: Arhipelagul):

```html
<script src="../assets/forge3d/kygo-intro.js" defer></script>
```

- Apare o dată pe sesiune, pentru fiecare joc. `?intro=1` îl arată mereu, `?intro=0` îl sare.
- Fără sunet, cu „Sari peste” (Esc, Enter, Spațiu sau clic), și se închide singur la final. Pornește după ce jocul s-a încărcat.
- E un `<dialog>` modal, deci stă deasupra dialogurilor jocului, iar focusul rămâne în intro cât rulează.
- Cu `prefers-reduced-motion` nu pornește singur: arată afișul, cu „Vezi clipul” și „Continuă”.
- Dacă videoul nu se încarcă, intro-ul dispare fără să încurce jocul.

## Unde e folosit

| Joc | Ce s-a schimbat | Mood |
|---|---|---|
| Carpați Enduro | brazi, bolovani și pietre sculptate, tot instanțiate | day |
| DICE DRIFT 3D | cristale hexagonale, zaruri rotunjite cu puncte | neon |
| Kygo: Arhipelagul | Kygo din Blender cu blană în straturi și clipurile animate, cutii rotunjite | day |
| Kygo World + Pe Urme | Pe Urme: Kygo 3D din Blender, cu blană în straturi și clipurile animate (modelul vechi cu `?kygo=classic`). Kygo World: imaginea realistă rămâne implicită, Kygo 3D se vede cu `?kygo=3d`., stânci sculptate, nori 14 în loc de 70 de obiecte | day / night |
| Juggle Arena 3D | scaune de tribună rotunjite | night |
| GENOBOARD: Evo Rush | munți fațetați, obstacole-stâncă, placă rotunjită | dusk |

## Cum revii la versiunea veche

Fiecare joc are o copie neatinsă, jucabilă, în `arhiva-3d-<joc>/` (de exemplu `arhiva-3d-carpati-enduro/`). Copiile sunt blocate în `robots.txt`, ca să nu apară ca duplicate în Google.

- **Un singur joc:** copiază conținutul din `arhiva-3d-<joc>/` peste folderul jocului.
- **Exact cum era tot repo-ul:** ramura git `claude/pre-3d-2026-12-09` (commit `4060e3f`), de exemplu `git checkout 4060e3f -- carpati-enduro/`.
- **Doar fără kit, fără să ștergi nimic:** scoate linia `<script src="../assets/forge3d/forge3d.js">` din pagina jocului; codul are peste tot varianta veche ca rezervă.

---

**EN.** Shared 3D kit for the portfolio's Three.js games, inspired by the blender-skills pack but generated procedurally in the browser. It provides sculpted low-poly models (pines, trees, bushes, rocks, clouds, crystals, dice, a football and Kygo the poodle), a procedural PBR light environment with a rim light, FPS-adaptive resolution, instancing/LOD helpers and five shared moods. `enhance()` attaches to an existing renderer without touching game logic. Since 1.2, `Forge3D.animate()` plays seven Blender-made clips (idle, walk, run, jump, sniff, sit, happy) from `kygo-anim.json` on Kygo's joints, with crossfades and the coded animation as a fallback; 1.3 adds real-time shell fur (10 curly layers, 6 on phones) to the Blender Kygo. Untouched playable backups live in `arhiva-3d-<game>/`, and the git branch `claude/pre-3d-2026-12-09` (commit `4060e3f`) marks the exact restore point.
