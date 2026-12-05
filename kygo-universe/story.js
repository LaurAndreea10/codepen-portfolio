/* Kygo Universe · story layer: characters, quests, manual-advance dialogue, album,
   narrative recap, birthday and summer events, local leaderboards and training.
   Pure functions over the shared passport. Local only: no network, no paid currency. */
(function (root) {
  'use strict';
  const IDS = ['world', 'archipelago', 'trail'];
  const wins = (s, g) => (s.wins && s.wins[g] || []).length;
  const totalWins = s => IDS.reduce((n, g) => n + wins(s, g), 0);

  // Characters. Each has a home adventure, a portrait emoji and a colour used in dialogue.
  const CHARACTERS = {
    kygo:   { icon: '🐩', ro: 'Kygo', en: 'Kygo', home: null, colour: '#ffe3a1' },
    luna:   { icon: '🐈', ro: 'Luna, pisica norilor', en: 'Luna, the cloud cat', home: 'world', colour: '#b9d7ff' },
    pip:    { icon: '🦜', ro: 'Pip, papagalul cartograf', en: 'Pip, the map-making parrot', home: 'archipelago', colour: '#a8f0c0' },
    ofelia: { icon: '🦉', ro: 'Ofelia, bufnița conacului', en: 'Ofelia, the manor owl', home: 'trail', colour: '#e7c8ff' }
  };

  // Quests: given by a character, checked against real recorded clears only.
  const QUESTS = [
    { id: 'luna-clouds', giver: 'luna', game: 'world', reward: 40, need: s => wins(s, 'world') >= 3,
      goal: ['Câștigă trei probe diferite în Kygo World.', 'Win three different stages in Kygo World.'],
      intro: [['luna', 'Miau! Norii s-au încurcat din nou și nu-mi mai găsesc drumul spre casă.', 'Meow! The clouds are tangled again and I can’t find my way home.'],
              ['kygo', 'Ham! Te ajut eu. Ce trebuie să facem?', 'Woof! I’ll help. What do we need to do?'],
              ['luna', 'Treci prin trei probe diferite din insulele din nori. Fiecare deschide o bucată de cer.', 'Clear three different stages on the cloud islands. Each one opens a patch of sky.']],
      done: [['luna', 'Cerul e senin! Ia steaua asta pentru album.', 'The sky is clear! Take this star for your album.']] },
    { id: 'pip-maps', giver: 'pip', game: 'archipelago', reward: 40, need: s => wins(s, 'archipelago') >= 2,
      goal: ['Câștigă două probe în Kygo Arhipelagul.', 'Win two stages in Kygo Archipelago.'],
      intro: [['pip', 'Cra! Harta mea are două insule albe. Nimeni nu le-a desenat încă!', 'Squawk! My map has two blank islands. Nobody has drawn them yet!'],
              ['kygo', 'Pot să le explorez eu, în ritmul meu?', 'Can I explore them, at my own pace?'],
              ['pip', 'Desigur. Modul asistat e binevenit. Adu-mi două victorii și termin harta.', 'Of course. Assisted mode is welcome. Bring me two wins and I’ll finish the map.']],
      done: [['pip', 'Perfect! Harta e completă. Păstrează busola, îți va arăta drumul.', 'Perfect! The map is complete. Keep the compass, it will show you the way.']] },
    { id: 'ofelia-scent', giver: 'ofelia', game: 'trail', reward: 40, need: s => wins(s, 'trail') >= 1,
      goal: ['Termină Conacul sau Arena în Kygo: Pe Urme.', 'Finish the Manor or the Arena in Kygo: On the Trail.'],
      intro: [['ofelia', 'Huu-huu. În conac s-au ascuns niște fantome jucăușe. Nu fac rău, doar se ascund.', 'Hoo-hoo. Some playful ghosts are hiding in the manor. They’re harmless, they just hide.'],
              ['kygo', 'Nasul meu le găsește! Pot să merg și fără grabă?', 'My nose will find them! Can I go without rushing?'],
              ['ofelia', 'Da. Modul Plimbare nu are cronometru. Urmează mirosul până la capăt.', 'Yes. Walk mode has no timer. Follow the scent all the way.']],
      done: [['ofelia', 'Bravo, detectivule! Panglica de miros e a ta.', 'Well done, detective! The scent ribbon is yours.']] },
    { id: 'kygo-home', giver: 'kygo', game: null, reward: 80, need: s => IDS.every(g => wins(s, g) >= 1),
      goal: ['Câștigă cel puțin o probă în fiecare aventură.', 'Win at least one stage in every adventure.'],
      intro: [['kygo', 'Luna, Pip și Ofelia locuiesc în lumi diferite. Mi-ar plăcea să se cunoască.', 'Luna, Pip and Ofelia live in different worlds. I’d love them to meet.'],
              ['luna', 'Atunci adu un semn din fiecare lume!', 'Then bring a sign from every world!'],
              ['pip', 'Și eu desenez drumul dintre ele.', 'And I’ll draw the road between them.']],
      done: [['ofelia', 'Acum ne putem vizita oricând. Mulțumim, Kygo.', 'Now we can visit each other anytime. Thank you, Kygo.'],
             ['kygo', 'Ham! Cea mai bună zi.', 'Woof! Best day ever.']] }
  ];

  function questState(s, id) {
    const q = QUESTS.find(x => x.id === id); if (!q) return 'unknown';
    const quests = s.quests || [], claims = s.claims || [];
    if (claims.includes('quest:' + id)) return 'claimed';
    if (!quests.includes(id)) return 'available';
    return q.need(s) ? 'ready' : 'active';
  }
  function accept(s, id) {
    if (!QUESTS.some(q => q.id === id)) return false;
    s.quests = Array.isArray(s.quests) ? s.quests : [];
    if (s.quests.includes(id)) return false;
    s.quests.push(id); return true;
  }
  function finish(s, id, claim) {
    const q = QUESTS.find(x => x.id === id);
    if (!q || questState(s, id) !== 'ready') return false;
    return claim(s, 'quest:' + id, true, q.reward);
  }

  // Manual-advance dialogue: index-based, never auto-advances.
  function dialogue(lines, index, lang) {
    const i = Math.max(0, Math.min(lines.length - 1, index | 0)), [who, ro, en] = lines[i], c = CHARACTERS[who];
    return { index: i, count: lines.length, speaker: who, name: lang === 'ro' ? c.ro : c.en, icon: c.icon, colour: c.colour,
      text: lang === 'ro' ? ro : en, first: i === 0, last: i === lines.length - 1 };
  }

  // Album: characters and objects, each unlocked by a real condition.
  const ALBUM = [
    { id: 'kygo', kind: 'character', icon: '🐩', ro: 'Kygo', en: 'Kygo', hint: ['Mereu alături.', 'Always with you.'], ok: () => true },
    { id: 'luna', kind: 'character', icon: '🐈', ro: 'Luna', en: 'Luna', hint: ['Vizitează Kygo World sau vorbește cu ea.', 'Visit Kygo World or talk to her.'], ok: s => (s.visits || []).includes('world') || (s.quests || []).includes('luna-clouds') },
    { id: 'pip', kind: 'character', icon: '🦜', ro: 'Pip', en: 'Pip', hint: ['Vizitează Arhipelagul sau vorbește cu el.', 'Visit the Archipelago or talk to him.'], ok: s => (s.visits || []).includes('archipelago') || (s.quests || []).includes('pip-maps') },
    { id: 'ofelia', kind: 'character', icon: '🦉', ro: 'Ofelia', en: 'Ofelia', hint: ['Vizitează Pe Urme sau vorbește cu ea.', 'Visit On the Trail or talk to her.'], ok: s => (s.visits || []).includes('trail') || (s.quests || []).includes('ofelia-scent') },
    { id: 'map', kind: 'object', icon: '🗺️', ro: 'Harta norilor', en: 'Cloud map', hint: ['Prima victorie în Kygo World.', 'First win in Kygo World.'], ok: s => wins(s, 'world') >= 1 },
    { id: 'compass', kind: 'object', icon: '🧭', ro: 'Busola insulelor', en: 'Island compass', hint: ['Prima victorie în Arhipelag.', 'First win in the Archipelago.'], ok: s => wins(s, 'archipelago') >= 1 },
    { id: 'ribbon', kind: 'object', icon: '🎗️', ro: 'Panglica de miros', en: 'Scent ribbon', hint: ['Prima victorie în Pe Urme.', 'First win in On the Trail.'], ok: s => wins(s, 'trail') >= 1 },
    { id: 'star', kind: 'object', icon: '⭐', ro: 'Steaua Lunei', en: 'Luna’s star', hint: ['Misiunea Lunei.', 'Luna’s quest.'], ok: s => (s.claims || []).includes('quest:luna-clouds') },
    { id: 'feather', kind: 'object', icon: '🪶', ro: 'Pana lui Pip', en: 'Pip’s feather', hint: ['Misiunea lui Pip.', 'Pip’s quest.'], ok: s => (s.claims || []).includes('quest:pip-maps') },
    { id: 'lantern', kind: 'object', icon: '🏮', ro: 'Felinarul Ofeliei', en: 'Ofelia’s lantern', hint: ['Misiunea Ofeliei.', 'Ofelia’s quest.'], ok: s => (s.claims || []).includes('quest:ofelia-scent') },
    { id: 'bone', kind: 'object', icon: '🦴', ro: 'Osul de aur', en: 'Golden bone', hint: ['Zece probe diferite.', 'Ten different stages.'], ok: s => totalWins(s) >= 10 },
    { id: 'cake', kind: 'object', icon: '🎂', ro: 'Tortul aniversar', en: 'Birthday cake', hint: ['Evenimentul Ziua lui Kygo.', 'Kygo’s Birthday event.'], ok: s => (s.claims || []).some(c => c.startsWith('event:birthday:')) },
    { id: 'shell', kind: 'object', icon: '🐚', ro: 'Scoica festivalului', en: 'Festival shell', hint: ['Festivalul de vară.', 'Summer festival.'], ok: s => (s.claims || []).some(c => c.startsWith('event:summer:')) },
    { id: 'friends', kind: 'object', icon: '🤝', ro: 'Fotografia prietenilor', en: 'Friends photo', hint: ['Misiunea finală a lui Kygo.', 'Kygo’s final quest.'], ok: s => (s.claims || []).includes('quest:kygo-home') }
  ];
  const album = s => ALBUM.map(a => ({ ...a, unlocked: !!a.ok(s) }));

  // Narrative recap built only from real progress.
  function recap(s, lang) {
    const T = (ro, en) => lang === 'ro' ? ro : en, out = [];
    const n = totalWins(s);
    if (!n) return [T('Povestea abia începe. Kygo își pregătește pașaportul și se uită spre cele trei lumi.', 'The story is just beginning. Kygo packs the passport and looks towards the three worlds.')];
    out.push(T(`${s.name} a câștigat până acum ${n === 1 ? 'o probă' : 'mai multe probe'} în Universul Kygo.`, `${s.name} has won ${n === 1 ? 'one stage' : 'several stages'} in the Kygo Universe so far.`));
    if (wins(s, 'world')) out.push(T('În insulele din nori, Kygo a găsit harta care leagă lumile.', 'On the cloud islands, Kygo found the map that links the worlds.'));
    if (wins(s, 'archipelago')) out.push(T('Pe insulele arhipelagului, busola a început să arate drumul.', 'On the archipelago islands, the compass began to point the way.'));
    if (wins(s, 'trail')) out.push(T('Pe urmele mirosului, Kygo a dat de panglica ce duce spre casă.', 'Following the scent, Kygo found the ribbon that leads home.'));
    const done = QUESTS.filter(q => (s.claims || []).includes('quest:' + q.id)).map(q => T(CHARACTERS[q.giver].ro, CHARACTERS[q.giver].en).split(',')[0]);
    if (done.length) out.push(T('Prieteni ajutați: ', 'Friends helped: ') + done.join(', ') + '.');
    const missing = IDS.filter(g => !wins(s, g));
    out.push(missing.length
      ? T('Capitolul următor așteaptă într-o lume încă neexplorată.', 'The next chapter waits in a world not yet explored.')
      : T('Toate cele trei lumi sunt din nou legate. Kygo poate reveni oricând, doar pentru joacă.', 'All three worlds are linked again. Kygo can return anytime, just to play.'));
    return out;
  }

  // Events with date windows (Europe/Bucharest day strings YYYY-MM-DD).
  const fmt = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Bucharest', year: 'numeric', month: '2-digit', day: '2-digit' });
  const dayOf = d => { const t = new Date(d); return Number.isNaN(+t) ? String(d).slice(0, 10) : fmt.format(t); };
  function shift(md, days, year) { const t = new Date(Date.UTC(year, +md.slice(0, 2) - 1, +md.slice(3, 5) + days)); return t.toISOString().slice(0, 10); }
  function eventWindow(id, today, s) {
    const y = +today.slice(0, 4);
    if (id === 'birthday') { const b = validBirthday(s && s.birthday) ? s.birthday : '11-12'; return { from: shift(b, -3, y), to: shift(b, 3, y), year: y }; }
    if (id === 'summer') return { from: y + '-06-21', to: y + '-08-31', year: y };
    if (id === 'christmas') return { from: y + '-12-01', to: y + '-12-31', year: y };
    if (id === 'halloween') return { from: y + '-10-15', to: y + '-11-02', year: y };
    if (id === 'easter') return { from: y + '-03-20', to: y + '-04-30', year: y };
    throw Error('Unknown event');
  }
  const validBirthday = b => typeof b === 'string' && /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/.test(b) && !Number.isNaN(Date.parse('2024-' + b + 'T12:00:00Z')) && new Date('2024-' + b + 'T12:00:00Z').toISOString().slice(5, 10) === b;
  const inWindow = (date, w) => date >= w.from && date <= w.to;
  const EVENTS = {
    birthday: { icon: '🎂', ro: 'Ziua lui Kygo', en: 'Kygo’s Birthday', item: 'cake', reward: 60,
      goal: ['Câștigă probe în două aventuri diferite în săptămâna aniversării.', 'Win stages in two different adventures during birthday week.'],
      done: (rs, w) => new Set(rs.filter(r => inWindow(dayOf(r.date), w)).map(r => r.game)).size >= 2 },
    summer: { icon: '🏖️', ro: 'Festivalul de vară', en: 'Summer festival', item: 'sunhat', reward: 60,
      goal: ['Câștigă cinci probe în timpul festivalului, în orice aventură.', 'Win five stages during the festival, in any adventure.'],
      done: (rs, w) => rs.filter(r => inWindow(dayOf(r.date), w)).length >= 5 }
  };
  
  function eventStatus(id, s, today) {
    const e = EVENTS[id], w = eventWindow(id, today, s), active = inWindow(today, w);
    const key = 'event:' + id + ':' + w.year, claimed = (s.claims || []).includes(key);
    const ok = e.done((s.records || []).filter(r => r.date.slice(0, 4) === String(w.year)), w);
    let next = w.from; if (today > w.to) next = eventWindow(id, (w.year + 1) + '-01-01', s).from;
    return { id, active, claimed, ok: ok && active, key, from: w.from, to: w.to, next: active ? null : next };
  }
  function claimEvent(s, id, today, claim) {
    const st = eventStatus(id, s, today); if (!st.ok || st.claimed) return false;
    if (!claim(s, st.key, true, EVENTS[id].reward)) return false;
    if (!s.inventory.includes(EVENTS[id].item)) s.inventory.push(EVENTS[id].item);
    return true;
  }

  // Local leaderboards: best result per stage, assisted and standard kept apart.
  function board(records, opts = {}) {
    const best = new Map();
    for (const r of records || []) {
      if (opts.game && r.game !== opts.game) continue;
      if (typeof opts.assisted === 'boolean' && r.assisted !== opts.assisted) continue;
      if (opts.from && dayOf(r.date) < opts.from) continue;
      if (opts.to && dayOf(r.date) > opts.to) continue;
      if (opts.prefix && !r.id.startsWith(opts.prefix)) continue;
      if (r.date.startsWith('2000-01-01')) continue; // migrated history has no real score
      const k = r.game + '|' + r.id, b = best.get(k);
      if (!b || r.score > b.score || r.score === b.score && (r.time || Infinity) < (b.time || Infinity)) best.set(k, r);
    }
    return [...best.values()].sort((a, b) => b.score - a.score || (a.time || Infinity) - (b.time || Infinity) || a.id.localeCompare(b.id)).slice(0, opts.limit || 10);
  }
  function seasonalBoard(id, s, today, assisted) {
    if (EVENTS[id]) { const w = eventWindow(id, today, s); return board(s.records, { from: w.from, to: w.to, assisted }); }
    const y = today.slice(0, 4);
    return board((s.records || []).filter(r => r.date.startsWith(y)), { game: 'world', prefix: id + ':', assisted });
  }

  // Training: repeat any recorded stage a chosen number of times.
  function training(s, goal) {
    const g = Math.max(1, Math.min(10, goal | 0 || 3)), map = new Map();
    for (const r of s.records || []) {
      if (r.date.startsWith('2000-01-01')) continue;
      const k = r.game + '|' + r.id, e = map.get(k) || { game: r.game, id: r.id, reps: 0, best: 0 };
      e.reps++; e.best = Math.max(e.best, r.score); map.set(k, e);
    }
    return [...map.values()].map(e => ({ ...e, goal: g, done: e.reps >= g })).sort((a, b) => a.done - b.done || b.reps - a.reps);
  }
  // Deep links that the games actually read. Returns null when no direct entry exists.
  function stageLink(game, id) {
    if (game === 'world') {
      const m = /^park:(?:cup:)?(dig|run|disc|jump|free|cup|[a-z]+):(\d+)$/.exec(id);
      if (m && id.startsWith('park:cup:')) return { path: 'kygo-world/joaca/', params: { mode: 'cup' } };
      if (m) return { path: 'kygo-world/joaca/', params: { mode: m[1], level: m[2] } };
      const e = /^(classic|christmas|easter|halloween):/.exec(id);
      if (e) return { path: 'kygo-world/', params: { edition: e[1] } };
      return { path: 'kygo-world/', params: {} };
    }
    if (game === 'trail') { const r = /^(manor|arena)/.exec(id); return { path: 'kygo-world/pe-urme/', params: r ? { region: r[1] } : {} }; }
    if (game === 'archipelago') return { path: 'kygo-arhipelagul/', params: {} };
    return null;
  }

  function validate(x) {
    if (x.quests !== undefined && (!Array.isArray(x.quests) || x.quests.length > 20 || !x.quests.every(q => QUESTS.some(k => k.id === q)) || new Set(x.quests).size !== x.quests.length)) throw Error('Invalid quests');
    if (x.birthday !== undefined && !validBirthday(x.birthday)) throw Error('Invalid birthday');
    if (x.trainGoal !== undefined && (!Number.isInteger(x.trainGoal) || x.trainGoal < 1 || x.trainGoal > 10)) throw Error('Invalid training goal');
    return true;
  }

  const api = { CHARACTERS, QUESTS, ALBUM, EVENTS, questState, accept, finish, dialogue, album, recap, eventWindow, eventStatus, claimEvent, board, seasonalBoard, training, stageLink, validate, validBirthday };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.KygoStory = api;
})(typeof window !== 'undefined' ? window : globalThis);
