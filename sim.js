// node sim.js : 규칙 검증 + 원정과 연습 전투 난이도 확인. 뒤에 run(원정만), long(대원정만, 등급과 횟수), stage(연습만), v(칸별 승률)를 붙일 수 있다
require('./season.js'); require('./engine.js'); require('./arena.js'); const A = globalThis.Arena, E = globalThis.Engine, assert = require('assert');
{ // 가챠 3종: 비용, 확정, 중복 강화, 환급, 예전 저장 이어받기
  const g=E.newGame(),lo=()=>0;assert.deepEqual(E.mercs(g),['war','rog','mag','cle']);assert.equal(new Set(E.mercs(g).map(h=>g.heroes[h].name)).size,4);
  g.gold=199;assert.equal(E.pullHero(g),null);g.gold=2000;const r=[];for(let i=0;i<10;i++)r.push(E.pullHero(g,lo));
  assert(r.every(x=>!x.isNew));assert.equal(g.gold,0);assert.equal(E.mercs(g).length,14);
  assert.equal(new Set(r.map(x=>x.id)).size,10);assert(r.every(x=>x.job==='war'&&g.heroes[x.id].name===x.name));                                   // 같은 직업도 저마다 다른 사람
  assert.equal(new Set(E.mercs(g).map(h=>g.heroes[h].name)).size,14);
  { // 등급 확률: 비어 있으면 빠지고, 채우면 정한 확률대로. 새 직업 확정은 없다
    assert.equal(Object.keys(E.HEROES).filter(k=>E.HEROES[k].title&&E.baseOf('cbase'+k)).length,35);
    assert.deepEqual(E.heroOdds(),E.GACHA.hero.rate);assert.equal(Object.values(E.GACHA.hero.rate).reduce((a,b)=>a+b),100);const n={1:0,2:0,3:0,4:0,5:0},x=E.newGame();const keep=JSON.stringify(x.heroes);x.gold=1e9;
    for(let i=0;i<60000;i++){x.heroes=JSON.parse(keep);n[E.pullHero(x).rare]++}for(const k in n)assert(Math.abs(n[k]/600-E.GACHA.hero.rate[k])<(k==='5'?.25:1),k+' '+n[k]/600); }
  g.gold=1e5;while(E.pullHero(g));assert.equal(E.mercs(g).length,E.CAP);assert(g.gold>0);assert.equal(E.recruit(g,'war'),null);
  { // 이적: 싸우거나 자리를 비우면 안 되고, 이적료를 받거나 강화를 물려주고, 아이디를 다시 쓰지 않는다
    const w=r[0].id,x=r[1].id,G=g.gold;assert.equal(E.retire(g,w,'rog'),null);assert.equal(E.retire(g,'none'),null);
    g.heroes[w].eq={};g.inv.war1=1;E.equip(g,w,'war1');assert(E.retire(g,w,'war'));assert.equal(g.heroes.war.lv,2);assert(!g.heroes[w]);assert.equal(E.wearer(g,'war1'),undefined);
    g.heroes[x].lv=4;E.retire(g,x,'war');assert.equal(g.heroes.war.lv,5);assert.equal(E.stats(g,'war').hp,Math.round(130*1.2)*E.LIFE);assert.equal(E.retire(g,r[2].id,'war'),null);assert.equal(g.gold,G);assert.equal(E.retire(g,r[2].id).gold,20);assert.equal(g.gold,G+20);
    const one=E.newGame();one.gold=0;assert.equal(E.retire(one,'rog'),null);const y=E.recruit(one,'war'),z=E.recruit(one,'val');E.place(one,z,1);E.team(one,1);E.place(one,z);E.team(one,0);one.seat=[z,null,null,null];
    assert.equal(E.retire(one,z).gold,200);assert.deepEqual([one.party,one.teams[1],one.seat[0],one.gold],[['war','mag','cle'],[],null,200]);assert(E.retire(one,y,'war'));assert.equal(E.recruit(one,'war'),'m3');
    E.startBattle(one,0);assert.equal(E.retire(one,'war'),null);assert(E.retire(one,'m3')); }
  { // R등급부터 같은 영웅은 한 명. 확률에서도 빠지고, 떠나면 다시 나온다
    const o=E.newGame(),id=E.recruit(o,'val');assert.equal(E.recruit(o,'val'),null);assert(E.recruit(o,'war'));for(const j in E.HEROES)if(E.HEROES[j].rare===5)E.recruit(o,j);assert(!E.heroOdds(o)[5]&&E.heroOdds()[5]);
    for(let i=0;i<300;i++){const q=E.newGame();q.gold=1e5;while(E.pullHero(q));const J=E.mercs(q).map(h=>q.heroes[h].job).filter(j=>E.HEROES[j].rare>1);assert.equal(new Set(J).size,J.length)}
    E.retire(o,id);assert(E.recruit(o,'val'));
    // 예전 저장 정리: 가장 많이 키운 한 명이 남고 강화와 스킬을 물려받는다. N등급은 그대로
    const u=E.newGame(),put=(n,job,o2)=>{u.heroes[n]={job,lv:1,eq:{},sk:{A:0},xp:0,name:n,...o2};return n};put('a','mar',{xp:500});put('b','mar',{sk:{A:1},eq:{t:'tri1'}});put('c','mar',{lv:2});put('d','war');put('e','tin');u.inv.tri1=1;u.party=['b','war','c','mag'];u.teams[1]=['c','a'];u.gold=0;u.train=[{id:'c',k:'basic',at:0,end:1}];
    const v=JSON.parse(JSON.stringify(u));E.startRun(v,Math.random);assert.deepEqual(E.unify(v),[]);assert(v.heroes.b);
    assert.deepEqual(E.unify(u),[{name:'a',n:3,lv:4}]);assert(u.heroes.a&&!u.heroes.b&&!u.heroes.c&&u.heroes.d&&u.heroes.e&&u.heroes.a.sk.A===1);assert.deepEqual([u.party[0],u.teams[1],u.gold,u.train,u.inv.tri1],['a',['a'],50,[],1]);assert.deepEqual(u.party,['a','war','mag']);assert.deepEqual(E.unify(u),[]); }
  { // 월급: 싸운 사람만, 자동이면 저절로, 아니면 묻는다
    const o=E.newGame(),a=E.recruit(o,'val');E.recruit(o,'war');o.gold=1000;E.place(o,a,0);E.startBattle(o,0);E.begin(o);E.settle(o,A.run(o.battle));assert.equal(o.heroes[a].wk,1);assert.equal(o.heroes.m2.wk,undefined);assert(E.PAYDAY===10&&E.owed(o,a)===0);o.battle=null;
    o.heroes[a].wk=23;o.heroes.rog.wk=10;o.heroes.rog.auto=false;o.gold=1000;let p=E.payday(o);assert.deepEqual([p,o.gold,o.heroes[a].wk],[{n:1,gold:50,ask:['rog']},950,3]);
    assert.deepEqual(E.settlePay(o,{rog:'pay'}),{gold:4,paid:1,names:[]});assert.equal(o.gold,946);assert.deepEqual(E.payday(o).ask,[]);
    o.gold=30;o.heroes[a].wk=20;o.heroes.rog.wk=10;p=E.payday(o);assert.deepEqual([p.ask,o.gold],[[a,'rog'],30]);assert.equal(E.settlePay(o,{[a]:'pay',rog:'pay'}),null);assert(E.settlePay(o,{[a]:'wait',rog:'pay'}));assert.equal(o.gold,26);
    assert.deepEqual(E.payday(o).ask,[]);o.heroes[a].wk=25;assert.deepEqual(E.payday(o).ask,[a]);assert.equal(E.settlePay(o,{[a]:'wait'}),null);assert.deepEqual(E.settlePay(o,{[a]:'bye'}).names,['발레리우스']);assert(!o.heroes[a]&&o.gold===26);
    for(const h of E.mercs(o))Object.assign(o.heroes[h],{wk:10,auto:false});E.settlePay(o,Object.fromEntries(E.mercs(o).map(h=>[h,'bye'])));assert.equal(E.mercs(o).length,4);o.party=E.mercs(o);E.startRun(o,Math.random);o.heroes[E.mercs(o)[0]].wk=10;assert.deepEqual(E.payday(o),{n:0,gold:0,ask:[]}); }
  const skl=E.newGame();E.recruit(skl,'war');skl.heroes.cgone1={job:'cgone1',lv:1,eq:{},sk:{A:0},xp:0};delete skl.heroes.cle;delete skl.heroes.mag;E.recruit(skl,'ber');
  Object.assign(g,skl);g.gold=99999;const s=[];for(let x;x=E.pullSkill(g);)s.push(x);assert.equal(s.filter(x=>x.isNew).length,4);assert(s.every(x=>x.isNew?x.xp===0:x.xp===E.SCROLL));assert.equal(E.pullSkill(g),null);
  for(const h of E.mercs(g)){assert.deepEqual(g.heroes[h].sk,{A:1});assert.equal(E.level(g.heroes[h]).L,E.TOP)}assert.deepEqual(g.heroes.cgone1.sk,{A:0});                       // 보유한 용병의 스킬만, 모두 최대가 되면 끝
  let run=0,left=4;for(const x of s){run=x.isNew?0:run+1;left-=x.isNew;assert(!left||run<3)}                                                    // 봉인된 스킬은 3회 안에 확정
  { const o=E.newGame();delete o.pity.skill;o.gold=150;E.sync(o);assert.equal(o.pity.skill,0);const x=E.pullSkill(o);assert(x.isNew&&o.gold===0);assert.equal(E.pullSkill(o),null); }  // 예전 저장, 첫 뽑기 해금, 골드 부족
  { let n=0;for(let i=0;i<4000;i++){const o=E.newGame();for(let k=0;k<6;k++)E.recruit(o,'war');o.gold=150;n+=o.party.includes(E.pullSkill(o).hero)}assert(Math.abs(n/40-70)<4);          // 출전 중인 4명이 70%
    const o=E.newGame(),x=E.recruit(o,'ber');for(const h of o.party)Object.assign(o.heroes[h],{sk:{A:1},xp:1e6});o.gold=150;assert.equal(E.pullSkill(o).hero,x); }                                                     // 4명이 모두 최대면 나머지에서
  g.gold=1000;const q=[];for(let i=0;i<10;i++)q.push(E.pullGear(g,lo));assert.deepEqual([q[8].rare,q[9].rare],[1,4]);
  let n={1:0,2:0,3:0,4:0,5:0};g.gold=1e9;for(let i=0;i<40000;i++){g.pity.gear=g.pity.soft=0;n[E.pullGear(g).rare]++}for(const k in n)assert(Math.abs(n[k]/400-E.GACHA.gear.rate[k])<1.5);
  { // 예전 저장: 직업마다 한 명. 스킬, 장비, 강화, 그대로 이어지고 턴제 전투는 사라지고 이름만 새로 받는다
    const row=(o={})=>({eq:{},sk:{A:0,B:0},cnt:{atk:0,def:0,kill:0,dmg:0},...o}),old=()=>({v:1,gold:7,cleared:2,inv:{arm1:3},battle:null,party:['arc','rog','mag','cle'],heroes:{war:row({eq:{a:'arm1'}}),rog:row(),mag:row(),cle:row(),arc:row({sk:{A:3,B:0}}),ber:row(),cabc999:row()}});
    const a=old();a.own={war:3,rog:1,mag:1,cle:1,arc:2,cabc999:1};a.pity={hero:4,gear:1,skill:2};E.sync(a);a.battle={stage:1,units:[]};const n=a.heroes.arc.name;assert(n&&!a.own);
    E.sync(a);assert.deepEqual(E.mercs(a),['war','rog','mag','cle','arc']);assert.equal(a.battle,null);assert.equal(a.heroes.arc.name,n);
    assert.deepEqual([a.heroes.war.lv,a.heroes.arc.lv,a.heroes.arc.sk.A,a.heroes.arc.xp,a.pity.hero,E.wearer(a,'arm1')],[3,2,1,0,4,'war']);assert.deepEqual(a.party,['arc','rog','mag','cle']);assert.equal(a.heroes.cabc999.job,'cabc999');
    const t=JSON.stringify(a);assert.equal(JSON.stringify(E.sync(JSON.parse(t))),t);                                                                      // 여러 번 맞춰도 같다
    const b=E.sync(old());assert.deepEqual(E.mercs(b),['war','rog','mag','cle','arc']);assert.equal(b.heroes.war.lv,1); }
  { const o=E.newGame();o.heroes.war.sk={A:3,B:4};o.heroes.rog.sk={A:0,B:2};o.heroes.mag.sk={A:1,B:0};E.sync(o);assert.deepEqual(['war','rog','mag'].map(h=>o.heroes[h].sk),[{A:1},{A:1},{A:1}]);assert.deepEqual(['war','rog','mag'].map(h=>o.heroes[h].xp),[4*E.SCROLL,E.SCROLL,0]);E.sync(o);assert.equal(o.heroes.rog.xp,E.SCROLL);   // 오른 스킬 레벨은 경험치로 한 번만 돌려준다
    const p=E.newGame();p.heroes.war.sk={A:1};p.heroes.war.xp=1e6;p.heroes.mag.xp=1e6;E.startBattle(p,0);const at=h=>p.battle.heroes.find(u=>u.id===h).sk.A;assert.deepEqual([at('war'),at('mag')],[1,0]); }   // 스킬 둘을 하나로 합친다
  console.log('가챠 3종 통과'); }
// ---- 자동 전투 ----
const clone=x=>JSON.parse(JSON.stringify(x)),go=g=>{E.begin(g);const s=A.run(g.battle);E.settle(g,s);return s};
const force=(g,j)=>{const id=E.recruit(g,j);if(id)return id;const k='m'+(++g.seq);g.heroes[k]={job:j,lv:1,eq:{},sk:{A:0},xp:0,name:k};return k};   // 한 명 제한을 무시하고 넣는다 (클래스 시험용)
const U=(s,id)=>s.units.find(u=>u.id===id);
// 원하는 상황을 만든다. at: {용병: [가로, 세로]}, sk: 배운 스킬, foes: [[종류, 가로, 세로]]. 이벤트는 없다
const scene=(at,sk,foes,ev=null)=>{const g=E.newGame();for(const h in sk)g.heroes[h].sk={A:0,...sk[h]};E.startBattle(g,0);const b=g.battle;b.event={k:ev};b.heroes=b.heroes.filter(h=>at[h.id]);b.heroes.forEach(h=>[h.c,h.r]=at[h.id]);
  b.foes=foes.map(([k,c,r],i)=>({...b.foes[0],id:'e'+i,kind:k,boss:E.FOES[k].boss,c,r,hp:9999,max:9999}));return A.start(b)};
