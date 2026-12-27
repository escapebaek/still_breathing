// node sim.js : 규칙 검증 + 자동 전투 밸런스 확인
require('./engine.js'); const E = globalThis.Engine, assert = require('assert');
const calmDay=g=>{g.battle.event.at=1e9;return g.battle}; // 이벤트가 끼어들지 않는 시험용 전투
{ const u=(id,s)=>({id,side:'hero',hp:1,spd:s,wait:1000/s,buffs:[]}); const p=E.preview({units:[u('a',50),u('b',100)]},9);
  assert.equal(p.filter(x=>x=='b').length,6); console.log('속도 50 vs 100:',p.join(' ')); }
{ // 가챠 3종: 비용, 확정, 중복 강화, 환급, 예전 저장 이어받기
  const g=E.newGame(),lo=()=>0;assert.deepEqual(E.mercs(g),['war','rog','mag','cle']);assert.equal(new Set(E.mercs(g).map(h=>g.heroes[h].name)).size,4);
  g.gold=199;assert.equal(E.pullHero(g),null);g.gold=2000;const r=[];for(let i=0;i<10;i++)r.push(E.pullHero(g,lo));
  assert.equal(r.filter(x=>x.isNew).length,1);assert(r[9].isNew);assert.equal(g.gold,0);assert.equal(E.mercs(g).length,14);
  assert.equal(new Set(r.map(x=>x.id)).size,10);assert(r.slice(0,9).every(x=>x.job==='war'&&g.heroes[x.id].name===x.name));                                   // 같은 직업도 저마다 다른 사람
  assert.equal(new Set(E.mercs(g).map(h=>g.heroes[h].name)).size,14);
  g.gold=1e5;while(E.pullHero(g));assert.equal(E.mercs(g).length,E.CAP);assert(g.gold>0);assert.equal(E.recruit(g,'war'),null);
  { // 은퇴: 출전 중이면 안 되고, 강화를 물려주고, 아이디를 다시 쓰지 않는다
    const w=r[0].id,x=r[1].id,G=g.gold;assert.equal(E.retire(g,'war',w),null);assert.equal(E.retire(g,w),null);assert.equal(E.retire(g,w,'rog'),null);
    g.heroes[w].eq={};g.inv.war1=1;E.equip(g,w,'war1');assert(E.retire(g,w,'war'));assert.equal(g.heroes.war.lv,2);assert(!g.heroes[w]);assert.equal(E.wearer(g,'war1'),undefined);
    g.heroes[x].lv=4;E.retire(g,x,'war');assert.equal(g.heroes.war.lv,5);assert.equal(E.stats(g,'war').hp,Math.round(130*1.2));assert.equal(E.retire(g,r[2].id,'war'),null);                    // 최대 +4
    const one=E.newGame();one.heroes.war.lv=5;const y=E.recruit(one,'war'),z=E.recruit(one,'war');one.gold=0;E.place(one,z,1);assert.deepEqual(one.party,['war',z,'mag','cle']);
    assert.equal(E.retire(one,y,'war'),null);E.retire(one,y,z);assert.equal(one.heroes[z].lv,2);assert(E.retire(one,'rog'));assert.equal(one.gold,80);assert.equal(E.recruit(one,'war'),'m3');
    E.startBattle(one,0);E.place(one,'m3',1);assert.equal(E.retire(one,z,'m3'),null);assert(E.byId(one.battle,z).job==='war');E.sync(one);assert(one.battle);assert.equal(g.gold,G); }
  const skl=E.newGame();E.recruit(skl,'war');skl.heroes.cgone1={job:'cgone1',lv:1,eq:{},sk:{A:0,B:0},cnt:{}};delete skl.heroes.cle;delete skl.heroes.mag;E.recruit(skl,'ber');
  Object.assign(g,skl);g.gold=99999;const s=[];for(let x;x=E.pullSkill(g);)s.push(x);assert.equal(s.length,40);assert.equal(s.filter(x=>x.isNew).length,8);
  for(const h of E.mercs(g))assert.deepEqual(g.heroes[h].sk,{A:5,B:5});assert.deepEqual(g.heroes.cgone1.sk,{A:0,B:0});                       // 보유한 용병의 스킬만, 모두 최대가 되면 끝
  let run=0,left=8;for(const x of s){run=x.isNew?0:run+1;left-=x.isNew;assert(!left||run<3)}                                                    // 봉인된 스킬은 3회 안에 확정
  { const o=E.newGame();delete o.pity.skill;o.gold=150;E.sync(o);assert.equal(o.pity.skill,0);const x=E.pullSkill(o);assert(x.isNew&&o.gold===0);assert.equal(E.pullSkill(o),null); }  // 예전 저장, 첫 뽑기 해금, 골드 부족
  { let n=0;for(let i=0;i<4000;i++){const o=E.newGame();for(let k=0;k<6;k++)E.recruit(o,'war');o.gold=150;n+=o.party.includes(E.pullSkill(o).hero)}assert(Math.abs(n/40-70)<4);          // 출전 중인 4명이 70%
    const o=E.newGame(),x=E.recruit(o,'ber');for(const h of o.party)o.heroes[h].sk={A:5,B:5};o.gold=150;assert.equal(E.pullSkill(o).hero,x); }                                                     // 4명이 모두 최대면 나머지에서
  g.gold=1000;const q=[];for(let i=0;i<10;i++)q.push(E.pullGear(g,lo));assert.equal(q[9].rare,3);
  let n={1:0,2:0,3:0};g.gold=1e9;for(let i=0;i<40000;i++){g.pity.gear=0;n[E.pullGear(g).rare]++}for(const k in n)assert(Math.abs(n[k]/400-E.GACHA.gear.rate[k])<1.5);
  { // 예전 저장: 직업마다 한 명. 스킬, 장비, 강화, 진행 중인 전투가 그대로 이어지고 이름만 새로 받는다
    const row=(o={})=>({eq:{},sk:{A:0,B:0},cnt:{atk:0,def:0,kill:0,dmg:0},...o}),old=()=>({v:1,gold:7,cleared:2,inv:{arm1:3},battle:null,party:['arc','rog','mag','cle'],heroes:{war:row({eq:{a:'arm1'}}),rog:row(),mag:row(),cle:row(),arc:row({sk:{A:3,B:0}}),ber:row(),cabc999:row()}});
    const a=old();a.own={war:3,rog:1,mag:1,cle:1,arc:2,cabc999:1};a.pity={hero:4,gear:1,skill:2};E.startBattle(E.sync(a),1);a.battle.units.forEach(u=>{delete u.job});const n=a.heroes.arc.name;assert(n&&!a.own);
    E.sync(a);assert.deepEqual(E.mercs(a),['war','rog','mag','cle','arc']);assert(a.battle&&E.byId(a.battle,'arc').job==='arc');assert.equal(a.heroes.arc.name,n);
    assert.deepEqual([a.heroes.war.lv,a.heroes.arc.lv,a.heroes.arc.sk.A,a.pity.hero,E.wearer(a,'arm1')],[3,2,3,4,'war']);assert.deepEqual(a.party,['arc','rog','mag','cle']);assert.equal(a.heroes.cabc999.job,'cabc999');
    const t=JSON.stringify(a);assert.equal(JSON.stringify(E.sync(JSON.parse(t))),t);                                                                      // 여러 번 맞춰도 같다
    const b=E.sync(old());assert.deepEqual(E.mercs(b),['war','rog','mag','cle','arc']);assert.equal(b.heroes.war.lv,1); }
  console.log('가챠 3종 통과'); }
{ const g=E.newGame(); E.startBattle(g,0); g.battle.cur='war'; assert.equal(E.act(g,{k:'A'}),null); g.battle.cur='war'; assert(E.act(g,{k:'atk'})); }
{ // 방어막: 아군에게 부여, 흡수, 시전자 차례에 소멸, 기본 행동은 숨을 회복
  const g=E.newGame();E.startBattle(g,0);const b=calmDay(g),w=E.byId(b,'war'),m=E.byId(b,'mag'),mp=w.mp=26;
  b.units.forEach(u=>u.row='front');b.cur='war';assert(E.act(g,{k:'def',target:'mag'}));assert.equal(E.shieldOf(m),24);assert.equal(E.shieldOf(w),0);assert(w.mp>mp);
  const f=E.byId(b,'e0');f.intent={k:'hit',mult:1,target:'mag'};b.cur='e0';E.act(g,null,()=>0.5);assert.equal(m.hp,m.max);assert(E.shieldOf(m)<24);
  {const s=E.shieldLeft(m);assert.equal(s,E.SHIELD_TURNS-1);m.shields=[{n:9,t:2}];b.cur='cle';E.act(g,{k:'atk',target:'e1'});assert.equal(E.shieldLeft(m),1);b.cur='cle';E.act(g,{k:'atk',target:'e1'});assert.equal(E.shieldOf(m),0);}b.units.forEach(u=>u.wait=9);w.wait=0;E.next(g);
  const e2=E.byId(b,'e2'),h=e2.hp;E.act(g,{k:'atk',target:'e2'});assert(e2.hp<h);console.log('방어막·대상 지정 통과'); }
{ // 전열이 살아 있으면 후열을 못 때린다 (양쪽 모두), 전체 공격은 예외
  const g=E.newGame();E.startBattle(g,0);const b=calmDay(g),U=id=>E.byId(b,id);g.heroes.mag.sk.A=1;
  b.cur='war';E.act(g,{k:'atk',target:'e2'});assert.equal(U('e2').hp,U('e2').max);
  b.cur='mag';E.act(g,{k:'A'});assert(U('e2').hp<U('e2').max);
  U('e0').hp=U('e1').hp=0;let h=U('e2').hp;b.cur='war';E.act(g,{k:'atk',target:'e2'});assert(U('e2').hp<h);
  for(let i=0;i<50;i++){U('war').hp=U('rog').hp=80;b.cur='e2';E.act(g,null);assert(['war','rog'].includes(U('e2').intent.target))}
  assert.equal(U('mag').hp,U('mag').max);U('rog').hp=0;U('war').hp=1;U('war').shields=[];b.cur='e2';E.act(g,null);
  assert(['mag','cle'].includes(U('e2').intent.target));console.log('전열·후열 통과'); }
{ // 적 성향
  const run=(st,id,prep)=>{const g=E.newGame();E.startBattle(g,st);const b=calmDay(g),U=x=>E.byId(b,x);b.units.forEach(u=>{u.hp=u.max=9999});prep?.(U);const seen=[];
    for(let i=0;i<40;i++){b.cur=id;E.act(g,null);U(id).turns%=6;seen.push(U(id).intent)}return seen};
  assert(run(1,'e0').every(i=>['mag','cle'].includes(i.target)));                                   // 박쥐: 후열
  assert(run(3,'e0',U=>U('rog').hp=9000).every(i=>i.target==='rog'));                              // 고블린: 최저 체력
  const s=run(4,'e0');assert(s.some(i=>i.k==='guard')&&s.some(i=>i.k==='hit')&&s.filter(i=>i.k==='guard').every(i=>i.target!=='e0'));
  assert(run(1,'e0',U=>U('war').taunt=true).every(i=>i.target==='war'));                            // 도발 우선
  const g=E.newGame();E.startBattle(g,4);const b=calmDay(g);E.byId(b,'e0').intent={k:'guard',target:'e1'};E.byId(b,'e1').hp=1;E.byId(b,'e1').row='front';
  b.cur='war';E.act(g,{k:'atk',target:'e1'});assert.notEqual(E.byId(b,'e0').intent.target,'e1');console.log('적 성향 통과'); }
{ // 운영자 캐릭터: 검사, 편성, 전투, 삭제
  const ok={id:'cabc123',name:'궁수<b>',hp:9999,mp:50,atk:28,def:6,spd:95,w:'rog',A:'stab',B:'heal',An:'저격',img:'sprite:goblin'};
  const h=E.cleanHero(ok);assert.equal(h.name,'궁수b');assert.equal(h.hp,250);
  for(const bad of [{id:'war'},{img:'javascript:x'},{img:'data:image/png;base64,"onerror='},{A:'constructor'},{A:'heal'},{name:''}])assert.equal(E.cleanHero({...ok,...bad}),null);
  { const P='data:image/png;base64,AAAA',m=E.cleanHero({...ok,sheet:P,rows:'11010',fxA:P,fxB:'data:image/png;base64,x);}'});assert(m.sheet===P&&m.rows==='11010'&&m.fxA===P&&!('fxB' in m));                             // 모션과 효과도 검사
    for(const bad of [{rows:'01111'},{rows:undefined},{sheet:P+'A'.repeat(200000)}])assert(!('sheet' in E.cleanHero({...ok,sheet:P,rows:'11111',...bad}))); }
  { const g=E.newGame(),a=E.stats(g,'war');g.inv.war2=2;E.equip(g,'war','war2');assert.deepStrictEqual(E.stats(g,'war',true),a);assert(E.stats(g,'war').atk>a.atk); }   // 장비 뺀 능력치
  const g=E.newGame();E.HEROES.cabc123=h;E.sync(g);E.place(g,'cabc123',2);assert(!g.party.includes('cabc123'));const c=E.recruit(g,'cabc123');E.place(g,c,2);assert.deepEqual(g.party,['war','rog',c,'cle']);E.place(g,c,0);assert.deepEqual(g.party,[c,'rog','war','cle']);
  g.inv.rog1=1;E.equip(g,c,'rog1');assert.equal(E.wearer(g,'rog1'),c);g.heroes[c].sk={A:1,B:1};
  fight(g,1);assert.equal(E.byId(g.battle,'war').row,'back');delete E.HEROES.cabc123;E.sync(g);assert.deepEqual(g.party,['mag','rog','war','cle']);assert.equal(g.battle,null);assert.equal(E.wearer(g,'rog1'),undefined);
  console.log('운영자 캐릭터 통과'); }
{ // 숨과 이벤트
  const mk=(st=0)=>{const g=E.newGame();E.startBattle(g,st);const b=calmDay(g);return{g,b,u:id=>E.byId(b,id)}};
  let {g,b,u}=mk();const w=u('war');assert.equal(w.mp,w.maxmp);
  for(const [r,s,v] of [[1,'calm',60],[.5,'pant',69],[.2,'panic',78],[0,'choke',60]]){w.mp=w.maxmp*r;assert.equal(E.breathOf(w),s);assert.equal(Math.round(E.spd(w)),v)}
  // 질식: 효과가 나오고, 고른 행동은 못 하고, 숨 40% 회복
  const choke=(id,prep,rnd=()=>.5)=>{const x=mk();prep?.(x);x.u(id).mp=0;x.b.cur=id;x.r=E.act(x.g,{k:'atk',target:'e0'},rnd);assert.equal(x.u(id).mp,Math.round(x.u(id).maxmp*.4));assert.equal(x.r.choke,E.HEROES[id].choke);return x};
  const hurtBy=x=>x.b.units.filter(v=>v.hp<v.max).map(v=>v.id).join();
  assert.equal(hurtBy(choke('war',null,()=>0)),'rog');assert.equal(hurtBy(choke('war',null,()=>.99)),'e2');assert.equal(choke('war',null,()=>0).g.heroes.war.cnt.dmg,0); // 격분: 아군도 적도 맞고, 아군 피해는 해금에 안 쌓인다
  { const x=choke('rog',({b})=>b.units.filter(v=>v.side==='foe').forEach(f=>f.intent={k:'hit',mult:1,target:'rog'}));assert(x.u('rog').hidden);                               // 숨기: 예고가 동료에게 옮겨 간다
    assert(x.b.units.every(v=>v.side==='hero'||v.intent.target==='war'));x.b.units.forEach(v=>v.wait=v.id==='rog'?0:9);E.next(x.g);assert(!x.u('rog').hidden);
    const y=choke('rog',({u})=>['war','mag','cle'].forEach(i=>u(i).hp=0));y.b.cur='e0';E.act(y.g,null);assert(y.u('rog').hp<y.u('rog').max); }                                   // 혼자 남으면 숨어도 맞는다
  assert.equal(hurtBy(choke('mag')),'war,rog,cle,e0,e1,e2');                                                                                                                  // 폭주
  { const x=choke('cle',({u})=>u('mag').mp=0);assert.equal(x.u('mag').mp,18);assert.equal(x.u('cle').hp,x.u('cle').max-Math.round(x.u('cle').max*.15));                      // 기도
    assert.equal(choke('cle',({u})=>u('cle').hp=1).u('cle').hp,1); }
  for(const h in E.HEROES)assert(E.CHOKE[E.HEROES[h].choke]);
  { const r={id:'cabc123',name:'시험',img:'sprite:war',w:'mag',A:'stab',B:'heal'};for(const [c,v] of [[undefined,'burst'],['constructor','burst'],['pray','pray']])assert.equal(E.cleanHero({...r,choke:c}).choke,v); }                    // 운영자 캐릭터
  b.event.at=99;
  w.mp=8;b.cur='war';E.act(g,{k:'atk',target:'e0'},()=>.99);assert(u('e1').hp<u('e1').max);                                    // 공황: 무작위 대상
  const fire=(k,prep,st)=>{const x=mk(st);prep?.(x.u);x.b.event={k,at:1};x.b.cur='rog';const r=E.act(x.g,{k:'def',target:'rog'});assert.equal(r.event,k);assert.equal(x.b.event.at,11);x.r=r;return x};
  const evd=x=>x.r.evs.filter(e=>e.t==='dmg');
  let x=fire('whisper');assert.equal(x.u('rog').mp,40);assert.equal(x.u('war').mp,22);assert.equal(x.r.before.units.find(v=>v.id==='war').mp,40);   // 방어막이 있으면 버틴다. before는 이벤트 직전 상태
  x=fire('face');assert.equal(x.u('mag').mp,45);x=fire('face',u=>u('war').hp=0);assert.equal(x.u('mag').mp,36);
  x=fire('air',u=>u('war').mp=20);assert.equal(x.u('war').mp,36);assert.equal(x.u('mag').mp,60);
  x=fire('warm',u=>{u('mag').hp=10;u('war').hp=100});assert.equal(x.u('mag').hp,46);assert.equal(x.u('war').hp,100);
  x=fire('warm',u=>{u('mag').hp=0;u('mag').mp=0;u('mag').wait=-99;u('war').hp=1});assert.equal(x.u('mag').hp,22);assert.equal(x.u('mag').mp,24);assert(x.u('mag').wait>0);assert.equal(x.u('war').hp,1);   // 기적: 쓰러진 동료가 먼저
  for(let i=0;i<30;i++){x=fire('rock',u=>['war','mag','cle'].forEach(h=>u(h).hp=2));const d=evd(x);assert.equal(d.length,1);assert(['war','rog','mag','cle'].includes(d[0].id));assert(x.u(d[0].id).hp>0)}      // 낙석은 죽이지 않는다
  x=fire('lucky',u=>{u('e0').hp=1;u('e1').hp=u('e2').hp=0});assert(x.b.over.win);x=fire('lucky',null,2);assert.equal(evd(x)[0].n,Math.round(x.u('e0').max*.12));
  { // 12면 주사위: 9 이상이면 긍정. 살아 있는 유닛의 luck이 눈을 바꾼다. 같은 이벤트가 연달아 나오지 않는다
    const y=mk();assert(!y.b.event.k);assert.equal(E.luck(y.b),1);assert.equal(E.need(y.b),8);y.u('cle').hp=0;assert.equal(E.need(y.b),9);
    let n=0,p=null;for(let i=0;i<6000;i++){const r=E.rollEvent(y.b,Math.random);assert(r.k!==p&&r.die>=1&&r.die<=12&&!!E.EVENTS[r.k].good===(r.die>=9));p=y.b.lastEv=r.k;n+=r.die>=9?1:0}assert(Math.abs(n/60-33.3)<3);
    assert.equal(E.need(mk(4).b),10);assert.equal(E.need(mk(5).b),10);E.FOES.slime.luck=-9;assert.equal(E.need(y.b),12);E.FOES.slime.luck=9;assert.equal(E.need(y.b),2);delete E.FOES.slime.luck; }
  { const y=mk(),d=()=>E.damage(y.u('e0'),y.u('war')),n=d();y.b.event={k:'candle',at:1};y.b.cur='rog';E.act(y.g,{k:'def'});assert.equal(y.b.dark,10);assert(Math.abs(d()/n-1.2)<1e-9);                                  // 촛불: 적 공격 +20%
    for(let i=0;i<10;i++){y.b.event.at=99;y.b.cur='rog';E.act(y.g,{k:'def'})}assert.equal(y.b.dark,0);assert(Math.abs(d()/n-1)<1e-9); }
  console.log('숨과 이벤트 통과'); }
{ // 방어만 해도 전투는 반드시 끝난다
  const g=E.newGame();E.startBattle(g,2);let c=0;while(!g.battle.over&&c++<1000){const u=E.next(g);E.act(g,{k:'def',target:g.battle.units.find(x=>x.side==='foe').intent?.target})}assert(g.battle.over);console.log('방어만 반복:',c,'행동 뒤 종료'); }
