const {test}=require('node:test');
const assert=require('node:assert/strict');
const C=require('../core.js');
const S=require('../story.js');
const win=(s,game,id,date='2026-12-05T10:00:00.000Z',score=100,assisted=false)=>C.record(s,{game,id,score,time:5000,assisted},date);

test('quests move available → active → ready → claimed only with real clears',()=>{
  const s=C.fresh();
  assert.equal(S.questState(s,'luna-clouds'),'available');
  assert.equal(S.finish(s,'luna-clouds',C.claim),false);
  assert.equal(S.accept(s,'luna-clouds'),true);
  assert.equal(S.accept(s,'luna-clouds'),false);
  assert.equal(S.questState(s,'luna-clouds'),'active');
  win(s,'world','classic:story:1');win(s,'world','classic:story:1');win(s,'world','classic:story:2');
  assert.equal(S.questState(s,'luna-clouds'),'active','replays of one stage do not count twice');
  win(s,'world','classic:story:3');
  assert.equal(S.questState(s,'luna-clouds'),'ready');
  const coins=s.coins;
  assert.equal(S.finish(s,'luna-clouds',C.claim),true);
  assert.equal(S.finish(s,'luna-clouds',C.claim),false);
  assert.equal(s.coins,coins+40);
  assert.equal(S.questState(s,'luna-clouds'),'claimed');
  assert.doesNotThrow(()=>C.validate(s));
});

test('unknown quests are refused and passport validation rejects bad quest data',()=>{
  const s=C.fresh();assert.equal(S.accept(s,'nope'),false);
  s.quests=['luna-clouds','luna-clouds'];assert.throws(()=>C.validate(s));
  s.quests=['<script>'];assert.throws(()=>C.validate(s));
});

test('dialogue advances manually and clamps at both ends in both languages',()=>{
  const lines=S.QUESTS[0].intro;
  const a=S.dialogue(lines,0,'ro');assert.equal(a.first,true);assert.equal(a.last,false);assert.equal(a.speaker,'luna');assert.match(a.name,/Luna/);
  const b=S.dialogue(lines,99,'en');assert.equal(b.index,lines.length-1);assert.equal(b.last,true);assert.ok(b.text.length>10);
  assert.equal(S.dialogue(lines,-5,'en').index,0);
  for(const q of S.QUESTS)for(const l of [...q.intro,...q.done]){assert.ok(S.CHARACTERS[l[0]],'speaker exists');assert.ok(l[1]&&l[2],'RO and EN text');}
});

test('album unlocks from visits, wins and quests, never from nothing',()=>{
  const s=C.fresh();
  const before=S.album(s).filter(a=>a.unlocked).map(a=>a.id);
  assert.deepEqual(before,['kygo']);
  s.visits=['trail'];win(s,'world','classic:story:1');
  const now=new Set(S.album(s).filter(a=>a.unlocked).map(a=>a.id));
  assert.ok(now.has('ofelia')&&now.has('map'));assert.ok(!now.has('compass')&&!now.has('bone'));
  assert.equal(new Set(S.ALBUM.map(a=>a.id)).size,S.ALBUM.length);
});

test('recap reflects only real progress',()=>{
  const s=C.fresh();assert.equal(S.recap(s,'ro').length,1);
  win(s,'archipelago','level:a:1');
  const r=S.recap(s,'en').join(' ');
  assert.match(r,/compass/);assert.doesNotMatch(r,/cloud islands, Kygo found/);assert.match(r,/not yet explored/);
  win(s,'world','x');win(s,'trail','manor');assert.match(S.recap(s,'en').join(' '),/All three worlds/);
});

