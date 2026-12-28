# Kygo World · Insulele din Nori

**Build documentat:** `2026.10.16.2` — randare fluidă pe mobil/desktop și atlas foto-realist de obiecte reparat. Istoricul versiunilor păstrează etapele și commiturile codului.

[Istoricul versiunilor](CHANGELOG.md) include etapele importante și commiturile GitHub cu codul exact; jocul îl afișează și în meniul „Istoricul versiunilor”. Istoricul complet rămâne în commiturile repository-ului.

Joc browser RO/EN inspirat de Kygo. Pornește direct din `index.html`, fără build sau biblioteci externe. Jocul folosește `sky-islands-realistic.webp` pentru peisaj, `kygo-sprite.webp` pentru Kygo și atlasurile `kygo-collectibles.webp` / `kygo-hazards.webp` pentru obiecte și obstacole; `sky-islands.jpg` păstrează coperta originală.

## Moduri

- **Poveste:** 100 de niveluri în 25 de capitole și patru lumi, pe trasee de 30 de pași cu trei benzi. Cele cinci acte urmăresc refacerea Hărții Lumilor; dialogul actului apare în panoul de poveste și în ecranul de finalizare. Kygo aleargă automat; schimbi banda, sari peste obstacole, aluneci pe sub crengi joase, aduni oase și relicve, alegi ramuri și înfrunți câte un șef cu tipar de benzi sigure. Un obiect ascuns pe lume deblochează un costum la final. Finalizarea acordă până la trei stele. La capătul fiecărui nivel apare un ecran de rezultat; «Următorul nivel» pornește doar la apăsare. La fiecare zece niveluri se acordă un bonus și o insignă.
- **Provocarea zilei:** un traseu Poveste stabil pentru ziua curentă. Minimum două relicve acordă un bonus o dată pe zi.
- **Contra cronometru:** încheie traseul Poveste în 30 de secunde; cel mai bun timp este salvat separat pentru fiecare ediție.
- **Explorare liberă:** deplasare manuală înainte/înapoi pe iarbă, cu schimbarea benzii și săritură.
- **Traseu creat:** pune până la 40 de oase sau pietre pe trei benzi, joacă traseul, exportă și importă cod JSON validat. Progresul Poveștii nu este schimbat.
- **Cursă**, **Campionat**, **Endless**, **Labirint**, **Comoară**, **Grădină / Zen** și **Duo** oferă provocări distincte. Labirintul are și provocare zilnică.

## Salonul și clinica lui Kygo

[`salon/`](salon/) are două moduri. **Salonul de grooming** trece prin opt etape: perie, apă călduță (37–39 °C), șampon, clătire, uscare, tuns, unghii și accesoriu; buna dispoziție a lui Kygo dă stelele. **Clinica veterinară** are șase cazuri cu examinare (termometru, stetoscop, otoscop, lupă), diagnostic și tratament; Kygo trebuie liniștit înainte de pașii care îl sperie. Modul asistat lărgește zonele și poate face singur orice pas fără alegeri. Clinica are șapte cazuri, inclusiv cazul de iarnă „Lăbuțe înghețate”, iar salonul are și o **provocare a zilei**, cu același traseu pentru toți în aceeași zi. Sesiunile adaugă insigne în album, iar în Poveste ecranul de final de capitol propune salonul, iar un nivel pierdut propune clinica. Progresul (`kygo-salon-v1`) intră în pașaport și în backupul comun. Jocul e educativ, nu sfat medical. Versiunea CodePen se generează cu `node kygo-world/salon/build-pen.mjs`; lista de verificat pe telefon e în [`salon/TESTARE-TELEFON.md`](salon/TESTARE-TELEFON.md).

## Colindul lui Kygo

[`colind/`](colind/) este o felicitare de Crăciun care se joacă: Kygo prinde notele a trei colinde, aprinde ferestrele satului și dezvăluie urarea. Are două moduri (urarea și Concursul zilei) și un atelier de felicitări. După modificarea lui `index.html`, rulează `node kygo-world/colind/build-pen.mjs` ca să actualizezi versiunea CodePen.

## Ediții de sărbătoare

Edițiile pornesc automat după data locală a dispozitivului: **Paște ortodox** de luni din Săptămâna Mare până luni după Înviere (intervalul se încheie marți la 00:00), **Halloween** 24–31 octombrie și **Crăciun** 24 decembrie–6 ianuarie. În meniu apare numărătoarea inversă până la următoarea ediție sau până la încheierea celei active; în joc apare cronometrul ediției active. Celelalte ediții nu pot fi selectate în afara perioadei lor. Poți alege Clasic în timpul evenimentului; trecerea automată se face la următoarea schimbare de perioadă. Fiecare ediție are decor, sunete sintetice și progres separat pentru cele 100 de niveluri. Halloween cere spargerea dovlecilor cu „Sparge!”, de Paște aduni ouă, iar de Crăciun cadouri. Trei din cele cinci obiective ale nivelului acordă insigna ediției.

## Recompensele lui Kygo

Oasele 🦴 sunt recompensa și moneda de joc: le culegi pe traseu, le primești pentru misiuni și le folosești pentru mingea, papionul, zgarda sau florile din grădina lui Kygo. Biscuiții 🍪 de pe traseu acordă câte două oase, iar frisbee-urile 🥏 câte trei. Colecția salvată local oferă încă cinci oase la fiecare cinci biscuiți sau trei frisbee-uri. Soldul deja salvat sub cheia internă `coins` este păstrat și afișat ca oase; progresul nu este resetat. Editorul acceptă în continuare codurile JSON vechi cu tipul intern `paw`, dar afișează obiectul ca os.

## Costume, captură și sunet

Cinci costume vizuale (clasic, nori, valuri, flori, regal) se pot echipa, cumpăra cu oase sau debloca prin găsirea obiectului ascuns din fiecare lume. Captura scenei se descarcă local ca PNG. Sunetul are volum reglabil; muzica sintetică și efectele au comenzi separate. Setările și progresul se păstrează în LocalStorage pe dispozitiv.

Pe mobil, alegerea modului sau atingerea butonului Start concentrează ecranul pe joc. Bara de sus păstrează Pauză și Meniu. Instrucțiunile stau în afara imaginii.

## Comenzi

| Acțiune | Tastatură | Mobil |
| --- | --- | --- |
| Pornește / reia | Enter / Start | Butonul Start pe scenă |
| Poveste | Deplasare automată; Space sare, Shift alunecă | Schimbă banda prin swipe sus/jos; atinge pentru săritură sau folosește Alunecă pe crengi joase |
| Halloween | E lângă dovleac | Butonul „Sparge!” |
| Explorare | Săgeți stânga/dreapta | Swipe orizontal sau butoanele Pas − / Pas + |
| Alte moduri | Săgeți / WASD | Swipe, butoane sau joystick opțional |
| Pauză | P | Butonul Pauză |

Setări: limbă, temă, contrast, mișcare redusă, sensibilitate swipe, viteze separate, mod fără eșec, vibrație, sunet, muzică, volum, comenzi pentru mâna stângă, scanare cu un buton și hartă text pe ture.

## Testare

Workflow-ul „Recent projects mobile accessibility” verifică versiunea publică la 360, 390 și 412 px, inclusiv Start pe touch, ecranul focalizat, RO/EN și cheile progresului separat. Calendarul edițiilor este verificat separat cu date simulate în testul logic; verificările browser ale fiecărei ediții trebuie rulate în intervalul ei sau cu ceas controlat. Capturile reale de 390 px sunt atașate rulării. Testarea directă pe telefon rămâne necesară pentru performanță, sunet și gesturi.
