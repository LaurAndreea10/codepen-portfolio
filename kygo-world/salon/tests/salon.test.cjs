const {test}=require('node:test');
const assert=require('node:assert/strict');
const G=require('../game.js');
const C=require('../../../kygo-universe/core.js');
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k),m};};

test('lukewarm bath water is 37–39 °C, a little wider in assisted mode',()=>{
  assert.equal(G.tempOk(36),false);assert.equal(G.tempOk(37),true);assert.equal(G.tempOk(39),true);assert.equal(G.tempOk(40),false);
  assert.equal(G.tempOk(36,true),true);assert.equal(G.tempOk(41,true),false);
});
test('nail bar: too little, green zone, then the quick; assisted widens only the green zone',()=>{
  for(const d of Object.keys(G.DIFFS)){const z=G.nailZones(d),a=G.nailZones(d,true);
    assert.ok(z.start>0&&z.start<z.end&&z.end<=z.quick&&z.quick<1);assert.ok(a.start<z.start);assert.equal(a.quick,z.quick);
    assert.equal(G.nailResult(0.05,d),'short');assert.equal(G.nailResult((z.start+z.end)/2,d),'ok');assert.equal(G.nailResult(0.95,d),'quick');}
  assert.ok(G.nailZones('expert').end-G.nailZones('expert').start<G.nailZones('easy').end-G.nailZones('easy').start);
});
test('timing marker is a 0→1→0 triangle wave and beats are measured to the nearest pulse',()=>{
  assert.equal(G.marker(0,1),0);assert.equal(G.marker(1,1),1);assert.equal(G.marker(1.5,1),0.5);assert.equal(G.marker(2,1),0);
  assert.ok(G.beatHit(0.86,0.85,0.17));assert.ok(G.beatHit(1.6,0.85,0.17));assert.equal(G.beatHit(0.42,0.85,0.17),false);
});
test('stars come from mood in the salon and from mistakes in the clinic',()=>{
  assert.deepEqual([90,75,74,45,44,0].map(G.groomStars),[3,3,2,2,1,1]);
  assert.deepEqual([0,1,2,3,9].map(G.vetStars),[3,2,2,1,1]);
});
test('every clinic case has a valid answer, steps and a diagnose step',()=>{
  assert.equal(G.CASES.length,7);assert.equal(new Set(G.CASES.map(c=>c.id)).size,7);
  for(const c of G.CASES){assert.ok(c.steps.includes('diagnose'));assert.ok(c.answer>=0&&c.answer<c.options.length);assert.equal(new Set(c.options).size,c.options.length);
    if(c.steps.includes('thermo'))assert.ok(c.temp>=38&&c.temp<=39.2,'normal dog temperature');}
  assert.equal(G.caseById('tummy').steps.at(-1),'food');
  const w=G.caseById('snowpaw');assert.deepEqual(w.steps,['paws','diagnose','warm','pawclean','balm']);assert.equal(w.options[w.answer],'ice');assert.ok(G.FOODS.includes(G.GOOD_FOOD));
});
test('coverage and tools only change cells inside the tool circle',()=>{
  const cells=[{x:0,y:0},{x:10,y:0},{x:100,y:0}];
  assert.equal(G.applyTool(cells,0,0,20,c=>(c.foam=1,true)),2);assert.equal(G.coverage(cells,'foam'),2/3);assert.equal(G.coverage([],'foam'),1);
});
test('seeded picks are deterministic and never exceed the list',()=>{
  const a=G.pick([1,2,3,4,5,6],3,42),b=G.pick([1,2,3,4,5,6],3,42);assert.deepEqual(a,b);assert.equal(new Set(a).size,3);assert.equal(G.pick([1,2],5,1).length,2);
});
test('records keep the best result and unlock accessories step by step',()=>{
  const s=G.fresh();
  let r=G.recordGroom(s,'normal',2,90000,false);assert.equal(r.first,true);assert.deepEqual(r.unlocked,['bandana']);
  r=G.recordGroom(s,'normal',1,30000,false);assert.equal(r.better,false);assert.equal(s.groom.normal.stars,2);
  r=G.recordGroom(s,'normal',2,60000,false);assert.equal(s.groom.normal.time,60000);
  for(const c of G.CASES.slice(0,3))G.recordVet(s,c.id,0,false);assert.ok(s.styles.includes('flower'));assert.equal(s.styles.includes('crown'),false);
  for(const c of G.CASES.slice(3))G.recordVet(s,c.id,3,true);assert.ok(s.styles.includes('crown'));
  assert.equal(s.vet.tick.stars,1);G.recordVet(s,'tick',0,false);assert.equal(s.vet.tick.stars,3);assert.equal(s.vet.tick.assisted,false);
  assert.equal(G.nextCase(s),'checkup');assert.throws(()=>G.recordVet(s,'unknown',0,false));assert.throws(()=>G.recordGroom(s,'hard',3,1,false));
});
test('save validation round-trips and rejects tampered data',()=>{
  const st=memory(),s=G.fresh();G.recordVet(s,'ear',1,false);G.save(st,s);assert.deepEqual(G.load(st),s);
  for(const bad of [{...s,version:2},{...s,vet:{fake:{stars:3,mistakes:0,assisted:false}}},{...s,groom:{normal:{stars:4,time:1,assisted:false}}},{...s,style:'hat'},{...s,prefs:{...s.prefs,size:999}}])assert.throws(()=>G.validateSave(JSON.parse(JSON.stringify(bad))));
  st.setItem(G.KEY,'{broken');assert.deepEqual(G.load(st),G.fresh());
});
test('salon progress joins the shared Kygo backup, profiles and old backups',()=>{
  const st=memory(),s=G.fresh();G.recordGroom(s,'easy',3,40000,false);G.save(st,s);
  const b=C.parseBackup(JSON.stringify(C.backup(st,C.fresh())));assert.equal(b.saves[G.KEY],st.getItem(G.KEY));
  const old=C.backup(memory(),C.fresh());delete old.saves[G.KEY];delete old.saves['kygo-play-v1'];assert.equal(C.parseBackup(JSON.stringify(old)).saves[G.KEY],null);
  const bad=C.backup(memory(),C.fresh());bad.saves[G.KEY]=JSON.stringify({...s,groom:{normal:{stars:9,time:1,assisted:false}}});assert.throws(()=>C.parseBackup(JSON.stringify(bad)));
  assert.equal(C.switchProfile(st,'two'),true);assert.equal(st.getItem(G.KEY),null);C.switchProfile(st,'one');assert.equal(G.load(st).groom.easy.stars,3);
  const p=C.fresh();assert.equal(C.record(p,{game:'world',id:'salon:vet:checkup',score:100,time:1}),true);assert.equal(C.record(p,{game:'world',id:'salon:vet:checkup',score:80,time:1}),false);
});