const until=(s,f,n=600)=>{while(n--&&!s.over){A.tick(s);if(f(s))return true}return false};
{ // 배치: 자리 바꾸기, 기억하기, 시작한 뒤에는 못 옮긴다
  const g=E.newGame();E.startBattle(g,0);const b=g.battle,h=id=>b.heroes.find(u=>u.id===id);
  assert.deepEqual([h('war').r,h('mag').r],[4,6]);assert(b.foes.every(f=>f.r<4)&&b.heroes.every(u=>u.r>=4));
  const p=[h('mag').c,h('mag').r],q=[h('war').c,h('war').r];assert(E.stand(g,'war',...p));assert.deepEqual([h('mag').c,h('mag').r],q);
  for(const [c,r] of [[0,3],[7,5],[-1,5],[0,8]])assert.equal(E.stand(g,'war',c,r),false);
  g.battle.go=true;assert.equal(E.stand(g,'war',0,7),false);E.settle(g,A.run(g.battle));g.battle=null;E.startBattle(g,1);assert.deepEqual([g.battle.heroes[0].c,g.battle.heroes[0].r],p);
  // 같은 배치는 같은 결과, 저장했다 불러와도 같다. 한 칸에 한 명, 판을 벗어나지 않는다
  for(let i=0;i<40;i++){const x=E.newGame();for(const m of x.party)x.heroes[m].sk={A:1};E.startBattle(x,i%6);const s=A.start(clone(x.battle));while(!s.over){A.tick(s);const L=A.alive(s);assert.equal(new Set(L.map(u=>u.c+','+u.r)).size,L.length);assert(s.units.every(u=>u.c>=0&&u.c<7&&u.r>=0&&u.r<8&&u.hp>=0&&u.hp<=u.max&&Number.isFinite(u.hp)&&(u.side==='foe'||u.br>=0&&u.br<=u.maxbr)))}
    const t=A.run(E.sync(clone(x)).battle);assert.deepEqual(t.units,s.units);assert.equal(t.t,s.t);assert(s.t<=A.LIMIT)}
  console.log('배치 통과'); }
{ // 정산: 시작하지 않았거나 두 번이면 아무 일도 없다. 지면 같은 전투를 다시 차린다
  const g=E.newGame();E.startBattle(g,0);const G=g.gold,s=A.run(g.battle);assert.equal(E.settle(g,s),undefined);assert.equal(g.gold,G);g.battle.go=true;s.over.win=true;E.settle(g,s);assert.equal(g.gold,G+400);assert.equal(g.cleared,1);E.settle(g,s);assert.equal(g.gold,G+400);assert.equal(E.again(g),false);
  E.startBattle(g,5);const foes=clone(g.battle.foes);assert.equal(g.battle.event,null);go(g);assert(E.EVENTS[g.battle.event.k]);assert(!g.battle.over.win);assert(E.again(g));assert.deepEqual(clone([g.battle.foes,g.battle.event,g.battle.go,g.battle.over]),[foes,null,false,null]);
  assert(E.begin(g,()=>.99));const ev=clone(g.battle.event);assert.equal(ev.die,12);assert.equal(ev.need,E.odds(g.battle));assert.equal(E.begin(g,()=>0),false);E.sync(g);assert.deepEqual(clone(g.battle.event),ev);assert(g.battle.go);   // 시작할 때 정한 주사위는 다시 불러와도 그대로
  console.log('정산 통과'); }
{ // 적 성향, 도발
  let s=scene({war:[3,4],mag:[3,7]},{},[['bat',3,1]]);until(s,()=>U(s,'e0').hits>2);assert.equal(U(s,'mag').struck>0,true);assert.equal(U(s,'war').struck,0);
  s=scene({war:[3,4],mag:[5,7]},{},[['goblin',3,3]]);until(s,()=>U(s,'e0').hits>2);assert.equal(U(s,'war').struck,0);
  s=scene({war:[3,4],mag:[4,4]},{war:{A:1}},[['goblin',3,3]]);until(s,()=>U(s,'e0').tauntBy==='war');const n=U(s,'mag').struck,t=s.t;until(s,()=>s.t>t+2.8);assert.equal(U(s,'mag').struck,n);assert(U(s,'war').struck>0||U(s,'war').sh<100);
  console.log('적 성향 통과'); }
{ // 스킬은 모두 쓰이고, 배우지 않은 스킬은 쓰지 않는다
  const seen=new Set();const own=E.HEROES.war.A;const ALL=Object.keys(E.SKILLS);for(let i=0;i<ALL.length*6;i++){const g=E.newGame();E.HEROES.war.A=ALL[i%ALL.length];for(const m of g.party)g.heroes[m].sk={A:1};E.startBattle(g,i%6);const s=A.start(g.battle);while(!s.over){A.tick(s);s.ev.forEach(e=>{if(e.k==='cast'){if(e.slot)seen.add(e.fx);assert(e.hit.length)}})}}
  E.HEROES.war.A=own;assert.deepEqual([...seen].sort(),Object.keys(E.SKILLS).sort());assert.deepEqual(Object.keys(A.CAST).sort(),Object.keys(E.SKILLS).sort());
  const s=scene({mag:[3,6]},{},[['slime',3,3]]);until(s,()=>{assert(!s.ev.some(e=>e.k==='cast'));return false},100);
  const dmg=lv=>{const s=scene({rog:[3,4]},{rog:{A:1}},[['slime',3,3]]);U(s,'rog').skills[0].pw=lv;until(s,x=>x.ev.some(e=>e.k==='cast'));return s.ev.find(e=>e.k==='dmg'&&e.by==='rog').n};assert(Math.abs(dmg(1.2)/dmg(1)-1.2)<.03);   // 스킬 효과 배수
  E.HEROES.mag.A='ice';const f=scene({mag:[3,6]},{mag:{A:1}},[['slime',3,3]]);E.HEROES.mag.A='fire';until(f,x=>x.ev.some(e=>e.k==='cast'));const at=f.t,h=U(f,'e0').hits;until(f,()=>f.t>at+1.8);assert.equal(U(f,'e0').hits,h);
  { const f=scene({lan:[3,4],war:[4,4],mag:[0,7]},{},[['slime',3,3]]);assert.equal(f.units.length,3);const l=U(f,'war');l.skills=[{slot:'A',id:'guard',name:'방벽',cost:5,shield:[35,2],pw:1}];l.sk=0;until(f,x=>x.ev.some(e=>e.fx==='guard'));assert(l.sh>0&&!U(f,'mag').sh); }   // 방벽은 옆 칸까지만
  { const hit=weak=>{const f=scene({war:[3,4]},{},[['slime',3,3]]);if(weak)U(f,'e0').buffs.weak=99;until(f,x=>x.ev.some(e=>e.k==='dmg'&&e.id==='war'));return f.ev.find(e=>e.k==='dmg'&&e.id==='war').n};assert(Math.abs(hit(true)/hit(false)-.6)<.08); }                          // 역병은 공격을 약하게 한다
  { const hit=br=>{const f=scene({war:[3,4]},{},[['golem',3,3]]);const u=U(f,'war');u.air=0;u.br=br;until(f,()=>u.hits&&u.struck);return[f.units[1].max-U(f,'e0').hp,u.max-u.hp]};const [a,b]=[hit(40),hit(20)];assert(a[0]>b[0]&&a[1]<b[1]); }   // 고른 숨: 숨이 많으면 세게 때리고 덜 다친다
  for(const h in E.HEROES)assert(E.SKILLS[E.HEROES[h].A]&&!('B' in E.HEROES[h]));console.log('스킬 통과'); }
{ // 숨: 비용이 모자라면 스킬을 참고, 맞아서 숨이 다하면 질식한다
  const low=(id,at,sk,wait)=>{const s=scene(at,{[id]:sk},[['slime',3,3]]),u=U(s,id);u.air=0;u.sk=0;u.br=wait?3:E.SKILLS[E.HEROES[id].A].cost;if(wait){U(s,'e0').rate=1e-9;U(s,'e0').cd=99}until(s,()=>u.chokes>0||s.t>3);return{s,u}};
  let x=low('mag',{mag:[3,5],war:[3,6]},{A:1});assert.equal(x.u.chokes,1);assert(U(x.s,'war').hp<520&&U(x.s,'mag').oops>0);x=low('mag',{mag:[3,5],war:[0,7]},{A:1});assert.equal(U(x.s,'mag').oops,0);          // 폭주는 가까운 아군만
  assert.equal(low('mag',{mag:[3,5],war:[0,7]},{A:1},true).u.casts,undefined);{const q=scene({war:[3,4]},{},[['golem',3,3]]),w=U(q,'war');w.air=0;w.br=w.maxbr*E.AIR.low-.1;assert(A.winded(q,w));assert.equal(A.haste(q,w),E.AIR.slow);w.pk=['edge'];assert.equal(A.haste(q,w),1);w.pk=[];U(q,'e0').sk=99;const b=w.br;until(q,()=>w.struck===2);assert(Math.abs(b-w.br-E.AIR.leak)<1e-9);assert(until(q,()=>w.chokes===1));assert(!A.winded(q,w))}   // 가쁜 숨, 맞아서 새는 숨

  // 클래스마다 다른 질식 효과. ck: 그 용병의 질식 효과를 잠시 바꿔 본다
  const chk=(at,id,ck,prep)=>{const s=scene(at,{},[['golem',3,3]]),u=U(s,id),f=U(s,'e0');f.atk=.01;f.rate=5;f.cd=0;f.sk=99;f.hp=f.max=1e6;s.units.forEach(x=>{if(x.side==='hero'){x.cd=99;x.air=0}});if(ck)u.choke=ck;prep?.(s,u,f);f.tauntBy=u.id;f.buffs.taunted=99;u.br=.1;assert(until(s,()=>u.chokes===1));return{s,u,f,t:s.t}};
  x=chk({war:[3,4],rog:[4,4],mag:[0,7]},'war');assert.equal(E.HEROES.war.choke,'swing');assert(U(x.s,'rog').hp<U(x.s,'rog').max&&U(x.s,'mag').hp===U(x.s,'mag').max&&x.u.oops>0);{const o=x.u.oops;until(x.s,()=>x.s.t>x.t+2.8);assert.equal(x.u.oops,o)}        // 헛손질: 옆 칸 아군을 한 번
  x=chk({war:[3,4],rog:[0,7]},'war','open',(s,u)=>{u.sh=1e4;u.def=60});assert.equal(x.u.sh,0);assert(x.f.buffs.taunted===0);assert(Math.abs(x.u.stun-x.t-2)<1e-9);{x.f.atk=100;x.f.cd=0;const hp=x.u.hp;A.tick(x.s);const a=hp-x.u.hp;x.f.atk=.01;until(x.s,()=>x.s.t>x.t+2.3);x.u.br=9;x.u.air=0;x.f.cd=0;x.f.atk=100;x.u.hp=400;const h2=x.u.hp;A.tick(x.s);assert(Math.abs(a/(h2-x.u.hp)-2)<.1)}   // 무너진 방패: 방어 60이 0이 되면 피해가 두 배
  x=chk({cle:[3,4],war:[0,7],rog:[6,7]},'cle','ebb',s=>{U(s,'war').hp=100});assert.equal(U(x.s,'war').hp,100-34);assert.equal(U(x.s,'rog').hp,U(x.s,'rog').max);x=chk({cle:[3,4],war:[0,7]},'cle','ebb',s=>{U(s,'war').hp=5});assert.equal(U(x.s,'war').hp,1);   // 거꾸로 흐른 기도
  x=chk({rog:[3,4],war:[4,4]},'rog','seen',s=>{const f=U(s,'e0');s.units.push({...f,id:'e1',i:9,c:5,r:4,buffs:{},goal:'war'})});until(x.s,()=>x.s.t>x.t+.5);assert.equal(U(x.s,'e1').goal,'rog');assert.equal(x.u.hits,0);                            // 들킨 그림자
  x=chk({mag:[3,4],war:[4,5],rog:[0,7]},'mag','astray',(s,u)=>{U(s,'war').hp=300;U(s,'rog').hp=1;U(s,'rog').step=99;u.range=3});x.u.cd=0;until(x.s,()=>x.u.hits>0);assert(U(x.s,'war').hp<300&&U(x.s,'rog').hp===1&&x.u.oops>0);                                      // 눈먼 화살: 닿는 아군 중 가장 다친 사람
  x=chk({cle:[3,4],war:[0,7],rog:[6,7]},'cle','drain',s=>{U(s,'war').br=20;U(s,'rog').br=3});assert(Math.abs(U(x.s,'war').br-12)<1e-9);assert.equal(U(x.s,'rog').br,1);assert.equal(U(x.s,'rog').chokes,0);                                        // 숨 도둑
  x=chk({rog:[3,4],war:[5,6]},'rog','hide');assert(x.u.hidden);until(x.s,()=>!x.u.hidden);assert(x.u.br>=x.u.maxbr*.59);x=chk({cle:[3,4],war:[0,7]},'cle','pray',s=>{U(s,'war').br=10});assert(Math.abs(U(x.s,'war').br-22)<1e-9);                // 숨기, 희생. 깨어나면 숨 60%
  x=chk({war:[3,4],rog:[4,4]},'war','fury');U(x.s,'e0').c=0;U(x.s,'e0').r=0;x.u.cd=0;until(x.s,()=>x.u.oops>0);assert(x.u.oops>0);                                                                                                                         // 격분은 아군도 때린다
  for(const h in E.HEROES)if(!E.HEROES[h].title)assert.equal(E.HEROES[h].choke,E.classOf(h).choke);
  for(const h in E.HEROES)assert(E.CHOKE[E.HEROES[h].choke]);console.log('숨과 질식 통과'); }
{ // 이름이 정해진 영웅 35명. 그림이 없어 빠져 있는 영웅도 잠시 넣고 본다
  const named=Object.keys(E.HEROES).filter(h=>E.HEROES[h].title),near=(a,b,m='')=>assert(Math.abs(a-b)<=Math.max(1.5,Math.abs(b)*.03),m+' '+a+' '+b);
  assert.equal(named.length,35);assert.deepEqual([2,3,4,5].map(r=>named.filter(h=>E.HEROES[h].rare===r).length),[5,10,15,5]);
  for(const k of ['A','inn'])assert.equal(new Set(named.map(h=>E.HEROES[h][k]).filter(Boolean)).size,k==='A'?35:30);
  for(const h of named){const H=E.HEROES[h];assert(H.line&&E.SKILLS[H.A]&&E.CHOKE[H.choke]&&E.CLASS[H.cl]&&!!H.inn===H.rare>2&&(!H.inn||E.INNATE[H.inn]&&A.INNATE[H.inn]),h);for(const k in E.LIMIT)assert(H[k]>=E.LIMIT[k][0]&&H[k]<=E.LIMIT[k][1],h+k)}
  assert.deepEqual(Object.keys(E.INNATE).sort(),Object.keys(A.INNATE).sort());{const g=E.newGame();assert.equal(g.heroes[E.recruit(g,'bar')].name,'바르토')}
  // at: {영웅: [가로, 세로]}. 맞아도 멀쩡한 적을 세워 둔다. on이면 스킬을 배운 상태. 숨은 줄지 않는다
  const S=(at,foes,on=[],prep)=>{const g=E.newGame();g.party=Object.keys(at).map(j=>E.recruit(g,j));for(const h of g.party)if(on.includes(g.heroes[h].job))g.heroes[h].sk.A=1;E.startBattle(g,0);const b=g.battle;b.event={k:null};b.heroes.forEach(h=>{[h.c,h.r]=at[h.job]});
    b.foes=foes.map(([k,c,r],i)=>({...b.foes[0],id:'e'+i,kind:k,boss:E.FOES[k].boss,def:0,atk:10,c,r,hp:1e5,max:1e5}));const s=A.start(b);s.units.forEach(u=>{if(u.side==='hero'){u.h=u.kind;u.id=u.kind;u.sk=on.includes(u.kind)?0:99}else u.sk=99});prep?.(s,k=>s.units.find(u=>u.id===k));return s};
  const freeze=s=>s.units.forEach(u=>{if(u.side==='foe')u.cd=1e9}),hush=(s,...L)=>L.forEach(k=>U(s,k).cd=1e9),cast=(s,k,name)=>until(s,x=>x.ev.some(e=>e.k==='cast'&&e.id===k&&(!name||e.s===name))),lost=(s,k)=>U(s,k).max-U(s,k).hp;
  // 한 번 쓴 스킬의 피해. 일반 공격은 막아 둔다
  const one=(k,foes,at={[k]:[3,4]},prep)=>{const s=S(at,foes,[k],(s,u)=>{freeze(s);s.units.forEach(x=>{if(x.side==='hero'){x.cd=1e9;x.inn0=x.inn}});prep?.(s,u)});assert(cast(s,k),k);return s},atk=k=>E.HEROES[k].atk*(1+E.CALM.hit);
  let s=one('bar',[['slime',3,3]]),u=U(s,'bar');assert(u.sh>0&&U(s,'e0').tauntBy==='bar');near(u.buffs.wardPw,.35);s=one('bar',[['slime',3,3]],undefined,(s,f)=>f('bar').hp=f('bar').max*.2);assert.equal(U(s,'bar').buffs.wardPw,.65);
  s=one('cam',[['slime',3,3]]);near(lost(s,'e0'),atk('cam')*1.6);{const h=lost(s,'e0');U(s,'cam').sk=99;until(s,()=>false,60);near(lost(s,'e0')-h,5*Math.round(27*.35))}s=one('cam',[['slime',3,3]],undefined,(s,f)=>f('e0').dots=[{kind:'bleed',by:'cam',st:1,n:0,until:99}]);near(lost(s,'e0'),atk('cam')*2.6);
  s=one('ric',[['slime',3,3],['slime',4,3],['slime',0,0]]);assert(lost(s,'e1')&&!lost(s,'e2'));{const r=[];for(const n of [0,1,2]){s=one('ric',[['slime',3,3]],undefined,(s,f)=>f('ric').casts=n);r.push([Math.round(lost(s,'e0')/atk('ric')*10)/10,!!U(s,'e0').buffs.stun,!!U(s,'e0').buffs.slow,s.ev.find(e=>e.k==='cast').s])}assert.deepEqual(r,[[1.1,false,false,'싸구려 화염병'],[0,false,true,'불발'],[2.2,true,false,'대폭발']])}
  for(const [k,m] of [['mar',4.2],['eth',2.5]]){s=one(k,[['slime',3,1]],{[k]:[3,4],war:[0,7]},(s,f)=>f('war').hp=100);near(U(s,'war').hp,100+E.HEROES[k].atk*m);assert.equal(A.haste(s,U(s,'war')),k==='mar'?.8:1.6)}
  s=one('tin',[['slime',3,2],['slime',0,0]],{tin:[3,5]});assert(lost(s,'e1')&&!lost(s,'e0')&&A.dist(U(s,'tin'),U(s,'e1'))===1&&U(s,'e1').buffs.stun>s.t);s=one('tin',[['golem',3,0]],{tin:[3,5]});assert.equal(U(s,'e0').r,0);near(U(s,'e0').buffs.stun-s.t,.75);
  for(const [k,m,n] of [['kae',1.8,1],['ast',2,3],['say',2.1,3],['zar',2.3,3]]){s=one(k,[['slime',3,4],['slime',3,2],['slime',3,0],['slime',0,3]],{[k]:[3,6]},(s,f)=>{f(k).inn=null;f(k).range=4});assert.deepEqual(['e0','e1','e2'].map(x=>lost(s,x)>0),[true,n>1,n>2],k);near(lost(s,'e0'),atk(k)*m);assert(!lost(s,'e3'))}
  s=one('kae',[['slime',3,3],['slime',4,2],['slime',5,0]]);assert(lost(s,'e0')&&lost(s,'e1')&&!lost(s,'e2'));
  assert.equal(U(one('say',[['slime',3,3]],undefined,(s,f)=>f('e0').def=20),'e0').torn,3);
  s=one('rol',[['slime',3,3]],{rol:[3,4],mag:[4,4],cle:[0,7]});assert(U(s,'rol').sh&&U(s,'mag').buffs.ward>s.t&&!U(s,'cle').buffs.ward&&U(s,'e0').tauntBy==='rol');
  s=one('rin',[['slime',3,3],['slime',0,0]],undefined,(s,f)=>f('e1').atk=50);near(lost(s,'e1'),atk('rin')*2);assert(U(s,'e1').buffs.weak>s.t+4.5);
  s=one('jac',[['slime',3,3],['slime',0,2],['slime',1,2]]);assert(!lost(s,'e0')&&lost(s,'e1')&&lost(s,'e2'));s=one('jac',[['slime',3,3]],undefined,(s,f)=>f('jac').casts=2);near(lost(s,'e0'),atk('jac')*2.8);
  s=one('bea',[['slime',3,3]]);near(lost(s,'e0'),atk('bea')*1.6);U(s,'e0').cd=0;U(s,'e0').rate=5;until(s,()=>false,15);assert(!lost(s,'bea')&&U(s,'e0').hits>5);
  s=one('kir',[['slime',3,3],['slime',0,0]],undefined,(s,f)=>f('e1').hp=5e4);assert(A.dist(U(s,'kir'),U(s,'e1'))===1&&U(s,'e1').dots[0].st===3);
  s=one('iso',[['slime',3,3],['golem',4,3]]);near(U(s,'e0').buffs.frozen-s.t,1.5);near(U(s,'e1').buffs.frozen-s.t,.75);
  s=one('cla',[['slime',3,3]],{cla:[3,6],war:[3,4],mag:[0,7],lan:[4,4]});assert(U(s,'war').sh&&U(s,'lan').sh&&!U(s,'mag').sh&&!U(s,'cla').sh);assert.equal(A.armor(s,U(s,'war')),20+15);
  s=one('val',[['slime',3,3]]);assert(U(s,'val').sh&&U(s,'e0').tauntBy==='val');near(lost(s,'e0'),atk('val')*.9);
  s=one('dam',[['slime',3,3],['slime',3,2]],undefined,(s,f)=>{f('dam').hp=300;f('dam').inn=null});near(U(s,'dam').hp-300,(lost(s,'e0')+lost(s,'e1'))*.2);
  s=one('sel',[['slime',3,3],['slime',4,3],['slime',2,3],['slime',0,0]]);assert.deepEqual([0,1,2,3].map(i=>U(s,'e'+i).zap||0),[1,1,1,0]);near(lost(s,'e0'),atk('sel')*2);
  s=one('mal',[['slime',3,3],['slime',0,0]]);U(s,'mal').sk=99;until(s,()=>false,70);near(lost(s,'e1'),34*1.6);near(lost(s,'e0'),34*1.6);
  s=one('oph',[['slime',3,3]],{oph:[3,6],war:[0,7]},(s,f)=>{f('war').hp=100;f('war').buffs.slow=99;f('war').buffs.slowPw=.4});assert(!U(s,'war').buffs.slow);u=U(s,'war');u.br=.5;u.air=0;until(s,()=>false,52);near(u.hp-100,22*4);assert.equal(u.chokes,0);
  s=one('rox',[['slime',3,3],['slime',4,3]]);assert.deepEqual([0,1].map(i=>U(s,'e'+i).dots[0].kind),['burn','burn']);
  s=one('fre',[['slime',3,3]],undefined,(s,f)=>f('fre').inn=null);{const e=U(s,'e0');near(A.haste(s,e),.65);e.cd=0;const h=lost(s,'e0');until(s,()=>e.hits>0);near(lost(s,'e0')-h,27*.4)}
  s=one('nis',[['slime',3,3],['slime',3,0]]);assert(A.dist(U(s,'nis'),U(s,'e1'))===1&&!lost(s,'e0')&&U(s,'e1').dots[0].st===2);
  s=one('ves',[['slime',3,3],['slime',0,0]],{ves:[3,4],war:[0,7]},(s,f)=>{f('war').hp=50;f('ves').hp=100});near(U(s,'war').hp-50,(lost(s,'e0')+lost(s,'e1'))*.35);near(U(s,'ves').hp-100,U(s,'war').hp-50);
  s=one('kal',[['slime',3,3],['slime',0,0]],{kal:[3,4],war:[0,7]},(s,f)=>{f('e1').atk=50;f('e1').def=40});assert(U(s,'war').buffs.bless>s.t&&U(s,'e1').buffs.charm>s.t);assert.equal(A.armor(s,U(s,'e1')),20);
  s=one('aur',[['slime',3,3],['slime',3,2]]);assert(U(s,'e1').buffs.stun>s.t);s=one('rav',[['slime',3,3]]);assert.equal(s.ev.filter(e=>e.k==='dmg'&&e.id==='e0').length,4);
  s=one('lil',[['slime',3,3],['slime',4,3]],undefined,(s,f)=>f('e0').def=f('e1').def=40);near(A.armor(s,U(s,'e1')),26);U(s,'e0').cd=0;until(s,()=>U(s,'e0').hits>0);assert(U(s,'e0').oops>0&&!lost(s,'lil'));
  // 고유 능력. 스킬 없이 일반 공격만
  const duel=(k,prep,foes=[['slime',3,3]],at={[k]:[3,4]})=>S(at,foes,[],(s,u)=>{freeze(s);u(k).air=0;prep?.(s,u)}),blow=(s,k)=>{const n=U(s,k).hits;until(s,()=>U(s,k).hits>n);return s.ev.filter(e=>e.k==='dmg'&&e.by===k).map(e=>e.n)},base=k=>E.HEROES[k].atk*1.5/2;
  { const a=duel('kae'),b=duel('kae',(s,f)=>f('kae').hp*=.4);near(A.haste(b,U(b,'kae'))/A.haste(a,U(a,'kae')),1.35);U(b,'e0').def=60;near(blow(b,'kae')[0],base('kae')*60/90); }
  s=duel('rol',(s,f)=>{f('e0').cd=0;f('e0').rate=5;f('rol').cd=1e9});assert(cast(s,'rol','방패 반격'));assert(U(s,'rol').struck===8&&A.dist(U(s,'rol'),U(s,'e0'))===2);
  s=duel('rin',(s,f)=>f('e0').buffs.weak=99);near(blow(s,'rin')[0],base('rin')*1.3);s=duel('iso');blow(s,'iso');near(A.haste(s,U(s,'e0')),.75);
  s=duel('eth',(s,f)=>{f('war').br=5;f('war').air=0;f('war').buffs.slow=99},[['slime',3,0]],{eth:[3,7],war:[0,7]});until(s,()=>s.t>=3.9);near(U(s,'war').br,8);assert(!U(s,'war').buffs.slow);
  s=duel('bea',(s,f)=>{f('bea').cd=1e9;f('e0').cd=0;f('e0').rate=3});until(s,()=>U(s,'e0').hits===3);assert(s.ev.some(e=>e.k==='miss')&&lost(s,'e0')&&U(s,'bea').buffs.fast>s.t&&U(s,'bea').struck===2);
  s=duel('kir',(s,f)=>{f('e0').hp=1;f('e0').dots=[{kind:'bleed',by:'kir',st:1,n:0,until:99}];f('kir').br=5},[['slime',3,3],['slime',0,0]]);until(s,()=>U(s,'e0').hp<=0);assert(U(s,'kir').buffs.veil>s.t);near(U(s,'kir').br,15);
  s=duel('ast');{const d=[1,2,3,4].map(()=>blow(s,'ast')[0]);near(d[3]/d[0],2.5)}s=duel('say',(s,f)=>f('e0').def=20);[1,2,3].map(()=>blow(s,'say'));assert.equal(U(s,'e0').torn,3);
  s=duel('cla',(s,f)=>{f('war').hp=100;f('war').sh=5;f('war').cd=1e9},[['slime',3,3]],{cla:[3,4],war:[0,7]});blow(s,'cla');near(U(s,'war').hp,100+21*.12);
  s=duel('val',(s,f)=>{f('val').cd=f('mag').cd=1e9;f('e0').atk=400;f('e0').cd=0;f('e0').tauntBy='mag';f('e0').buffs.taunted=99;f('mag').hp=f('mag').max=1e5},[['slime',3,3]],{val:[3,5],mag:[3,4]});until(s,()=>U(s,'e0').hits>0);near(lost(s,'val')*3,lost(s,'mag'));assert(cast(s,'val','성화 폭발'));assert.equal(U(s,'e0').tauntBy,'val');
  s=duel('dam',(s,f)=>f('dam').hp*=.5);near(blow(s,'dam')[0],base('dam')*1.35);{const h=U(s,'dam').hp;const d=blow(s,'dam')[0];near(U(s,'dam').hp-h,d*.12);U(s,'e0').hp=1;U(s,'dam').br=5;blow(s,'dam');near(U(s,'dam').br,15);assert(U(s,'dam').sk<=0)}
  s=duel('sel',null,[['slime',3,2],['slime',4,2]]);blow(s,'sel');assert(lost(s,'e1')&&U(s,'e0').zap===1);blow(s,'sel');assert.equal(U(s,'e0').zap,2);blow(s,'sel');assert(s.ev.some(e=>e.s==='벼락')&&!U(s,'e0').zap);
  s=duel('mal',(s,f)=>{f('mal').cd=1e9;f('e0').hp=1;f('e0').dots=[{kind:'soul',by:'mal',st:1,n:9,until:99}]},[['slime',3,2],['slime',4,2]]);until(s,()=>U(s,'e0').hp<=0);near(lost(s,'e1'),atk('mal'));
  s=duel('oph',(s,f)=>{f('war').hp=f('rog').hp=1;hush(s,'oph','war','rog');f('e0').cd=f('e1').cd=0;f('e0').atk=999;f('e1').atk=999},[['slime',0,3],['slime',6,3]],{oph:[3,7],war:[0,4],rog:[6,4]});until(s,()=>U(s,'e1').hits>0);{const w=U(s,'war'),r=U(s,'rog');assert.equal([w,r].filter(x=>x.hp>0).length,1);near(Math.max(w.hp,r.hp),(w.hp>0?w:r).max*.4)}
  s=duel('rox',(s,f)=>f('rox').heat=24);blow(s,'rox');assert(s.ev.some(e=>e.s==='열광'));near(A.haste(s,U(s,'rox')),1.5);
  s=duel('fre',(s,f)=>f('fre').cd=1e9,[['slime',3,0]],{fre:[3,7]});A.tick(s);assert(U(s,'fre').sh>0&&A.dist(U(s,'fre'),U(s,'e0'))<=2&&lost(s,'e0'));
  s=duel('nis');{const d=blow(s,'nis')[0];for(let i=0;i<9;i++)blow(s,'nis');assert.equal(U(s,'e0').dots[0].st,8);near(blow(s,'nis')[0],d*1.4)}s=duel('rav');{const d=blow(s,'rav')[0];for(let i=0;i<14;i++)blow(s,'rav');near(blow(s,'rav')[0],d*1.6)}
  s=one('ves',[['slime',3,3]],undefined,(s,f)=>{f('ves').casts=2;f('e0').def=50});near(A.armor(s,U(s,'e0')),30);
  { const br=at=>{const s=S(at,[['slime',3,0]],[],s=>{freeze(s);U(s,'war').br=0.1});until(s,()=>s.t>=3);return U(s,'war').br};near(br({war:[0,7],kal:[6,7]})/br({war:[0,7],rog:[6,7]}),1.25); }
  s=duel('aur',(s,f)=>{f('aur').cd=1e9;f('e0').cd=0;f('e0').rate=5});assert(cast(s,'aur','모루'));assert(U(s,'aur').struck===8&&U(s,'e0').buffs.stun>s.t&&U(s,'aur').sh);
  s=duel('war',(s,f)=>{f('zar').cd=1e9;f('e0').hp=3e4},[['slime',3,3]],{war:[3,4],zar:[0,7]});near(blow(s,'war')[0],22*1.5/2*1.2);
  s=duel('lil',(s,f)=>{hush(s,'lil','war');f('e0').cd=0;f('e0').atk=100;f('e0').dots=[{kind:'burn',by:'lil',st:1,n:0,until:99}];f('war').def=0},[['slime',3,3]],{war:[3,4],lil:[0,7]});until(s,()=>U(s,'e0').hits>0);near(lost(s,'war'),100/2*.5*.8);
  // 질식 효과
  const gag=(k,at,prep)=>{const s=S({[k]:[3,4],...at},[['golem',3,3]],[],(s,u)=>{freeze(s);s.units.forEach(x=>{if(x.side==='hero'){x.cd=1e9;x.air=0;if(x.id!==k)x.inn=null}});prep?.(s,u);u(k).br=.05;u('e0').atk=.01;u('e0').cd=0;u('e0').tauntBy=k;u('e0').buffs.taunted=99});assert(until(s,()=>U(s,k).chokes===1),k);return s};
  s=gag('ric',{war:[4,4],mag:[0,7]});assert(lost(s,'war')&&!lost(s,'mag')&&lost(s,'e0'));near(lost(s,'ric'),U(s,'ric').max*.15);s=gag('mar',{war:[0,7]});near(A.haste(s,U(s,'war')),.6);
  s=gag('iso',{war:[4,4],mag:[0,7]});assert(U(s,'war').buffs.frozen>s.t&&!U(s,'mag').buffs.frozen);s=gag('val',{war:[0,7]});near(A.armor(s,U(s,'war')),10);s=gag('sel',{war:[4,4],rog:[3,6],mag:[0,7]});assert(lost(s,'war')&&lost(s,'rog')&&!lost(s,'mag'));
  s=gag('mal',{war:[0,7]},(s,f)=>f('mal').hp=100);near(lost(s,'war'),520*.08);near(U(s,'mal').hp,100+520*.04);s=gag('mal',{war:[0,7]},(s,f)=>f('war').hp=3);assert.equal(U(s,'war').hp,1);
  s=gag('oph',{war:[0,7]},(s,f)=>f('war').hp=50);s.regen=.1;until(s,()=>false,30);assert.equal(U(s,'war').hp,50);until(s,()=>false,30);assert(U(s,'war').hp>50);
  s=gag('nis',{war:[4,4],mag:[0,7]},(s,f)=>f('war').hp=5);until(s,()=>false,20);assert.equal(U(s,'war').hp,1);assert(!lost(s,'mag'));s=gag('kal',{war:[0,7]});assert(U(s,'e0').buffs.bless>s.t+3.5);s=gag('aur',{war:[3,5],mag:[0,7]});assert(U(s,'war').buffs.stun>s.t&&!U(s,'mag').buffs.stun);
  s=gag('lil',{war:[3,5],mag:[4,5]});U(s,'mag').cd=0;until(s,()=>U(s,'mag').oops>0,20);assert(lost(s,'war')&&U(s,'mag').oops>0);
  // EX 다섯 명: 스킬
  s=one('cas',[['slime',3,3],['slime',0,0]],{cas:[3,4],mag:[0,7]});assert(U(s,'mag').sh===Math.round(30+36*1.6)&&U(s,'e0').tauntBy==='cas'&&!lost(s,'e1'));near(lost(s,'e0'),atk('cas')*1.2);
  s=one('vor',[['slime',3,3],['slime',0,0]]);near(lost(s,'e1'),atk('vor')*1.5);assert.equal(U(s,'e1').dots[0].kind,'burn');
  s=one('ala',[['slime',3,3],['slime',0,0]],{ala:[3,6],war:[0,7]},(s,f)=>f('war').sk=9);near(lost(s,'e1'),atk('ala')*1.6);assert(U(s,'war').sk<=0&&U(s,'ala').sk>2);
  s=one('ely',[['slime',3,3],['slime',0,0]],undefined,(s,f)=>{f('e1').hp=f('e1').max=2e5;f('e1').sh=999;f('e1').def=50});near(lost(s,'e1'),atk('ely')*2.4);assert.equal(U(s,'e1').sh,999);near(lost(s,'e0'),atk('ely')*1.2);
  s=one('mor',[['slime',3,3],['golem',0,0]],{mor:[3,6],war:[0,7]},(s,f)=>{f('war').hp=9;f('e0').max=f('e0').hp=2000;f('e1').max=f('e1').hp=4000});near(lost(s,'e0'),atk('mor')*.9+100);near(lost(s,'e1'),atk('mor')*.9+100);near(U(s,'war').hp-9,(lost(s,'e0')+lost(s,'e1'))*.2);
  // 고유 능력
  const die=(at,k)=>{const s=duel(Object.keys(at)[0],(s,f)=>{hush(s,...Object.keys(at));f(k).hp=1;f(k).def=0;f('e0').atk=9999;f('e0').cd=0;f('e0').tauntBy=k;f('e0').buffs.taunted=99},[['slime',3,3]],at);until(s,()=>U(s,'e0').hits>0);return s};
  s=die({cas:[3,4],mag:[0,7]},'cas');near(U(s,'cas').hp,860*.4);assert(U(s,'mag').buffs.safe>s.t&&A.armor(s,U(s,'mag'))===17);
  s=die({mor:[3,7],war:[3,4]},'war');assert(U(s,'war').hp===1&&U(s,'war').buffs.fast>s.t&&U(s,'war').buffs.safe>s.t);U(s,'war').buffs={};U(s,'e0').cd=0;{const h=U(s,'e0').hits;until(s,()=>U(s,'e0').hits>h)}assert.equal(U(s,'war').hp,0);assert(die({mor:[3,4]},'mor').units[0].hp===1);
  s=duel('vor',null,[['slime',3,3],['slime',0,0]]);blow(s,'vor');near(lost(s,'e1'),base('vor')*.25);s=duel('vor',(s,f)=>{f('vor').hp=1;f('e0').hp=5e4});near(blow(s,'vor')[0],base('vor')*(1+.8*.75));
  s=duel('ala',(s,f)=>{f('ala').cd=1e9;f('war').cd=1e9;f('war').br=5;f('war').air=0},[['slime',3,0],['golem',0,0]],{ala:[3,7],war:[0,7]});until(s,()=>U(s,'e0').buffs.frozen);near(U(s,'e0').buffs.frozen-s.t,1);near(U(s,'e1').buffs.frozen-s.t,.5);near(U(s,'war').br,10);
  s=duel('war',(s,f)=>f('ely').cd=1e9,[['slime',3,3]],{war:[3,4],ely:[0,7]});near(A.haste(s,U(s,'war')),1.15);{const d=[1,2,3,4].map(()=>blow(s,'war')[0]);near(d[3]/d[0],1.8)}s=duel('ely',(s,f)=>f('e0').def=60);{const d=blow(s,'ely');near(d[0],base('ely')/2);near(d[1],base('ely')*.35)}
  // 질식
  s=gag('cas',{war:[0,7]},(s,f)=>f('war').sh=99);assert(!U(s,'war').sh);near(lost(s,'war'),52);s=gag('vor',{war:[0,7]});assert(lost(s,'war')&&lost(s,'e0'));s=gag('ala',{war:[0,7]},(s,f)=>f('war').sk=0);assert(U(s,'war').sk>4&&U(s,'e0').buffs.fast>s.t);
  s=gag('ely',{war:[0,7]});assert(U(s,'war').buffs.weak>s.t+4);s=gag('mor',{war:[0,7]},(s,f)=>f('e0').hp=100);near(lost(s,'war'),520*.12);near(U(s,'e0').hp,100+520*.12);
  // 35명 모두 스킬을 쓰며 끝까지 싸운다. 같은 배치는 같은 결과, 한 칸에 한 명
  for(let i=0;i<35;i++)for(const st of [1,3,5]){const g=E.newGame();g.party=[0,1,2,3].map(j=>E.recruit(g,named[(i+j*8)%35]));for(const h of g.party){g.heroes[h].sk.A=1;g.heroes[h].xp=3000}E.startBattle(g,st);const s=A.start(clone(g.battle)),seen=new Set();while(!s.over){A.tick(s);s.ev.forEach(e=>e.k==='cast'&&e.slot==='A'&&(seen.add(e.id),assert(e.hit.length)));const L=A.alive(s);assert.equal(new Set(L.map(u=>u.c+','+u.r)).size,L.length);assert(s.units.every(u=>u.hp>=0&&u.hp<=u.max&&Number.isFinite(u.hp)&&Number.isFinite(u.dealt)&&(u.side==='foe'||u.br>=0&&u.br<=u.maxbr)),i+' '+st)}assert.deepEqual(A.run(clone(g.battle)).units,s.units)}
  console.log('영웅 35명 통과'); }
{ // 클래스 효과: 2~3명은 좋고 4~5명은 나쁘다
  const of=(c,n)=>{const j=Object.keys(E.HEROES).find(h=>E.HEROES[h].cl===c);return Array(n).fill(j)},one=E.mods([]);
  for(const c in E.CLASS){assert(E.CHOKE[E.CLASS[c].choke]);assert.deepEqual(E.mods(of(c,1)),one);for(const n of [2,3,4,5]){const B=E.bonds(of(c,n));assert.equal(B.length,1);assert.equal(B[0].good,n<4);assert(B[0].on);assert.notDeepEqual(E.mods(of(c,n)),one)}}
  { const m=E.mods(['war','ber','lan','lan','lan']);assert.equal(m.atk,1.1);assert.equal(m.def,25);assert.equal(E.mods(['lan','lan','lan','lan']).def,0); }   // 서로 다른 클래스는 함께, 4명이면 좋은 효과는 사라진다
  const squad=(c,n,sk)=>{const j=of(c,1)[0],g=E.newGame();g.party=Array.from({length:n},()=>force(g,j));if(sk)g.party.forEach(h=>g.heroes[h].sk={A:1});E.startBattle(g,0);const b=g.battle;b.event={k:null};const s=A.start(b);return s},u0=s=>s.units[0],near=(a,b)=>assert(Math.abs(a/b-1)<.02,a+' '+b);
  const r=(c,n,k)=>u0(squad(c,n))[k]/u0(squad(c,1))[k];near(r('war',2,'atk'),1.1);near(r('war',4,'taken'),1.5);near(r('tank',4,'atk'),.6);near(r('arch',3,'rate'),1.25);near(r('sup',3,'air'),1.7);near(r('sin',4,'hp'),.6);near(r('mage',4,'leak'),3);near(u0(squad('mage',3,1)).skills[0].pw,1.45);assert.equal(u0(squad('tank',2)).def-u0(squad('tank',1)).def,10);
  for(const [n,k] of [[2,.005],[4,-.015]]){const s=squad('heal',n);s.units.filter(u=>u.side==='foe').forEach(f=>f.buffs.frozen=99);const u=u0(s);u.sk=99;u.hp=u.max/2;const h=u.hp;until(s,()=>s.t>=3);assert.equal(u.hp-h,3*Math.round(u.max*Math.abs(k))*Math.sign(k));if(k<0){u.hp=2;until(s,()=>s.t>=5);assert.equal(u.hp,1)}}
  { const hit=(hp,tk)=>{const s=scene({rog:[3,4]},{},[['golem',3,3]]),u=U(s,'rog'),f=U(s,'e0');f.hp=f.max*hp;u.low=1.45;f.taken=tk;u.air=0;const h=f.hp;until(s,()=>u.hits>0);return h-f.hp};near(hit(.4),1.45*hit(.9)); }
  // 운영 화면에서 저장한 값: 클래스를 함께 적은 질식 효과만 쓰고, 클래스가 없던 때의 것은 클래스 기본값으로
  const ok={id:'cabc123',name:'a',hp:90,mp:50,atk:28,def:6,spd:.5,w:'mag',A:'stab',img:'sprite:goblin'};let h=E.cleanHero({...ok,choke:'fury'});assert.deepEqual([h.cl,h.choke],['mage','burst']);h=E.cleanHero({...ok,cl:'sup',choke:'fury'});assert.deepEqual([h.cl,h.choke],['sup','fury']);h=E.cleanHero({...ok,cl:'constructor',choke:'constructor'});assert.deepEqual([h.cl,h.choke],['mage','burst']);
  h=E.cleanHero({id:'cbasewar'});assert.deepEqual([h.cl,h.choke],['war','swing']);h=E.cleanHero({id:'cbasewar',choke:'hide'});assert.equal(h.choke,'swing');h=E.cleanHero({id:'cbasewar',cl:'tank',choke:'open'});assert.deepEqual([h.cl,h.choke],['tank','open']);
  // 특수 클래스: SSR부터. 2~5명 모두 좋은 효과이고 갈수록 세진다
  for(const j in E.HEROES)assert.equal(!!E.specialOf(j),E.HEROES[j].rare>=4,j);
  for(const k in E.SPECIAL){const j=Object.keys(E.HEROES).find(h=>E.HEROES[h].sp===k);assert(!E.CLASS[k]);for(const n of [1,2,3,4,5]){const b=E.bonds(Array(n).fill(j)).find(x=>x.k===k);assert(b.sp&&b.good&&!!b.on===n>1)}}
  const kin=(k,n,prep,foes=[['slime',3,0],['slime',0,0]])=>{const s=scene({war:[3,4],rog:[0,7]},{},foes),j=Object.keys(E.HEROES).find(h=>E.HEROES[h].sp===k),m=E.mods(Array(n).fill(j));for(const x in s.kin)s.kin[x]=m[x];s.units.forEach(u=>{u.cd=u.sk=1e9;if(u.side==='foe'){u.hp=u.max=1e5;u.def=0;u.step=1e9}});prep?.(s);return s};
  { let s=kin('light',5);A.tick(s);assert.equal(U(s,'war').sh,Math.round(U(s,'war').max*.22));until(s,()=>s.t>=10.1);assert.equal(U(s,'war').sh,2*Math.round(U(s,'war').max*.22));
    s=kin('volt',5,s=>U(s,'rog').kind='sel');until(s,()=>U(s,'e0').hp<1e5);assert(s.t>3&&s.t<4&&U(s,'e1').hp<1e5&&U(s,'e1').buffs.stun>s.t);s=kin('volt',2,s=>U(s,'rog').kind='sel');until(s,()=>s.t>=3.6);assert.equal(s.units.filter(u=>u.side==='foe'&&u.hp<1e5).length,1);
    s=kin('blink',4);until(s,()=>s.t>=9.6);assert(U(s,'e0').buffs.frozen>s.t);s=kin('flame',3,s=>{U(s,'war').cd=0;U(s,'e0').r=3});until(s,()=>U(s,'war').hits>0);assert.equal(U(s,'e0').dots[0].kind,'ember');
    s=kin('abyss',5,s=>{const w=U(s,'war');w.cd=0;w.hp=100;w.rate=.01;U(s,'e0').r=3});until(s,()=>U(s,'war').hits>0);near(U(s,'war').hp-100,Math.round((1e5-U(s,'e0').hp)*.18));
    s=kin('wild',5,s=>{U(s,'war').cd=0;U(s,'e0').r=3;U(s,'e0').hp=1});until(s,()=>U(s,'e0').hp<=0);assert.equal(s.fury,1);
    const g=E.newGame();g.party=['say','kal'].map(j=>E.recruit(g,j));g.party.forEach(h=>g.heroes[h].sk.A=1);E.startBattle(g,0);assert.equal(A.start(g.battle).units[0].skills[0].cost,13.5); }
  {const ok={id:'cabc123',name:'a',hp:90,mp:50,atk:28,def:6,spd:.5,w:'mag',A:'stab',img:'sprite:goblin',sp:'volt'};assert.equal(E.cleanHero({...ok,rare:4}).sp,'volt');assert.equal(E.cleanHero({...ok,rare:3}).sp,'');assert.equal(E.cleanHero({...ok,rare:5,sp:'constructor'}).sp,'');assert.equal(E.cleanHero({id:'cbaseaur'}).sp,'volt');assert.equal(E.cleanHero({id:'cbaseaur',sp:''}).sp,'')}
  console.log('클래스 통과'); }
{ // 운명의 주사위
  const at={war:[3,4],rog:[4,4],mag:[0,7],cle:[6,7]},ev=(k,prep)=>{const s=scene(at,{},[['skel',3,0]],k);U(s,'e0').rate=1e-9;U(s,'e0').cd=99;until(s,()=>s.t>=9.9);prep?.(s);const o=clone(s.units);A.tick(s);assert(s.ev.some(e=>e.k==='event'));return{s,o:id=>o.find(u=>u.id===id),u:id=>U(s,id)}},hp=(x,id)=>x.u(id).hp-x.o(id).hp;
  let x=ev('rock',s=>{const w=U(s,'war'),r=U(s,'rog');[w.c,w.r,r.c,r.r]=[3,1,6,5]});assert.equal(hp(x,'war'),-130);assert.equal(hp(x,'rog'),0);x=ev('rock',s=>{const w=U(s,'war'),r=U(s,'rog');[w.c,w.r,r.c,r.r]=[3,1,4,1]});assert(hp(x,'rog')<0);x=ev('rock',s=>{U(s,'war').hp=5});assert(x.u('war').hp>0);
  x=ev('air',s=>U(s,'mag').br=1);assert(Math.abs(x.u('mag').br-25)<1.1);x=ev('whisper',s=>U(s,'war').sh=9);assert.equal(x.u('war').br,40);assert(x.u('mag').br<34);x=ev('face');assert(Math.abs(x.u('mag').br-45)<1);
  x=ev('warm',s=>{U(s,'mag').hp=0});assert.equal(x.u('mag').hp,Math.round(288*.3));x=ev('warm',s=>{U(s,'cle').hp=10});assert.equal(x.u('cle').hp,10+184);x=ev('lucky');assert(hp(x,'e0')<=-3000);x=ev('candle');assert(x.s.dark>19);
  assert.equal(E.luck(['war','cle','hex'],['skel','dragon']),-3);const n={};for(let i=0;i<6000;i++){const r=E.rollEvent(1,Math.random);assert.equal(r.need,8);assert.equal(!!E.EVENTS[r.k].good,r.die>=8);n[r.k]=1}assert.equal(Object.keys(n).length,7);
  console.log('운명의 주사위 통과'); }
{ // 운영자 캐릭터: 검사, 편성, 전투, 삭제
  const ok={id:'cabc123',name:'궁수<b>',hp:9999,mp:50,atk:28,def:6,spd:95,w:'rog',A:'stab',B:'heal',An:'저격',img:'sprite:goblin'};
  const h=E.cleanHero(ok);assert.equal(h.name,'궁수b');assert.equal(h.hp,250);
  for(const bad of [{id:'war'},{img:'javascript:x'},{img:'data:image/png;base64,"onerror='},{A:'constructor'},{name:''}])assert.equal(E.cleanHero({...ok,...bad}),null);
  { const P='data:image/png;base64,AAAA',m=E.cleanHero({...ok,sheet:P,rows:'11010',fxA:P,fxB:'data:image/png;base64,x);}'});assert(m.sheet===P&&m.rows==='11010'&&m.fxA===P&&!('fxB' in m)&&!('B' in m));                             // 모션과 효과도 검사
    for(const bad of [{rows:'01111'},{rows:undefined},{sheet:P+'A'.repeat(200000)}])assert(!('sheet' in E.cleanHero({...ok,sheet:P,rows:'11111',...bad}))); }
  { const g=E.newGame(),a=E.stats(g,'war');g.inv.war2=2;E.equip(g,'war','war2');assert.deepStrictEqual(E.stats(g,'war',true),a);assert(E.stats(g,'war').atk>a.atk); }   // 장비 뺀 능력치
  const g=E.newGame();E.HEROES.cabc123=h;E.sync(g);E.place(g,'cabc123',2);assert(!g.party.includes('cabc123'));const c=E.recruit(g,'cabc123');E.place(g,c,2);assert.deepEqual(g.party,['war','rog',c,'cle']);E.place(g,c,0);assert.deepEqual(g.party,[c,'rog','war','cle']);
  g.inv.rog1=1;E.equip(g,c,'rog1');assert.equal(E.wearer(g,'rog1'),c);g.heroes[c].sk={A:1};
  E.startBattle(g,1);go(g);delete E.HEROES.cabc123;E.sync(g);assert.deepEqual(g.party,['mag','rog','war','cle']);assert.equal(g.battle,null);assert.equal(E.wearer(g,'rog1'),undefined);
  console.log('운영자 캐릭터 통과'); }
