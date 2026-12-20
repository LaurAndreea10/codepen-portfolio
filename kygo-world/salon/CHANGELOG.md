# Salonul și clinica lui Kygo / Kygo’s Salon & Vet Clinic

## 2026.12.09.3 — Analiză și îmbunătățiri / Review and improvements

Analiza (axe-core în temele întunecată, luminoasă și cu contrast ridicat; geometria pe un telefon de 390 px; o sesiune jucată doar din tastatură, fără mod asistat) a găsit: **nicio problemă axe**, dar pe telefon scena avea doar 350×218 px și începea sub marginea ecranului, smocurile aveau ~22 px, căpușa ~17 px, iar lupa cerea o atingere exactă. Buna dispoziție creștea cu +3 la fiecare pas și ascundea greșelile.

- **Scenă verticală pe telefon:** încadrare 640×600 în loc de 960×600, cu Kygo mai mare și imaginea mărită mutată sus-dreapta. Pe 390 px scena are acum 350×328 px, iar țintele sunt cu ~50% mai mari. Antet compact; la „Începe”, scena se derulează în ecran.
- **Ținte de cel puțin ~24 px** pe ecran pentru orice atingere (smocuri, lăbuțe, bandaj, gură, ureche).
- **Lupa** găsește căpușa când o ții o clipă peste ea: merge cu degetul, mouse-ul sau săgețile, fără atingere la milimetru.
- **Kygo reacționează:** balon deasupra capului (💗 la pas reușit, 😣 la greșeli, 😋 la recompensă, ✨ la nod, 😟 când e agitat) și se scutură de apă după clătire.
- **Indiciu vizual:** după 6 secunde fără progres, o mânuță și un cerc arată ținta următoare.
- **Patru teme de murdărie:** noroi, nisip, frunze și scaieți, iar iarna (decembrie–februarie) și bulgărași de zăpadă. Provocarea zilei are aceeași temă pentru toți.
- **Echilibru:** buna dispoziție crește doar cu +1 pe pas, așa că greșelile contează pentru stele.
- **Corectură:** trecerea întârziată la pasul următor nu mai poate atinge o sesiune nouă pornită între timp.
- EN: portrait 640×600 stage on phones (+50% target size, compact header, auto-scroll), ≥24 px touch targets, hover-to-find magnifier, Kygo reactions and shake-off, idle hint, four dirt themes, rebalanced mood and a stale-timer fix.

## 2026.12.09.2 — Iarnă, provocarea zilei și legături / Winter, daily challenge and links

- **❄️ Caz nou: Lăbuțe înghețate.** Găsești lăbuța care îl doare, alegi diagnosticul (gheață și sare între pernuțe), o încălzești cu prosopul, cureți cristalele în imaginea mărită a pernuțelor și întinzi balsamul. Sfatul de final: șters cu prosop călduț după plimbări de iarnă, balsam sau botoșei. Clinica are acum 7 cazuri; coroana deja câștigată rămâne.
- **📅 Provocarea zilei** în salon (din lista Dificultate sau cu `?daily=1`): același Kygo murdar pentru toată lumea în ziua respectivă (ora României), la nivel Normal. Se păstrează cel mai bun rezultat al zilei și numărul de zile jucate; în pașaport intră `salon:daily:<data>`.
- **Album Kygo World:** sesiunile adaugă insigne în albumul din Kygo World — ✂️ grooming, 🛁 grooming de 3 stele, 📅 provocarea zilei, 🩺 primul caz, ❄️ cazul de iarnă, 🏥 toate cazurile. Se scriu doar dacă Kygo World a fost deschis măcar o dată.
- **Legătură din Poveste:** la finalul fiecărui capitol (nivelurile 4, 8, 12…) ecranul de rezultat propune salonul, iar după un nivel pierdut propune clinica.
- **CodePen:** `index.pen.html` într-un singur fișier, generat cu `node kygo-world/salon/build-pen.mjs`; CI verifică să fie la zi.
- **Telefon:** [TESTARE-TELEFON.md](TESTARE-TELEFON.md) — lista de verificat pe un telefon real (gesturi, ținut apăsat, cititor de ecran, sunet, progres).
- EN: new “Frozen paws” winter case, a daily salon challenge seeded by the Bucharest date, Kygo World album badges, salon/clinic links on Story result screens, a generated single-file CodePen version and a real-phone checklist.

