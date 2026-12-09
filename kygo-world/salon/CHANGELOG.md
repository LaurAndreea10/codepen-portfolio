# Salonul și clinica lui Kygo / Kygo’s Salon & Vet Clinic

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