// ---- 원정 ---- 자동 전투로 싸우고 보상은 정해 둔 순서로 고른다
const avg=r=>r.party.reduce((n,h)=>n+r.st[h].hp,0)/4,BEST=['atk','spd','hp','heal','def','shield','air','slow'];
function trip(g){const r=E.startRun(g);let c=0;while(r.phase!=='end'){assert(c++<200);
 if(r.phase==='path'){const k=E.ROAD[r.n-1].kinds;E.enter(g,k[1]&&avg(r)<(r.n===3?.65:.75)?k[1]:k[0])}
 else if(r.phase==='fight'){let i=0;while(!g.battle.over&&i++<1500){const u=E.next(g);E.act(g,u.side==='hero'?E.auto(g):null)}assert(g.battle.over);g.battle=null}
 else if(r.phase==='loot')E.takeLoot(g,BEST.find(k=>r.offer.includes(k)));
 else if(r.phase==='camp')E.camp(g,avg(r)<.75?'rest':'loot');else E.search(g,true)}
 return r}
function squad(sk,gr){const g=E.newGame();for(const h of g.party){g.heroes[h].sk={A:sk,B:sk};if(gr)for(const i of [E.HEROES[h].w+gr,'arm'+gr,'tri'+gr]){g.inv[i]=1;g.heroes[h].eq[E.ITEMS[i].slot]=i}}return g}
{ const lose=(g)=>{g.battle.units.forEach(u=>{if(u.side==='hero')u.hp=u.id==='war'?1:0});g.battle.units.filter(u=>u.side==='foe').forEach(u=>u.intent={k:'hit',mult:99,target:'war'});g.battle.cur='e0';E.act(g,null)};
  const beat=(g)=>{g.battle.units.filter(u=>u.side==='foe').forEach((u,i)=>{u.hp=i?0:1;u.row='front';u.shields=[]});g.battle.cur='rog';E.act(g,{k:'atk',target:'e0'})};
  let g=E.newGame(),r=E.startRun(g);assert.equal(r.n,1);assert.equal(r.phase,'path');assert.equal(E.startRun(g),null);
  assert.equal(r.party.flatMap(h=>Object.values(r.sk[h])).filter(Boolean).length,1);assert(E.mercs(g).every(h=>!g.heroes[h].sk.A&&!g.heroes[h].sk.B));   // 깨달음은 원래 스킬을 바꾸지 않는다
  assert.equal(E.enter(g,'boss'),null);r.st.war={hp:.5,mp:.5};r.st.mag.hp=.4;r.bag={hp:1,shield:2};E.enter(g,'fight');const W=E.byId(g.battle,'war');
  assert.equal(W.max,Math.round(130*1.15));assert.equal(W.hp,Math.round(W.max*.5));assert.equal(W.mp,20);assert.equal(E.shieldOf(W),24);                    // 상처와 숨이 이어지고 전리품이 적용된다
  g=E.sync(JSON.parse(JSON.stringify(g)));r=g.run;assert(g.battle.run&&r.phase==='fight');                                                                      // 저장했다 불러와도 이어진다
  g.heroes.rog.cnt.atk=50;E.byId(g.battle,'cle').hp=0;const G=g.gold;beat(g);assert(g.battle.over.win);assert.equal(r.phase,'loot');assert.equal(g.gold,G);assert.equal(r.gold,130);
  assert(!g.heroes.rog.sk.A);assert.equal(r.st.cle.hp,E.RUN.up);assert(Math.abs(r.st.war.hp-(W.hp/W.max+.12))<.01);assert.equal(new Set(r.offer).size,3);g.battle=null;   // 골드와 해금은 돌아온 뒤에
  assert.equal(E.takeLoot(g,'none'),null);E.takeLoot(g,r.offer[0]);assert.equal(r.n,2);assert.equal(E.retire(g,'war'),null);
  r.gold=501;E.enter(g,'fight');lose(g);assert(!g.battle.over.win);assert.equal(r.end.how,'lost');assert.equal(g.gold,G+251);assert.equal(g.heroes.rog.sk.A,1);assert.equal(r.end.open.length,1);assert.deepEqual(g.runs,{n:1,won:0,best:1});
  assert.deepEqual(E.endRun(g,'home'),[]);assert.equal(g.gold,G+251);                                                                                               // 두 번 받지 않는다
  g=E.newGame();r=E.startRun(g);r.gold=300;E.endRun(g,'home');assert.equal(g.gold,800);
  g=E.newGame();r=E.startRun(g);r.n=6;for(const h of r.party)r.st[h]={hp:.3,mp:.1};E.enter(g,'camp');E.camp(g,'rest');assert.equal(r.n,7);assert(Math.abs(r.st.war.hp-.7)<1e-9);assert.equal(r.st.war.mp,1);
  r.n=8;r.phase='path';E.enter(g,'event');r.st.war.hp=.05;E.search(g,true,()=>.8);assert.equal(r.st.war.hp,.05);assert.equal(r.n,9);                               // 덫으로 죽지 않고, 회복되지도 않는다
  for(const how of [.1,.5,.99]){r.n=8;r.phase='path';E.enter(g,'event');E.search(g,true,()=>how);assert.equal(r.phase,how===.1?'loot':'path')}
  r.n=10;r.phase='path';r.foes=['dragon'];r.gold=0;E.enter(g,'boss');beat(g);assert.equal(r.end.how,'won');assert.equal(r.end.gold,1000);assert.deepEqual([g.runs.won,g.runs.best],[1,10]);
  delete g.heroes.war;E.sync(g);assert.equal(g.run,null);assert.equal(g.battle,null);
  for(const k in E.BOONS){const y=E.newGame(),q=E.startRun(y);q.bag={[k]:2};E.enter(y,'fight');assert(y.battle.units.every(u=>Number.isFinite(u.wait)&&u.hp>0))}
  console.log('원정 규칙 통과'); }
