/* Winter Craft Quest — tactile mini-games for the Șezătoare studio. */
(() => {
  const $ = id => document.getElementById(id);
  const canvas = $('quest-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const activityButtons = [...document.querySelectorAll('.quest-activity')];
  const colors = { ink: '#f6f1e6', soft: '#ccd0da', gold: '#e9b85d', coral: '#d8675d', blue: '#5d9dcc', green: '#70b88c', paper: '#fff8e9' };
  const games = {
    crochet: { task: 'Croșetează ochiurile', action: 'Ochiul următor', done: 'Ai terminat primul rând de croșetat! 🧶' },
    flake: { task: 'Taie linii în hârtie', action: 'Taie o linie', done: 'Fulgul s-a deschis! ❄' },
    garland: { task: 'Atârnă piese din pâslă', action: 'Atârnă piesa următoare', done: 'Ghirlanda este gata de agățat! ✦' },
    house: { task: 'Ornează locuri pe casă', action: 'Pune următorul ornament', done: 'Căsuța ta este delicioasă! ⌂' },
    globe: { task: 'Scutură globul', action: 'Scutură globul', done: 'A început ninsoarea în glob! ◉' },
    card: { task: 'Trasează steaua de pe card', action: 'Desenează pe card', done: 'Felicitarea este gata de trimis! ✉' }
  };
  const difficultyLevels = {
    easy: { label: 'Ușor', index: 0, multiplier: 1, radius: 1.35, precision: .65 },
    normal: { label: 'Normal', index: 1, multiplier: 1.25, radius: 1, precision: .85 },
    hard: { label: 'Greu', index: 2, multiplier: 1.6, radius: .78, precision: 1 },
    expert: { label: 'Expert', index: 3, multiplier: 2.2, radius: .62, precision: 1.18 }
  };
  const totals = { crochet: [6, 10, 14, 20], flake: [3, 5, 7, 10], garland: [3, 5, 7, 10], house: [3, 5, 7, 10], globe: [1, 3, 4, 6], card: [1, 1, 1, 1] };
  const state = { game: 'crochet', difficulty: 'normal', progress: {}, completed: {}, xp: 0, path: [], pointer: null, dragging: false, swipes: 0 };
  try { Object.assign(state, JSON.parse(localStorage.getItem('sezatoare-quest') || '{}')); } catch { /* use a fresh game */ }
  if (!difficultyLevels[state.difficulty]) state.difficulty = 'normal';
  if (!games[state.game]) state.game = 'crochet';

  let width = 0, height = 0, dpr = 1;
  const save = () => localStorage.setItem('sezatoare-quest', JSON.stringify({ progress: state.progress, completed: state.completed, xp: state.xp, difficulty: state.difficulty, game: state.game }));
  const level = () => difficultyLevels[state.difficulty] || difficultyLevels.normal;
  const progressKey = () => `${state.game}:${state.difficulty}`;
  const current = () => ({ ...games[state.game], total: totals[state.game][level().index], multiplier: level().multiplier });
  const score = () => Number(state.xp) || 0;
  const currentProgress = () => Number(state.progress[progressKey()] ?? (state.difficulty === 'normal' ? state.progress[state.game] : 0)) || 0;
  const isCompleted = () => Boolean(state.completed[progressKey()] ?? (state.difficulty === 'normal' && state.completed[state.game]));
  const message = text => { $('quest-message').textContent = text; };
  const point = event => { const r = canvas.getBoundingClientRect(); return { x: (event.clientX - r.left) * width / r.width, y: (event.clientY - r.top) * height / r.height }; };
  const fit = () => { const r = canvas.getBoundingClientRect(); dpr = Math.min(window.devicePixelRatio || 1, 2); width = Math.max(280, r.width); height = Math.max(280, r.height); canvas.width = width * dpr; canvas.height = height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); render(); };
  const line = (x1, y1, x2, y2, color, size = 3, dash = []) => { ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = size; ctx.lineCap = 'round'; ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.restore(); };
  const circle = (x, y, r, fill, stroke = null) => { ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); } };
  const roundRect = (x, y, w, h, r, fill, stroke = null) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); } };
  const star = (x, y, outer, inner, fill) => { ctx.save(); ctx.fillStyle = fill; ctx.beginPath(); for (let i = 0; i < 10; i += 1) { const a = -Math.PI / 2 + i * Math.PI / 5; const r = i % 2 ? inner : outer; ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } ctx.closePath(); ctx.fill(); ctx.restore(); };

  function setProgress(value) {
    state.progress[progressKey()] = Math.min(current().total, Math.max(0, value));
    if (state.progress[progressKey()] >= current().total) complete();
    updateHud(); render(); save();
  }
  function complete() {
    if (isCompleted()) return;
    state.completed[progressKey()] = true;
    state.xp = score() + Math.round(30 * current().multiplier);
    message(current().done);
    document.querySelector(`[data-reward="${state.game}"]`)?.classList.add('is-done');
    const b = document.querySelector(`[data-reward="${state.game}"] b`); if (b) b.textContent = '✓';
    updateHud();
  }
  function updateHud() {
    const g = current();
    $('quest-task').textContent = `${g.task} · ${level().label}`;
    $('quest-progress').textContent = `${currentProgress()} / ${g.total}`;
    $('quest-action').innerHTML = `${g.action} <span aria-hidden="true">→</span>`;
    $('quest-multiplier').textContent = `×${level().multiplier} XP`;
    $('quest-xp').textContent = score();
    $('quest-level').textContent = Math.floor(score() / 60) + 1;
    const completedGames = new Set(Object.keys(state.completed).filter(key => state.completed[key]).map(key => key.split(':')[0]));
    $('quest-badges').textContent = completedGames.size;
    document.querySelectorAll('[data-reward]').forEach(item => { const done = completedGames.has(item.dataset.reward); item.classList.toggle('is-done', done); const mark = item.querySelector('b'); if (mark) mark.textContent = done ? '✓' : '○'; });
    document.querySelector('#quest').dataset.game = state.game;
  }
  function selectGame(game) {
    if (!games[game]) return;
    state.game = game; state.path = []; state.pointer = null; state.swipes = game === 'globe' ? currentProgress() : 0;
    activityButtons.forEach(btn => { const active = btn.dataset.game === game; btn.classList.toggle('is-active', active); btn.setAttribute('aria-selected', active); });
    message(game === 'crochet' ? 'Atinge cercul auriu ca să începi.' : 'Folosește degetul pe suprafața de joc.');
    updateHud(); render();
  }
  function resetGame() { state.progress[progressKey()] = 0; state.completed[progressKey()] = false; if (state.difficulty === 'normal') { state.progress[state.game] = 0; state.completed[state.game] = false; } state.path = []; state.pointer = null; state.dragging = false; state.swipes = 0; message('Ai o suprafață curată. Încearcă din nou.'); updateHud(); render(); save(); }

  function background(a = '#17334b', b = '#1a233c') { const g = ctx.createLinearGradient(0, 0, width, height); g.addColorStop(0, a); g.addColorStop(1, b); ctx.fillStyle = g; ctx.fillRect(0, 0, width, height); ctx.globalAlpha = .12; for (let x = 0; x < width; x += 24) line(x, 0, x + height * .35, height, '#fff', 1); ctx.globalAlpha = 1; }
  function crochetTargets() { const total = current().total; const twoRows = total > 12; const columns = twoRows ? Math.ceil(total / 2) : total; return Array.from({ length: total }, (_, i) => { const row = twoRows ? Math.floor(i / columns) : 0; const column = twoRows ? i % columns : i; return { x: 45 + column * (width - 90) / Math.max(1, columns - 1), y: height / 2 + Math.sin(column * .9) * Math.min(42, height * .11) + (twoRows ? (row ? 66 : -66) : 0) }; }); }
  function drawCrochet() {
    background(); const targets = crochetTargets();
    line(35, height / 2 + 72, width - 35, height / 2 + 72, '#5d3d37', 18);
    ctx.save(); ctx.strokeStyle = colors.coral; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); targets.slice(0, currentProgress() + 1).forEach((p, i) => i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)); ctx.stroke(); ctx.restore();
    targets.forEach((p, i) => { const done = i < currentProgress(); const active = i === currentProgress() && !isCompleted(); circle(p.x, p.y, active ? Math.max(9, 21 * level().radius) : Math.max(8, 15 * level().radius), done ? colors.coral : active ? colors.gold : '#304e67', done ? '#f6f1e6' : active ? '#fff1b7' : '#7090a6'); if (done) ctx.fillText('✓', p.x - 6, p.y + 6); });
    ctx.fillStyle = colors.paper; ctx.font = '600 13px Inter, sans-serif'; ctx.fillText('atinge ochiul următor', 20, 28);
  }
  function drawFlake() {
    background('#1e4561', '#152b42'); const size = Math.min(width, height) * .56, x = (width - size) / 2, y = (height - size) / 2;
    ctx.save(); ctx.shadowColor = '#0008'; ctx.shadowBlur = 20; ctx.fillStyle = '#fff8e9'; ctx.fillRect(x, y, size, size); ctx.restore();
    ctx.strokeStyle = colors.blue; ctx.lineWidth = 3; ctx.setLineDash([5, 6]); ctx.strokeRect(x + 18, y + 18, size - 36, size - 36); ctx.setLineDash([]);
    for (let i = 0; i < current().total; i += 1) { const a = i * Math.PI * 2 / current().total; line(width / 2, height / 2, width / 2 + Math.cos(a) * size * .42, height / 2 + Math.sin(a) * size * .42, '#5d9dcc', 2); }
    ctx.fillStyle = '#18334b'; ctx.font = '600 13px Inter, sans-serif'; ctx.fillText('glisează pe hârtie ca să tai', 20, 28);
    state.path.forEach((p, i) => { if (i) line(p.x, p.y, state.path[i - 1].x, state.path[i - 1].y, colors.coral, 6); });
    for (let i = 0; i < currentProgress(); i += 1) { const a = i * Math.PI * 2 / current().total; line(width / 2, height / 2, width / 2 + Math.cos(a) * size * .34, height / 2 + Math.sin(a) * size * .34, colors.coral, 5); }
  }
  function drawGarland() {
    background('#284b4c', '#162d40'); const y = height * .35; ctx.save(); ctx.strokeStyle = '#d5a25e'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(32, y); ctx.quadraticCurveTo(width / 2, y + 58, width - 32, y); ctx.stroke(); ctx.restore();
    const total = current().total; const slots = Array.from({ length: total }, (_, i) => ({ x: 55 + i * (width - 110) / Math.max(1, total - 1), y: y + 18 + Math.sin(i / Math.max(1, total - 1) * Math.PI) * 28 })); slots.forEach((p, i) => { line(p.x, p.y - 20, p.x, p.y, '#d5a25e', 2); if (i < currentProgress()) { const fills = [colors.coral, colors.gold, colors.blue, colors.green, '#c58ac4']; circle(p.x, p.y + 12, 21, fills[i % fills.length]); star(p.x, p.y + 12, 11, 5, '#fff4ce'); } else { circle(p.x, p.y + 12, 20, '#263e52', colors.gold); } });
    ctx.fillStyle = colors.paper; ctx.font = '600 13px Inter, sans-serif'; ctx.fillText('atinge un loc liber pe ghirlandă', 20, 28);
  }
  function drawHouse() {
    background('#6b3f3d', '#2d2333'); const x = width / 2, base = height * .73, w = Math.min(width * .55, 250); ctx.fillStyle = '#b96b4a'; ctx.fillRect(x - w / 2, base - w * .55, w, w * .55); ctx.fillStyle = '#884a43'; ctx.beginPath(); ctx.moveTo(x - w * .62, base - w * .52); ctx.lineTo(x, base - w * 1.08); ctx.lineTo(x + w * .62, base - w * .52); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#7b403b'; ctx.fillRect(x - 20, base - 75, 40, 75); ctx.strokeStyle = '#fff1d2'; ctx.lineWidth = 5; ctx.strokeRect(x - w / 2 + 22, base - w * .42, 34, 34); ctx.strokeRect(x + w / 2 - 56, base - w * .42, 34, 34);
    const total = current().total; const spots = Array.from({length: total}, (_, i) => { const t = i / Math.max(1, total - 1); return { x: x - w * .42 + t * w * .84, y: base - w * (.58 + (i % 2 ? .3 : .08)) }; }); spots.forEach((p,i)=>{const done=i<currentProgress();circle(p.x,p.y,done?16:13,done?colors.gold:'#503946',done?colors.paper:colors.gold);if(done){ctx.fillStyle='#70413b';ctx.font='bold 14px sans-serif';ctx.fillText('✦',p.x-7,p.y+5)}});
    ctx.fillStyle = colors.paper; ctx.font = '600 13px Inter, sans-serif'; ctx.fillText('atinge un loc de decorat', 20, 28);
  }
  function drawGlobe() {
    background('#254c66', '#18293f'); const r = Math.min(width, height) * .29, x = width / 2, y = height * .43; circle(x,y,r,'#8ebcd0','#fff'); ctx.save(); ctx.clip(); for(let i=0;i<32;i+=1){const sx=(i*67%Math.max(40,width-30))+15,sy=(i*43%Math.max(40,height-30))+15;circle(sx,sy,(i%3)+1,'#fff')} ctx.fillStyle='#f8f2e7';ctx.beginPath();ctx.ellipse(x,y+r*.48,r*1.03,r*.45,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#557b67';ctx.beginPath();ctx.moveTo(x,y+r*.42);ctx.lineTo(x-45,y+r*.42);ctx.lineTo(x,y-r*.34);ctx.lineTo(x+45,y+r*.42);ctx.closePath();ctx.fill();ctx.restore(); roundRect(x-r*.85,y+r*.75,r*1.7,42,12,'#d9a24a'); if(state.swipes){ctx.fillStyle=colors.paper;ctx.font='600 13px Inter, sans-serif';ctx.fillText(`zăpadă: ${state.swipes}/${current().total}`,20,28)}else{ctx.fillStyle=colors.paper;ctx.font='600 13px Inter, sans-serif';ctx.fillText('glisează stânga-dreapta ca să scuturi',20,28)} }
  function drawCard() { background('#4f6e68', '#203947'); const w=Math.min(width*.58,270),h=Math.min(height*.68,260),x=(width-w)/2,y=(height-h)/2;roundRect(x,y,w,h,4,'#fff8e9','#fff');ctx.fillStyle=colors.gold;star(x+w*.78,y+h*.2,20,9,colors.gold);ctx.fillStyle=colors.blue;ctx.font='600 13px Inter, sans-serif';ctx.fillText('trasează steaua cu degetul',20,28);const sx=x+w*.5,sy=y+h*.48,r=Math.min(w,h)*.24;ctx.save();ctx.setLineDash([5,6]);ctx.strokeStyle='#d5a25e';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<=10;i+=1){const a=-Math.PI/2+i*Math.PI/5,rr=i%2?r:r*.45;const px=sx+Math.cos(a)*rr,py=sy+Math.sin(a)*rr;i?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.closePath();ctx.stroke();ctx.restore();if(state.path.length>1){ctx.strokeStyle=colors.coral;ctx.lineWidth=6;ctx.lineCap='round';ctx.beginPath();state.path.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.stroke()}ctx.fillStyle='#d8675d';ctx.font='700 18px Caveat,cursive';ctx.fillText('warm winter wishes',x+28,y+h-30); }
  function render(){ctx.clearRect(0,0,width,height);({crochet:drawCrochet,flake:drawFlake,garland:drawGarland,house:drawHouse,globe:drawGlobe,card:drawCard}[state.game]||drawCrochet)();}

  function crochetStep(){if(currentProgress()>=current().total)return;setProgress(currentProgress()+1);state.path=[];message(currentProgress()>=current().total?current().done:'Ochi bun! Caută următorul cerc auriu.');}
  function genericStep(){if(currentProgress()>=current().total)return;setProgress(currentProgress()+1);message(currentProgress()>=current().total?current().done:'Perfect! Mai ai puțin.');}
  function globeStep(){state.swipes=Math.min(current().total,state.swipes+1);setProgress(state.swipes);message(state.swipes>=current().total?current().done:'Mai scutură o dată!');}
  function distance(a,b){return Math.hypot(a.x-b.x,a.y-b.y)}

  canvas.addEventListener('pointerdown', event => { const p=point(event); canvas.setPointerCapture?.(event.pointerId); state.pointer=p; state.path=[p]; if(state.game==='crochet'){const target=crochetTargets()[currentProgress()];if(target&&distance(p,target)<48*level().radius){state.dragging=true;message('Ține degetul pe fir și urmărește următorul ochi.');render()}else{message('Începe din cercul auriu.')}} else if(state.game==='garland' || state.game==='house'){genericStep()} else if(state.game==='flake' || state.game==='card'){render()} });
  canvas.addEventListener('pointermove', event => { const p=point(event); $('quest-cursor').style.left=`${event.offsetX}px`; $('quest-cursor').style.top=`${event.offsetY}px`; if(!state.pointer)return; if(state.game==='crochet'&&state.dragging){const target=crochetTargets()[currentProgress()];if(target&&distance(p,target)<44*level().radius){crochetStep();state.path.push(p)}} if(state.game==='flake'||state.game==='card'){state.path.push(p);render()} if(state.game==='globe'&&Math.abs(p.x-state.pointer.x)>70){state.pointer=p;globeStep()} });
  canvas.addEventListener('pointerup', event => { const p=point(event); if(state.game==='flake'&&state.pointer&&distance(p,state.pointer)>20){genericStep();state.path=[]} if(state.game==='card'&&state.path.length>12){state.path.push(p);if(state.path.length>40||state.path.reduce((sum,v,i)=>i?sum+distance(v,state.path[i-1]):0,0)>260*level().precision){setProgress(1);message(current().done)}} state.dragging=false;state.pointer=null;render(); });
  $('quest-action').addEventListener('click',()=>{if(state.game==='crochet')crochetStep();else if(state.game==='globe')globeStep();else if(state.game==='card')message('Trasează steaua punctată cu degetul.');else genericStep()});
  $('quest-clear').addEventListener('click',resetGame);
  const difficultyButtons = [...document.querySelectorAll('[data-difficulty]')];
  function selectDifficulty(value) {
    if (!difficultyLevels[value]) return;
    state.difficulty = value; state.path = []; state.pointer = null; state.dragging = false; state.swipes = state.game === 'globe' ? currentProgress() : 0;
    difficultyButtons.forEach(btn => { const active = btn.dataset.difficulty === value; btn.classList.toggle('is-active', active); btn.setAttribute('aria-pressed', active); });
    message(`Dificultatea: ${difficultyLevels[value].label}. Încearcă din nou.`);
    updateHud(); render(); save();
  }
  difficultyButtons.forEach(btn => btn.addEventListener('click', () => selectDifficulty(btn.dataset.difficulty)));
  activityButtons.forEach(button=>button.addEventListener('click',()=>selectGame(button.dataset.game)));
  $('quest').addEventListener('keydown',event=>{if(event.key==='ArrowRight'){const i=activityButtons.findIndex(b=>b.dataset.game===state.game);selectGame(activityButtons[(i+1)%activityButtons.length].dataset.game)}});
  window.addEventListener('resize',fit,{passive:true});
  selectDifficulty(state.difficulty); fit();
})();
