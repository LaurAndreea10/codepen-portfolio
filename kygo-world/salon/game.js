/* Salonul și clinica lui Kygo — reguli pure, fără DOM. Folosite de app.js și de testele Node. */
(function (root) {
  'use strict';
  const KEY = 'kygo-salon-v1', VERSION = 1;
  const GROOM_STEPS = ['brush', 'water', 'shampoo', 'rinse', 'dry', 'trim', 'nails', 'style'];
  const DIFFS = {
    easy:   { knots: 6,  tufts: 6,  treats: 5, nailSpeed: 0.55, green: 0.24, cover: 0.8,  moodLoss: 0.6 },
    normal: { knots: 9,  tufts: 8,  treats: 3, nailSpeed: 0.85, green: 0.17, cover: 0.86, moodLoss: 1 },
    expert: { knots: 12, tufts: 10, treats: 2, nailSpeed: 1.25, green: 0.11, cover: 0.9,  moodLoss: 1.4 }
  };
  const STYLES = ['bow', 'bandana', 'flower', 'crown'];
  /* Fiecare caz: pașii examinării, variantele de diagnostic (prima din `options` nu e neapărat corectă: `answer` indică varianta corectă). */
  const CASES = [
    { id: 'checkup', icon: '💉', steps: ['thermo', 'stetho', 'diagnose', 'vaccine'], options: ['healthy', 'fever', 'wax'], answer: 0, temp: 38.6, listen: 'heart' },
    { id: 'limp', icon: '🐾', steps: ['paws', 'diagnose', 'splinter', 'bandage'], options: ['fracture', 'splinter', 'tired'], answer: 1, listen: 'heart' },
    { id: 'ear', icon: '👂', steps: ['otoscope', 'diagnose', 'earclean', 'drops'], options: ['splinter', 'fever', 'wax'], answer: 2, listen: 'heart' },
    { id: 'teeth', icon: '🦷', steps: ['mouth', 'diagnose', 'toothbrush'], options: ['tartar', 'hungry', 'cold'], answer: 0, listen: 'heart' },
    { id: 'tick', icon: '🌲', steps: ['thermo', 'magnifier', 'diagnose', 'tickRemove'], options: ['splinter', 'tick', 'tartar'], answer: 1, temp: 38.7, listen: 'heart' },
    { id: 'tummy', icon: '🍲', steps: ['thermo', 'stetho', 'diagnose', 'food'], options: ['fever', 'tartar', 'upset'], answer: 2, temp: 38.9, listen: 'belly' },
    { id: 'snowpaw', icon: '❄️', steps: ['paws', 'diagnose', 'warm', 'pawclean', 'balm'], options: ['splinter', 'ice', 'tired'], answer: 1, listen: 'heart', season: 'winter' }
  ];
  const FOODS = ['chocolate', 'bland', 'grapes', 'pizza'];
  const GOOD_FOOD = 'bland';
  /* Pașii care sperie un cățel cer ca Kygo să fie liniștit. */
  const CALM_NEEDED = { warm: 30, thermo: 50, splinter: 50, drops: 50, tickRemove: 55, vaccine: 70 };
  const PAWS = 4;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const integer = (v, max = 1e9) => Number.isInteger(v) && v >= 0 && v <= max;
  const plain = x => !!x && typeof x === 'object' && !Array.isArray(x) && Object.getPrototypeOf(x) === Object.prototype;

  function rng(seed) {
    let a = seed >>> 0;
    return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function pick(list, n, seed) {
    const r = rng(seed), a = list.slice();
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a.slice(0, Math.min(n, a.length));
  }
  const caseById = id => CASES.find(c => c.id === id) || null;

  /* Apa pentru baie: călduță, ca temperatura corpului unui om. */
  function tempOk(t, assisted = false) { return assisted ? t >= 36 && t <= 40 : t >= 37 && t <= 39; }
  /* Marker de cronometrare: undă triunghiulară 0→1→0. */
  function marker(seconds, speed) { const p = (seconds * speed) % 2; return p <= 1 ? p : 2 - p; }
  /* Bara unghiilor: prea puțin | zona verde | vasul de sânge (roz). */
  function nailZones(diff, assisted = false) {
    const d = DIFFS[diff] || DIFFS.normal, green = d.green + (assisted ? 0.12 : 0);
    const end = 0.84, start = end - green;
    return { start, end, quick: end };
  }
  function nailResult(pos, diff, assisted = false) {
    const z = nailZones(diff, assisted);
    if (pos >= z.quick) return 'quick';
    if (pos >= z.start) return 'ok';
    return 'short';
  }
  /* Bătăile inimii: cât de departe e apăsarea de cea mai apropiată bătaie. */
  function beatOffset(seconds, period) { const m = seconds % period; return Math.min(m, period - m); }
  function beatHit(seconds, period, tolerance) { return beatOffset(seconds, period) <= tolerance; }

  function groomStars(mood) { return mood >= 75 ? 3 : mood >= 45 ? 2 : 1; }
  function vetStars(mistakes) { return mistakes <= 0 ? 3 : mistakes <= 2 ? 2 : 1; }
  function coverage(cells, key) { if (!cells.length) return 1; let done = 0; for (const c of cells) if (c[key]) done++; return done / cells.length; }
  /* Aplică o unealtă pe celulele dintr-un cerc; fn întoarce true dacă celula s-a schimbat. */
  function applyTool(cells, x, y, r, fn) { let n = 0; const r2 = r * r; for (const c of cells) { const dx = c.x - x, dy = c.y - y; if (dx * dx + dy * dy <= r2 && fn(c)) n++; } return n; }

  /* Provocarea zilei: aceeași zi în București → același Kygo murdar pentru toată lumea. */
  function day(d = new Date()) { return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Bucharest', year: 'numeric', month: '2-digit', day: '2-digit' }).format(d); }
  function daySeed(date) { let n = 2166136261; for (const c of 'kygo-salon:' + date) n = Math.imul(n ^ c.charCodeAt(0), 16777619); return n >>> 0; }
  const DATE = /^\d{4}-\d{2}-\d{2}$/;
  function recordDaily(s, date, stars, time, assisted) {
    if (!DATE.test(date) || !integer(stars, 3) || stars < 1) throw Error('Invalid daily result');
    const old = s.daily && s.daily.date === date ? s.daily : null, first = !old;
    const better = first || stars > old.stars || (stars === old.stars && time < old.time) || (old.assisted && !assisted && stars >= old.stars);
    if (better) s.daily = { date, stars, time: Math.round(clamp(time, 0, 864e5)), assisted: !!assisted };
    if (first) s.dailyDays = Math.min(100000, (s.dailyDays || 0) + 1);
    s.sessions++;
    return { first, better, unlocked: refreshStyles(s) };
  }

  function fresh() { return { version: VERSION, groom: {}, vet: {}, styles: ['bow'], style: 'bow', sessions: 0, prefs: { lang: 'ro', theme: 'dark', contrast: false, motion: false, sound: true, assisted: false, size: 100 } }; }
  function validateSave(x) {
    if (!plain(x) || x.version !== VERSION) throw Error('Invalid salon save');
    if (!plain(x.groom) || !Object.entries(x.groom).every(([k, v]) => Object.hasOwn(DIFFS, k) && plain(v) && integer(v.stars, 3) && v.stars >= 1 && integer(v.time, 864e5) && typeof v.assisted === 'boolean')) throw Error('Invalid grooming record');
    if (!plain(x.vet) || !Object.entries(x.vet).every(([k, v]) => !!caseById(k) && plain(v) && integer(v.stars, 3) && v.stars >= 1 && integer(v.mistakes, 1000) && typeof v.assisted === 'boolean')) throw Error('Invalid clinic record');
    if (!Array.isArray(x.styles) || x.styles.length > STYLES.length || !x.styles.every(s => STYLES.includes(s)) || !STYLES.includes(x.style) || !integer(x.sessions)) throw Error('Invalid wardrobe');
    if (x.daily !== undefined && (!plain(x.daily) || !DATE.test(x.daily.date) || !integer(x.daily.stars, 3) || x.daily.stars < 1 || !integer(x.daily.time, 864e5) || typeof x.daily.assisted !== 'boolean')) throw Error('Invalid daily record');
    if (x.dailyDays !== undefined && !integer(x.dailyDays, 100000)) throw Error('Invalid daily count');
    const p = x.prefs;
    if (!plain(p) || !['ro', 'en'].includes(p.lang) || !['dark', 'light'].includes(p.theme) || !['contrast', 'motion', 'sound', 'assisted'].every(k => typeof p[k] === 'boolean') || ![100, 120, 140, 160].includes(p.size)) throw Error('Invalid salon settings');
    return JSON.parse(JSON.stringify(x));
  }
  function load(storage) { try { const raw = storage.getItem(KEY); return raw ? validateSave(JSON.parse(raw)) : fresh(); } catch { return fresh(); } }
  function save(storage, state) { storage.setItem(KEY, JSON.stringify(validateSave(state))); }

  /* Stilurile se deblochează: bandana după o sesiune de grooming, floarea după 3 cazuri, coroana după toate cazurile. */
  function unlocks(s) {
    const cases = Object.keys(s.vet).length, groomed = Object.keys(s.groom).length >= 1 || !!s.daily, out = ['bow'];
    if (groomed) out.push('bandana');
    if (cases >= 3) out.push('flower');
    if (cases >= CASES.length && groomed) out.push('crown');
    return out;
  }
  function refreshStyles(s) { const before = s.styles.length; s.styles = STYLES.filter(k => unlocks(s).includes(k) || s.styles.includes(k)); return s.styles.filter((k, i) => i >= before); }
  function recordGroom(s, diff, stars, time, assisted) {
    if (!Object.hasOwn(DIFFS, diff) || !integer(stars, 3) || stars < 1) throw Error('Invalid grooming result');
    const old = s.groom[diff], first = !old;
    const better = first || stars > old.stars || (stars === old.stars && time < old.time) || (old.assisted && !assisted && stars >= old.stars);
    if (better) s.groom[diff] = { stars, time: Math.round(clamp(time, 0, 864e5)), assisted: !!assisted };
    s.sessions++;
    return { first, better, unlocked: refreshStyles(s) };
  }
  function recordVet(s, id, mistakes, assisted) {
    if (!caseById(id) || !integer(mistakes, 1000)) throw Error('Invalid clinic result');
    const stars = vetStars(mistakes), old = s.vet[id], first = !old;
    const better = first || stars > old.stars || (old.assisted && !assisted && stars >= old.stars);
    if (better) s.vet[id] = { stars, mistakes, assisted: !!assisted };
    s.sessions++;
    return { first, better, stars, unlocked: refreshStyles(s) };
  }
  function nextCase(s) { return (CASES.find(c => !s.vet[c.id]) || CASES[0]).id; }

  const api = { KEY, VERSION, GROOM_STEPS, DIFFS, STYLES, CASES, FOODS, GOOD_FOOD, CALM_NEEDED, PAWS, clamp, rng, pick, caseById, tempOk, marker, nailZones, nailResult, beatOffset, beatHit, groomStars, vetStars, coverage, applyTool, fresh, validateSave, load, save, unlocks, refreshStyles, recordGroom, recordVet, nextCase, day, daySeed, recordDaily };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KygoSalon = api;
})(typeof window !== 'undefined' ? window : globalThis);