// ---- 원정 ---- 자동 전투로 싸우고 보상은 정해 둔 순서로 고른다
const avg=r=>r.party.reduce((n,h)=>n+r.st[h].hp,0)/r.party.length,BEST=['atk','spd','hp','heal','def','shield','air','slow'],any=a=>a[Math.floor(Math.random()*a.length)];
// 보통 사람처럼 세운다: 붙어 싸우는 용병은 앞 두 줄, 멀리서 싸우는 용병은 뒤 두 줄. 지면 자리를 바꿔 본다
// 대기석이 있으면 덜 지친 용병으로 바꾸되 앞에 설 사람과 뒤에 설 사람을 둘씩 맞춘다
function rest(g){const b=g.battle,r=g.run;if(!b.run||!b.bench.length)return;const v=h=>Math.max(.01,r.st[h].hp)+.4*r.st[h].mp,far=h=>E.rangeOf(g.heroes[h].job)>2;
 for(const u of [...b.heroes]){const c=b.bench.filter(h=>far(h)===far(u.id)).sort((x,y)=>v(y)-v(x))[0];if(c&&v(c)>v(u.id)+.05)assert(E.swap(g,c,u.id))}}
function shuffle(g){rest(g);for(const u of g.battle.heroes){const far=E.rangeOf(u.job)>2;E.stand(g,u.id,Math.floor(Math.random()*7),(far?6:4)+Math.floor(Math.random()*2))}}
let FIGHTS=[];
function trip(g){const r=E.startRun(g);let c=0;while(r.phase!=='end'){assert(c++<200);
 if(r.phase==='path'){const k=E.ROAD[r.n-1].kinds;E.enter(g,k[1]&&avg(r)<(r.n===3?.65:.75)?k[1]:k[0]);if(g.battle)shuffle(g)}
 else if(r.phase==='fight'){const s=go(g);FIGHTS.push([r.n,g.battle.over.win,s.t,s.units.reduce((n,u)=>n+u.chokes,0)]);if(g.battle.over.win||r.phase==='end')g.battle=null;else{E.again(g);shuffle(g)}}
 else if(r.phase==='loot')E.takeLoot(g,BEST.find(k=>r.offer.includes(k)));
 else if(r.phase==='camp')E.camp(g,avg(r)<.75?'rest':'loot');else E.search(g,true)}
 return r}