function fight(g,n){E.startBattle(g,n);let c=0;while(!g.battle.over&&c++<1000){const u=E.next(g);E.act(g,u.side==='hero'?E.auto(g):null)}assert(g.battle.over);return g.battle}
const by=(g,j)=>E.mercs(g).filter(h=>g.heroes[h].job===j).sort((a,b)=>g.party.includes(b)-g.party.includes(a)||g.heroes[b].lv-g.heroes[a].lv)[0];   // 그 직업의 대표
function gear(g){const G=E.GACHA;let k=0;
 for(;;){const need=g.party.filter(h=>!g.heroes[h].sk.A||!g.heroes[h].sk.B),m=k++%3;
  // 같은 직업은 가장 강한 한 명에게 모두 물려준다
  for(const h of E.mercs(g))if(g.heroes[h]&&!E.busyMerc(g,h)&&E.mercs(g).some(x=>x!==h&&g.heroes[x].job===g.heroes[h].job)){const L=E.heirs(g,h);E.retire(g,h,L.includes(by(g,g.heroes[h].job))?by(g,g.heroes[h].job):L[0])}
  if(m===0&&need.length){if(!E.pullSkill(g))break}else if(m===1&&g.cleared>1){if(!E.pullHero(g))break}else if(!E.pullGear(g))break}
 const pow=j=>E.HEROES[j].rare+g.heroes[by(g,j)].lv*.3,front=['ber','lan','war'].filter(j=>by(g,j)).sort((a,b)=>pow(b)-pow(a)).slice(0,1);
 g.party=[front[0],['ber','lan','war','rog'].find(j=>by(g,j)&&j!==front[0]&&j!=='war')||'rog',by(g,'hex')?'hex':'mag','cle'].map(j=>by(g,j));
 const ids=g.party;for(const h in g.heroes)g.heroes[h].eq={};
 for(const it of Object.keys(g.inv).sort((a,b)=>E.ITEMS[b].rare-E.ITEMS[a].rare)){const I=E.ITEMS[it];const h=ids.find(h=>!g.heroes[h].eq[I.slot]&&(!I.who||I.who===E.HEROES[g.heroes[h].job].w));if(h)E.equip(g,h,it)}}