### Verificare / Validation
- 52/52 teste Node (3 noi: provocarea zilei, compatibilitatea salvărilor vechi, fișierul CodePen la zi).
- Chromium: cazul de iarnă jucat cap-coadă, provocarea zilei rejucată cu același traseu, insignele apar în albumul din World, linkul de salon apare după nivelul 4 din Poveste, iar versiunea CodePen pornește. Fără erori JS. Telefonul fizic rămâne de verificat cu lista de mai sus.

## 2026.12.09.1 — Prima versiune / First release

### ✂️ Salon de grooming / Grooming salon
Opt etape pe Kygo cel realist (aceeași imagine ca în Kygo World): **perie** (desfaci nodurile frecând încet — prea repede îi strică buna dispoziție), **apă** (37–39 °C), **șampon** (spumă peste toată blănița), **clătire**, **uscare** (uscătorul ținut într-un singur loc îl deranjează), **tuns** (smocurile care ies din formă), **unghii** (apeși în zona verde, eviți zona roz a vasului de sânge) și **accesoriu** pentru poza de final.
- Trei dificultăți (Ușor / Normal / Expert): mai multe noduri și smocuri, mai puține recompense, zonă verde mai îngustă și indicator mai rapid.
- Bună dispoziție 0–100 → 1–3 stele; 🍪 recompensele o ridică.
- Eight stages on the realistic Kygo: brush, water, shampoo, rinse, dry, trim, nails and accessory. Three difficulties; mood earns 1–3 stars.

### 🩺 Clinica veterinară / Vet clinic
Șase cazuri, fiecare cu examinare, diagnostic din trei variante și tratament: **controlul anual** (termometru, stetoscop, vaccin), **șchiopătează** (găsești lăbuța, scoți spinul, bandaj 1-2-3), **se scarpină la ureche** (otoscop cu imagine mărită, curățare, picături), **respirație urâtă** (dinți, tartru, periaj), **după pădure** (cauți căpușa cu lupa și o scoți) și **burtică sensibilă** (alegi mâncarea: ciocolata, strugurii și pizza sunt explicate ca nepotrivite).
- Liniștea lui Kygo scade în timp; pașii care îl sperie cer să-l mângâi întâi. Greșelile (diagnostic, mâncare, ordinea bandajului, un pas încercat cu Kygo agitat) scad stelele.
- Fiecare caz se încheie cu un sfat scurt și cu mențiunea că un cățel real bolnav merge la medicul veterinar.
- Six cases with examination, a three-option diagnosis and treatment; Kygo’s calm must be kept up before scary steps; each case ends with a short tip and a “see a real vet” note.

### Accesibilitate și progres / Accessibility and progress
- RO/EN, temă luminoasă, contrast ridicat, mișcare redusă, sunet sintetic opțional, butoane 100–160%.
- Totul se poate face cu tastatura (săgeți/WASD, Spațiu/Enter ținut apăsat, N țintă, M mângâie, T recompensă, P pauză) sau numai cu butoanele de pe ecran.
- **Mod asistat:** zone mai largi, ritm mai lent, unelte mai mari, fără pierderi la periat repede și butonul „Fă pasul pentru mine”, care poate termina singur orice pas fără alegeri.
- Accesorii deblocabile: papion, bandană (un grooming), floare (3 cazuri), coroană (toate cazurile + un grooming).
- Progres local `kygo-salon-v1`, inclus în backupul și profilurile Universului Kygo (backupurile mai vechi rămân compatibile). Victoriile intră în pașaport ca `salon:groom:<dificultate>` și `salon:vet:<caz>`; rejucarea nu dublează recompensa.

### Verificare / Validation
- 10 teste Node pentru reguli (apă, zona unghiilor, ritm, stele, cazuri, recorduri, deblocări, validarea salvării, backup comun și profiluri) + suitele existente ale parcului și universului: 49/49.
- Chromium la 1280 și 390 px: grooming complet și toate cele șase cazuri jucate cap-coadă, fără erori JS și fără scroll orizontal; victoriile apar în pașaport. Telefonul fizic și cititorul de ecran real nu sunt încă verificate.