function squad(sk,gr,jobs){const g=E.newGame();if(jobs)g.party=jobs.map((j,i)=>E.PARTY.includes(j)&&jobs.indexOf(j)===i?j:force(g,j));for(const h of g.party){g.heroes[h].sk={A:sk};if(gr)for(const i of ['w','a','t'].map(sl=>Object.keys(E.ITEMS).find(i=>{const I=E.ITEMS[i];return I.slot===sl&&I.rare===gr&&E.fits(g,h,i)}))){g.inv[i]=1;g.heroes[h].eq[E.ITEMS[i].slot]=i}}return g}
{ // 원정 규칙
  const end=(g,win)=>{g.battle.go=true;const s=A.start(g.battle);s.over={win};s.t=5;return{s,done:()=>E.settle(g,s)}};
  let g=E.newGame(),r=E.startRun(g);assert.equal(r.n,1);assert.equal(r.phase,'path');assert.equal(E.startRun(g),null);
  assert(r.party.every(h=>!r.sk[h].A));                                                                                              // 스킬은 가챠로만 얻는다
  assert.equal(E.enter(g,'boss'),null);r.st.war={hp:.5,mp:.5};r.st.mag.hp=.4;r.bag={hp:1,shield:2,slow:1};E.enter(g,'fight');const W=g.battle.heroes[0];
  assert.equal(W.max,Math.round(520*1.15));assert.equal(W.hp,Math.round(W.max*.5));assert.equal(W.br,20);assert.equal(W.sh,120);assert.deepEqual(g.battle.heroes.map(u=>u.sk),r.party.map(h=>r.sk[h]));   // 상처와 숨, 전리품, 깨달음이 전투로 이어진다
  { const s=A.start(g.battle);until(s,()=>s.t>=1.4);assert(s.units.filter(u=>u.side==='foe').every(u=>!u.hits&&u.r<4)); }                                             // 연막탄
  g=E.sync(clone(g));r=g.run;assert(g.battle.run&&r.phase==='fight');                                                                                                  // 저장했다 불러와도 이어진다
  const G=g.gold;let x=end(g,true);U(x.s,'cle').hp=0;x.done();assert.equal(r.phase,'loot');assert.equal(g.gold,G);assert.equal(r.gold,185);
  assert(!g.heroes.rog.sk.A);assert.equal(r.st.cle.hp,0);assert(Math.abs(r.st.war.hp-(.5+E.RUN.heal))<.01);assert.equal(new Set(r.offer).size,3);g.battle=null;       // 골드는 돌아온 뒤에
  assert.equal(E.takeLoot(g,'none'),null);assert(r.party.every(h=>g.heroes[h].xp===E.roadXp(1,'fight')&&!g.heroes[h].sk.A));E.takeLoot(g,r.offer[0]);assert.equal(r.n,2);{const y=clone(g);y.run.bag={};E.enter(y,'fight');assert.equal(y.battle.heroes[3].hp,1)}                                    // 쓰러졌던 용병은 체력 1로 다음 전투를 시작한다
  assert.equal(E.retire(g,'war'),null);
  r.gold=501;g.heroes.rog.sk.A=1;const xp=g.heroes.rog.xp;E.enter(g,'fight');const foes=clone(g.battle),st=clone(r.st);for(let i=E.RUN.lives-1;i>=0;i--){end(g,false).done();assert.equal(r.lives,i);assert.equal(g.battle.over.left,i);if(i){assert.equal(r.phase,'fight');assert(E.again(g));assert.deepEqual(clone(g.battle.foes),foes.foes);assert.deepEqual(r.st,st)}}   // 기회가 남으면 같은 전투를 다시
  assert.equal(E.again(g),false);assert.equal(r.end.how,'lost');assert.equal(g.gold,G+251);
  // 마지막 기회에서 전멸하면 영구 사망: 네 명이 묘비로 가고, 장비는 남고, 신병이 자리를 채운다
  assert.deepEqual(g.dead.map(x=>x.id),['war','rog','mag','cle']);assert.equal(g.dead[1].sk.A,1);assert.equal(g.dead[1].xp,xp);assert.equal(r.end.dead.length,4);assert(!g.heroes.war&&g.battle.over);assert.equal(E.mercs(g).length,4);assert.equal(new Set(g.party).size,4);assert(g.party.every(h=>g.heroes[h]));
  { const x=E.sync(clone(g));assert(x.run.end.dead&&x.battle===null&&x.dead.length===4);x.run=null;assert(E.startRun(x)); }assert.deepEqual(g.runs,{n:1,won:0,best:1});
  assert.equal(E.endRun(g,'home'),undefined);assert.equal(g.gold,G+251);                                                                                               // 두 번 받지 않는다
  g=E.newGame();r=E.startRun(g);r.gold=300;E.endRun(g,'home');assert.equal(g.gold,800);
  g=E.newGame();r=E.startRun(g);r.n=6;for(const h of r.party)r.st[h]={hp:.3,mp:.1};E.enter(g,'camp');E.camp(g,'rest');assert.equal(r.n,7);assert(Math.abs(r.st.war.hp-.7)<1e-9);assert.equal(r.st.war.mp,1);
  r.n=8;r.phase='path';E.enter(g,'event');r.st.war.hp=.05;E.search(g,true,()=>.8);assert.equal(r.st.war.hp,.05);assert.equal(r.n,9);                               // 덫으로 죽지 않고, 회복되지도 않는다
  for(const how of [.1,.5,.99]){r.n=8;r.phase='path';E.enter(g,'event');E.search(g,true,()=>how);assert.equal(r.phase,how===.1?'loot':'path')}
  r.n=10;r.phase='path';r.foes=['dragon'];r.gold=0;E.enter(g,'boss');end(g,true).done();assert.equal(r.end.how,'won');assert.equal(r.end.gold,1300);assert.deepEqual([g.runs.won,g.runs.best],[1,10]);
  r.phase='path';delete g.heroes.war;E.sync(g);assert.equal(g.run,null);assert.equal(g.battle,null);
  { const o=E.newGame(),q=E.startRun(o);q.phase='fight';q.n=4;delete q.lives;q.base.war.hp=130;o.battle={run:true,stage:3,units:[]};E.sync(o);assert.equal(o.battle,null);assert.deepEqual([q.phase,q.n,q.lives,q.base.war.hp],['path',4,E.RUN.lives,520]);assert(E.enter(o,E.ROAD[3].kinds[0])); }   // 턴제 때 저장한 원정
  for(const k in E.BOONS){const y=E.newGame(),q=E.startRun(y);q.bag={[k]:2};E.enter(y,'fight');go(y);assert(y.battle.over)}
  // 달이 바뀌면 지난달 원정은 모은 골드를 모두 주고 끝난다
  { const o=E.newGame(),q=E.startRun(o);q.gold=700;E.enter(o,'fight');q.s='2612';E.sync(o);assert.equal(o.gold,1200);assert.equal(o.run.end.how,'home');assert(o.run.end.moved&&!o.battle);E.sync(o);assert.equal(o.gold,1200); }
  // 이야기: 출발하면 0, 칸이 끝날 때마다 하나, 마지막 칸을 깨면 10. 다시 가도 한 번만 열린다
  { const o=E.newGame();let q=E.startRun(o);assert.deepEqual(clone(E.story(o).open),['0']);q.n=1;E.enter(o,'fight');end(o,true).done();assert.deepEqual(clone(o.story.open),['0']);o.battle=null;E.takeLoot(o,q.offer[0]);assert.deepEqual(clone(o.story.open),['0','1']);
    q.n=10;q.phase='path';q.foes=['lich'];E.enter(o,'boss');end(o,true).done();assert.deepEqual(clone(o.story.open),['0','1','10']);o.run=o.battle=null;E.startRun(o);assert.equal(o.story.open.length,3);o.story.s='2612';assert.equal(E.story(o).open.length,0);
    const T=E.SEASON.tales;for(let i=0;i<=10;i++)assert(T[i]?.length,'이야기 '+i);for(const k in T)for(const x of T[k]){assert(x.t.length===2&&x.bg<6);for(const w of x.who)assert(E.FOES[w[0]]||E.HEROES[w[0]],w[0])} }
  // 운영 화면에서 고친 몬스터 능력치. 다른 몬스터와 칸의 세기는 그대로이고, 고친 만큼만 강해진다
  { const B=E.FOEBASE.skel,f=E.cleanFoe({id:'cfoeskel',hp:200,atk:1e9,def:-5,spd:'x',trait:'boss'});assert.deepEqual([f.name,f.hp,f.atk,f.def,f.spd,f.trait],['해골병사',200,E.FOELIMIT.atk[1],0,B.spd,B.trait]);assert.equal(E.cleanFoe({id:'cfoeskel',trait:'fly'}).trait,'fly');assert.equal(E.cleanFoe({id:'cfoelich',trait:'fly'}).trait,'boss');
    const hp=()=>{const o=E.newGame(),q=E.startRun(o);q.foes=['skel','rat'];E.enter(o,'fight');return Object.fromEntries(o.battle.foes.map(x=>[x.kind,x.max]))},a=hp();E.FOES.skel.hp*=2;const b=hp();E.FOES.skel.hp=B.hp;assert(Math.abs(b.skel/a.skel-2)<.01);assert.equal(a.rat,b.rat);
    for(const k in E.FOES){const S=E.sights(k);assert.equal(!S.length,!!E.FOES[k].wait,k);assert(S.every(x=>x.pow[0]>0&&x.pow[0]<=x.pow[1]))} }
  // 대원정: 다섯 명, 100층, 언제 물러나도 모두 받고, 마지막 기회에서 전멸하면 절반이고 싸운 다섯 명이 죽는다
  { const mk=()=>{const o=E.newGame();for(const j of ['war','mag','cle'])E.place(o,E.recruit(o,j));return o};let o=mk(),q=E.startRun(o,Math.random,'long');assert(E.isLong(q));assert.equal(q.party.length,5);assert.deepEqual(clone(E.story(o).open),['in']);assert.equal(E.startRun(o),null);
    E.enter(o,'fight');assert.equal(o.battle.heroes.length,5);assert.equal(o.battle.bench.length,0);end(o,true).done();assert.deepEqual([q.phase,q.n,q.gold],['path',2,E.floorGold(1)]);o.battle=null;
    q.n=5;q.foes=E.cellOf(q).sets[0];assert.equal(E.enter(o,'fight'),null);E.enter(o,'elite');end(o,true).done();assert.equal(q.phase,'loot');o.battle=null;E.takeLoot(o,q.offer[0]);assert.deepEqual([q.phase,q.n],['path',6]);
    q.n=10;q.foes=E.cellOf(q).sets[0];for(const h of q.party)q.st[h]={hp:.2,mp:0};E.enter(o,'boss');end(o,true).done();assert(q.party.every(h=>q.st[h].mp===1&&q.st[h].hp>.55));o.battle=null;E.takeLoot(o,q.offer[0]);assert.equal(q.n,11);assert(E.CURSES[q.curse]);
    for(const k in E.CURSES){const y=clone(o);y.run.curse=k;const F=E.FOES[y.run.foes[0]];E.enter(y,'fight');const u=y.battle.foes.find(f=>f.kind===y.run.foes[0]),K=E.CURSES[k];assert.equal(u.def,F.def+(K.def||0));assert(Math.abs(u.spd-F.spd*(K.spd||1))<1e-9)}
    E.enter(o,'fight');o.battle.go=true;let G=o.gold,w=q.gold;assert(w>0);E.endRun(o,'fled');assert.equal(o.gold,G+w);assert.deepEqual(clone(o.longs),{n:1,won:0,best:10});assert(!o.runs);                                                              // 싸우는 중에 물러나도 모두
    o=mk();q=E.startRun(o,Math.random,'long');q.gold=400;G=o.gold;E.enter(o,'fight');for(let i=0;i<E.RUN.lives;i++){end(o,false).done();E.again(o)}assert.equal(q.end.how,'lost');assert.equal(o.gold,G+200);assert.equal(q.end.dead.length,5);assert(o.dead.length===5&&o.dead.every(x=>x.deep&&x.at===1)&&E.mercs(o).length>=4&&o.party.length>=4);{const x=E.sync(clone(o));assert(x.run.end.dead);x.run=null;assert(E.startRun(x,Math.random,'long'))}
    o=mk();q=E.startRun(o,Math.random,'long');q.n=100;q.foes=E.cellOf(q).sets[0];G=o.gold;E.enter(o,'boss');end(o,true).done();assert.equal(q.end.how,'won');assert.equal(o.gold,G+E.floorGold(100));assert.equal(o.goods.skin,1);assert.deepEqual(clone(o.longs),{n:1,won:1,best:100});assert(o.story.open.includes('out'));
    for(let n=1;n<=100;n++){const C=E.cellOf({mode:'long'},n);assert(C.t>0&&C.sets.length&&C.sets.every(L=>L.length<=5&&L.every(k=>E.FOES[k]&&!E.FOES[k].wait)),n)}assert(!E.buy(o,'skin'));console.log('대원정 통과'); }
  // 경험치와 레벨: 이기면 네 명 모두, 지면 없음. 레벨마다 체력, 공격, 방어 +1%
  { const y=E.newGame(),H=y.heroes.war,b0=E.stats(y,'war'),L=x=>{H.xp=x;return E.level(H).L};assert.deepEqual([0,59,60,539,540,2039,2040,6039,6040,99999].map(L),[1,1,2,9,10,19,20,29,30,30]);
    H.xp=2040;const b9=E.stats(y,'war');assert.deepEqual([b9.atk,b9.def,b9.hp,b9.spd,b9.mp],[Math.round(22*1.19),Math.round(20*1.19),4*Math.round(130*1.19),b0.spd,b0.mp]);
    delete H.xp;E.sync(y);assert.equal(E.level(H).L,1);H.xp=59;E.startBattle(y,0);end(y,false).done();assert.equal(H.xp,59);E.again(y);end(y,true).done();assert.equal(H.xp,59+E.stageXp(0));assert.deepEqual(y.battle.over.up,[{name:H.name,L:2}]);
    const z=E.newGame();z.inv.arm1=1;E.equip(z,'war','arm1');const q=E.startRun(z),was=clone(q.base.war);z.heroes.war.xp=59;E.enter(z,'fight');end(z,true).done();assert.equal(q.base.war.atk,E.stats(z,'war').atk);assert(q.base.war.hp>was.hp&&q.base.war.def>=was.def);assert.deepEqual(q.base.rog,E.stats(z,'rog')); }   // 원정 중에 오른 레벨은 바로 쓴다
  // 경험치 배율, 한 번뿐인 레벨 되돌리기, 특성
  { assert.deepEqual([[1,1,10],[1,1,11],[10,1,10],[11,1,11],[30,20,30],[29,20,30]].map(a=>E.xpRate(...a)),[1,2,1,.5,.5,1]);
    const y=E.newGame();y.heroes.war.xp=6040;y.heroes.rog.xp=540;E.startBattle(y,0);end(y,true).done();assert.deepEqual(['war','rog','mag'].map(h=>y.heroes[h].xp),[6045,560,20]);
    const o=E.newGame();delete o.lvv;o.heroes.war.xp=2250;o.heroes.war.lv=3;o.heroes.war.sk.A=1;const q=E.startRun(o);E.enter(o,'fight');E.sync(o);assert.deepEqual([o.heroes.war.xp,o.heroes.war.lv,o.heroes.war.sk.A,o.lvmsg,o.battle,q.phase],[0,3,1,1,null,'path']);assert.deepEqual(q.base.war,E.stats(o,'war'));o.heroes.war.xp=99;E.sync(o);assert.equal(o.heroes.war.xp,99);assert(!E.newGame().lvmsg);
    const p=E.newGame(),H=p.heroes.war;assert(!E.setPerk(p,'war','wake'));H.xp=2040;assert.deepEqual(E.perkDue(p,'war'),[10,20]);assert(!E.setPerk(p,'war','blood')&&!E.setPerk(p,'war','constructor')&&E.setPerk(p,'war','hide')&&!E.setPerk(p,'war','wake')&&!E.setPerk(p,'war','hide'));E.startBattle(p,0);assert.deepEqual(p.battle.heroes[0].pk,['hide']);assert(E.setPerk(p,'war','last'));assert(!E.forget(p,'war',10));assert(E.buy(p,'forget')&&p.gold===200&&!E.buy(p,'forget')&&!E.buy(p,'x'));assert(!E.forget(p,'war',10));p.battle=null;assert(!E.forget(p,'war',30)&&!E.forget(p,'rog',10)&&E.forget(p,'war',10));assert.equal(p.goods.forget,0);assert.deepEqual(E.perkDue(p,'war'),[10]);assert(!E.forget(p,'war',20));for(const t of E.TIERS)assert.deepEqual(Object.values(E.PERKS).filter(P=>P.lv===t).map(P=>P.ax),Object.keys(E.AXES));assert.equal(E.sync(clone(p)).heroes.war.pk[20],'last');
    const S=(pk,f)=>{const s=scene({war:[3,4]},{war:{A:1}},[['golem',3,3]]);const u=U(s,'war');u.pk=pk?[pk]:[];u.skills=[];f?.(s,u);return s},hit=(pk,f,n=1)=>{const s=S(pk,f);until(s,x=>x.ev.filter(e=>e.k==='dmg'&&e.by==='war').length&&U(s,'war').hits===n);return s.ev.find(e=>e.k==='dmg'&&e.by==='war').n},near=(a,b)=>assert(Math.abs(a-b)<.2,a+' '+b);
    near(hit('first')/hit(),5);near(hit('first',null,2)/hit(null,null,2),1);near(hit('exec',s=>{U(s,'e0').hp=U(s,'e0').max*.3})/hit(),1.3);near(hit('exec')/hit(),1);near(hit('edge',(s,u)=>{u.br=8;u.air=0})/hit(null,(s,u)=>{u.br=8;u.air=0}),1.35);near(hit('venge',s=>s.units.push({...U(s,'war'),id:'x',hp:0}))/hit(),1.25);
    { const n=(pk,hp)=>{const s=S(pk,(s,u)=>{u.max=u.hp=1e5;if(hp)u.hp=4e4;u.air=99;U(s,'e0').hp=1e6;U(s,'e0').max=1e6});until(s,()=>s.t>=30);return U(s,'war').hits};near(n('flurry')/n(),1.22);near(n('frenzy')/n(),1);near(A.haste({t:0,units:[{side:'foe',hp:0},{side:'foe',hp:0},{side:'foe',hp:9},{side:'hero',hp:0}]},{pk:['frenzy'],buffs:{},hits:0,hp:1,max:1}),1.4); }
    { const g=E.newGame();Object.assign(g.heroes.rog,{xp:2040,pk:{10:'quick'}});E.startBattle(g,0);const q=A.start(g.battle).units[1].rate;g.battle.heroes[1].pk=['keen'];g.battle.heroes[1].sk.A=1;const u=A.start(g.battle).units[1];near(q/u.rate,1.18);assert.equal(u.skills[0].pw,1.12); }
    { const go=pk=>{const s=scene({rog:[3,4]},{rog:{A:1}},[['golem',3,3]]),u=U(s,'rog'),C=[],H=[];u.pk=pk?[pk]:[];u.air=99;u.max=u.hp=1e5;U(s,'e0').hp=U(s,'e0').max=1e6;let fresh=false;until(s,()=>{const c=s.ev.find(e=>e.k==='cast'&&e.id==='rog'),d=s.ev.find(e=>e.k==='dmg'&&e.by==='rog');if(c){C.push(d.n);fresh=true}else if(d){H.push([fresh,d.n]);fresh=false}return C.length>=6},400);return{C,H}};
      const a=go(),e=go('echo'),f=go('after');assert.deepEqual(e.C.slice(0,6).map((x,i)=>Math.round(x/a.C[i]*10)/10),[1,1,1.5,1,1,1.5]);const h=f.H.find(x=>!x[0])[1];assert(f.H.filter(x=>x[0]).every(x=>x[1]>h*1.4)&&f.H.some(x=>x[0])); }
    for(const [k,sec] of [[null,3],['wake',1.5]]){const s=S(k,(s,u)=>{u.br=.1;u.air=0});until(s,()=>U(s,'war').stun>0);near(U(s,'war').stun-s.t,sec)}
    { const s=S('last',(s,u)=>{u.hp=1});until(s,()=>U(s,'war').held);assert(U(s,'war').hp>=100);U(s,'war').hp=1;until(s,()=>U(s,'war').hp<=0);assert(U(s,'war').hp<=0); }
    { const s=S('blood',(s,u)=>{u.hp=100;U(s,'e0').rate=1e-9;U(s,'e0').cd=99;U(s,'e0').sk=99});until(s,()=>U(s,'war').hits>2);assert(U(s,'war').hp>100); }
    { const g=E.newGame();Object.assign(g.heroes.war,{xp:2040,pk:{10:'hide',20:'thrift'}});g.heroes.war.sk.A=1;E.startBattle(g,0);const u=A.start(g.battle).units[0];assert.equal(u.sh,Math.round(u.max*.18));near(u.skills[0].cost,E.SKILLS.taunt.cost*.9); }
    console.log('레벨과 특성 통과'); }
  // 파티 셋, 대기석
  { const g=E.newGame();assert.deepEqual([g.teams.length,g.cur,g.party.length],[3,0,4]);const a=['ber','arc','lan','hex','war','mag','cle'].map(j=>E.recruit(g,j));a.slice(0,6).forEach(h=>assert(E.place(g,h)));
    assert.equal(g.party.length,10);assert.equal(E.place(g,a[6]),false);assert(E.place(g,a[6],0));assert.deepEqual([g.party[0],g.party.includes('war'),g.party.length],[a[6],false,10]);
    assert(E.leave(g,a[5]));E.team(g,1);assert.equal(g.party.length,0);assert.equal(E.startBattle(g,0),null);assert.equal(E.startRun(g),null);assert(E.place(g,a[0]));assert.deepEqual(E.teamsOf(g,a[0]),[0,1]);
    let x=E.sync(clone(g));assert.deepEqual(clone([x.cur,x.party,x.teams[0].length]),[1,[a[0]],9]);E.team(x,0);x=E.sync(clone(x));assert.equal(x.party.length,9);assert.deepEqual(clone(x.teams[1]),[a[0]]);   // 저장해도 파티가 남는다
    E.startBattle(x,0);let b=x.battle;assert.deepEqual([b.heroes.length,b.bench.length],[4,5]);const [i,o]=[b.bench[0],b.heroes[1]];assert(E.swap(x,i,o.id));assert.deepEqual([b.heroes[1].id,b.heroes[1].c,b.heroes[1].r,b.bench[0]],[i,o.c,o.r,o.id]);
    assert.equal(E.swap(x,b.bench[0],undefined,0,7),false);assert(E.swap(x,null,i));assert(E.swap(x,i,undefined,0,7));assert.deepEqual([b.heroes[3].c,b.heroes[3].r],[0,7]);assert.equal(E.swap(x,b.bench[0],'e0'),false);
    const [f,s]=[b.heroes[0].id,b.bench[0]];end(x,true).done();assert.deepEqual([x.heroes[f].xp,x.heroes[s].xp],[10,5]);assert.equal(E.swap(x,s,f),false);const last=b.heroes.map(u=>u.id).sort();x.battle=null;E.startBattle(x,0);assert.deepEqual(x.battle.heroes.map(u=>u.id).sort(),last);   // 지난번에 싸운 넷이 다시 선다
    x.battle=null;const r=E.startRun(x);for(const h of r.party)r.st[h]={hp:.5,mp:.5};E.enter(x,'fight');b=x.battle;const q=b.bench[0];assert(E.swap(x,q,b.heroes[0].id));assert.equal(b.heroes[0].hp,Math.round(b.heroes[0].max*.5));const w=b.bench[1];end(x,true).done();assert(Math.abs(r.st[w].hp-.5-E.RUN.heal)<1e-9);
    x.battle=null;{ const L=E.lineup(x,r.party),o=L[0],i=r.party.find(h=>!L.includes(h));assert(E.relay(x,o,i));assert(!E.relay(x,o,i));assert.deepEqual([E.lineup(x,r.party).includes(i),E.lineup(x,r.party).includes(o)],[true,false]);E.takeLoot(x,r.offer[0]);const y=E.sync(clone(x));E.enter(y,'fight');assert(y.battle.heroes.some(u=>u.id===i)&&y.battle.bench.includes(o));assert.equal(E.relay(y,i,o),false); }   // 전투 사이의 교체
    assert.deepEqual([1,4,10].map(n=>+E.crowd(n).toFixed(3)),[1,1,1.168]);r.lives=1;E.enter(x,'fight');const die=x.battle.heroes.map(u=>u.id),live=x.battle.bench.slice();end(x,false).done();assert.deepEqual(x.dead.map(d=>d.id),die);assert(live.every(h=>x.heroes[h]));assert.equal(x.party.length,5);   // 마지막에 싸운 넷만 죽는다
    { const o=clone(E.newGame());delete o.teams;delete o.cur;E.startBattle(o,0);delete o.battle.bench;E.sync(o);assert.deepEqual(clone([o.teams.length,o.party,o.battle.bench]),[3,['war','rog','mag','cle'],[]]); } }   // 파티가 하나이던 저장
  { const c=v=>E.cleanHero({id:'cabc123',name:'가',hp:90,mp:50,atk:20,def:5,spd:.5,w:'rog',A:'snipe',img:'sprite:goblin',range:v}).range;assert.deepEqual([c(4),c('2'),c(0),c(9),c()],[4,2,1,1,1]); }   // 추가한 캐릭터의 사거리
  // 공격 속도: 예전 값(30~200)은 바뀌고, 새 값은 그대로다. 예전 속도로 떠난 원정도 고친다
  { const c=v=>E.cleanHero({id:'cabc123',name:'가',hp:90,mp:50,atk:20,def:5,spd:v,w:'rog',A:'stab',img:'sprite:goblin'}).spd;assert.deepEqual([c(80),c(.8),c(0),c(9)],[.55,.8,.2,1.5]);
    const o=E.newGame(),q=E.startRun(o);q.base.war.spd=60;E.enter(o,'fight');o.battle.v=3;E.sync(o);assert.equal(q.base.war.spd,.45);assert.equal(o.battle,null);assert.equal(q.phase,'path'); }
  { const s=scene({rog:[3,4]},{},[['golem',3,3]]);const u=U(s,'rog'),f=U(s,'e0');u.hp=u.max=1e6;u.br=20;u.air=0;f.hp=f.max=1e6;f.def=30;until(s,()=>{u.br=20;return s.t>=20});assert(Math.abs(u.hits/20-.75*E.PACE)<.1,'공격 속도: '+u.hits/20);assert.equal(1e6-f.hp,u.hits*Math.round(21/E.PACE*60/90)); }   // 1초 1.5번, 한 번에 공격의 절반, 방어 30이면 피해가 2/3
  { const c=(k,o)=>E.cleanHero({id:'cbase'+k,...o}),w=c('war',{atk:30,w:'mag'});assert.equal(c('war',{w:'zzz'}),null);assert.deepEqual([w.atk,w.hp,w.w,w.name,w.img],[30,130,'mag','전사','']);assert.equal(c('arc',{range:0}).range,1);assert.equal(c('arc',{}).range,4);
    assert.equal(c('zzz',{atk:30,name:'가',img:'sprite:war',w:'war',A:'stab'})?.name,'가');assert.equal(c('war',{img:'http://x'}),null);assert.equal(E.baseOf('cbasewar'),'war');assert.deepEqual([E.foeOf('cfoeslime'),E.foeOf('cfoezzz'),E.foeOf('cbasewar')],['slime',null,null]);assert.equal(E.cleanHero({id:'cfoeslime',name:'가',img:'sprite:war',w:'war',A:'stab'}),null);assert.deepEqual(E.cleanFoe({id:'cfoeslime',name:'<b>',img:'sprite:war',hp:9}),{name:'b',...E.FOEBASE.slime,hp:20,img:'sprite:war'});assert.equal(E.cleanFoe({id:'cfoeslime',img:'http://x'}),null);for(const k in E.FOES){const F=E.FOES[k];assert(/^[a-z]{3,8}$/.test(k)&&F.name.length<=10&&F.hp>0&&F.atk>0&&F.spd>0&&E.TRAITS[F.trait]&&!E.HEROES[k],k);assert.equal(E.foeOf('cfoe'+k),k);}assert(![...E.STAGES.flatMap(s=>s.foes),...E.ROAD.flatMap(c=>(c.sets||[]).flat())].some(k=>!E.FOES[k]||E.FOES[k].wait));assert.equal(E.baseOf('cbasezzz'),null);assert.equal(E.HEROES.war.atk,22); }   // 기본 캐릭터는 바꾼 값만 덮어쓴다
  { const w=E.newGame();for(let i=0;i<4;i++)E.recruit(w,'war');for(const h of E.mercs(w))E.place(w,h);E.startRun(w);const R=w.run;assert.equal(E.slots(w),4);R.n=5;R.phase='loot';assert.equal(E.slots(w),5);R.phase='path';R.n=7;R.foes=['goblin','slime'];
    assert.equal(E.slots(w),5);assert(E.enter(w,'fight'));{assert.equal(w.battle.heroes.length,5);assert.equal(new Set(w.battle.heroes.map(h=>h.c+','+h.r)).size,5);assert.equal(w.battle.bench.length,3)}w.run=null;w.battle=null;assert.equal(E.slots(w),4); }   // 6번째 칸부터 다섯 명
  console.log('원정 규칙 통과'); }
{ // 훈련소, 의뢰, 주점 자리
  const g=E.newGame(),H=E.HOUR,T=1e12,[a,b,c,d]=E.mercs(g),x=E.recruit(g,'war');g.gold=1000;
  assert(E.enroll(g,x,'hell',T));assert.equal(g.gold,750);assert(!E.enroll(g,x,'basic',T)&&!E.enroll(g,a,'toString',T)&&!E.enroll(g,'zz','basic',T));assert.equal(E.away(g,x),'train');assert.equal(E.retire(g,x,a),null);
  assert.equal(E.leftOf(g.train[0],T-99*H),8*H);assert.equal(E.finished(g,T+8*H-1),0);assert.equal(E.finished(g,T+8*H),1);
  assert(E.enroll(g,a,'basic',T)&&E.enroll(g,b,'drill',T)&&!E.enroll(g,c,'basic',T));assert.deepEqual(E.ready(g),[c,d]);                                                       // 세 명까지
  assert.deepEqual(clone(E.graduate(g,a,T+1)),{name:g.heroes[a].name,done:false,xp:0,gold:50,from:1,to:1});assert.equal(g.gold,600);assert.equal(E.graduate(g,a),null);           // 일찍 나오면 돈만 돌려받는다
  const q=E.graduate(g,x,T+9*H);assert.deepEqual([q.done,q.xp,q.from,q.to,g.heroes[x].xp,g.gold],[true,360,1,7,360,600]);g.heroes[c].xp=1e6;assert(!E.enroll(g,c,'basic',T));assert.equal(g.train.length,1);
  E.startBattle(g,0);assert.deepEqual(g.battle.heroes.map(u=>u.id),[a,c,d]);assert(!E.enroll(g,a,'basic',T));assert(!E.dispatch(g,0,'watch',T));g.battle=null;                     // 훈련 중인 용병은 빼고 싸우고, 싸우는 용병은 보낼 수 없다
  assert(!E.dispatch(g,1,'watch',T));assert(E.dispatch(g,0,'mine',T));assert.deepEqual(clone(g.jobs[0].ids),[a,c,d]);assert.equal(g.jobs[0].gold,12*32);assert(!E.dispatch(g,0,'watch',T));assert.equal(E.startRun(g),null);assert.equal(E.startBattle(g,0),null);
  E.team(g,1);E.place(g,a);E.place(g,x);assert(E.dispatch(g,1,'guard',T));assert.deepEqual([g.jobs[1].ids,g.jobs[1].gold],[[x],7*7]);                                          // 이미 나간 사람은 두 번 가지 않는다
  const s=E.sync(clone(g));assert.deepEqual(clone([s.train,s.jobs]),clone([g.train,g.jobs]));assert.deepEqual(E.recall(g,0,T+H),{done:false,gold:0,n:3});const G=g.gold;assert.equal(E.recall(g,1,T+4*H).gold,49);assert.equal(g.gold,G+49);assert.equal(E.recall(g,1),null);
  E.team(g,0);E.startRun(g);assert.deepEqual(clone(g.run.party),[a,c,d]);assert(!E.dispatch(g,0,'watch',T));g.run=null;
  assert.deepEqual(E.seated(g),[a,c,d,x]);assert(E.sit(g,0,x));assert.deepEqual(E.seated(g),[x,a,c,d]);assert(E.sit(g,3,x));assert.deepEqual(E.seated(g),[a,c,d,x]);assert(E.sit(g,2,b));assert.equal(E.seated(g)[2],b);assert(!E.sit(g,4,a)&&!E.sit(g,0,'zz'));delete g.heroes[x];E.sync(g);assert.equal(E.seated(g)[3],d);assert(E.sit(g,2,null));
  const o=E.newGame();delete o.train;delete o.jobs;delete o.seat;E.sync(o);assert.deepEqual(clone([o.train,o.jobs,o.seat]),[[],[],[]]);console.log('훈련소와 의뢰 통과'); }
{ // 장비 바꿔 끼기와 자동 장착
  const g=E.newGame(),w2=E.recruit(g,'war');g.inv={war1:1,war3:1,rog1:1,arm1:1,arm3:1,tri1:1};const eq=h=>clone(g.heroes[h].eq);
  E.equip(g,'war','war1');E.equip(g,w2,'war3');E.equip(g,'war','war3');assert.deepEqual([eq('war'),eq(w2)],[{w:'war3'},{w:'war1'}]);E.equip(g,'war','war3');assert.deepEqual(eq('war'),{});E.equip(g,'rog','war1');assert.deepEqual(eq('rog'),{});   // 서로 바꾸고, 다시 누르면 빠지고, 맞지 않는 무기는 못 낀다
  E.equip(g,w2,'arm3');E.team(g,1);E.place(g,w2);E.team(g,0);assert(E.autoEquip(g,g.party)>0);assert.deepEqual(eq(w2),{w:'war1',a:'arm3'});assert.equal(g.heroes.war.eq.w,'war3');assert.equal(g.heroes.rog.eq.w,'rog1');                        // 다른 파티의 장비는 그대로
  const all=Object.values(g.heroes).flatMap(H=>Object.values(H.eq));assert.equal(new Set(all).size,all.length);assert.equal(E.autoEquip(g,g.party),0);E.strip(g,g.party);assert.deepEqual(eq('war'),{});console.log('장비 장착 통과'); }
{ // 무기 종류와 사거리, 장비 등급
  for(const k in E.HEROES){const H=E.HEROES[k];assert(E.WEAPONS[H.w]&&H.range>=1&&H.range<=4,k)}for(const w in E.WEAPONS)for(let t=1;t<6;t++)assert(Object.values(E.ITEMS).some(I=>I.who===w&&I.rare===t),w+t);assert(Object.keys(E.ITEMS).every(i=>/^[a-z]{3}[1-9]$/.test(i)&&E.IRANK[E.ITEMS[i].rare]));
  const g=E.newGame();g.inv={war1:1,war6:5,war3:1};const R=()=>E.stats(g,'war').rng;assert.equal(R(),1);E.equip(g,'war','war1');assert.equal(R(),1);E.equip(g,'war','war6');assert.equal(R(),2);                                       // 사거리는 특수한 무기만 늘린다. 강화해도 한 칸
  E.startBattle(g,0);assert.deepEqual(A.start(g.battle).units.slice(0,4).map(u=>u.range),[2,1,3,3]);g.battle=null;
  const a=E.recruit(g,'arc');g.heroes[a].eq={w:'rog1'};g.inv.rog1=1;g.heroes.rog.eq={w:'bow1'};E.sync(g);assert.deepEqual(clone([g.heroes[a].eq,g.heroes.rog.eq,g.heroes.war.eq,g.inv.rog1]),[{},{},{w:'war6'},1]);               // 안 맞는 무기는 벗고 갖고 있는다
  const y=E.newGame();y.gold=1e9;const n={1:0,2:0,3:0,4:0,5:0};let s5=0,s4=0;for(let i=0;i<30000;i++){const x=E.pullGear(y);n[x.rare]++;s5=x.rare===5?0:s5+1;s4=x.rare>=4?0:s4+1;assert(s5<40&&s4<10);const I=E.ITEMS[x.id];assert(!I.who||['war','rog','mag','cle'].includes(I.who))}
  assert(n[1]>n[2]&&n[2]>n[3]&&n[3]>n[4]&&n[4]>n[5]);console.log('무기와 장비 등급 통과',Object.values(n).map(v=>(v/300).toFixed(1)+'%').join(' ')); }
{ // 우편: 골드, 용병, 장비. 한 번만 받고, 자리가 없으면 아무것도 바뀌지 않는다
  const g=E.newGame(),R=[{id:3,gift:[{t:'gold',n:70},{t:'hero',id:'arc',n:2,lv:10,sk:1}]},{id:5,gift:[{t:'gear',id:'war3',n:3}]},{id:9,gift:[{t:'gear',id:'war3',n:5},{t:'hero',id:'war',n:1,lv:30,sk:0}]}];
  assert.equal(E.unread(g,R).length,3);assert(E.claim(g,R,5).ok);assert.deepEqual(clone(g.mail),{upto:2,got:[5]});assert.equal(g.inv.war3,3);assert.equal(E.claim(g,R,5).why,'none');assert.equal(g.inv.war3,3);
  assert(E.claim(g,R,3).ok);assert.equal(g.gold,610);assert.deepEqual(clone(g.mail),{upto:8,got:[]});const a=E.mercs(g).filter(h=>g.heroes[h].job==='arc');assert.deepEqual(a.map(h=>[E.level(g.heroes[h]).L,g.heroes[h].sk.A]),[[10,1]]);{const o=clone(g),q=E.claim(o,[{id:10,gift:[{t:'hero',id:'arc',n:1,lv:5,sk:0},{t:'hero',id:'val',n:2,lv:20,sk:0}]}],10);assert.deepEqual([q.twin,E.level(o.heroes[a[0]]).L,E.mercs(o).length],[240,10,E.mercs(g).length+1])}   // R등급부터는 한 명. 더 높은 쪽만 물려받고 이적료를 받는다
  while(E.recruit(g,'war'));const was=JSON.stringify(g);assert.deepEqual(E.claim(g,R,9),{why:'full',short:1});assert.equal(JSON.stringify(g),was);assert(E.retire(g,a[0]));const G=g.gold,q=E.claim(g,R,9);assert.equal(q.refund,3*E.GACHA.gear.refund);assert.equal(g.gold,G+q.refund);assert.equal(g.inv.war3,5);assert.equal(E.level(g.heroes[E.mercs(g).at(-1)]).L,30);assert.deepEqual(clone(g.mail),{upto:9,got:[]});
  for(const id of ['toString','cgone9'])assert.equal(E.claim(g,[{id:20,gift:[{t:'hero',id,n:1,lv:1,sk:0}]}],20).why,'gone');const o=E.newGame();delete o.mail;E.sync(o);assert.deepEqual(clone(o.mail),{upto:0,got:[]});console.log('우편 통과'); }