const N=700,S=E.STAGES.map(()=>({w:0,t:0,a:0,f:0})),tot=[];
for(let r=0;r<N;r++){const g=E.newGame();let k=0;while(g.cleared<6&&k<80){gear(g);const s=g.cleared,b=fight(g,s);S[s].t++;S[s].w+=b.over.win;S[s].a+=b.acts;k++}tot.push(k)}
S.forEach((s,i)=>console.log(i+1,E.STAGES[i].name,'승률',(100*s.w/s.t).toFixed(0)+'%','평균 행동',(s.a/s.t).toFixed(0)));
tot.sort((a,b)=>a-b);console.log('전체 클리어까지 전투 수: 중앙값',tot[N>>1],'최대',tot[N-1]);

// 원정 성공률. 기준은 강화하지 않은 1성 4명, 1등급 장비. 목표: 스킬 없음 20%, 있음 33%
for(const [name,sk,gr,n,want] of [['스킬 없음, 1등급 장비',0,1,1500,20],['스킬 있음, 1등급 장비',1,1,1500,33],['스킬 있음, 2등급 장비',1,2,500],['스킬 있음, 장비 없음',1,0,500]]){let w=0;for(let i=0;i<n;i++)w+=trip(squad(sk,gr)).end.how==='won';const p=100*w/n;console.log('원정 성공률',name,p.toFixed(0)+'%');if(want)assert(Math.abs(p-want)<6,'원정 난이도가 목표에서 벗어났다')}

