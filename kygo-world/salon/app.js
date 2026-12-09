/* Salonul și clinica lui Kygo — interfață, desen pe canvas și mini-jocuri. Logica pură este în game.js. */
(() => {
  'use strict';
  const G = window.KygoSalon;
  const $ = id => document.getElementById(id);
  const canvas = $('stage'), ctx = canvas.getContext('2d'), H = 600;
  const sprite = new Image();
  const SPRITE_URL = window.KYGO_SALON_SPRITE || '../kygo-sprite.webp';
  if (window.KYGO_SALON_SPRITE) sprite.crossOrigin = 'anonymous';
  /* Două încadrări: lată (960×600) și verticală pentru telefon (640×600), ca Kygo și țintele să fie mai mari pe ecranele înguste. */
  let W = 960, S = 1.12, OX = 312, OY = 86, portrait = false, PAW_POS = [], EAR, MOUTH, HEART, BELLY, FACE, INSET;
  const toC = (sx, sy) => [OX + sx * S, OY + sy * S];
  const INSET_V = { x: 805, y: 205, r: 118 };
  function applyLayout(p) {
    portrait = p; W = p ? 640 : 960; S = p ? 1 : 1.12; OX = p ? 140 : 480 - 150 * S; OY = p ? 112 : 86;
    INSET = p ? { x: W - 92, y: 118, r: 86 } : { ...INSET_V };
    PAW_POS = [[42, 318], [92, 356], [178, 292], [258, 324]].map(q => toC(q[0], q[1]));
    EAR = toC(96, 138); MOUTH = toC(192, 170); HEART = toC(150, 236); BELLY = toC(176, 282); FACE = toC(185, 120);
    if (canvas.width !== W) { canvas.width = W; canvas.height = H; }
    canvas.parentElement.style.aspectRatio = W + ' / ' + H;
    layer = null; if (spriteReady) buildCells();
  }
  const wantPortrait = () => window.innerWidth <= 700 && window.innerHeight > window.innerWidth;
  const k = () => INSET.r / INSET_V.r;
  const fromInset = w => ({ x: INSET.x + (w.x - INSET_V.x) * k(), y: INSET.y + (w.y - INSET_V.y) * k(), ref: w });
  const toInset = (x, y) => ({ x: INSET_V.x + (x - INSET.x) / k(), y: INSET_V.y + (y - INSET.y) / k() });
  const centerX = () => OX + 150 * S;
  const PADS = [[0, 34, 34], [-50, -18, 17], [-18, -46, 17], [18, -46, 17], [50, -18, 17]];
  let storage = null; try { storage = window.localStorage; storage.getItem('x'); } catch { storage = null; }
  let save = storage ? G.load(storage) : G.fresh();
  let prefs = save.prefs;
  const params = new URL(location.href).searchParams;
  if (['ro', 'en'].includes(params.get('lang'))) prefs.lang = params.get('lang');
  let mode = params.get('mode') === 'vet' ? 'vet' : 'groom';
  let diff = params.get('daily') === '1' ? 'daily' : 'normal', caseId = params.get('case') && G.caseById(params.get('case')) ? params.get('case') : G.nextCase(save);
  let layer = null, cells = [], edgeCells = [], spriteReady = false, spriteOk = false, run = null, paused = false, last = performance.now(), msgUntil = 0;
  const cursor = { x: 480, y: 300 }, pointer = { down: false, x: 0, y: 0, t: 0, id: null };
  let holdKey = false;

  const T = {
    ro: {
      skip: 'Sari la joc', universe: 'Universul Kygo', language: 'Limbă', theme: '☀ Temă', eyebrow: 'KYGO WORLD · ÎNGRIJIRE', title: 'Salonul și clinica lui Kygo', lede: 'Periuță, spumă și un stetoscop: ai grijă de Kygo de la blăniță până la lăbuțe.',
      daily: '📅 Provocarea zilei', dailyHelp: 'Provocarea zilei: același Kygo murdar pentru toată lumea azi, la dificultate Normal. Joacă de câte ori vrei; se păstrează cel mai bun rezultat al zilei.', dailyToday: 'Provocarea de azi', dailyDays: 'zile jucate: {n}', coverDaily: 'Provocarea zilei · {d}',
      groomTab: '✂️ Salon de grooming', vetTab: '🩺 Clinica veterinară', groomTitle: 'Salon de grooming', vetTitle: 'Clinica veterinară',
      setup: 'PREGĂTIRE', diffLabel: 'Dificultate', easy: 'Ușor', normal: 'Normal', expert: 'Expert', caseLabel: 'Pacient',
      groomHelp: 'Opt etape: perie, apă, șampon, clătire, uscare, tuns, unghii și accesoriu. Fii blând: buna dispoziție a lui Kygo dă stelele.',
      vetHelp: 'Examinează-l pe Kygo, alege diagnosticul și tratează-l. Mângâie-l înainte de pașii care îl sperie. Greșelile scad stelele.',
      settings: 'Setări', contrast: 'Contrast ridicat', motion: 'Mișcare redusă', sound: 'Sunet', assisted: 'Mod asistat', size: 'Mărimea butoanelor',
      assistHelp: 'Mod asistat: zone mai largi, ritm mai lent, unelte mai mari, fără pierderi la periat repede și butonul „Fă pasul pentru mine”.',
      records: 'Fișa lui Kygo', groomRecords: 'Grooming', vetRecords: 'Cazuri rezolvate', none: 'încă nimic', passport: 'Fiecare sesiune terminată intră în pașaportul Universului Kygo. Rejucarea nu dublează recompensa.', openPassport: 'Deschide pașaportul →',
      wardrobe: 'Accesorii deblocate', help: 'Comenzi și accesibilitate',
      helpText: 'Mouse sau deget: freacă peste Kygo cu unealta, atinge ținte, ține apăsat pentru termometru și pensetă. Tastatură: săgeți/WASD mută unealta, Spațiu sau Enter folosește unealta (ține apăsat pentru pașii lungi), N sare la următoarea țintă, M îl mângâie, T dă o recompensă, P pune pauză. Toate acțiunile au și butoane pe ecran.',
      disclaimer: 'Joc educativ, nu sfat medical. Dacă un cățel adevărat e bolnav sau rănit, mergi la medicul veterinar.',
      footer: 'Progres local · fără cont · fără plăți · RO / EN', history: 'Istoric versiuni',
      start: 'Începe', again: 'Încă o dată', nextCase: 'Cazul următor', photo: '📷 Salvează poza', back: 'Înapoi la setări',
      action: 'Folosește', tap: 'Atinge', press: 'Apasă acum', hold: 'Ține apăsat', drop: 'Picătură', inject: 'Vaccinează',
      target: '🎯 Țintă', pet: '🤲 Mângâie', treat: '🍪 Recompensă', auto: '🤖 Fă pasul pentru mine', pause: 'Pauză', resume: 'Continuă',
      left: 'Stânga', right: 'Dreapta', up: 'Sus', down: 'Jos',
      mood: 'Bună dispoziție', calm: 'Liniște', time: 'Timp', treats: 'Recompense', mistakes: 'Greșeli', step: 'Pas', progress: 'Progresul pasului',
      coverGroom: 'Kygo vine la salon', coverGroomText: 'Blănița lui e plină de noroi de la joacă. Fă-l din nou pufos și fericit!',
      themes: { mud: ['Kygo vine de la joacă', 'Blănița lui e plină de noroi. Fă-l din nou pufos și fericit!'], sand: ['Kygo vine de la plajă', 'Are nisip prin toată blănița. Fă-l din nou pufos și fericit!'], leaves: ['Kygo vine din pădure', 'Are frunze și scaieți prinși în blăniță. Fă-l din nou pufos și fericit!'], snow: ['Kygo vine din zăpadă', 'Are bulgărași de zăpadă prinși în blăniță. Fă-l din nou pufos și fericit!'] },
      coverVet: 'Pacient nou', loading: 'Se încarcă Kygo…', pausedTitle: 'Pauză', pausedText: 'Kygo te așteaptă. Continuă când ești gata.',
      steps: { brush: 'Perie', water: 'Apă', shampoo: 'Șampon', rinse: 'Clătire', dry: 'Uscare', trim: 'Tuns', nails: 'Unghii', style: 'Accesoriu', thermo: 'Temperatură', stetho: 'Stetoscop', diagnose: 'Diagnostic', vaccine: 'Vaccin', paws: 'Lăbuțe', splinter: 'Spin', bandage: 'Bandaj', otoscope: 'Ureche', earclean: 'Curățare', drops: 'Picături', mouth: 'Gură', toothbrush: 'Periaj', magnifier: 'Lupă', tickRemove: 'Căpușă', food: 'Dietă', warm: 'Încălzire', pawclean: 'Curățare lăbuță', balm: 'Balsam' },
      inst: {
        brush: 'Desface nodurile din blăniță: freacă ușor, încet, peste fiecare nod închis la culoare.',
        water: 'Potrivește apa: Kygo iubește apa călduță, între 37 și 39 °C. Apoi pornește dușul.',
        shampoo: 'Întinde șamponul peste toată blănița până se face spumă.',
        rinse: 'Clătește toată spuma cu dușul.',
        dry: 'Usucă blănița cu uscătorul. Mișcă-l mereu: aerul cald ținut într-un loc îl deranjează.',
        trim: 'Tunde smocurile care ies din forma rotundă a blăniței.',
        nails: 'Taie unghiile: apasă când indicatorul e în zona verde. Zona roz e vasul de sânge — evită-o!',
        style: 'Alege accesoriul pentru poza de final.',
        thermo: 'Măsoară temperatura: ține apăsat până termometrul piuie.',
        stetho: 'Așază stetoscopul pe locul marcat, apoi apasă în ritmul bătăilor.',
        stethoBeat: 'Ascultă și apasă exact pe bătăi: încă {n}.',
        diagnose: 'Ce are Kygo? Alege diagnosticul potrivit.',
        vaccine: 'Când Kygo e liniștit, fă vaccinul. Mângâie-l mai întâi.',
        paws: 'Kygo șchiopătează. Atinge pe rând lăbuțele ca să afli care îl doare.',
        splinter: 'Scoate spinul cu penseta: ține apăsat, constant, până iese.',
        bandage: 'Înfășoară bandajul: atinge punctele în ordinea 1, 2, 3.',
        otoscope: 'Uită-te în urechea lui Kygo: atinge urechea marcată.',
        earclean: 'Curăță ceara cu tamponul de vată, cu mișcări blânde.',
        drops: 'Pune 3 picături în ureche, cu Kygo liniștit.',
        mouth: 'Uită-te la dinți: atinge gura lui Kygo.',
        toothbrush: 'Periază petele galbene de pe dinți.',
        magnifier: 'Plimbă lupa prin blăniță (cu degetul, mouse-ul sau săgețile): ceva mic s-a agățat după plimbarea prin pădure. Ține lupa o clipă peste el.',
        tickRemove: 'Scoate căpușa cu scoțătorul: ține apăsat ca să o rotești ușor și să o tragi.',
        food: 'Ce mâncare îi dai lui Kygo azi?',
        warm: 'Încălzește lăbuța cu prosopul călduț: ține apăsat.',
        pawclean: 'Curăță gheața și sarea dintre pernuțe, cu blândețe.',
        balm: 'Întinde balsamul protector pe toate pernuțele.'
      },
      msg: {
        gentle: 'Ușor, cu blândețe! Prea repede îl trage de blăniță.', knot: 'Un nod desfăcut!', tooHot: 'Prea cald într-un singur loc! Mișcă uscătorul.',
        waterCold: 'Brr! Apa e prea rece.', waterHot: 'Au! Apa e prea fierbinte.', waterOk: 'Perfect, apă călduță.', snip: 'Zip-zip!',
        nailShort: 'Prea puțin — mai încearcă.', nailQuick: 'Au! Prea scurt, ai atins vasul de sânge.', nailOk: 'Unghie tăiată frumos!',
        calmFirst: 'Kygo e agitat. Mângâie-l mai întâi.', holdLonger: 'Ține apăsat mai mult.', beatMiss: 'Ascultă ritmul și încearcă din nou.', beatOk: 'Bum-bum!',
        placeStetho: 'Pune stetoscopul pe locul marcat.', notThis: 'Lăbuța asta e în regulă.', found: 'Asta e! Lăbuța din față îl doare.', foundAny: 'Asta e lăbuța care îl doare!',
        wrongOrder: 'Ordinea e 1, 2, 3. Încearcă din nou.', treatGiven: 'Ham! Kygo e mai fericit.', noTreats: 'Nu mai sunt recompense.', petted: 'Kygo dă din coadă.',
        stepDone: 'Gata: {s}!', wrongDx: 'Nu chiar. {h}', wrongFood: 'Nu! {h}', nothing: 'Nimic aici. Caută în altă parte.', tickFound: 'Ai găsit o căpușă!',
        drop: 'Picătura {n} din 3.', vaccinated: 'Gata, vaccinul e făcut! Primește un plasture cu lăbuțe.', temp: 'Temperatură: {t} °C.', earOpen: 'Se vede ceară în ureche.', mouthOpen: 'Se vede tartru galben pe dinți.',
        listenHeart: 'Inima bate regulat.', listenBelly: 'Burtica gâlgâie de zor.', styleLocked: 'Se deblochează: {r}', autoOn: 'Te ajut eu cu pasul acesta.', pawOpen: 'Între pernuțe s-au strâns gheață și sare.', warmed: 'Lăbuța e caldă din nou.', worldBadge: 'Insignă nouă în albumul din Kygo World: {b}'
      },
      temp: 'Temperatura apei', cooler: '− Mai rece', warmer: '+ Mai cald', startWater: '🚿 Pornește apa',
      dx: { healthy: 'Sănătos — doar controlul de rutină', fever: 'Febră', wax: 'Ureche cu prea multă ceară', fracture: 'Lăbuță ruptă', splinter: 'Un spin în pernuța lăbuței', tired: 'E doar obosit', tartar: 'Tartru pe dinți', hungry: 'Îi e foame', cold: 'E răcit', tick: 'O căpușă', upset: 'Burtică deranjată de ceva nepotrivit', ice: 'Gheață și sare între pernuțe' },
      foods: { chocolate: '🍫 Ciocolată', bland: '🍚 Orez cu pui fiert, fără condimente', grapes: '🍇 Struguri', pizza: '🍕 Pizza' },
      foodWhy: { chocolate: 'Ciocolata e toxică pentru câini.', grapes: 'Strugurii și stafidele sunt periculoși pentru câini.', pizza: 'Mâncarea grasă și condimentată îi face mai rău burticii.' },
      styles: { bow: '🎀 Papion cu buline', bandana: '🧣 Bandană', flower: '🌸 Floare', crown: '👑 Coroană' },
      styleNeed: { bandana: 'o sesiune de grooming terminată', flower: '3 cazuri rezolvate la clinică', crown: 'toate cazurile + un grooming' },
      cases: {
        checkup: ['Controlul anual', 'Kygo e vesel și mănâncă bine. Azi are controlul de rutină și vaccinul anual.', 'Kygo e sănătos! Controlul regulat și vaccinurile la zi îl păzesc de boli.', 'Temperatura e normală, inima bate regulat — nimic în neregulă.'],
        limp: ['Kygo șchiopătează', 'După joaca în parc, Kygo nu mai calcă pe o lăbuță.', 'Un spin mic intrase în pernuță. Verifică lăbuțele după plimbări prin iarbă înaltă.', 'O lăbuță ruptă ar fi umflată și foarte dureroasă; aici e ceva mic înfipt în pernuță.'],
        ear: ['Se scarpină la ureche', 'Kygo își scutură capul și se scarpină la urechea stângă.', 'Urechile pudelilor au mult păr și strâng ceară. Curățarea blândă, cum îți arată medicul, le ține sănătoase.', 'Uită-te la ce ai văzut în ureche.'],
        teeth: ['Respirație urâtă', 'Kygo are respirația urât mirositoare când îți dă pupici.', 'Tartrul se formează când dinții nu sunt periați. Periajul regulat cu pastă pentru câini ajută.', 'Petele galbene de pe dinți au un nume.'],
        tick: ['După plimbarea prin pădure', 'Kygo a alergat prin tufișuri și acum se tot linge pe o parte.', 'Căpușele se scot cu un instrument special, rotit ușor, nu smulse. Verifică blănița după plimbări prin pădure.', 'Ce ai găsit cu lupa?'],
        tummy: ['Burtică sensibilă', 'Kygo a găsit ceva de mâncare pe jos și acum nu prea are poftă.', 'Câteva zile de mâncare blândă și apă proaspătă ajută burtica. Dacă nu-și revine repede, mergi la medicul veterinar.', 'Temperatura e normală, iar burtica gâlgâie.'],
        snowpaw: ['Lăbuțe înghețate', 'După joaca prin zăpadă și pe trotuarele cu sare, Kygo își linge lăbuțele și ridică una.', 'După plimbările de iarnă, șterge lăbuțele cu un prosop umed și călduț: gheața și sarea dintre pernuțe ustură. Balsamul pentru lăbuțe sau botoșeii le protejează.', 'Uită-te ce s-a strâns între pernuțe după zăpadă.']
      },
      finishGroom: 'Kygo strălucește!', finishGroomText: 'Bună dispoziție: {m}%. Timp: {t}.', finishVet: 'Caz rezolvat: {c}', finishVetText: 'Greșeli: {m}. {tip}', newStyle: 'Accesoriu nou deblocat: {s}!', allCases: 'Ai rezolvat toate cazurile clinicii!',
      starsLabel: '{n} din 3 stele', best: 'cel mai bun: {s}★ · {t}', assistedTag: 'asistat', locked: '🔒',
      canvasGroom: 'Kygo în salonul de grooming. Pasul curent: {s}.', canvasVet: 'Kygo la clinica veterinară. Pasul curent: {s}.'
    },
    en: {
      skip: 'Skip to game', universe: 'Kygo Universe', language: 'Language', theme: '☀ Theme', eyebrow: 'KYGO WORLD · CARE', title: 'Kygo’s Salon & Vet Clinic', lede: 'A brush, bubbles and a stethoscope: look after Kygo from fluffy coat to tiny paws.',
      daily: '📅 Daily challenge', dailyHelp: 'Daily challenge: the same muddy Kygo for everyone today, on Normal. Play as often as you like; your best result of the day is kept.', dailyToday: 'Today’s challenge', dailyDays: 'days played: {n}', coverDaily: 'Daily challenge · {d}',
      groomTab: '✂️ Grooming salon', vetTab: '🩺 Vet clinic', groomTitle: 'Grooming salon', vetTitle: 'Vet clinic',
      setup: 'GET READY', diffLabel: 'Difficulty', easy: 'Easy', normal: 'Normal', expert: 'Expert', caseLabel: 'Patient',
      groomHelp: 'Eight stages: brush, water, shampoo, rinse, dry, trim, nails and accessory. Be gentle: Kygo’s mood earns the stars.',
      vetHelp: 'Examine Kygo, choose the diagnosis and treat him. Pet him before the scary steps. Mistakes lower the stars.',
      settings: 'Settings', contrast: 'High contrast', motion: 'Reduced motion', sound: 'Sound', assisted: 'Assisted mode', size: 'Button size',
      assistHelp: 'Assisted mode: wider zones, slower rhythm, bigger tools, no penalty for fast brushing and a “Do this step for me” button.',
      records: 'Kygo’s chart', groomRecords: 'Grooming', vetRecords: 'Cases solved', none: 'nothing yet', passport: 'Every finished session goes into the Kygo Universe passport. Replays do not double the reward.', openPassport: 'Open the passport →',
      wardrobe: 'Unlocked accessories', help: 'Controls and accessibility',
      helpText: 'Mouse or finger: rub the tool over Kygo, tap targets, hold for the thermometer and tweezers. Keyboard: arrows/WASD move the tool, Space or Enter uses it (hold for long steps), N jumps to the next target, M pets Kygo, T gives a treat, P pauses. Every action also has an on-screen button.',
      disclaimer: 'Educational game, not medical advice. If a real dog is ill or hurt, see a veterinarian.',
      footer: 'Local progress · no account · no payments · RO / EN', history: 'Version history',
      start: 'Start', again: 'Once more', nextCase: 'Next case', photo: '📷 Save photo', back: 'Back to settings',
      action: 'Use', tap: 'Tap', press: 'Press now', hold: 'Hold', drop: 'Drop', inject: 'Vaccinate',
      target: '🎯 Target', pet: '🤲 Pet', treat: '🍪 Treat', auto: '🤖 Do this step for me', pause: 'Pause', resume: 'Resume',
      left: 'Left', right: 'Right', up: 'Up', down: 'Down',
      mood: 'Mood', calm: 'Calm', time: 'Time', treats: 'Treats', mistakes: 'Mistakes', step: 'Step', progress: 'Step progress',
      coverGroom: 'Kygo visits the salon', coverGroomText: 'His coat is muddy after playtime. Make him fluffy and happy again!',
      themes: { mud: ['Kygo is back from playtime', 'His coat is full of mud. Make him fluffy and happy again!'], sand: ['Kygo is back from the beach', 'There is sand all through his coat. Make him fluffy and happy again!'], leaves: ['Kygo is back from the forest', 'Leaves and burrs are caught in his coat. Make him fluffy and happy again!'], snow: ['Kygo is back from the snow', 'Little snowballs are stuck in his coat. Make him fluffy and happy again!'] },
      coverVet: 'New patient', loading: 'Loading Kygo…', pausedTitle: 'Paused', pausedText: 'Kygo is waiting. Resume when you are ready.',
      steps: { brush: 'Brush', water: 'Water', shampoo: 'Shampoo', rinse: 'Rinse', dry: 'Dry', trim: 'Trim', nails: 'Nails', style: 'Accessory', thermo: 'Temperature', stetho: 'Stethoscope', diagnose: 'Diagnosis', vaccine: 'Vaccine', paws: 'Paws', splinter: 'Splinter', bandage: 'Bandage', otoscope: 'Ear', earclean: 'Cleaning', drops: 'Drops', mouth: 'Mouth', toothbrush: 'Brushing', magnifier: 'Magnifier', tickRemove: 'Tick', food: 'Diet', warm: 'Warming', pawclean: 'Paw cleaning', balm: 'Paw balm' },
      inst: {
        brush: 'Untangle the coat: rub gently and slowly over each dark knot.',
        water: 'Set the water: Kygo loves it lukewarm, between 37 and 39 °C. Then turn on the shower.',
        shampoo: 'Spread shampoo over the whole coat until it foams.',
        rinse: 'Rinse off all the foam with the shower.',
        dry: 'Dry the coat. Keep the dryer moving: warm air held on one spot bothers him.',
        trim: 'Trim the tufts sticking out of the round coat shape.',
        nails: 'Clip the nails: press when the marker is in the green zone. Pink is the quick — avoid it!',
        style: 'Choose the accessory for the final photo.',
        thermo: 'Take his temperature: hold until the thermometer beeps.',
        stetho: 'Place the stethoscope on the marked spot, then press in time with the beats.',
        stethoBeat: 'Listen and press right on the beats: {n} more.',
        diagnose: 'What is wrong with Kygo? Choose the right diagnosis.',
        vaccine: 'When Kygo is calm, give the vaccine. Pet him first.',
        paws: 'Kygo is limping. Tap each paw to find the one that hurts.',
        splinter: 'Pull the splinter with tweezers: hold steadily until it comes out.',
        bandage: 'Wrap the bandage: tap the points in order 1, 2, 3.',
        otoscope: 'Look inside Kygo’s ear: tap the marked ear.',
        earclean: 'Clean the wax with a cotton pad, gently.',
        drops: 'Put 3 drops in the ear while Kygo is calm.',
        mouth: 'Check his teeth: tap Kygo’s mouth.',
        toothbrush: 'Brush the yellow spots off his teeth.',
        magnifier: 'Move the magnifier through the coat (finger, mouse or arrows): something tiny hitched a ride on the forest walk. Hold the lens over it for a moment.',
        tickRemove: 'Remove the tick with the tick tool: hold to twist it gently and lift it out.',
        food: 'What should Kygo eat today?',
        warm: 'Warm the paw with the cosy towel: hold.',
        pawclean: 'Gently clean the ice and salt from between the pads.',
        balm: 'Spread protective balm on every pad.'
      },
      msg: {
        gentle: 'Gently! Too fast pulls his coat.', knot: 'A knot is out!', tooHot: 'Too hot on one spot! Move the dryer.',
        waterCold: 'Brr! The water is too cold.', waterHot: 'Ouch! The water is too hot.', waterOk: 'Perfect, lukewarm water.', snip: 'Snip-snip!',
        nailShort: 'Too little — try again.', nailQuick: 'Ouch! Too short, you hit the quick.', nailOk: 'Nicely clipped!',
        calmFirst: 'Kygo is nervous. Pet him first.', holdLonger: 'Hold a bit longer.', beatMiss: 'Listen to the rhythm and try again.', beatOk: 'Ba-dum!',
        placeStetho: 'Place the stethoscope on the marked spot.', notThis: 'This paw is fine.', found: 'That’s it! The front paw hurts.', foundAny: 'That’s the paw that hurts!',
        wrongOrder: 'The order is 1, 2, 3. Try again.', treatGiven: 'Woof! Kygo is happier.', noTreats: 'No treats left.', petted: 'Kygo wags his tail.',
        stepDone: 'Done: {s}!', wrongDx: 'Not quite. {h}', wrongFood: 'No! {h}', nothing: 'Nothing here. Search elsewhere.', tickFound: 'You found a tick!',
        drop: 'Drop {n} of 3.', vaccinated: 'Done, vaccine given! Here is a paw-print plaster.', temp: 'Temperature: {t} °C.', earOpen: 'There is wax in the ear.', mouthOpen: 'There is yellow tartar on the teeth.',
        listenHeart: 'The heart beats steadily.', listenBelly: 'His tummy is gurgling away.', styleLocked: 'Unlocks with: {r}', autoOn: 'I’ll help you with this step.', pawOpen: 'Ice and salt have packed between the pads.', warmed: 'The paw is warm again.', worldBadge: 'New badge in your Kygo World album: {b}'
      },
      temp: 'Water temperature', cooler: '− Cooler', warmer: '+ Warmer', startWater: '🚿 Turn on the water',
      dx: { healthy: 'Healthy — just a routine check', fever: 'Fever', wax: 'Too much ear wax', fracture: 'Broken paw', splinter: 'A splinter in the paw pad', tired: 'He is just tired', tartar: 'Tartar on the teeth', hungry: 'He is hungry', cold: 'He has a cold', tick: 'A tick', upset: 'An upset tummy from something he shouldn’t eat', ice: 'Ice and salt between the pads' },
      foods: { chocolate: '🍫 Chocolate', bland: '🍚 Plain boiled chicken and rice', grapes: '🍇 Grapes', pizza: '🍕 Pizza' },
      foodWhy: { chocolate: 'Chocolate is toxic to dogs.', grapes: 'Grapes and raisins are dangerous for dogs.', pizza: 'Fatty, spicy food makes a tummy worse.' },
      styles: { bow: '🎀 Polka-dot bow tie', bandana: '🧣 Bandana', flower: '🌸 Flower', crown: '👑 Crown' },
      styleNeed: { bandana: 'one finished grooming session', flower: '3 solved clinic cases', crown: 'every case + one grooming' },
      cases: {
        checkup: ['Annual check-up', 'Kygo is cheerful and eating well. Today is his routine check-up and yearly vaccine.', 'Kygo is healthy! Regular check-ups and up-to-date vaccines protect him.', 'Normal temperature, steady heart — nothing wrong.'],
        limp: ['Kygo is limping', 'After playing in the park, Kygo won’t put weight on one paw.', 'A tiny splinter was stuck in the pad. Check paws after walks in long grass.', 'A broken paw would be swollen and very painful; this is something small stuck in the pad.'],
        ear: ['Scratching his ear', 'Kygo keeps shaking his head and scratching his left ear.', 'Poodle ears are hairy and collect wax. Gentle cleaning, as your vet shows you, keeps them healthy.', 'Think about what you saw inside the ear.'],
        teeth: ['Bad breath', 'Kygo’s breath smells bad when he gives kisses.', 'Tartar builds up when teeth aren’t brushed. Regular brushing with dog toothpaste helps.', 'Those yellow spots on the teeth have a name.'],
        tick: ['After the forest walk', 'Kygo ran through the bushes and keeps licking one side.', 'Ticks are removed with a special tool, twisted gently, never yanked. Check the coat after forest walks.', 'What did the magnifier find?'],
        tummy: ['Sensitive tummy', 'Kygo found some food on the ground and now isn’t hungry.', 'A few days of bland food and fresh water help the tummy. If he doesn’t get better quickly, see the vet.', 'Normal temperature, and a gurgling tummy.'],
        snowpaw: ['Frozen paws', 'After playing in the snow and on salted pavements, Kygo keeps licking his paws and lifts one.', 'After winter walks, wipe the paws with a warm damp towel: ice and salt between the pads sting. Paw balm or booties protect them.', 'Look at what packed between the pads after the snow.']
      },
      finishGroom: 'Kygo is sparkling!', finishGroomText: 'Mood: {m}%. Time: {t}.', finishVet: 'Case solved: {c}', finishVetText: 'Mistakes: {m}. {tip}', newStyle: 'New accessory unlocked: {s}!', allCases: 'You solved every clinic case!',
      starsLabel: '{n} of 3 stars', best: 'best: {s}★ · {t}', assistedTag: 'assisted', locked: '🔒',
      canvasGroom: 'Kygo in the grooming salon. Current step: {s}.', canvasVet: 'Kygo at the vet clinic. Current step: {s}.'
    }
  };
  const L = () => T[prefs.lang];
  const fill = (s, o = {}) => s.replace(/\{(\w+)\}/g, (_, k) => o[k] ?? '');
  const fmtTime = ms => { const s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };

  /* ---------- Sunet sintetic ---------- */
  let audio = null;
  function tone(f, d = 0.12, type = 'sine', v = 0.08, slide = 0) {
    if (!prefs.sound) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const o = audio.createOscillator(), g = audio.createGain(), n = audio.currentTime;
      o.type = type; o.frequency.setValueAtTime(f, n); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(40, f + slide), n + d);
      g.gain.setValueAtTime(v, n); g.gain.exponentialRampToValueAtTime(0.0001, n + d);
      o.connect(g).connect(audio.destination); o.start(n); o.stop(n + d + 0.02);
    } catch { /* fără sunet */ }
  }
  const sfx = {
    good: () => { tone(660, .1, 'triangle'); setTimeout(() => tone(880, .12, 'triangle'), 90); },
    bad: () => tone(220, .22, 'sawtooth', .05, -80), snip: () => tone(1800, .05, 'square', .03),
    beat: () => tone(70, .14, 'sine', .25, -20), beep: () => { tone(1500, .08, 'square', .04); setTimeout(() => tone(1500, .08, 'square', .04), 140); },
    woof: () => { tone(320, .09, 'sawtooth', .06, -120); setTimeout(() => tone(280, .12, 'sawtooth', .06, -120), 120); },
    win: () => [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, .18, 'triangle', .07), i * 120))
  };
  function vibrate(ms) { try { navigator.vibrate?.(ms); } catch {} }

  /* ---------- Celulele de blăniță (din canalul alfa al imaginii) ---------- */
  function buildCells() {
    cells = []; const step = 18;
    let alpha = null;
    if (spriteOk) try {
      const off = document.createElement('canvas'); off.width = 300; off.height = 400;
      const o = off.getContext('2d'); o.drawImage(sprite, 0, 0); alpha = o.getImageData(0, 0, 300, 400).data;
    } catch { alpha = null; }
    const inside = (sx, sy) => {
      if (sx < 0 || sy < 0 || sx >= 300 || sy >= 400) return false;
      if (alpha) return alpha[(Math.floor(sy) * 300 + Math.floor(sx)) * 4 + 3] > 150;
      return ((sx - 160) / 125) ** 2 + ((sy - 210) / 175) ** 2 < 1;
    };
    for (let sy = 14; sy < 392; sy += step) for (let sx = 14; sx < 292; sx += step) {
      if (!inside(sx, sy)) continue;
      const [x, y] = toC(sx, sy);
      const face = Math.hypot(sx - 185, sy - 125) < 38; // ochii și botul nu se spumează
      if (face) continue;
      const edge = !inside(sx - step, sy) || !inside(sx + step, sy) || !inside(sx, sy - step) || !inside(sx, sy + step);
      const r = G.rng(sx * 1009 + sy * 31), j = Array.from({ length: 10 }, () => r());
      cells.push({ x, y, sx, sy, edge, j });
    }
    edgeCells = cells.filter(c => c.edge && c.sy < 330 && !(c.sy > 150 && c.sy < 215 && c.sx > 140 && c.sx < 230));
  }

  /* ---------- Sesiune ---------- */
  const assisted = () => !!prefs.assisted;
  const stepName = () => run ? run.steps[run.i] : null;
  const KIND = { brush: 'rub', shampoo: 'rub', rinse: 'rub', dry: 'rub', earclean: 'rub', toothbrush: 'rub', trim: 'tap', paws: 'tap', magnifier: 'tap', bandage: 'tap', otoscope: 'tap', mouth: 'tap', stetho: 'tap', nails: 'timing', thermo: 'hold', splinter: 'hold', tickRemove: 'hold', drops: 'press', vaccine: 'press', water: 'choice', diagnose: 'choice', food: 'choice', style: 'choice', warm: 'hold', pawclean: 'rub', balm: 'rub' };
  const TOOL = { brush: '🪮', shampoo: '🧴', rinse: '🚿', dry: '💨', earclean: '☁️', toothbrush: '🪥', trim: '✂️', paws: '👆', magnifier: '🔍', bandage: '🩹', otoscope: '🔦', mouth: '👆', stetho: '🩺', thermo: '🌡️', splinter: '🪡', tickRemove: '🪝', drops: '💧', vaccine: '💉', warm: '🧣', pawclean: '🧽', balm: '🧴' };

  const INSET_STEPS = { earclean: 'wax', toothbrush: 'tartar', pawclean: 'ice', balm: 'balm' };
  /* Tema murdăriei: noroi, nisip, frunze sau (iarna) zăpadă. Provocarea zilei are aceeași temă pentru toți. */
  let pendingTheme = 'mud';
  function pickTheme() {
    const month = Number(G.day().slice(5, 7)), list = ['mud', 'sand', 'leaves'].concat([12, 1, 2].includes(month) ? ['snow'] : []);
    const r = diff === 'daily' ? G.rng(G.daySeed(G.day()) + 99)() : Math.random();
    pendingTheme = list[Math.floor(r * list.length)];
  }
  function newRun() {
    if (wantPortrait() !== portrait) applyLayout(wantPortrait());
    const today = G.day(), isDaily = mode === 'groom' && diff === 'daily';
    const seed = isDaily ? G.daySeed(today) : (Date.now() ^ Math.floor(Math.random() * 1e9)) >>> 0, r = G.rng(seed);
    if (mode === 'groom') {
      const d = G.DIFFS[isDaily ? 'normal' : diff];
      for (const c of cells) { c.dirt = r() < 0.38 ? 1 : 0; c.foam = 0; c.rinsed = 0; c.wet = 0; c.dry = 0; }
      const body = cells.filter(c => !c.edge);
      run = { mode, theme: pendingTheme, diff: isDaily ? 'normal' : diff, daily: isDaily ? today : null, steps: G.GROOM_STEPS.slice(), i: 0, mood: 80, treats: d.treats, t0: performance.now(), elapsed: 0, seed, data: {},
        knots: G.pick(body, d.knots, seed).map(c => ({ x: c.x + (r() - .5) * 8, y: c.y + (r() - .5) * 8, hp: 1 })),
        tufts: G.pick(edgeCells, d.tufts, seed + 7).map(c => { const [cx, cy] = toC(160, 220); return { x: c.x, y: c.y, ang: Math.atan2(c.y - cy, c.x - cx), cut: false, fall: 0 }; }),
        nails: [false, false, false, false], style: save.style, sparkles: [] };
    } else {
      const k = G.caseById(caseId);
      for (const c of cells) { c.dirt = 0; c.foam = 0; c.wet = 0; }
      const tickCell = G.pick(cells.filter(c => c.sy > 180 && !c.edge), 1, seed)[0] || cells[0] || { x: 480, y: 330 };
      run = { mode, caseId, steps: k.steps.slice(), i: 0, calm: assisted() ? 70 : 40, treats: 3, mistakes: 0, t0: performance.now(), elapsed: 0, seed, data: {},
        sore: [2, 3][Math.floor(r() * 2)], tick: { x: tickCell.x, y: tickCell.y, found: false, out: false }, splinterOut: false, bandaged: false, waxOpen: false, teethOpen: false, plaster: false, flinched: {}, sparkles: [] };
      run.wax = insetSpots(seed + 3, 'ear'); run.tartar = insetSpots(seed + 5, 'teeth'); run.ice = insetSpots(seed + 9, 'paw'); run.balm = insetSpots(seed + 11, 'pads'); run.pawOpen = false;
    }
    paused = false; run.idleAt = performance.now(); enterStep(); hideCover(); renderAll(); canvas.focus({ preventScroll: true });
    if (window.innerWidth <= 700) { const r = $('stage').getBoundingClientRect(); if (r.top < 0 || r.bottom > window.innerHeight) $('stage').scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }); }
  }
  function insetSpots(seed, kind) {
    const r = G.rng(seed), out = [];
    if (kind === 'ear') { for (let a = 0; a < 26; a++) { const ang = r() * Math.PI * 2, d = Math.sqrt(r()) * 70; out.push({ x: INSET_V.x + Math.cos(ang) * d * 0.8, y: INSET_V.y + Math.sin(ang) * d, dirty: 1, s: 6 + r() * 6 }); } }
    else if (kind === 'paw' || kind === 'pads') { for (const [px, py, pr] of PADS) { const n = kind === 'paw' ? 5 : 4; for (let k = 0; k < n; k++) { const a = r() * Math.PI * 2, d = (kind === 'paw' ? pr + 6 : pr * 0.55) * Math.sqrt(r()); out.push({ x: INSET_V.x + px + Math.cos(a) * d, y: INSET_V.y + py + Math.sin(a) * d, dirty: 1, s: kind === 'paw' ? 4 + r() * 5 : 9 + r() * 4 }); } } }
    else { for (let i = 0; i < 8; i++) for (const row of [-1, 1]) { const x = INSET_V.x - 84 + i * 24, y = INSET_V.y + row * 26; if (r() < 0.7) out.push({ x: x + (r() - .5) * 6, y: y + row * (4 + r() * 6), dirty: 1, s: 7 + r() * 4 }); } }
    return out;
  }
  function enterStep() {
    const s = stepName(); run.idleAt = performance.now(); run.data = { progress: 0, hold: 0, beats: 0, seq: 0, drops: 0, place: false, still: 0, auto: false, autoT: 0, nail: 0, nailT: 0 };
    if (s === 'water') run.data.temp = 30;
    if (s === 'nails') run.data.nail = run.nails.findIndex(n => !n);
    if (s === 'earclean' || s === 'drops') run.waxOpen = true;
    if (s === 'toothbrush') run.teethOpen = true;
    if (s === 'pawclean' || s === 'balm') run.pawOpen = true;
    const tgt = nextTarget(); if (tgt) { cursor.x = tgt.x; cursor.y = tgt.y; } else { cursor.x = centerX(); cursor.y = 300; }
    let text = L().inst[s];
    if (s === 'stetho') text = L().inst.stetho;
    say(text, true); renderChoices(); renderControls(); renderSteps(); updateHud();
    canvas.setAttribute('aria-label', fill(run.mode === 'groom' ? L().canvasGroom : L().canvasVet, { s: L().steps[s] }));
  }
  function completeStep(extra) {
    const s = stepName(); sfx.good(); vibrate(25);
    if (s === 'balm') run.balmed = true;
    burst(cursor.x, cursor.y);
    if (run.mode === 'groom') run.mood = G.clamp(run.mood + 1, 0, 100);
    emote('💗'); if (s === 'rinse') { run.shakeOff = 1.1; for (let i = 0; i < 3; i++) burst(centerX() + (i - 1) * 90, OY + 200, '#8fd3ff'); }
    say((extra ? extra + ' ' : '') + fill(L().msg.stepDone, { s: L().steps[s] }));
    run.i++;
    if (run.i >= run.steps.length) return finish();
    const token = run;
    setTimeout(() => { if (run === token && !run.over) { const keep = msgUntil; enterStep(); if (extra) { say(extra + ' ' + L().inst[stepName()]); msgUntil = keep; } } }, 650);
    run.data = { progress: 1, hold: 0, waiting: true };
    renderSteps();
  }
  function emote(e, t = 1.3) { if (run) run.emote = { e, t, max: t }; }
  function mistake(text) { emote('😣'); run.mistakes++; sfx.bad(); vibrate([40, 30, 40]); say(text); updateHud(); }
  function moodLoss(n, text) {
    const k = assisted() ? 0.4 : G.DIFFS[run.diff].moodLoss;
    run.mood = G.clamp(run.mood - n * k, 0, 100); if (text) { say(text); sfx.bad(); emote(n >= 10 ? '😣' : '😟'); } updateHud();
  }
  function calmOk(step) { const need = G.CALM_NEEDED[step]; if (!need || run.calm >= need) return true; if (!run.flinched[step]) { run.flinched[step] = true; mistake(L().msg.calmFirst); } else say(L().msg.calmFirst); run.data.shake = 0.5; return false; }

  /* Ținte pentru butonul 🎯 și pentru modul automat */
  function targets() {
    const s = stepName(); if (!run || run.data.waiting) return [];
    if (s === 'brush') return run.knots.filter(k => k.hp > 0);
    if (s === 'shampoo') return cells.filter(c => !c.foam);
    if (s === 'rinse') return cells.filter(c => !c.rinsed);
    if (s === 'dry') return cells.filter(c => !c.dry);
    if (s === 'trim') return run.tufts.filter(t => !t.cut).map(t => ({ x: t.x + Math.cos(t.ang) * 14, y: t.y + Math.sin(t.ang) * 14, ref: t }));
    if (INSET_STEPS[s]) return run[INSET_STEPS[s]].filter(w => w.dirty > 0).map(fromInset);
    if (s === 'paws') return PAW_POS.map((p, i) => ({ x: p[0], y: p[1], i }));
    if (s === 'otoscope') return [{ x: EAR[0], y: EAR[1] }];
    if (s === 'mouth') return [{ x: MOUTH[0], y: MOUTH[1] }];
    if (s === 'stetho' && !run.data.place) { const p = G.caseById(run.caseId).listen === 'belly' ? BELLY : HEART; return [{ x: p[0], y: p[1] }]; }
    if (s === 'magnifier') return [run.tick];
    if (s === 'bandage') return bandagePoints().slice(run.data.seq);
    return [];
  }
  function nextTarget() {
    const list = targets(); if (!list.length) return null;
    let best = list[0], bd = Infinity;
    for (const t of list) { const d = Math.hypot(t.x - cursor.x, t.y - cursor.y); if (d < bd && d > 4) { bd = d; best = t; } }
    if (stepName() === 'paws') { run.data.pawIdx = ((run.data.pawIdx ?? -1) + 1) % 4; return list[run.data.pawIdx]; }
    return best;
  }
  function bandagePoints() { const [x, y] = PAW_POS[run.sore]; return [{ x: x - 34, y: y - 6 }, { x, y: y + 30 }, { x: x + 34, y: y - 6 }]; }

  /* ---------- Acțiuni ---------- */
  function rubAt(x, y, dist, dt) {
    const s = stepName(); if (!run || run.data.waiting) return;
    const big = assisted() ? 1.4 : 1;
    if (s === 'brush') {
      const speed = dt > 0 ? dist / dt : 0;
      if (speed > 2.6 && !assisted() && performance.now() - (run.data.lastGentle || 0) > 800) { run.data.lastGentle = performance.now(); moodLoss(4, L().msg.gentle); run.data.shake = 0.3; }
      for (const k of run.knots) if (k.hp > 0 && Math.hypot(k.x - x, k.y - y) < 42 * big) { k.hp -= Math.min(dist, 40) / (assisted() ? 70 : 130); if (k.hp <= 0) { k.hp = 0; say(L().msg.knot); tone(900, .06, 'triangle'); burst(k.x, k.y, '#ffe5b0'); emote('✨', 0.8); } }
      const left = run.knots.filter(k => k.hp > 0).length; run.data.progress = 1 - left / run.knots.length; if (!left) completeStep();
      return;
    }
    if (s === 'shampoo') { if (G.applyTool(cells, x, y, 46 * big, c => !c.foam && (c.foam = 1, true))) tone(500 + Math.random() * 200, .03, 'sine', .015); return checkCover('foam'); }
    if (s === 'rinse') { G.applyTool(cells, x, y, 50 * big, c => { if (c.rinsed) return false; c.foam = 0; c.dirt = 0; c.rinsed = 1; c.wet = 1; return true; }); drops(x, y); return checkCover('rinsed'); }
    if (s === 'dry') { G.applyTool(cells, x, y, 48 * big, c => { if (c.dry) return false; c.wet = Math.max(0, (c.wet || 1) - Math.min(dist + 4, 30) / 90); if (c.wet <= 0) { c.dry = 1; return true; } return false; }); return checkCover('dry'); }
    if (['earclean', 'toothbrush', 'pawclean', 'balm'].includes(s)) {
      const list = run[INSET_STEPS[s]], v = toInset(x, y);
      for (const w of list) if (w.dirty > 0 && Math.hypot(w.x - v.x, w.y - v.y) < 32 * big) w.dirty = Math.max(0, w.dirty - Math.min(dist + 4, 30) / 60);
      const left = list.filter(w => w.dirty > 0).length; run.data.progress = 1 - left / list.length; if (!left) completeStep();
    }
  }
  function checkCover(key) {
    const need = assisted() ? 0.72 : G.DIFFS[run.diff].cover, c = G.coverage(cells, key);
    run.data.progress = Math.min(1, c / need); updateProgress();
    if (c >= need) { if (key === 'rinsed') for (const cell of cells) { cell.foam = 0; cell.dirt = 0; cell.rinsed = 1; cell.wet = 1; } if (key === 'dry') for (const cell of cells) { cell.wet = 0; cell.dry = 1; } completeStep(); }
  }
  function tapAt(x, y) {
    const s = stepName(); if (!run || run.data.waiting || paused) return;
    const minHit = 24 * W / Math.max(1, canvas.getBoundingClientRect().width); // cel puțin ~24 px pe ecran
    const near = (p, r) => Math.hypot(p.x - x, p.y - y) <= Math.max(r * (assisted() ? 1.8 : 1), minHit);
    if (s === 'trim') {
      let t = run.tufts.find(t => !t.cut && near({ x: t.x + Math.cos(t.ang) * 14, y: t.y + Math.sin(t.ang) * 14 }, 30));
      if (!t && assisted()) t = run.tufts.find(t => !t.cut);
      if (t) { t.cut = true; t.fall = 1; sfx.snip(); say(L().msg.snip); const left = run.tufts.filter(t => !t.cut).length; run.data.progress = 1 - left / run.tufts.length; if (!left) completeStep(); }
      return;
    }
    if (s === 'paws') {
      let i = PAW_POS.findIndex(p => near({ x: p[0], y: p[1] }, 44)); if (i < 0) return;
      if (i === run.sore) { sfx.woof(); run.data.found = true; if (run.caseId === 'snowpaw') { run.pawOpen = true; completeStep(L().msg.foundAny + ' ' + L().msg.pawOpen); } else completeStep(L().msg.foundAny); }
      else { tone(500, .08); say(L().msg.notThis); }
      return;
    }
    if (s === 'otoscope') { if (near({ x: EAR[0], y: EAR[1] }, 50)) { run.waxOpen = true; completeStep(L().msg.earOpen); } return; }
    if (s === 'mouth') { if (near({ x: MOUTH[0], y: MOUTH[1] }, 46)) { run.teethOpen = true; completeStep(L().msg.mouthOpen); } return; }
    if (s === 'stetho') {
      if (!run.data.place) {
        const p = G.caseById(run.caseId).listen === 'belly' ? BELLY : HEART;
        if (near({ x: p[0], y: p[1] }, 50)) { run.data.place = true; run.data.beatT = 0; renderControls(); say(fill(L().inst.stethoBeat, { n: 4 })); } else say(L().msg.placeStetho);
        return;
      }
      return beatPress();
    }
    if (s === 'magnifier') {
      const lensOn = Math.hypot(run.tick.x - cursor.x, run.tick.y - cursor.y) < 62;
      if (near(run.tick, 24) && (lensOn || assisted())) { run.tick.found = true; sfx.good(); completeStep(L().msg.tickFound); } else say(L().msg.nothing);
      return;
    }
    if (s === 'bandage') {
      const pts = bandagePoints(), hit = pts.findIndex(p => near(p, 26)); if (hit < 0) return;
      if (hit === run.data.seq) { run.data.seq++; tone(600 + hit * 150, .08, 'triangle'); run.data.progress = run.data.seq / 3; if (run.data.seq === 3) { run.bandaged = true; completeStep(); } }
      else if (hit > run.data.seq) { run.data.seq = 0; mistake(L().msg.wrongOrder); }
    }
  }
  function beatPress() {
    const period = assisted() ? 1.2 : 0.85, tol = assisted() ? 0.3 : 0.17;
    if (G.beatHit(run.data.beatT, period, tol)) {
      run.data.beats++; sfx.good(); run.data.progress = run.data.beats / 4;
      if (run.data.beats >= 4) completeStep(G.caseById(run.caseId).listen === 'belly' ? L().msg.listenBelly : L().msg.listenHeart);
      else say(L().msg.beatOk + ' ' + fill(L().inst.stethoBeat, { n: 4 - run.data.beats }));
    } else { say(L().msg.beatMiss); tone(300, .06); }
    updateProgress();
  }
  function action() {
    if (!run || run.over) return;
    if (paused) return togglePause(false);
    const s = stepName(), kind = KIND[s]; if (run.data.waiting) return;
    if (kind === 'rub') { for (let i = 0; i < 4; i++) rubAt(cursor.x + (i % 2 ? 6 : -6), cursor.y + (i > 1 ? 6 : -6), 18, 30); return; }
    if (kind === 'tap') {
      if (s === 'stetho' && run.data.place) return beatPress();
      const tgt = assisted() ? nextTarget() : null;
      if (tgt && Math.hypot(tgt.x - cursor.x, tgt.y - cursor.y) > 60 && s !== 'paws') { cursor.x = tgt.x; cursor.y = tgt.y; }
      return tapAt(cursor.x, cursor.y);
    }
    if (kind === 'timing') return nailPress();
    if (kind === 'press') {
      if (!calmOk(s)) return;
      if (s === 'drops') { run.data.drops++; tone(1200, .07, 'sine'); run.data.dropAnim = 1; run.data.progress = run.data.drops / 3; say(fill(L().msg.drop, { n: run.data.drops })); if (run.data.drops >= 3) completeStep(); }
      if (s === 'vaccine') { run.plaster = true; run.calm = G.clamp(run.calm + 10, 0, 100); sfx.woof(); completeStep(L().msg.vaccinated); }
    }
  }
  function nailPress() {
    const pos = G.marker(run.data.nailT, G.DIFFS[run.diff].nailSpeed * (assisted() ? 0.6 : 1));
    const res = G.nailResult(pos, run.diff, assisted());
    if (res === 'ok') {
      run.nails[run.data.nail] = true; sfx.snip(); burst(PAW_POS[run.data.nail][0], PAW_POS[run.data.nail][1], '#fff');
      const nxt = run.nails.findIndex(n => !n); run.data.progress = run.nails.filter(Boolean).length / 4;
      if (nxt < 0) return completeStep(L().msg.nailOk);
      run.data.nail = nxt; run.data.nailT = 0; say(L().msg.nailOk);
    } else if (res === 'quick') { moodLoss(15, L().msg.nailQuick); run.data.shake = 0.5; sfx.woof(); }
    else { say(L().msg.nailShort); tone(400, .06); }
    updateProgress();
  }
  function treat() {
    if (!run || run.over || paused) return;
    if (run.treats <= 0) return say(L().msg.noTreats);
    run.treats--; if (run.mode === 'groom') run.mood = G.clamp(run.mood + 15, 0, 100); else run.calm = G.clamp(run.calm + 35, 0, 100);
    sfx.woof(); burst(MOUTH[0], MOUTH[1], '#ffcf7d'); emote('😋'); say(L().msg.treatGiven); updateHud();
  }
  function pet() {
    if (!run || run.over || paused) return;
    if (run.mode === 'vet') run.calm = G.clamp(run.calm + 18, 0, 100); else run.mood = G.clamp(run.mood + 1, 0, 100);
    run.data.heart = 1; tone(520, .08, 'triangle', .04); say(L().msg.petted); updateHud();
  }
  function jumpTarget() { const t = nextTarget(); if (t) { cursor.x = t.x; cursor.y = t.y; } }
  function startAuto() { if (!run || run.over) return; run.data.auto = !run.data.auto; if (run.data.auto) say(L().msg.autoOn); renderControls(); }

  function choose(value) {
    const s = stepName(); if (!run || run.data.waiting) return;
    if (s === 'water') {
      if (value === 'cool') run.data.temp = Math.max(25, run.data.temp - 1);
      else if (value === 'warm') run.data.temp = Math.min(45, run.data.temp + 1);
      else if (value === 'go') {
        if (G.tempOk(run.data.temp, assisted())) return completeStep(L().msg.waterOk);
        moodLoss(12, run.data.temp < 37 ? L().msg.waterCold : L().msg.waterHot); run.data.shake = 0.5;
      }
      tone(300 + run.data.temp * 12, .05); renderChoices(); return;
    }
    if (s === 'diagnose') {
      const k = G.caseById(run.caseId);
      if (value === k.options[k.answer]) return completeStep(L().dx[value] + '.');
      mistake(fill(L().msg.wrongDx, { h: L().cases[k.id][3] })); return;
    }
    if (s === 'food') {
      if (value === G.GOOD_FOOD) return completeStep(L().foods[value] + '.');
      mistake(fill(L().msg.wrongFood, { h: L().foodWhy[value] })); return;
    }
    if (s === 'style') { if (!save.styles.includes(value)) return; run.style = value; save.style = value; completeStep(); }
  }

  /* ---------- Final ---------- */
  function finish() {
    run.over = true; run.data = { waiting: true };
    const time = Math.round(run.elapsed * 1000);
    let title, text, stars, unlocked = [], badges = [];
    if (run.mode === 'groom') {
      stars = G.groomStars(run.mood);
      const res = run.daily ? G.recordDaily(save, run.daily, stars, time, assisted()) : G.recordGroom(save, run.diff, stars, time, assisted()); unlocked = res.unlocked;
      dispatch(run.daily ? 'salon:daily:' + run.daily : 'salon:groom:' + run.diff, Math.round(run.mood), time);
      title = run.daily ? fill(L().coverDaily, { d: run.daily }) + ' · ' + L().finishGroom : L().finishGroom; text = fill(L().finishGroomText, { m: Math.round(run.mood), t: fmtTime(time) });
      badges.push('✂️'); if (stars === 3) badges.push('🛁'); if (run.daily) badges.push('📅');
    } else {
      const res = G.recordVet(save, run.caseId, run.mistakes, assisted()); stars = res.stars; unlocked = res.unlocked;
      dispatch('salon:vet:' + run.caseId, Math.max(0, 100 - run.mistakes * 20), time);
      const c = L().cases[run.caseId];
      title = fill(L().finishVet, { c: c[0] }); text = fill(L().finishVetText, { m: run.mistakes, tip: c[2] });
      if (Object.keys(save.vet).length === G.CASES.length && res.first) text += ' ' + L().allCases;
      badges.push('🩺'); if (run.caseId === 'snowpaw') badges.push('❄️'); if (Object.keys(save.vet).length === G.CASES.length) badges.push('🏥');
      caseId = G.nextCase(save);
    }
    if (unlocked.length) text += ' ' + fill(L().newStyle, { s: unlocked.map(k => L().styles[k]).join(', ') });
    const added = worldBadges(badges); if (added.length) text += ' ' + fill(L().msg.worldBadge, { b: added.join(' ') });
    if (run.mode === 'groom') pickTheme();
    persist(); sfx.win(); for (let i = 0; i < 24; i++) setTimeout(() => burst(300 + Math.random() * 360, 120 + Math.random() * 300, ['#ffd36e', '#ff9fc4', '#9fe3ff'][i % 3]), i * 40);
    showCover('★'.repeat(stars) + '☆'.repeat(3 - stars), title, text, run.mode === 'groom' ? L().again : L().nextCase, true, fill(L().starsLabel, { n: stars }));
    renderRecords(); renderSetup(); renderChoices(); renderControls();
  }
  /* Insigne în albumul din Kygo World (aceeași salvare kygo-world-v2; se scriu doar dacă jocul a fost deschis măcar o dată). */
  function worldBadges(list) {
    if (!storage || !list.length) return [];
    try {
      const raw = storage.getItem('kygo-world-v2'); if (!raw) return [];
      const w = JSON.parse(raw); if (!w || typeof w !== 'object' || Array.isArray(w) || !Array.isArray(w.album)) return [];
      const added = list.filter(b => !w.album.includes(b)); if (!added.length) return [];
      w.album.push(...added); storage.setItem('kygo-world-v2', JSON.stringify(w)); return added;
    } catch { return []; }
  }
  function dispatch(id, score, time) { try { window.dispatchEvent(new CustomEvent('kygo:result', { detail: { id, score: Math.max(0, Math.round(score)), time: Math.max(0, time), assisted: assisted() } })); } catch {} }
  function persist() { save.prefs = prefs; if (storage) try { G.save(storage, save); } catch {} }

  /* ---------- Bucla ---------- */
  function update(dt) {
    if (!run || run.over || paused) return;
    run.elapsed += dt; const s = stepName(), d = run.data;
    if (run.mode === 'vet') run.calm = G.clamp(run.calm - dt * (assisted() ? 0.6 : 1.6), 0, 100);
    if (d.shake) d.shake = Math.max(0, d.shake - dt);
    if (d.heart) d.heart = Math.max(0, d.heart - dt);
    if (run.emote && (run.emote.t -= dt) <= 0) run.emote = null;
    if (run.shakeOff) run.shakeOff = Math.max(0, run.shakeOff - dt);
    if (d.dropAnim) d.dropAnim = Math.max(0, d.dropAnim - dt * 2);
    if (s === 'nails' && !d.waiting) d.nailT += dt;
    if (s === 'stetho' && d.place && !d.waiting) { const p = assisted() ? 1.2 : 0.85, before = d.beatT % p; d.beatT += dt; if (d.beatT % p < before) sfx.beat(); }
    const pressing = pointer.down || holdKey || d.auto;
    if (KIND[s] === 'hold' && !d.waiting) {
      if (pressing && calmOkSilent(s)) { d.hold += dt / (HOLD_TIME[s] || 1.6); if (d.hold >= 1) holdDone(s); }
      else if (pressing && !calmOkSilent(s)) { calmOk(s); pointer.down = false; holdKey = false; d.auto = false; }
      else if (d.hold > 0) { if (s === 'thermo') { if (d.hold > 0.05) say(L().msg.holdLonger); d.hold = 0; } else d.hold = Math.max(0, d.hold - dt * 0.4); }
      d.progress = d.hold; updateProgress();
    }
    if (s === 'dry' && pointer.down && !d.waiting) { d.still += dt; const moved = Math.hypot(cursor.x - (d.sx ?? cursor.x), cursor.y - (d.sy ?? cursor.y)); if (moved > 26) { d.still = 0; d.sx = cursor.x; d.sy = cursor.y; } if (d.still > 1.3) { d.still = 0; moodLoss(4, L().msg.tooHot); d.shake = 0.3; } }
    if (s === 'magnifier' && !d.waiting) { if (Math.hypot(run.tick.x - cursor.x, run.tick.y - cursor.y) < (assisted() ? 48 : 34)) { d.lens = (d.lens || 0) + dt; if (d.lens > 0.45) { run.tick.found = true; completeStep(L().msg.tickFound); } } else d.lens = 0; }
    if (d.progress > (d.lastP ?? 0)) { d.lastP = d.progress; run.idleAt = performance.now(); }
    if (d.auto && !d.waiting) autoStep(dt);
    for (const t of run.tufts || []) if (t.fall > 0) t.fall = Math.max(0, t.fall - dt * 1.4);
    run.sparkles = run.sparkles.filter(p => (p.life -= dt) > 0);
    for (const p of run.sparkles) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 260 * dt; }
    if (Math.floor(run.elapsed * 4) !== Math.floor((run.elapsed - dt) * 4)) updateHud();
  }
  const HOLD_TIME = { thermo: 2, tickRemove: 2, splinter: 1.6, warm: 1.8 };
  const calmOkSilent = s => run.mode !== 'vet' || !G.CALM_NEEDED[s] || run.calm >= G.CALM_NEEDED[s];
  function holdDone(s) {
    pointer.down = false; holdKey = false;
    if (s === 'thermo') { sfx.beep(); return completeStep(fill(L().msg.temp, { t: G.caseById(run.caseId).temp.toFixed(1).replace('.', prefs.lang === 'ro' ? ',' : '.') })); }
    if (s === 'splinter') { run.splinterOut = true; sfx.woof(); return completeStep(); }
    if (s === 'tickRemove') { run.tick.out = true; return completeStep(); }
    if (s === 'warm') { run.warmed = true; sfx.good(); return completeStep(L().msg.warmed); }
  }
  function autoStep(dt) {
    const s = stepName(), d = run.data, kind = KIND[s];
    if (run.mode === 'vet' && G.CALM_NEEDED[s] && run.calm < G.CALM_NEEDED[s] + 8) { d.autoT += dt; if (d.autoT > 0.35) { d.autoT = 0; pet(); } return; }
    if (kind === 'rub') { const t = targets()[0]; if (!t) return; const dx = t.x - cursor.x, dy = t.y - cursor.y, dist = Math.hypot(dx, dy), sp = 420 * dt; if (dist > sp) { cursor.x += dx / dist * sp; cursor.y += dy / dist * sp; } else { cursor.x = t.x; cursor.y = t.y; } rubAt(cursor.x, cursor.y, Math.min(sp, 14), dt * 1000 + 30); return; }
    d.autoT += dt; if (d.autoT < 0.6) return; d.autoT = 0;
    if (kind === 'tap') { if (s === 'stetho' && d.place) return; const t = s === 'paws' ? { x: PAW_POS[run.sore][0], y: PAW_POS[run.sore][1] } : targets()[0]; if (t) { cursor.x = t.x; cursor.y = t.y; tapAt(t.x, t.y); } return; }
    if (kind === 'press') return action();
  }
  // Modul automat lovește singur bătăile și zona verde la unghii.
  function autoTiming() {
    if (!run || run.over || paused || !run.data.auto || run.data.waiting) return;
    const s = stepName();
    if (s === 'nails') { const pos = G.marker(run.data.nailT, G.DIFFS[run.diff].nailSpeed * (assisted() ? 0.6 : 1)), z = G.nailZones(run.diff, assisted()); if (pos > z.start + 0.02 && pos < z.end - 0.02) nailPress(); }
    if (s === 'stetho' && run.data.place) { if (G.beatOffset(run.data.beatT, assisted() ? 1.2 : 0.85) < 0.05 && performance.now() - (run.data.lastAuto || 0) > 500) { run.data.lastAuto = performance.now(); beatPress(); } }
  }
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    update(dt); autoTiming(); draw(now / 1000);
    requestAnimationFrame(frame);
  }

  /* ---------- Desen ---------- */
  const reduced = () => prefs.motion || matchMedia('(prefers-reduced-motion: reduce)').matches;
  function roundRect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function drawSalon() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, prefs.contrast ? '#000' : '#cfe9e3'); g.addColorStop(1, prefs.contrast ? '#000' : '#9fcfc6'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    if (!prefs.contrast) { ctx.strokeStyle = '#ffffff55'; ctx.lineWidth = 1; for (let x = 0; x < W; x += 48) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, 380); ctx.stroke(); } for (let y = 0; y < 380; y += 48) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); } }
    ctx.fillStyle = prefs.contrast ? '#222' : '#e9d3b4'; ctx.fillRect(0, 380, W, 220);
    ctx.fillStyle = prefs.contrast ? '#000' : '#fff7'; ctx.beginPath(); if (portrait) ctx.ellipse(62, 110, 42, 58, 0, 0, Math.PI * 2); else ctx.ellipse(130, 150, 70, 90, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#c9a46a'; ctx.lineWidth = 8; ctx.stroke();
    ctx.font = (portrait ? 30 : 42) + 'px serif'; ctx.textAlign = 'center'; ctx.fillText('🧴', W - 110, portrait ? 300 : 120); ctx.fillText('🪮', W - 66, portrait ? 300 : 120); ctx.fillText('🎀', W - 90, portrait ? 360 : 300);
    const s = stepName(); if (['water', 'shampoo', 'rinse'].includes(s)) { ctx.fillStyle = prefs.contrast ? '#333' : '#f6fbff'; roundRect(centerX() - 230, 430, 460, 140, 60); ctx.fill(); ctx.fillStyle = '#7fc7e899'; roundRect(centerX() - 210, 440, 420, 40, 20); ctx.fill(); }
  }
  function drawClinic() {
    const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, prefs.contrast ? '#000' : '#dcebf7'); g.addColorStop(1, prefs.contrast ? '#000' : '#b9d3e8'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    { const [cx, cy, z] = portrait ? [24, 86, 0.6] : [60, 60, 1]; ctx.fillStyle = prefs.contrast ? '#000' : '#fff'; roundRect(cx, cy, 120 * z, 120 * z, 18 * z); ctx.fill(); ctx.fillStyle = '#2bb673'; ctx.fillRect(cx + 45 * z, cy + 20 * z, 30 * z, 80 * z); ctx.fillRect(cx + 20 * z, cy + 45 * z, 80 * z, 30 * z); }
    ctx.fillStyle = prefs.contrast ? '#444' : '#a8b8c4'; roundRect(centerX() - 250, 500, 500, 26, 10); ctx.fill(); ctx.fillStyle = prefs.contrast ? '#222' : '#7f909c'; ctx.fillRect(centerX() - 180, 526, 16, 74); ctx.fillRect(centerX() + 164, 526, 16, 74);
    ctx.font = (portrait ? 28 : 38) + 'px serif'; ctx.textAlign = 'center'; ctx.fillText('🩺', portrait ? 60 : 120, portrait ? 220 : 260); ctx.fillText('💊', portrait ? 60 : 120, portrait ? 268 : 320);
  }
  function drawKygo(time) {
    const d = run?.data || {}; let jx = 0, jy = 0;
    const nervous = run && (run.mode === 'vet' ? run.calm < 30 : run.mood < 30);
    if (!reduced() && (d.shake > 0 || nervous || run?.shakeOff > 0)) { jx = Math.sin(time * (run?.shakeOff > 0 ? 45 : 60)) * (run?.shakeOff > 0 ? 9 * run.shakeOff : d.shake > 0 ? 5 : 2); }
    if (!reduced() && run && run.over) jy = -Math.abs(Math.sin(time * 5)) * 10;
    ctx.save(); ctx.translate(jx, jy);
    ctx.fillStyle = '#0003'; ctx.beginPath(); ctx.ellipse(centerX(), OY + 400 * S + 10, 150 * S, 18, 0, 0, Math.PI * 2); ctx.fill();
    if (spriteOk) {
      const wet = run && run.mode === 'groom' && cells.some(c => c.wet > 0.3);
      if (wet) ctx.filter = 'brightness(0.78) saturate(1.1)';
      ctx.drawImage(sprite, OX, OY, 300 * S, 400 * S); ctx.filter = 'none';
    } else { ctx.font = '260px serif'; ctx.textAlign = 'center'; ctx.fillText('🐩', centerX(), OY + 350 * S); }
    if (run && run.mode === 'groom') drawGroomLayer(time);
    if (run && run.mode === 'vet') drawVetLayer(time);
    drawAccessory();
    ctx.restore();
  }
  function drawGroomLayer(time) {
    if (!layer || layer.width !== W) layer = Object.assign(document.createElement('canvas'), { width: W, height: H });
    const l = layer.getContext('2d'); l.clearRect(0, 0, W, H);
    const s = stepName();
    for (const c of cells) {
      const j = c.j || [.5, .5, .5, .5, .5, .5, .5, .5, .5, .5];
      if (c.dirt && !c.rinsed) drawDirt(l, c, j, run.theme);
      if (c.wet > 0.05) { l.fillStyle = `rgba(70,120,180,${0.2 * c.wet})`; l.beginPath(); l.arc(c.x, c.y, 14, 0, Math.PI * 2); l.fill(); }
    }
    for (const c of cells) if (c.foam) {
      const j = c.j || [.5, .5, .5, .5, .5, .5, .5, .5, .5, .5];
      for (let k = 0; k < 4; k++) { const bx = c.x + (j[k] - .5) * 22, by = c.y + (j[k + 4] - .5) * 22, br = 4 + j[(k + 2) % 10] * 8; l.fillStyle = 'rgba(255,255,255,.9)'; l.beginPath(); l.arc(bx, by, br, 0, Math.PI * 2); l.fill(); l.strokeStyle = 'rgba(170,205,235,.75)'; l.lineWidth = 1; l.stroke(); l.fillStyle = 'rgba(255,255,255,1)'; l.beginPath(); l.arc(bx - br * .35, by - br * .35, br * .28, 0, Math.PI * 2); l.fill(); }
    }
    if (spriteOk) { l.globalCompositeOperation = 'destination-in'; l.drawImage(sprite, OX, OY, 300 * S, 400 * S); l.globalCompositeOperation = 'source-over'; }
    ctx.drawImage(layer, 0, 0);
    if (run.steps.indexOf(s) <= 0 && !run.over) for (const k of run.knots) if (k.hp > 0) { ctx.strokeStyle = `rgba(70,35,15,${0.45 + k.hp * 0.5})`; ctx.lineWidth = 3; ctx.beginPath(); for (let a = 0; a < 12; a += 0.4) { const rr = 4 + a * 1.1 * k.hp; ctx.lineTo(k.x + Math.cos(a * 2) * rr, k.y + Math.sin(a * 2) * rr * 0.8); } ctx.stroke(); }
    const trimIdx = run.steps.indexOf('trim');
    for (const t of run.tufts) {
      if (t.cut && t.fall <= 0) continue;
      if (run.i > trimIdx && !t.fall) continue;
      ctx.save(); ctx.translate(t.x, t.y + (t.cut ? (1 - t.fall) * 80 : 0)); ctx.rotate(t.ang); ctx.globalAlpha = t.cut ? t.fall : 1;
      ctx.strokeStyle = '#b5652a'; ctx.lineWidth = 3; ctx.lineCap = 'round';
      for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(0, k * 4); ctx.quadraticCurveTo(14, k * 6 + Math.sin(time * 3 + k) * 2, 28, k * 8); ctx.stroke(); }
      if (s === 'trim' && !t.cut) { ctx.strokeStyle = '#ffffffcc'; ctx.setLineDash([4, 4]); ctx.beginPath(); ctx.arc(16, 0, 20, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
      ctx.restore();
    }
    if (s === 'nails') {
      PAW_POS.forEach((p, i) => { ctx.lineWidth = 4; ctx.strokeStyle = run.nails[i] ? '#38c172' : i === run.data.nail ? '#ffd36e' : '#ffffff66'; ctx.beginPath(); ctx.arc(p[0], p[1], 30, 0, Math.PI * 2); ctx.stroke(); });
      drawNailBar();
    }
    if (s === 'dry' && pointer.down && !reduced()) { ctx.strokeStyle = '#ffffffaa'; ctx.lineWidth = 2; for (let k = 0; k < 4; k++) { const o = (time * 120 + k * 18) % 60; ctx.beginPath(); ctx.moveTo(cursor.x - 50 + o, cursor.y - 10 + k * 7); ctx.lineTo(cursor.x - 30 + o, cursor.y - 10 + k * 7); ctx.stroke(); } }
    if (s === 'water') drawThermoDial(run.data.temp);
  }
  function drawDirt(l, c, j, theme) {
    const x = c.x + (j[0] - .5) * 12, y = c.y + (j[1] - .5) * 12;
    if (theme === 'sand') { l.fillStyle = 'rgba(232,206,140,.85)'; for (let q = 0; q < 6; q++) { l.beginPath(); l.arc(x + (j[q] - .5) * 22, y + (j[(q + 3) % 10] - .5) * 22, 1.6 + j[(q + 5) % 10] * 2, 0, Math.PI * 2); l.fill(); } return; }
    if (theme === 'leaves') { l.save(); l.translate(x, y); l.rotate(j[4] * 6.28); l.fillStyle = j[2] > .5 ? 'rgba(196,110,40,.9)' : 'rgba(110,140,50,.9)'; l.beginPath(); l.ellipse(0, 0, 9, 4.5, 0, 0, Math.PI * 2); l.fill(); l.strokeStyle = 'rgba(60,40,20,.6)'; l.lineWidth = 1; l.beginPath(); l.moveTo(-9, 0); l.lineTo(9, 0); l.stroke(); l.restore(); if (j[7] > .6) { l.fillStyle = 'rgba(90,70,40,.85)'; l.beginPath(); l.arc(c.x + (j[5] - .5) * 16, c.y + (j[6] - .5) * 16, 3, 0, Math.PI * 2); l.fill(); } return; }
    if (theme === 'snow') { l.fillStyle = 'rgba(240,248,255,.95)'; l.beginPath(); l.arc(x, y, 4 + j[2] * 4, 0, Math.PI * 2); l.fill(); l.strokeStyle = 'rgba(160,200,235,.8)'; l.lineWidth = 1; l.stroke(); return; }
    l.fillStyle = 'rgba(88,58,28,.42)'; l.beginPath(); l.ellipse(x, y, 9 + j[2] * 9, 6 + j[3] * 7, j[4] * 3, 0, Math.PI * 2); l.fill(); l.fillStyle = 'rgba(70,45,20,.35)'; l.beginPath(); l.arc(c.x + (j[5] - .5) * 16, c.y + (j[6] - .5) * 14, 2 + j[7] * 3, 0, Math.PI * 2); l.fill();
  }
  function drawNailBar() {
    const z = G.nailZones(run.diff, assisted()), w = portrait ? 520 : 500, x0 = (W - w) / 2, y = 26, h = portrait ? 32 : 26;
    ctx.fillStyle = '#ffffffcc'; roundRect(x0 - 6, y - 6, w + 12, h + 12, 12); ctx.fill();
    ctx.fillStyle = '#9aa7b0'; ctx.fillRect(x0, y, w * z.start, h);
    ctx.fillStyle = '#38c172'; ctx.fillRect(x0 + w * z.start, y, w * (z.end - z.start), h);
    ctx.fillStyle = '#ff7aa8'; ctx.fillRect(x0 + w * z.quick, y, w * (1 - z.quick), h);
    const pos = G.marker(run.data.nailT, G.DIFFS[run.diff].nailSpeed * (assisted() ? 0.6 : 1));
    ctx.fillStyle = '#17332d'; ctx.fillRect(x0 + w * pos - 3, y - 8, 6, h + 16);
    ctx.font = '600 14px system-ui'; ctx.textAlign = 'center'; ctx.fillStyle = '#17332d'; ctx.fillText('✓', x0 + w * (z.start + z.end) / 2, y + 18); ctx.fillText('⚠', x0 + w * (z.quick + 1) / 2, y + 18);
  }
  function drawThermoDial(t) {
    const dx = portrait ? W - 220 : 720, dy = portrait ? 456 : 330; ctx.fillStyle = '#ffffffdd'; roundRect(dx, dy, 200, 120, 18); ctx.fill();
    const ok = G.tempOk(t, assisted()); ctx.fillStyle = ok ? '#1d8a50' : t < 37 ? '#2a6fd1' : '#c0392b';
    ctx.font = '700 44px system-ui'; ctx.textAlign = 'center'; ctx.fillText(t + ' °C', dx + 100, dy + 65);
    ctx.font = '600 15px system-ui'; ctx.fillText(ok ? '✓ 37–39 °C' : t < 37 ? '❄' : '🔥', dx + 100, dy + 98);
  }
  function drawVetLayer(time) {
    const s = stepName(), d = run.data;
    if (run.steps.includes('paws')) {
      const [x, y] = PAW_POS[run.sore];
      if (run.caseId === 'snowpaw' && !run.balmed) { ctx.fillStyle = '#e8f6ffcc'; for (let k = 0; k < 6; k++) { const a = k * 1.05 + (reduced() ? 0 : time); ctx.beginPath(); ctx.arc(x + Math.cos(a) * 20, y + Math.sin(a) * 14, 3, 0, Math.PI * 2); ctx.fill(); } if (run.warmed) { ctx.strokeStyle = '#ffb36b'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 30, 0, Math.PI * 2); ctx.stroke(); } }
      if (run.steps.includes('splinter') && !run.splinterOut && (d.found || run.steps.indexOf(s) > run.steps.indexOf('paws'))) { ctx.strokeStyle = '#ff5a5a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, 28 + (reduced() ? 0 : Math.sin(time * 6) * 3), 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = '#6b4a2b'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x - 6, y + 4); ctx.lineTo(x + 8 - (d.hold || 0) * 14, y - 10 - (d.hold || 0) * 20); ctx.stroke(); }
      if (s === 'paws') PAW_POS.forEach(p => { ctx.strokeStyle = '#ffffffaa'; ctx.setLineDash([5, 5]); ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(p[0], p[1], 32, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); });
      if (s === 'bandage') bandagePoints().forEach((p, i) => { ctx.fillStyle = i < d.seq ? '#38c172' : '#fff'; ctx.beginPath(); ctx.arc(p.x, p.y, 16, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#17332d'; ctx.font = '700 16px system-ui'; ctx.textAlign = 'center'; ctx.fillText(String(i + 1), p.x, p.y + 6); });
      if (run.bandaged || (s === 'bandage' && d.seq)) { ctx.fillStyle = '#fbfbf5'; ctx.strokeStyle = '#cfcfc0'; ctx.lineWidth = 2; const n = run.bandaged ? 3 : d.seq; for (let k = 0; k < n; k++) { roundRect(x - 26, y - 22 + k * 12, 52, 12, 6); ctx.fill(); ctx.stroke(); } }
    }
    if (s === 'otoscope') ring(EAR[0], EAR[1], 40, time);
    if (s === 'mouth') ring(MOUTH[0], MOUTH[1], 34, time);
    if (s === 'stetho' && !d.place) { const p = G.caseById(run.caseId).listen === 'belly' ? BELLY : HEART; ring(p[0], p[1], 36, time); }
    if (s === 'stetho' && d.place) { const p = G.caseById(run.caseId).listen === 'belly' ? BELLY : HEART, per = assisted() ? 1.2 : 0.85, ph = (d.beatT % per) / per; ctx.strokeStyle = `rgba(255,80,110,${1 - ph})`; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(p[0], p[1], 20 + ph * 60, 0, Math.PI * 2); ctx.stroke(); ctx.font = '34px serif'; ctx.textAlign = 'center'; ctx.fillText('❤️', p[0], p[1] + 12); }
    if (run.waxOpen && ['earclean', 'drops', 'diagnose'].includes(s) && run.steps.includes('earclean')) drawInset('ear');
    if (run.teethOpen && ['toothbrush', 'diagnose'].includes(s) && run.steps.includes('toothbrush')) drawInset('teeth');
    if (run.pawOpen && ['diagnose', 'warm', 'pawclean', 'balm'].includes(s) && run.caseId === 'snowpaw') drawInset('paw');
    if (s === 'magnifier' || (run.tick.found && !run.tick.out)) {
      const show = s !== 'magnifier' || Math.hypot(run.tick.x - cursor.x, run.tick.y - cursor.y) < 62 || assisted();
      if (show) { ctx.globalAlpha = s === 'magnifier' && assisted() && Math.hypot(run.tick.x - cursor.x, run.tick.y - cursor.y) >= 62 ? 0.35 : 1; ctx.fillStyle = '#3a2416'; ctx.beginPath(); ctx.ellipse(run.tick.x, run.tick.y - (s === 'tickRemove' ? (d.hold || 0) * 18 : 0), 7, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.strokeStyle = '#3a2416'; ctx.lineWidth = 1.5; for (let k = -1; k <= 1; k++) { ctx.beginPath(); ctx.moveTo(run.tick.x - 6, run.tick.y + k * 3); ctx.lineTo(run.tick.x - 11, run.tick.y + k * 5); ctx.moveTo(run.tick.x + 6, run.tick.y + k * 3); ctx.lineTo(run.tick.x + 11, run.tick.y + k * 5); ctx.stroke(); } ctx.globalAlpha = 1; }
    }
    if (s === 'magnifier') { ctx.strokeStyle = '#4a3420'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(cursor.x, cursor.y, 62, 0, Math.PI * 2); ctx.stroke(); ctx.lineWidth = 12; ctx.beginPath(); ctx.moveTo(cursor.x + 44, cursor.y + 44); ctx.lineTo(cursor.x + 80, cursor.y + 80); ctx.stroke(); ctx.fillStyle = '#ffffff22'; ctx.beginPath(); ctx.arc(cursor.x, cursor.y, 58, 0, Math.PI * 2); ctx.fill(); }
    if (run.plaster) { const [x, y] = toC(118, 228); ctx.save(); ctx.translate(x, y); ctx.rotate(-0.4); ctx.fillStyle = '#ffd9a8'; roundRect(-20, -8, 40, 16, 7); ctx.fill(); ctx.font = '11px serif'; ctx.textAlign = 'center'; ctx.fillText('🐾', 0, 4); ctx.restore(); }
    if (d.heart > 0) { ctx.globalAlpha = d.heart; ctx.font = '30px serif'; ctx.textAlign = 'center'; ctx.fillText('💗', FACE[0] + 60, FACE[1] - 40 - (1 - d.heart) * 30); ctx.globalAlpha = 1; }
  }
  function ring(x, y, r, time) { ctx.strokeStyle = '#ffd36e'; ctx.lineWidth = 4; ctx.setLineDash([6, 6]); ctx.lineDashOffset = reduced() ? 0 : -time * 30; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
  function drawInset(kind) {
    const C = INSET, d = run.data, { x, y, r } = INSET_V;
    ctx.save(); ctx.beginPath(); ctx.arc(C.x, C.y, C.r, 0, Math.PI * 2); ctx.clip();
    ctx.translate(C.x, C.y); ctx.scale(k(), k()); ctx.translate(-x, -y);
    if (kind === 'ear') {
      ctx.fillStyle = '#c47b4e'; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      ctx.fillStyle = '#f2a99a'; ctx.beginPath(); ctx.ellipse(x, y, 74, 92, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#b8574f'; ctx.beginPath(); ctx.ellipse(x + 6, y + 10, 22, 30, 0, 0, Math.PI * 2); ctx.fill();
      for (const w of run.wax) if (w.dirty > 0) { ctx.fillStyle = `rgba(150,105,40,${0.35 + w.dirty * 0.6})`; ctx.beginPath(); ctx.arc(w.x, w.y, w.s, 0, Math.PI * 2); ctx.fill(); }
      if (d.dropAnim) { ctx.font = '30px serif'; ctx.textAlign = 'center'; ctx.fillText('💧', x, y - 60 + (1 - d.dropAnim) * 60); }
    } else if (kind === 'paw') {
      ctx.fillStyle = '#b8642f'; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      ctx.fillStyle = '#d98a4f'; for (let k = 0; k < 40; k++) { const a = k * 2.4, d = 30 + (k * 37 % 80); ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, 9, 0, Math.PI * 2); ctx.fill(); }
      const warm = run.warmed || (stepName() === 'warm' && d.hold > 0);
      for (const [px, py, pr] of PADS) { ctx.fillStyle = warm ? '#4a2c2a' : '#3b3340'; ctx.beginPath(); ctx.ellipse(x + px, y + py, pr, pr * 0.85, 0, 0, Math.PI * 2); ctx.fill(); ctx.fillStyle = '#ffffff22'; ctx.beginPath(); ctx.ellipse(x + px - pr * .3, y + py - pr * .3, pr * .35, pr * .25, 0, 0, Math.PI * 2); ctx.fill(); }
      for (const w of run.ice) if (w.dirty > 0) { ctx.fillStyle = `rgba(225,242,255,${0.35 + w.dirty * 0.6})`; ctx.beginPath(); ctx.moveTo(w.x, w.y - w.s); ctx.lineTo(w.x + w.s * .8, w.y); ctx.lineTo(w.x, w.y + w.s); ctx.lineTo(w.x - w.s * .8, w.y); ctx.closePath(); ctx.fill(); }
      for (const w of run.balm) if (w.dirty <= 0) { ctx.fillStyle = 'rgba(255,236,190,.55)'; ctx.beginPath(); ctx.arc(w.x, w.y, w.s, 0, Math.PI * 2); ctx.fill(); }
      if (stepName() === 'balm') for (const w of run.balm) if (w.dirty > 0) { ctx.strokeStyle = 'rgba(255,236,190,.7)'; ctx.setLineDash([3, 4]); ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(w.x, w.y, w.s, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
    } else {
      ctx.fillStyle = '#7a2e3b'; ctx.fillRect(x - r, y - r, r * 2, r * 2);
      ctx.fillStyle = '#e88b9c'; ctx.fillRect(x - r, y - 70, r * 2, 26); ctx.fillRect(x - r, y + 44, r * 2, 26);
      for (let i = 0; i < 8; i++) for (const row of [-1, 1]) { ctx.fillStyle = '#fbf7ee'; roundRect(x - 96 + i * 24, row < 0 ? y - 46 : y + 8, 20, 38, 7); ctx.fill(); }
      for (const w of run.tartar) if (w.dirty > 0) { ctx.fillStyle = `rgba(214,170,40,${0.3 + w.dirty * 0.65})`; ctx.beginPath(); ctx.arc(w.x, w.y, w.s, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore(); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(C.x, C.y, C.r, 0, Math.PI * 2); ctx.stroke();
    const src = kind === 'ear' ? EAR : kind === 'paw' ? PAW_POS[run.sore] : MOUTH; ctx.strokeStyle = '#ffffff88'; ctx.lineWidth = 2; ctx.setLineDash([4, 6]); ctx.beginPath(); ctx.moveTo(src[0], src[1]); ctx.lineTo(C.x - C.r * 0.9, C.y + (portrait ? C.r * 0.5 : 0)); ctx.stroke(); ctx.setLineDash([]);
  }
  function drawAccessory() {
    const st = run?.mode === 'groom' ? run.style : save.style;
    if (st === 'bandana') { const [x, y] = toC(183, 203); ctx.fillStyle = '#d64545'; ctx.beginPath(); ctx.moveTo(x - 58, y - 18); ctx.lineTo(x + 58, y - 18); ctx.lineTo(x, y + 46); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#fff'; for (let k = 0; k < 6; k++) { ctx.beginPath(); ctx.arc(x - 34 + (k % 3) * 34, y - 4 + Math.floor(k / 3) * 18, 3, 0, Math.PI * 2); ctx.fill(); } }
    if (st === 'flower') { const [x, y] = toC(250, 80); ctx.font = '46px serif'; ctx.textAlign = 'center'; ctx.fillText('🌸', x, y); }
    if (st === 'crown') { const [x, y] = toC(176, 36); ctx.font = '58px serif'; ctx.textAlign = 'center'; ctx.fillText('👑', x, y); }
  }
  function drawCursor() {
    if (!run || run.over || paused) return; const s = stepName(), kind = KIND[s];
    if (!['rub', 'tap'].includes(kind) || s === 'magnifier' || (s === 'stetho' && run.data.place)) return;
    const big = assisted() ? 1.4 : 1, r = { brush: 42, shampoo: 46, rinse: 50, dry: 48, earclean: 32 * k(), toothbrush: 32 * k(), pawclean: 32 * k(), balm: 32 * k() }[s];
    if (r) { ctx.strokeStyle = '#ffffffcc'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cursor.x, cursor.y, r * big, 0, Math.PI * 2); ctx.stroke(); }
    ctx.font = '40px serif'; ctx.textAlign = 'center'; ctx.fillText(TOOL[s] || '👆', cursor.x + 18, cursor.y + 4);
  }
  function drawHold() {
    if (!run || run.over) return; const s = stepName(); if (KIND[s] !== 'hold' && s !== 'vaccine' && s !== 'drops') return;
    let x = centerX(), y = 300;
    if (s === 'thermo') [x, y] = toC(40, 210);
    if (s === 'splinter' || s === 'warm') [x, y] = PAW_POS[run.sore];
    if (s === 'tickRemove') ({ x, y } = run.tick);
    if (s === 'vaccine') [x, y] = toC(118, 228);
    if (s === 'drops') { x = INSET.x; y = INSET.y - INSET.r * 0.76; }
    ctx.font = '44px serif'; ctx.textAlign = 'center'; ctx.fillText(TOOL[s], x + 34, y - 18);
    if (KIND[s] === 'hold') { ctx.strokeStyle = '#ffffff55'; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(x, y, 38, 0, Math.PI * 2); ctx.stroke(); ctx.strokeStyle = '#38c172'; ctx.beginPath(); ctx.arc(x, y, 38, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * run.data.hold); ctx.stroke(); }
    if (s === 'thermo' && run.data.hold > 0) { ctx.fillStyle = '#17332dcc'; roundRect(x - 50, y + 46, 100, 30, 10); ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = '700 16px system-ui'; ctx.fillText((36 + run.data.hold * (G.caseById(run.caseId).temp - 36)).toFixed(1) + ' °C', x, y + 67); }
  }
  function drawMeter() {
    if (!run || run.mode !== 'vet') return; const need = G.CALM_NEEDED[stepName()]; if (!need) return;
    ctx.fillStyle = '#ffffffcc'; roundRect(24, 24, 210, 44, 12); ctx.fill();
    ctx.fillStyle = '#d9e2e8'; ctx.fillRect(36, 48, 186, 10); ctx.fillStyle = run.calm >= need ? '#38c172' : '#f0a43a'; ctx.fillRect(36, 48, 186 * run.calm / 100, 10);
    ctx.fillStyle = '#17332d'; ctx.fillRect(36 + 186 * need / 100 - 1, 44, 3, 18); ctx.font = '600 13px system-ui'; ctx.textAlign = 'left'; ctx.fillText(L().calm + (run.calm >= need ? ' ✓' : ' …'), 36, 42);
  }
  /* Balonul de deasupra capului: reacția lui Kygo la ce se întâmplă, plus îngrijorarea când e prea agitat. */
  function drawEmote(time) {
    if (!run) return; const low = run.mode === 'vet' ? run.calm < 30 : run.mood < 35;
    const e = run.emote ? run.emote.e : run.over ? '💗' : low ? '😟' : null; if (!e) return;
    const a = run.emote ? Math.min(1, run.emote.t / 0.3) : 1, [hx, hy] = toC(250, 30), bob = reduced() ? 0 : Math.sin(time * 4) * 3;
    ctx.globalAlpha = a; ctx.fillStyle = '#ffffffee'; ctx.beginPath(); ctx.arc(hx, hy + bob, 26, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(hx - 12, hy + 20 + bob); ctx.lineTo(hx - 24, hy + 38 + bob); ctx.lineTo(hx, hy + 24 + bob); ctx.fill();
    ctx.font = '30px serif'; ctx.textAlign = 'center'; ctx.fillText(e, hx, hy + 11 + bob); ctx.globalAlpha = 1;
  }
  /* Indiciu: după câteva secunde fără progres, o mânuță arată ținta următoare. */
  function drawHint(time) {
    if (!run || run.over || paused || run.data.waiting || run.data.auto) return;
    const s = stepName(), kind = KIND[s]; if (!['rub', 'tap'].includes(kind) || s === 'magnifier' || (s === 'stetho' && run.data.place)) return;
    if (performance.now() - (run.idleAt || 0) < 6000) return;
    const t = s === 'paws' ? null : targets()[0]; if (!t) return;
    const bob = reduced() ? 0 : Math.sin(time * 5) * 8;
    ctx.strokeStyle = '#ffd36e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(t.x, t.y, 22 + (reduced() ? 0 : (time * 30) % 16), 0, Math.PI * 2); ctx.stroke();
    ctx.font = '38px serif'; ctx.textAlign = 'center'; ctx.fillText(kind === 'rub' ? '👉' : '👆', t.x + (kind === 'rub' ? -34 + bob : 0), t.y + (kind === 'rub' ? 12 : 46 + bob));
  }
  function burst(x, y, color = '#ffe28a') { if (!run || reduced()) return; for (let i = 0; i < 12; i++) { const a = Math.random() * Math.PI * 2, v = 80 + Math.random() * 140; run.sparkles.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 120, life: 0.7 + Math.random() * 0.4, color }); } }
  function drops(x, y) { if (!run || reduced() || Math.random() > 0.5) return; run.sparkles.push({ x: x + (Math.random() - .5) * 40, y: y + 10, vx: (Math.random() - .5) * 40, vy: 60, life: 0.5, color: '#8fd3ff' }); }
  function draw(time) {
    ctx.clearRect(0, 0, W, H);
    (mode === 'vet' ? drawClinic : drawSalon)();
    drawKygo(time); drawHold(); drawMeter(); drawCursor(); drawEmote(time); drawHint(time);
    if (run) for (const p of run.sparkles) { ctx.globalAlpha = Math.min(1, p.life * 2); ctx.fillStyle = p.color; ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill(); } ctx.globalAlpha = 1;
  }

  /* ---------- DOM ---------- */
  function say(text, keep) { $('status').textContent = text; msgUntil = performance.now() + (keep ? 0 : 2200); }
  function showCover(kicker, title, text, button, next, label) {
    $('cover-kicker').textContent = kicker; $('cover-kicker').setAttribute('aria-label', label || kicker); $('cover-title').textContent = title; $('cover-text').textContent = text;
    $('start').textContent = button; $('photo').hidden = !next; $('cover').hidden = false;
    $('start').focus({ preventScroll: true });
  }
  function hideCover() { $('cover').hidden = true; }
  function introCover() {
    if (mode === 'groom' && diff === 'daily') { const d = G.day(), r = save.daily && save.daily.date === d ? save.daily : null; showCover(fill(L().coverDaily, { d }).toUpperCase(), L().themes[pendingTheme][0], L().themes[pendingTheme][1] + ' ' + L().dailyHelp + (r ? ' ' + fill(L().best, { s: r.stars, t: fmtTime(r.time) }) : ''), spriteReady ? L().start : L().loading); }
    else if (mode === 'groom') showCover(L().groomTitle.toUpperCase(), L().themes[pendingTheme][0], L().themes[pendingTheme][1] + ' ' + L().groomHelp, spriteReady ? L().start : L().loading);
    else { const c = L().cases[caseId]; showCover(L().coverVet.toUpperCase() + ' · ' + G.caseById(caseId).icon, c[0], c[1] + ' ' + L().vetHelp, spriteReady ? L().start : L().loading); }
    $('start').disabled = !spriteReady;
  }
  function renderSteps() {
    const ol = $('steps'); ol.innerHTML = '';
    const list = run ? run.steps : mode === 'groom' ? G.GROOM_STEPS : G.caseById(caseId).steps;
    list.forEach((s, i) => { const li = document.createElement('li'); li.textContent = L().steps[s]; if (run && i < run.i) li.className = 'done'; if (run && i === run.i && !run.over) { li.className = 'current'; li.setAttribute('aria-current', 'step'); } ol.append(li); });
  }
  function updateHud() {
    const meter = $('meter'), v = run ? Math.round(run.mode === 'groom' ? run.mood : run.calm) : (mode === 'groom' ? 80 : 40);
    $('meter-label').textContent = mode === 'groom' ? L().mood : L().calm; meter.value = v; meter.textContent = v + '%'; $('meter-value').textContent = v + '%';
    $('hud-time').textContent = L().time + ' ' + fmtTime(run ? run.elapsed * 1000 : 0);
    $('hud-treats').textContent = '🍪 ' + (run ? run.treats : mode === 'groom' ? (G.DIFFS[diff] || G.DIFFS.normal).treats : 3);
    $('hud-mistakes').textContent = mode === 'vet' ? L().mistakes + ' ' + (run ? run.mistakes : 0) : '';
    $('hud-mistakes').hidden = mode !== 'vet';
    updateProgress();
  }
  function updateProgress() { const p = $('step-progress'), v = run && !run.over ? Math.round((run.data.progress || 0) * 100) : 0; p.value = v; p.textContent = v + '%'; }
  function renderChoices() {
    const box = $('choices'); box.innerHTML = ''; const s = stepName();
    if (!run || run.over || KIND[s] !== 'choice') { box.hidden = true; return; }
    box.hidden = false; const add = (label, value, opts = {}) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = label; b.onclick = () => choose(value); if (opts.primary) b.className = 'primary'; if (opts.disabled) { b.disabled = true; b.title = opts.title || ''; } box.append(b); return b; };
    if (s === 'water') { const p = document.createElement('p'); p.className = 'choice-label'; p.textContent = L().temp + ': ' + run.data.temp + ' °C'; box.append(p); add(L().cooler, 'cool'); add(L().warmer, 'warm'); add(L().startWater, 'go', { primary: true }); }
    if (s === 'diagnose') { const k = G.caseById(run.caseId); k.options.forEach(o => add(L().dx[o], o)); }
    if (s === 'food') G.FOODS.forEach(f => add(L().foods[f], f));
    if (s === 'style') G.STYLES.forEach(st => { const locked = !save.styles.includes(st); const b = add((locked ? L().locked + ' ' : '') + L().styles[st], st, { disabled: locked, title: locked ? fill(L().msg.styleLocked, { r: L().styleNeed[st] }) : '' }); if (locked) { const sm = document.createElement('small'); sm.textContent = fill(L().msg.styleLocked, { r: L().styleNeed[st] }); b.append(document.createElement('br'), sm); } });
    if (s !== 'water') setTimeout(() => box.querySelector('button:not(:disabled)')?.focus({ preventScroll: true }), 700);
  }
  function renderControls() {
    const s = stepName(), kind = run && !run.over ? KIND[s] : null;
    const label = { rub: L().action, tap: (s === 'stetho' && run?.data.place) ? L().press : L().tap, timing: L().press, hold: L().hold, press: s === 'vaccine' ? L().inject : L().drop }[kind] || L().action;
    $('action').textContent = (TOOL[s] ? TOOL[s] + ' ' : '') + label; $('action').disabled = !kind || kind === 'choice';
    const moving = kind === 'rub' || kind === 'tap';
    for (const id of ['left', 'up', 'down', 'right', 'target']) $(id).disabled = !moving;
    $('pet').hidden = mode !== 'vet'; $('pet').disabled = !kind;
    $('treat').disabled = !kind; $('auto').hidden = !assisted(); $('auto').disabled = !kind || kind === 'choice'; $('auto').setAttribute('aria-pressed', String(!!run?.data.auto));
    $('pause').disabled = !run || run.over; $('pause').textContent = paused ? L().resume : L().pause;
  }
  function renderSetup() {
    $('groom-setup').hidden = mode !== 'groom'; $('vet-setup').hidden = mode !== 'vet';
    $('setup-help').textContent = mode === 'groom' ? L().groomHelp : L().vetHelp;
    const sel = $('case'); sel.innerHTML = ''; G.CASES.forEach(c => { const o = document.createElement('option'); o.value = c.id; const r = save.vet[c.id]; o.textContent = c.icon + ' ' + L().cases[c.id][0] + (r ? ' · ' + '★'.repeat(r.stars) : ''); sel.append(o); }); sel.value = caseId;
    $('diff').value = diff;
    document.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === mode)));
    $('arena-title').textContent = mode === 'groom' ? L().groomTitle : L().vetTitle;
  }
  function renderRecords() {
    const g = $('groom-records'); g.innerHTML = '';
    for (const k of Object.keys(G.DIFFS)) { const r = save.groom[k], li = document.createElement('li'); li.textContent = L()[k] + ': ' + (r ? fill(L().best, { s: r.stars, t: fmtTime(r.time) }) + (r.assisted ? ' (' + L().assistedTag + ')' : '') : L().none); g.append(li); }
    { const d = G.day(), r = save.daily && save.daily.date === d ? save.daily : null, li = document.createElement('li'); li.textContent = L().dailyToday + ': ' + (r ? fill(L().best, { s: r.stars, t: fmtTime(r.time) }) + (r.assisted ? ' (' + L().assistedTag + ')' : '') : L().none) + (save.dailyDays ? ' · ' + fill(L().dailyDays, { n: save.dailyDays }) : ''); g.append(li); }
    const v = $('vet-records'); v.innerHTML = '';
    for (const c of G.CASES) { const r = save.vet[c.id], li = document.createElement('li'); li.textContent = c.icon + ' ' + L().cases[c.id][0] + ': ' + (r ? '★'.repeat(r.stars) + '☆'.repeat(3 - r.stars) + (r.assisted ? ' (' + L().assistedTag + ')' : '') : L().none); v.append(li); }
    $('styles-list').textContent = save.styles.map(s => L().styles[s]).join(' · ');
  }
  function translate() {
    document.documentElement.lang = prefs.lang; document.title = L().title + ' · Kygo World';
    document.querySelectorAll('[data-t]').forEach(e => { const v = L()[e.dataset.t]; if (typeof v === 'string') e.textContent = v; });
    document.querySelectorAll('[data-tl]').forEach(e => { const v = L()[e.dataset.tl]; if (typeof v === 'string') e.setAttribute('aria-label', v); });
    $('language').value = prefs.lang;
    $('back-world').href = '../?lang=' + prefs.lang;
  }
  function applyPrefs() {
    document.body.classList.toggle('light', prefs.theme === 'light'); document.body.classList.toggle('contrast', prefs.contrast); document.body.classList.toggle('reduced', prefs.motion);
    document.body.style.setProperty('--control-scale', prefs.size / 100);
    $('contrast').checked = prefs.contrast; $('motion').checked = prefs.motion; $('sound').checked = prefs.sound; $('assisted').checked = prefs.assisted; $('size').value = String(prefs.size);
  }
  function renderAll() { translate(); applyPrefs(); renderSetup(); renderSteps(); renderRecords(); renderChoices(); renderControls(); updateHud(); if (run && !run.over && stepName()) say(stepName() === 'stetho' && run.data.place ? fill(L().inst.stethoBeat, { n: 4 - run.data.beats }) : L().inst[stepName()], true); }
  function setMode(m) { if (m === mode && !run) return; mode = m; run = null; paused = false; cells.forEach(c => { c.foam = c.wet = c.dirt = 0; }); renderAll(); introCover(); const u = new URL(location.href); u.searchParams.set('mode', m); history.replaceState(null, '', u); }
  function togglePause(force) {
    if (!run || run.over) return; paused = force ?? !paused; pointer.down = false; holdKey = false;
    if (paused) showCover('⏸', L().pausedTitle, L().pausedText, L().resume, false); else { hideCover(); canvas.focus({ preventScroll: true }); }
    renderControls();
  }

  /* ---------- Intrări ---------- */
  function toCanvas(e) { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height }; }
  canvas.addEventListener('pointerdown', e => {
    if (!run || run.over || paused || run.data.waiting) return;
    const p = toCanvas(e); cursor.x = p.x; cursor.y = p.y; pointer.down = true; pointer.x = p.x; pointer.y = p.y; pointer.t = performance.now(); pointer.id = e.pointerId;
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    const kind = KIND[stepName()];
    if (kind === 'tap') tapAt(p.x, p.y); else if (kind === 'timing') nailPress(); else if (kind === 'press') action(); else if (kind === 'rub') rubAt(p.x, p.y, 6, 16);
    if (kind === 'rub' || kind === 'hold') e.preventDefault();
  });
  canvas.addEventListener('pointermove', e => {
    const p = toCanvas(e);
    if (!pointer.down) { if (run && stepName() === 'magnifier' && e.pointerType === 'mouse') { cursor.x = p.x; cursor.y = p.y; } return; }
    const now = performance.now(), dist = Math.hypot(p.x - pointer.x, p.y - pointer.y), dt = now - pointer.t;
    cursor.x = p.x; cursor.y = p.y; pointer.x = p.x; pointer.y = p.y; pointer.t = now;
    if (run && !paused && KIND[stepName()] === 'rub') rubAt(p.x, p.y, dist, dt);
  });
  const up = () => { pointer.down = false; };
  canvas.addEventListener('pointerup', up); canvas.addEventListener('pointercancel', up); canvas.addEventListener('lostpointercapture', up);
  canvas.addEventListener('touchmove', e => { if (run && !run.over && ['rub', 'hold'].includes(KIND[stepName()]) && pointer.down) e.preventDefault(); }, { passive: false });

  function move(dx, dy) {
    if (!run || run.over || paused) return;
    const step = 16; const ox = cursor.x, oy = cursor.y;
    cursor.x = G.clamp(cursor.x + dx * step, 10, W - 10); cursor.y = G.clamp(cursor.y + dy * step, 10, H - 10);
    if (holdKey && KIND[stepName()] === 'rub') rubAt(cursor.x, cursor.y, Math.hypot(cursor.x - ox, cursor.y - oy), 60);
  }
  const KEYS = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
  document.addEventListener('keydown', e => {
    if (e.target.closest('select, input, textarea, dialog')) return;
    const inButton = e.target.closest('button, a, summary');
    if (KEYS[e.code] && run && !run.over && !paused && !inButton) { e.preventDefault(); move(...KEYS[e.code]); return; }
    if ((e.code === 'Space' || e.code === 'Enter') && !inButton && run && !run.over) {
      e.preventDefault(); if (e.repeat) return;
      if (paused) return togglePause(false);
      const kind = KIND[stepName()]; if (kind === 'hold' || kind === 'rub') holdKey = true; if (kind !== 'hold') action(); return;
    }
    if (inButton && e.code !== 'KeyP') return;
    if (e.code === 'KeyP') { e.preventDefault(); togglePause(); }
    if (e.code === 'KeyN') jumpTarget();
    if (e.code === 'KeyM') pet();
    if (e.code === 'KeyT') treat();
  });
  document.addEventListener('keyup', e => { if (e.code === 'Space' || e.code === 'Enter') holdKey = false; });

  const holdBtn = $('action');
  holdBtn.addEventListener('pointerdown', e => { if (run && KIND[stepName()] === 'hold' && !paused) { holdKey = true; e.preventDefault(); try { holdBtn.setPointerCapture(e.pointerId); } catch {} } });
  ['pointerup', 'pointercancel', 'pointerleave', 'lostpointercapture'].forEach(n => holdBtn.addEventListener(n, () => { if (run && KIND[stepName()] === 'hold') holdKey = false; }));
  holdBtn.addEventListener('keydown', e => { if ((e.code === 'Space' || e.code === 'Enter') && run && KIND[stepName()] === 'hold') { e.preventDefault(); holdKey = true; } });
  holdBtn.addEventListener('keyup', e => { if (e.code === 'Space' || e.code === 'Enter') holdKey = false; });
  holdBtn.addEventListener('click', () => { if (!run || KIND[stepName()] === 'hold') return; action(); });
  let repeatTimer = null;
  [['left', -1, 0], ['right', 1, 0], ['up', 0, -1], ['down', 0, 1]].forEach(([id, dx, dy]) => {
    const b = $(id);
    b.addEventListener('pointerdown', e => { e.preventDefault(); move(dx, dy); clearInterval(repeatTimer); repeatTimer = setInterval(() => move(dx, dy), 90); });
    ['pointerup', 'pointerleave', 'pointercancel'].forEach(n => b.addEventListener(n, () => clearInterval(repeatTimer)));
    b.addEventListener('keydown', e => { if (e.code === 'Space' || e.code === 'Enter') { e.preventDefault(); move(dx, dy); } });
  });
  $('target').onclick = jumpTarget; $('pet').onclick = pet; $('treat').onclick = treat; $('auto').onclick = startAuto; $('pause').onclick = () => togglePause();
  $('start').onclick = () => { if (paused) return togglePause(false); if (!spriteReady) return; newRun(); };
  $('photo').onclick = () => { draw(performance.now() / 1000); try { canvas.toBlob(b => { if (!b) return; const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'kygo-salon.png'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 2000); }); } catch {} };
  document.querySelectorAll('[data-mode]').forEach(b => b.onclick = () => setMode(b.dataset.mode));
  $('diff').onchange = e => { diff = e.target.value; pickTheme(); if (!run || run.over) { run = null; introCover(); } updateHud(); };
  $('case').onchange = e => { caseId = e.target.value; run = null; renderSteps(); introCover(); updateHud(); };
  $('language').onchange = e => { prefs.lang = e.target.value; persist(); renderAll(); if (!run) introCover(); };
  $('theme').onclick = () => { prefs.theme = prefs.theme === 'light' ? 'dark' : 'light'; persist(); applyPrefs(); };
  for (const k of ['contrast', 'motion', 'sound', 'assisted']) $(k).onchange = e => { prefs[k] = e.target.checked; persist(); applyPrefs(); renderControls(); };
  $('size').onchange = e => { prefs.size = Number(e.target.value); persist(); applyPrefs(); };
  document.addEventListener('visibilitychange', () => { if (document.hidden && run && !run.over && !paused) togglePause(true); });
  window.addEventListener('blur', () => { pointer.down = false; holdKey = false; });

  window.KygoBridge = {
    pause() { if (run && !run.over && !paused) togglePause(true); },
    preferences() { return { lang: prefs.lang, theme: prefs.theme, contrast: prefs.contrast, motion: prefs.motion }; },
    apply(p = {}) { if (['ro', 'en'].includes(p.lang)) prefs.lang = p.lang; if (['dark', 'light'].includes(p.theme)) prefs.theme = p.theme; if (typeof p.contrast === 'boolean') prefs.contrast = p.contrast; if (typeof p.motion === 'boolean') prefs.motion = p.motion; persist(); renderAll(); if (!run) introCover(); },
    progress() { return [...Object.keys(save.groom).map(k => ({ id: 'salon:groom:' + k, score: 0, time: save.groom[k].time, assisted: save.groom[k].assisted })), ...Object.keys(save.vet).map(k => ({ id: 'salon:vet:' + k, score: 0, time: 0, assisted: save.vet[k].assisted }))]; },
    photo() { draw(performance.now() / 1000); return canvas; }
  };
  window.__kygoSalonDebug = { get run() { return run; }, cells: () => cells, finishStep: () => completeStep(), state: () => save };

  applyLayout(wantPortrait());
  window.addEventListener('resize', () => { if ((!run || run.over) && wantPortrait() !== portrait) { applyLayout(wantPortrait()); if (run && run.over) run = null; } });
  sprite.onload = () => { spriteReady = true; spriteOk = true; buildCells(); introCover(); };
  sprite.onerror = () => { spriteReady = true; buildCells(); introCover(); };
  sprite.src = SPRITE_URL;
  pickTheme(); renderAll(); introCover();
  requestAnimationFrame(frame);
  if ('serviceWorker' in navigator && location.protocol === 'https:' && !window.KYGO_SALON_SPRITE) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