const arg=process.argv[2];
// 원정 성공률. 기준은 레벨 1, 강화하지 않은 1성 10명, 1등급 장비. 목표: 스킬이 있든 없든 40% 안팎
const T10=['war','rog','mag','cle','war','rog','mag','cle','war','mag'];
const CASES=[['10명, 스킬 없음, 일반 장비',0,1,300,36,T10],['10명, 스킬 있음, 일반 장비',1,1,300,40,T10],['4명, 스킬 있음, 일반 장비',1,1,300,48],['4명, 스킬 없음, 일반 장비',0,1,300],['4명, 스킬 있음, 희귀 장비',1,3,300],['7명, 스킬 있음, 일반 장비',1,1,300,0,T10.slice(0,7)],['3성 포함 4명, 스킬 있음, 일반 장비',1,1,300,0,['ber','hex','rog','cle']],['2성 포함 4명, 스킬 있음, 일반 장비',1,1,300,0,['lan','arc','mag','cle']]];
if(arg!=='stage'&&arg!=='long')for(const [name,sk,gr,n,want,jobs] of CASES){FIGHTS=[];let w=0;for(let i=0;i<n;i++)w+=trip(squad(sk,gr,jobs)).end.how==='won';const p=100*w/n;console.log('원정 성공률',name,p.toFixed(0)+'%');
  if(arg==='v')console.log('  칸별 승률',[1,2,3,4,5,7,8,10].map(k=>{const L=FIGHTS.filter(f=>f[0]===k),a=i=>(L.reduce((n,f)=>n+ +f[i],0)/L.length);return `${k}:${(100*a(1)).toFixed(0)}%/${a(2).toFixed(0)}초/질식${a(3).toFixed(1)}`}).join(' '));
  if(want&&arg!=='v')assert(Math.abs(p-want)<11,'원정 난이도가 목표에서 벗어났다: RUN.pow를 조정')}