{ // ---- 자동 전투 시험판 ----
  require('./arena.js');const A=globalThis.Arena,T=[{job:'war',c:3,r:4},{job:'rog',c:5,r:5},{job:'mag',c:2,r:6},{job:'cle',c:4,r:7}];
  for(let n=0;n<A.ROUNDS.length;n++){const a=A.run(n,T),b=A.run(n,T);assert.deepEqual(a.units,b.units);assert.equal(a.t,b.t);assert(a.t<=60);}                       // 같은 배치는 같은 결과
  const s=A.start(4,T);while(!s.over){A.tick(s);const L=A.alive(s),at=new Set(L.map(u=>u.c+','+u.r));assert.equal(at.size,L.length);assert(L.every(u=>u.c>=0&&u.c<A.W&&u.r>=0&&u.r<A.H&&(u.side==='foe'||u.br>=0&&u.br<=u.maxbr)))}   // 한 칸에 한 명
  const k=(kind,near)=>{const s=A.start(0,[{job:kind,c:3,r:7},{job:'lan',c:near?4:0,r:near?7:4}]),u=s.units[0];s.units.filter(x=>x.side==='foe').forEach((x,i)=>{x.c=i;x.r=0;x.rate=.001;x.cd=99;x.step=99});u.br=.01;u.air=0;u.sk=0;const e=s.units.find(x=>x.side==='foe');u.range=9;s.units[1].step=99;A.tick(s);return{s,u,a:s.units[1]}};
  for(const j of ['mag','rog'])assert.equal(k(j,true).u.chokes,1);                                                                                       // 숨보다 비싼 스킬도 나가고, 대신 질식한다
  assert(k('mag',true).a.hp<k('mag',false).a.hp);                                                                                                                     // 폭주는 가까운 아군만 다친다
  const v=k('mag',true);v.s.units[0].stun=0;assert(A.run(1,T.map(m=>({...m,save:true}))).over);
  console.log('자동 전투 시험판 통과'); }