test('birthday window is configurable, validated and awards cake once while active',()=>{
  const s=C.fresh();
  assert.deepEqual([S.eventWindow('birthday','2026-11-12',s).from,S.eventWindow('birthday','2026-11-12',s).to],['2026-11-09','2026-11-15']);
  s.birthday='02-30';assert.throws(()=>C.validate(s));
  s.birthday='12-05';C.validate(s);
  let st=S.eventStatus('birthday',s,'2026-12-05');assert.equal(st.active,true);assert.equal(st.ok,false);
  win(s,'world','classic:story:1','2026-12-04T10:00:00.000Z');
  assert.equal(S.eventStatus('birthday',s,'2026-12-05').ok,false,'one adventure is not enough');
  win(s,'trail','manor','2026-12-05T10:00:00.000Z');
  assert.equal(S.claimEvent(s,'birthday','2026-12-05',C.claim),true);
  assert.equal(S.claimEvent(s,'birthday','2026-12-05',C.claim),false);
  assert.ok(s.inventory.includes('cake'));
  assert.ok(S.album(s).find(a=>a.id==='cake').unlocked);
  st=S.eventStatus('birthday',s,'2026-12-20');assert.equal(st.active,false);assert.equal(st.next,'2027-12-02');
});

test('summer festival needs five wins inside the window; outside wins do not count',()=>{
  const s=C.fresh();
  for(let i=0;i<5;i++)win(s,'world','w'+i,'2026-05-01T10:00:00.000Z');
  assert.equal(S.eventStatus('summer',s,'2026-07-01').ok,false);
  for(let i=0;i<5;i++)win(s,'archipelago','a'+i,'2026-07-0'+(i+1)+'T10:00:00.000Z');
  assert.equal(S.eventStatus('summer',s,'2026-07-10').ok,true);
  assert.equal(S.claimEvent(s,'summer','2026-09-10',C.claim),false,'cannot claim after the window');
  assert.equal(S.claimEvent(s,'summer','2026-07-10',C.claim),true);assert.ok(s.inventory.includes('sunhat'));
});

test('leaderboards keep best per stage, separate assisted runs and skip migrated history',()=>{
  const s=C.fresh();
  win(s,'world','a',undefined,100,false);win(s,'world','a',undefined,300,false);win(s,'world','b',undefined,500,true);
  C.record(s,{game:'world',id:'old',score:0,time:0,assisted:true},'2000-01-01T00:00:00.000Z');
  const std=S.board(s.records,{assisted:false}),asst=S.board(s.records,{assisted:true});
  assert.deepEqual(std.map(r=>[r.id,r.score]),[['a',300]]);
  assert.deepEqual(asst.map(r=>r.id),['b']);
  win(s,'world','christmas:story:2','2026-12-03T10:00:00.000Z',700);
  assert.deepEqual(S.seasonalBoard('christmas',s,'2026-12-05').map(r=>r.id),['christmas:story:2']);
});

test('training counts repetitions toward a configurable goal and builds real deep links',()=>{
  const s=C.fresh();for(let i=0;i<3;i++)win(s,'world','park:dig:2');win(s,'trail','arena');
  const t=S.training(s,3);assert.equal(t.find(e=>e.id==='park:dig:2').done,true);assert.equal(t.find(e=>e.id==='arena').done,false);
  assert.equal(S.training(s,99)[0].goal,10);
  assert.deepEqual(S.stageLink('world','park:dig:2'),{path:'kygo-world/joaca/',params:{mode:'dig',level:'2'}});
  assert.deepEqual(S.stageLink('world','park:cup:forest:2').params,{mode:'cup'});
  assert.deepEqual(S.stageLink('world','halloween:story:4').params,{edition:'halloween'});
  assert.deepEqual(S.stageLink('trail','arena').params,{region:'arena'});
  s.trainGoal=11;assert.throws(()=>C.validate(s));s.trainGoal=4;C.validate(s);
});

test('new passport fields survive backup round trip',()=>{
  const m=new Map(),st={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,String(v)),removeItem:k=>m.delete(k)};
  const s=C.fresh();S.accept(s,'pip-maps');s.birthday='06-01';s.trainGoal=5;C.save(st,s);
  const b=C.parseBackup(JSON.stringify(C.backup(st,C.load(st))));C.restore(st,b);
  const r=C.load(st);assert.deepEqual(r.quests,['pip-maps']);assert.equal(r.birthday,'06-01');assert.equal(r.trainGoal,5);
});