test('daily challenge: one seed per Bucharest day, best result kept, old days replaced',()=>{
  assert.equal(G.day(new Date('2026-12-09T22:30:00Z')),'2026-12-10');assert.equal(G.daySeed('2026-12-09'),G.daySeed('2026-12-09'));assert.notEqual(G.daySeed('2026-12-09'),G.daySeed('2026-12-10'));
  const s=G.fresh();let r=G.recordDaily(s,'2026-12-09',2,50000,false);assert.equal(r.first,true);assert.deepEqual(r.unlocked,['bandana']);assert.equal(s.dailyDays,1);
  G.recordDaily(s,'2026-12-09',1,10000,false);assert.equal(s.daily.stars,2);G.recordDaily(s,'2026-12-09',3,90000,false);assert.equal(s.daily.stars,3);assert.equal(s.dailyDays,1);
  G.recordDaily(s,'2026-12-10',1,20000,true);assert.deepEqual(s.daily,{date:'2026-12-10',stars:1,time:20000,assisted:true});assert.equal(s.dailyDays,2);
  assert.deepEqual(G.validateSave(JSON.parse(JSON.stringify(s))),s);assert.throws(()=>G.recordDaily(s,'azi',3,1,false));
  assert.throws(()=>G.validateSave({...s,daily:{date:'x',stars:3,time:1,assisted:false}}));assert.throws(()=>G.validateSave({...s,dailyDays:-1}));
});
test('old saves without daily fields and with six cases stay valid; crown is kept once earned',()=>{
  const s=G.fresh();G.recordGroom(s,'easy',3,1,false);for(const c of G.CASES.slice(0,6))G.recordVet(s,c.id,0,false);
  assert.equal(s.styles.includes('crown'),false);s.styles.push('crown');const old=JSON.parse(JSON.stringify(s));delete old.daily;delete old.dailyDays;
  assert.ok(G.validateSave(old));G.recordVet(old,'snowpaw',0,false);assert.ok(old.styles.includes('crown'));
});
test('CodePen file is generated from the current sources and has no local references',()=>{
  const {execFileSync}=require('node:child_process'),path=require('node:path'),fs=require('node:fs');
  execFileSync(process.execPath,[path.join(__dirname,'..','build-pen.mjs'),'--check']);
  const pen=fs.readFileSync(path.join(__dirname,'..','index.pen.html'),'utf8');
  for(const x of ['src="game.js','src="app.js','href="style.css','src="../'])assert.equal(pen.includes(x),false,x);
  assert.ok(pen.includes('window.KYGO_SALON_SPRITE'));assert.ok(pen.includes('Laura Andreea'));
});