// 대원정 완주율: 레벨 30, 스킬과 특성, 모든 장비 +2. 탱커와 힐러를 하나씩 넣고 나머지는 무작위. 목표: N 1%, R 2%, SR 20%, SSR 95% 안팎
// node sim.js long [등급] [횟수]
const deep=(rare,n)=>{const L=Object.keys(E.HEROES).filter(k=>E.HEROES[k].rare===rare),c=k=>E.HEROES[k].cl,one=a=>a[Math.floor(Math.random()*a.length)],got=[];let won=0;
  for(let i=0;i<n;i++){const T=rare===5?['cas','vor','ala','ely','mor']:rare===1?['war','cle','mag',one(['rog','war']),one(['rog','mag'])]:[one(L.filter(k=>c(k)==='tank')),one(L.filter(k=>c(k)==='heal'))];while(T.length<5)T.push(one(L.filter(k=>!T.includes(k)&&c(k)!=='heal')));
    const g=E.newGame();g.party=T.map(j=>E.recruit(g,j));for(const h of g.party){const H=g.heroes[h],C=E.HEROES[H.job].cl;H.xp=6040;H.sk={A:1};for(const t of E.TIERS)E.setPerk(g,h,Object.keys(E.PERKS).find(k=>E.PERKS[k].lv===t&&E.PERKS[k].ax===(C==='heal'?'skl':C==='tank'?'def':'atk')))}
    for(const k in E.ITEMS)g.inv[k]=3;E.autoEquip(g,g.party);const r=E.startRun(g,Math.random,'long');
    while(r.phase!=='end'){if(r.phase==='path'){E.enter(g,E.cellOf(r).kinds[0]);shuffle(g)}else if(r.phase==='fight'){go(g);if(g.battle.over.win||r.phase==='end')g.battle=null;else{E.again(g);shuffle(g)}}else E.takeLoot(g,[...r.offer].sort((a,b)=>BEST.indexOf(a)+2*(r.bag[a]||0)-BEST.indexOf(b)-2*(r.bag[b]||0))[0])}
    won+=r.end.how==='won';got.push(r.end.how==='won'?100:r.end.at)}
  got.sort((a,b)=>a-b);console.log('대원정',['','N','R','SR','SSR','EX'][rare],`완주 ${(100*won/n).toFixed(1)}%, 보통 ${got[n>>1]}층`);return 100*won/n};
if(arg==='long')deep(+process.argv[3]||1,+process.argv[4]||100);
else if(arg!=='stage'){assert(deep(1,40)<9,'N등급이 대원정을 너무 쉽게 깬다: LONG.grow를 조정');assert(deep(4,15)>70,'SSR이 대원정을 너무 못 깬다')}
// 연습 전투 승률: 스킬과 장비를 갖춘 정도에 따라
if(arg!=='run'&&arg!=='long')for(let n=0;n<6;n++){const p=(sk,gr)=>{let w=0;for(let i=0;i<150;i++){const g=squad(sk,gr);E.startBattle(g,n);shuffle(g);go(g);w+=g.battle.over.win}return (w/1.5).toFixed(0)+'%'};console.log('연습',n+1,E.STAGES[n].name,'맨몸',p(0,0),'스킬',p(1,0),'스킬+일반',p(1,1),'스킬+희귀',p(1,3))}
