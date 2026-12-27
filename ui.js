{
const E = Engine, $ = s => document.querySelector(s), app = $('#app');
const roster = () => Object.keys(E.HEROES), LBL = { hp: '체력', mp: '숨', atk: '공격', def: '방어', spd: '공격 속도' }, RN = { 1: '일반', 2: '희귀', 3: '전설' }, HN = { 1: '1성', 2: '2성', 3: '3성' };   // 장비 등급, 용병 등급
let g, view = 'home', sel = 'war', look = null, fast = false, results = [], page = 'skill', timer = 0, resetAsk = false, quitAsk = false, homeAsk = false, bye = null, pos = null, put = null, bare = false, sim = null;   // look: 전투에서 고른 유닛, pos: 편성판에서 고른 자리, put: 자리를 기다리는 용병, bare: 비교할 때 장비를 뺄지, sim: 진행 중인 싸움(arena.js). 저장하지 않는다
const pic = (id, alt = '') => `<img src="${Art.sprite(id)}" alt="${alt}">`;
const ico = n => `<img class="ic" src="${Art.icon(n)}" alt="">`;
const gear = i => `<img class="gi" src="${Art.item(i)}" alt="">`;
const M = h => g.heroes[h], J = h => E.HEROES[M(h).job], face = h => pic(M(h).job);   // 용병 한 사람, 그 직업, 그림
const state = () => ({ g, view, sel, fast, page, ...Admin.state() });
const save = () => Cloud.write(g);
const josa = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 44032) % 28 ? a : b);
const lvl = h => E.level(M(h)).L;
const r2 = v => +v.toFixed(2);   // 공격 속도 표시
const stTxt = o => Object.entries(o).map(([k, v]) => `${LBL[k]} +${r2(v)}`).join(', ');
let toastT;
function toast(s) { $('#toast').textContent = s; $('#toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $('#toast').hidden = true, 3200); }

// 어느 화면에서나 로그인 상태를 보여 준다
function head() {
  $('#adm').hidden = !Admin.owner; $('#acct').hidden = !Cloud.on;
  $('#who').textContent = Cloud.user ? Cloud.email || '로그인됨' : '로그인 안 됨'; $('#who').title = Cloud.user ? Cloud.email : '';
  $('#sv').hidden = !Cloud.failing;
  $('#lg').hidden = !!Cloud.user; $('#out').hidden = !Cloud.user; if (Cloud.user) $('#out').disabled = false;
}
function render() {
  $('#gold').textContent = `골드 ${g.gold}`;
  $('#back').hidden = view === 'home'; document.body.classList.toggle('home', view === 'home');
  head();
  document.body.classList.toggle('fight', view === 'map' && !!g.battle);   // 전투 중에는 메뉴를 숨기고 한 화면에 맞춘다
  app.innerHTML = view === 'home' ? home() : view === 'hire' ? hire() : view === 'admin' ? Admin.html() : view === 'team' ? team() : view === 'gacha' ? gacha() : g.battle ? battle() : g.run ? road() : map();
  if (view === 'admin') Admin.mounted();
  if (view === 'map' && g.battle) { mark(); paint(); }
}
// 첫 화면. 주점 그림 속 물건이 곧 메뉴다. 크기는 도트 한 칸(--px) 기준이라 화면에 맞춰 함께 커진다
function home() {
  const spot = (k, to, n, what, inner, note = '') => `<button class="spot ${k}" data-go="${to}" style="background-image:url(${Art.prop(k)})">${inner}<span class="sign"><b>${n}</b><small>${what}</small>${note}</span></button>`;
  const on = g.battle && !g.battle.over;
  const deco = n => `<img class="${n}" src="${Art.prop(n)}" alt="">`;
  return `<div class="tav"><div class="stg"><i class="wall" style="background-image:url(${Art.prop('wall')})"></i><i class="floor" style="background-image:url(${Art.prop('floor')})"></i>${['moon', 'claw', 'hook', 'web', 'stain', 'junk'].map(deco).join('')}
  <i class="cold"></i><i class="glow"></i><div class="fire" style="background-image:url(${Art.prop('fire')})"><img src="${Art.prop('flame')}" alt=""></div>
  ${spot('door', 'map', g.run && g.run.phase !== 'end' ? '원정 이어하기' : on ? '전투 이어하기' : '원정', '문밖으로', '<i class="night"><i></i><i></i><i></i></i>')}
  ${spot('bar', 'hire', '용병 구하기', '주점 주인', pic('keep'))}
  ${spot('shop', 'gacha', '가챠', '수상한 상인', pic('sell'))}
  ${spot('table', 'team', '편성', '내 용병들', g.party.map(face).join(''))}
  </div></div>`;
}
// ---- 원정 ---- 길, 전리품, 야영지, 사건, 결과 화면
const KIND = { fight: ['싸운다', '이기면 전리품 1개'], elite: ['강적과 싸운다', '이기면 전리품 2개'], boss: ['보스와 싸운다', '이기면 전리품 2개'], event: ['샛길로 들어간다', '무슨 일이 있을지 모른다'], camp: ['불을 피운다', '쉬거나 짐을 뒤진다'] };
const track = r => `<ol class="track">${E.ROAD.map((c, i) => { const n = i + 1, on = n === r.n, k = c.kinds.length > 1 ? '갈림길' : { fight: '전투', boss: '보스', camp: '야영' }[c.kinds[0]]; return `<li class="${n < r.n || r.end?.how === 'won' ? 'past' : on ? 'on' : ''} k-${c.kinds[0]}" ${on ? 'aria-current="step"' : ''}><b>${n}</b><small>${k}</small></li>`; }).join('')}</ol>`;
const squad = r => `<div class="squad">${r.party.map(h => { const s = r.st[h], S = E.runStats(g, h), hp = Math.max(1, Math.round(S.hp * s.hp)), mp = Math.round(S.mp * s.mp), k = s.mp < .3 ? 'panic' : s.mp < .6 ? 'pant' : ''; return `<div>${face(h)}<span><b>${M(h).name} <small class="jb">${J(h).name} Lv.${lvl(h)}</small></b><span class="mini"><i style="width:${100 * s.hp}%"></i><b>${hp}/${S.hp}</b></span><span class="mini mp ${k}"><i style="width:${100 * s.mp}%"></i><b>${mp}/${S.mp}</b></span><span class="sks">${['A'].map(x => `<i class="${r.sk[h][x] ? 'on' : ''}">${E.skillOf(M(h).job, x).name}${r.sk[h][x] > 1 ? ` ${r.sk[h][x]}` : r.sk[h][x] ? '' : ' 없음'}</i>`).join('')}</span></span></div>`; }).join('')}</div>`;
const lives = r => `<span class="lives" title="전멸하면 하나를 잃고, 같은 전투에 다시 도전할 수 있습니다">남은 기회 ${Array.from({ length: E.RUN.lives }, (_, i) => `<i class="${i < r.lives ? 'on' : ''}"></i>`).join('')}<b>${r.lives}</b></span>`;
const bag = r => Object.keys(r.bag).length ? `<div class="bag">${Object.entries(r.bag).map(([k, n]) => `<span title="${E.BOONS[k].desc}">${ico(E.BOONS[k].ic)}${E.BOONS[k].name}${n > 1 ? ` ×${n}` : ''}</span>`).join('')}</div>` : '';
function road() {
  const r = g.run, C = E.ROAD[r.n - 1], P = Math.round, pc = v => P(v * 100);
  const act = (d, t, s, x = '') => `<button ${d} class="${x}"><b>${t}</b><small>${s}</small></button>`;
  const body = {
    path: () => `<h2>${r.n}. ${C.name}</h2>${r.foes && C.sets ? `<div class="show foes" style="background-image:url(${Art.scene(C.scene)})"><div>${r.foes.map(f => pic(f, E.FOES[f].name)).join('')}</div></div>` : ''}<div class="opts">${C.kinds.map((k, i) => act(`data-enter="${k}"`, KIND[k][0], r.n === E.ROAD.length ? '원정의 마지막 싸움' : KIND[k][1], i ? '' : 'go')).join('')}</div>
      <p class="back"><button data-home>${homeAsk ? `정말 끝내기 (${r.gold}골드)` : '원정 끝내기'}</button><small>지금 끝내면 모은 골드를 모두 가져갑니다. 전투 앞에서 후퇴하면 절반만 남습니다. 기회를 모두 잃으면 네 명 모두 영구 사망합니다.</small></p>`,
    loot: () => `<h2>전리품 고르기</h2><p><small>이번 원정 동안만 모두에게 적용됩니다.${r.left > 1 ? ` ${r.left}개 고를 수 있습니다.` : ''}</small></p><div class="opts">${r.offer.map(k => act(`data-loot="${k}"`, `${ico(E.BOONS[k].ic)}${E.BOONS[k].name}`, E.BOONS[k].desc + (r.bag[k] ? `<br>지금 ${r.bag[k]}개` : ''))).join('')}</div>`,
    camp: () => `<h2>${C.name}</h2><p>어느 쪽을 골라도 숨은 가득 찹니다.</p><div class="opts">${act('data-camp="rest"', '상처를 돌본다', `모두 체력 ${pc(E.RUN.camp)}% 회복`, 'go')}${act('data-camp="loot"', '짐을 뒤진다', '전리품 1개를 고른다')}</div>`,
    event: () => `<h2>샛길</h2><p>${r.n > 5 ? '무너진 벽 너머에서 희미한 빛이 새어 나온다.' : '덤불 사이로 누군가 지나간 흔적이 있다.'}</p><div class="opts">${act('data-look="1"', '살펴본다', '70%는 좋은 일, 30%는 나쁜 일')}${act('data-look=""', '그냥 지나간다', '아무 일도 일어나지 않는다')}</div>`,
    end: () => { const e = r.end; return `<div class="end"><h2>${{ won: '원정 성공!', home: '무사히 돌아왔습니다', lost: '원정대가 돌아오지 못했습니다', fled: '후퇴했습니다' }[e.how]}</h2><p>${e.how === 'won' ? '열 번째 칸까지 모두 살아서 나왔습니다.' : `${e.at}번째 칸, ${C.name}에서 끝났습니다.`}</p><p class="gold">${e.gold}골드 획득${e.lost ? ` (${e.lost}골드를 잃음)` : ''}</p>${e.dead ? `<div class="tomb">${e.dead.map(x => `<span>${pic(x.job)}<b>${x.name}</b><small>${E.HEROES[x.job].name}</small></span>`).join('')}</div><p>네 명 모두 숨을 거뒀습니다. 장비는 돌려받았습니다.</p>` : ''}<p><small>원정 ${g.runs.n}번 중 ${g.runs.won}번 성공, 최고 기록 ${g.runs.best}칸</small></p><div><button class="go" data-endrun>확인</button></div></div>`; },
  }[r.phase];
  return `<section class="trip"><div class="top"><h3>원정</h3>${lives(r)}<span class="gold">모은 골드 ${r.gold}</span></div>${track(r)}${r.news.length ? `<div class="news" role="status">${r.news.map(x => `<p>${x}</p>`).join('')}</div>` : ''}<div class="box">${body ? body() : ''}</div>${r.end?.dead ? '' : squad(r)}${bag(r)}</section>`;
}
const map = () => `<section class="box depart"><div><h2>원정</h2><p>열 칸을 이어서 갑니다. 상처와 숨은 다음 칸까지 이어지고, 길에서 얻은 전리품은 그 원정에서만 쓸 수 있습니다. 이길 때마다 네 명 모두 경험치를 얻고, 오른 레벨은 원정이 끝나도 남습니다. 전멸해도 ${E.RUN.lives - 1}번까지는 자리를 바꿔 다시 도전할 수 있습니다. <b class="bad">마지막 기회에서 전멸하면 네 명 모두 영구 사망합니다.</b></p>${g.runs ? `<p><small>${g.runs.n}번 중 ${g.runs.won}번 성공, 최고 기록 ${g.runs.best}칸</small></p>` : ''}<p><small>출전: ${g.party.map(h => M(h).name).join(', ')}. 편성과 장비는 출발할 때의 것이 끝까지 갑니다.</small></p></div><button class="go" data-run>원정 떠나기</button></section>
<h2 class="prac">연습 전투</h2><p><small>전투마다 체력은 모두 회복되고, 져도 용병이 죽지 않습니다. 이기면 경험치도 얻습니다. 골드는 주점에서 용병, 스킬, 장비를 얻는 데 씁니다.</small></p>
<div class="stages">${E.STAGES.map((s, i) => `<button data-stage="${i}" class="${i === g.cleared ? 'now' : ''}" ${i > g.cleared ? 'disabled' : ''}><div>${s.foes.map(f => pic(f)).join('')}</div><b>${i + 1}. ${s.name}</b><br><small>${i < g.cleared ? '클리어' : i === g.cleared ? '도전 가능' : '이전 스테이지를 깨면 열림'} / 보상 ${E.reward(i, i >= g.cleared)}골드, 경험치 ${E.stageXp(i)}</small></button>`).join('')}</div>
${Cloud.html()}<button data-reset>${resetAsk ? '정말 지우고 처음부터 시작' : '처음부터 다시'}</button>`;

// ---- 전투 화면 ---- 육각 판. 시작 전에는 용병을 끌어다 놓거나 용병을 누르고 칸을 눌러 자리를 정한다
const X = (c, r) => (c + .6 + (r & 1 ? .5 : 0)) / 7.7 * 100, Y = r => (r * .66 + .5) / 5.65 * 100, foot = r => Y(r) + 4;   // 판 위의 위치(%)
const at = u => `left:${X(u.c, u.r)}%;top:${foot(u.r)}%;z-index:${10 + u.r}`;
// 모션 시트가 있는 캐릭터는 동작을 재생하고, 없으면 그림 한 장을 쓴다
function body(k, m = 'idle') {
  const S = Art.skins[k]; if (!S?.sheet) return pic(k);
  const a = S.rows[Art.MOVES.findIndex(x => x[0] === m)] === '1' ? m : 'idle';
  return `<span class="ani s-${k} a-${a} ${m === 'down' && a !== m ? 'fall' : ''}" style="--t:${fast ? .5 : 1}"></span>`;
}
const units = b => sim ? sim.units : [...b.heroes.map(h => ({ ...h, side: 'hero', kind: h.job, maxbr: h.mp })), ...b.foes.map(f => ({ ...f, side: 'foe' }))];
function battle() {
  const b = g.battle, prep = !b.go; let cells = '';
  for (let r = 0; r < E.ROWS; r++) for (let c = 0; c < E.COLS; c++) { const my = r >= E.MINE, h = my && b.heroes.find(x => x.c === c && x.r === r), T = my && prep ? 'button' : 'i'; cells += `<${T} class="hx ${my ? 'my' : ''}" data-c="${c}" data-r="${r}" ${T === 'button' ? `aria-label="${r - 3}번째 줄 ${c + 1}번째 칸${h ? `, ${h.name}` : ', 빈 칸'}"` : ''} style="left:${X(c, r)}%;top:${Y(r)}%"></${T}>`; }
  return `<div class="fbar"><h2>${b.title || `${b.stage + 1}. ${E.STAGES[b.stage].name}`}</h2>${b.run ? lives(g.run) : ''}<button data-fast aria-pressed="${fast}">2배속</button><button data-quit ${b.run && b.go ? 'hidden' : ''}>${b.over ? '나가기' : prep && !b.run ? '나가기' : '후퇴'}</button></div>
  ${omen(b)}<div class="field"><div class="scene hexb ${prep ? 'prep' : ''}" style="background-image:url(${Art.ground(b.stage)})">${cells}${units(b).map(u => `<div class="hu ${u.side} ${u.boss ? 'boss' : ''} ${Art.custom[u.kind]?.startsWith('data:') ? 'cu' : ''}" data-id="${u.id}" style="${at(u)}"><span class="hb"><i></i><b></b></span>${u.side === 'hero' ? '<span class="hb br"><i></i><b></b></span>' : ''}${body(u.kind)}<button data-u="${u.id}" aria-label="${u.name}"></button></div>`).join('')}</div></div>
  <div class="cmd" id="cmd"></div>`;
}
// 운명의 주사위 띠. 굴리기 전에는 긍정이 나올 눈만, 굴린 뒤에는 결과를 보여 준다
function omen(b) {
  const e = b.event, V = e && E.EVENTS[e.k], need = E.odds(b);
  if (!V || !(sim ? sim.told : b.over && b.sec >= E.EVENT_AT)) return `<div class="omen">${ico('ev')}<div><b>전투 ${E.EVENT_AT}초에 운명의 주사위</b> <br><span>${need} 이상이면 좋은 일 (${Math.round((13 - need) / 12 * 100)}%), 아니면 나쁜 일</span></div></div>`;
  return `<div class="omen ${V.good ? 'good' : 'bad'}">${ico('ev')}<div><b>${V.name}</b> <small>주사위 ${e.die}, ${e.need} 이상이면 긍정</small><br><span>${V.desc}</span></div></div>`;
}
const kinList = jobs => { const on = E.kins(jobs); return `<p class="kins">${Object.entries(E.KIN).map(([k, v]) => { const n = jobs.filter(j => E.kinOf(j) === k).length; return `<span class="${on.includes(k) ? 'on' : ''}">${v.name} ${n}/2 <small>${v.desc}</small></span>`; }).join('')}</p>`; };
const calmTxt = `주는 피해 +${100 * E.CALM.hit}%, 받는 피해 -${100 * E.CALM.guard}%`;
// 스킬이 실제로 내는 값. 계산은 arena.js와 같다
function power(k, u, lv) {
  const pw = E.skillPower(lv || 1), x = pw > 1 ? ` × ${r2(pw)}` : '', a = Math.round(u.atk);
  return k.shield ? `<br><small class="calc">방어막 = (${k.shield[0]} + 방어 ${u.def} × ${k.shield[1]})${x} = <b>${Math.round((k.shield[0] + u.def * k.shield[1]) * pw)}</b></small>`
    : k.mult ? `<br><small class="calc">${k.id === 'heal' ? '치유' : '피해'} = 공격 ${a} × ${k.mult}${x} = <b>${Math.round(u.atk * k.mult * pw)}</b>${k.id === 'heal' ? '' : k.pierce ? ' (방어 무시)' : ' (상대 방어만큼 감소)'}</small>` : '';
}
// 고른 유닛 설명
function about(u) {
  // 동료 효과까지 더한 실제 값. 시작 전에는 전투를 차려 보고 읽는다
  if (!sim) u = Arena.start(g.battle).units.find(x => x.id === u.id);
  const R = Math.round, st = (k, n, v, x = '') => `<span>${k ? ico(k) : ''}<small>${n}</small><b>${v}</b>${x ? `<small>${x}</small>` : ''}</span>`, now = (u.buffs.fast || 0) > (sim?.t || 0) ? 1.6 : 1;
  const top = `<div class="top"><h3>${u.name}${u.side === 'hero' ? ` <small class="jb">${E.HEROES[u.kind].name} Lv.${lvl(u.id)}</small>` : ''}</h3></div><p class="sts">${st('hp', '체력', `${R(u.hp)}/${u.max}`, u.sh ? `방어막 ${R(u.sh)}` : '')}${u.side === 'hero' ? st('mp', '숨', `${R(u.br)}/${u.maxbr}`) : ''}${st('atk', '공격', R(u.atk))}${st('spd', '공격 속도', `1초에 ${r2(u.rate * now)}번`)}${st('def', '방어', R(u.def), `받는 피해 ${R(100 - 100 * Arena.soak(u.def))}% 감소`)}${st('', '사거리', `${u.range}칸`)}</p>`;
  if (u.side === 'foe') { const T = E.TRAITS[E.FOES[u.kind].trait]; return `${top}<p><b class="gold">${T.name}</b> ${T.desc}</p>`; }
  const h = g.battle.heroes.find(x => x.id === u.id), C = E.CHOKE[E.HEROES[u.kind].choke];
  return `${top}${['A'].map(s => { const k = E.skillOf(u.kind, s), lv = h.sk[s]; return `<p class="${lv ? '' : 'no'}"><b>${k.name}</b> <small>${lv ? `숨 ${k.cost}${lv > 1 ? `, 레벨 ${lv}` : ''}` : '봉인됨. 스킬 가챠에서 얻는다'}</small><br>${k.desc}${power(k, u, lv)}</p>`; }).join('')}<p class="${Arena.calm(sim || { t: 0 }, u) ? '' : 'no'}"><b class="good">고른 숨</b> <small>숨 ${100 * E.CALM.at}% 이상일 때</small><br>${calmTxt}</p><p><b class="bad">숨이 다하면 ${C.name}</b><br>${C.desc}</p>
  ${g.battle.go ? '' : `<div class="seg"><button data-pace="" aria-pressed="${!h.save}">숨을 끝까지 쓰기</button><button data-pace="1" aria-pressed="${h.save}">아껴 쓰기</button></div><p><small>${h.save ? '스킬로는 숨이 바닥나지 않습니다. 대신 스킬을 덜 씁니다.' : '숨이 조금이라도 있으면 스킬을 씁니다. 바닥나면 질식하고, 그동안 받는 피해가 50% 늘어납니다.'}</small></p>`}`;
}
const score = b => `<table class="score"><tr><th>용병</th><th>준 피해</th><th>질식</th><th>아군 피해</th></tr>${(sim ? sim.units.filter(u => u.side === 'hero').map(u => ({ ...u, hp: u.hp / u.max })) : b.rep || []).map(u => `<tr><td>${b.heroes.find(h => h.id === u.id).name}${u.hp <= 0 ? ' <small>쓰러짐</small>' : ''}</td><td>${u.dealt}${u.healed ? ` <small>치유 ${u.healed}</small>` : ''}</td><td class="${u.chokes ? 'bad' : ''}">${u.chokes}</td><td class="${u.oops ? 'bad' : ''}">${u.oops}</td></tr>`).join('')}</table>`;
function panel() {
  const b = g.battle, u = look && units(b).find(x => x.id === look);
  if (b.over) return over(b);
  if (b.go) return `${u ? about(u) : '<p><small>유닛을 누르면 자세히 볼 수 있습니다. 붉게 떨리는 용병은 숨이 막힌 상태입니다.</small></p>'}${score(b)}`;
  return `<button class="go start" data-begin>전투 시작</button>${b.run && g.run.lives === 1 ? '<p class="last">마지막 기회입니다. 여기서 전멸하면 네 명 모두 영구 사망합니다.</p>' : ''}${u ? about(u) : `<h3>자리를 정하세요</h3><p>용병을 끌어다 놓거나, 용병을 누르고 푸른 칸을 누르세요. 적을 누르면 성향을 볼 수 있습니다.</p>${kinList(b.heroes.map(h => h.job))}`}`;
}
function over(b) {
  const w = b.over, end = b.run && g.run.phase === 'end';
  const btn = b.run ? w.win ? `<button class="go" data-on>${end ? '원정 결과 보기' : '전리품 고르기'}</button>` : end ? '<button class="go" data-on>원정 결과 보기</button>' : '<button class="go" data-again>자리 바꿔 다시 도전</button>'
    : `${w.win && b.stage < 5 ? `<button class="go" data-stage="${b.stage + 1}">다음 스테이지</button>` : ''}${w.win ? '' : '<button class="go" data-again>자리 바꿔 다시 도전</button>'}<button data-leave>스테이지 선택</button><button data-go="home">주점으로</button>`;
  return `<div class="end" role="status"><h2 class="${w.win ? 'gold' : 'bad'}">${w.win ? '승리!' : b.sec >= Arena.LIMIT ? '시간이 다 됐습니다' : '전멸했습니다'}</h2>${w.gold ? `<p class="gold">${w.gold}골드 ${b.run ? '챙김' : '획득'}${w.first ? ' (첫 클리어 보너스 포함)' : ''}</p>` : ''}${w.xp ? `<p>모두 경험치 +${w.xp}</p>` : ''}${w.up?.length ? `<p class="lvup">${w.up.map(x => `${x.name} 레벨 ${x.L}!`).join('<br>')}</p>` : ''}${w.win ? '' : `<p>${b.run ? end ? '마지막 기회를 잃었습니다. 네 명 모두 숨을 거뒀습니다.' : `기회를 하나 잃었습니다. ${w.left}번 더 도전할 수 있습니다.` : ''} ${end ? '' : '자리나 숨 쓰는 법을 바꿔 보세요. 운명의 주사위는 다시 굴립니다.'}</p>`}<div>${btn}</div></div>${score(b)}`;
}
// 판은 그대로 두고 고른 표시와 설명만 바꾼다
function mark() {
  const c = $('#cmd'); if (!c || !g.battle) return;
  app.querySelectorAll('.hu').forEach(e => e.classList.toggle('sel', e.dataset.id === look)); c.innerHTML = panel();
}

const crew = () => [...g.party, ...E.mercs(g).filter(h => !g.party.includes(h))];   // 출전 중인 용병부터
const plus = h => M(h).lv > 1 ? ` +${M(h).lv - 1}` : '';
// 편성판. 자리를 먼저 누르고 용병을 고르거나, 용병을 고르고 자리를 누른다
// 여기서는 함께 나갈 네 명만 정한다. 어디에 설지는 전투마다 시작 전에 정한다
const seat = i => `${i + 1}번 자리`;
function board() {
  const say = put ? `${josa(M(put).name, '이', '가')} 설 자리를 누르세요` : pos !== null ? `${seat(pos)}에 세울 용병을 누르세요` : '바꿀 자리를 누르세요';
  return `<section class="box form ${put || pos !== null ? 'on' : ''}"><div class="top"><h2>출전 편성</h2>${put || pos !== null ? '<button data-unpos>취소</button>' : ''}</div><p class="gold" role="status">${say}</p>
  <div class="camp"><div class="scene" style="background-image:url(${Art.scene(Math.min(g.cleared, E.STAGES.length - 1))})">
  ${g.party.map((h, i) => { const [x, y] = [[73, 57], [66, 97], [30, 57], [24, 97]][i]; return `<button class="post ${Art.custom[M(h).job]?.startsWith('data:') ? 'cu' : ''}" data-slot="${i}" aria-pressed="${pos === i}" aria-label="${seat(i)}, ${M(h).name} (${J(h).name})" style="left:${x}%;top:${y}%">${face(h)}<b class="nm">${M(h).name}${plus(h)}</b><small class="nm">${J(h).name}</small></button>`; }).join('')}</div>
  <div class="side"><div class="posts">${g.party.map((h, i) => { const s = E.stats(g, h); return `<p><small>${seat(i)}</small><b>${M(h).name} <small class="jb">Lv.${lvl(h)}</small></b><small>체력 ${s.hp}, 공격 ${s.atk}, 방어 ${s.def}, 공격 속도 ${r2(s.spd)}</small>${skills(h)}</p>`; }).join('')}</div>
  ${kinList(g.party.map(h => M(h).job))}<p><small>어디에 설지는 전투마다 시작 전에 정합니다.${g.run && g.run.phase !== 'end' ? ' 원정 중에 바꾼 편성과 장비는 다음 원정부터 적용됩니다.' : g.battle && !g.battle.over ? ' 전투 중에 바꾼 편성과 장비는 다음 전투부터 적용됩니다.' : ''}</small></p></div></div></section>`;
}
// 스킬 표시. 스킬은 가챠로만 얻는다
const skills = h => `<span class="sks">${['A'].map(x => { const n = M(h).sk[x], k = E.skillOf(M(h).job, x); return n ? `<i class="on">${k.name} ${n}</i>` : `<i title="${k.name}, 봉인됨" style="--p:0%">${k.name} 봉인</i>`; }).join('')}</span>`;
const opened = () => E.mercs(g).reduce((n, h) => n + !!M(h).sk.A, 0);
const tabs = () => put || pos !== null ? compare() : `<h2>내 용병 <small>${E.mercs(g).length}/${E.CAP}명, 스킬 해금 ${opened()}/${E.mercs(g).length}</small></h2><div class="tabs">${crew().map(h => `<button data-sel="${h}" aria-pressed="${sel === h}">${face(h)}${M(h).name}${plus(h)}<small>${J(h).name} Lv.${lvl(h)}${g.party.includes(h) ? ', 출전' : ''}</small>${skills(h)}</button>`).join('')}</div>`;
// 자리를 바꾸는 동안 용병 목록 대신 나오는 비교표. 기준은 그 자리의 용병이거나 자리를 기다리는 용병이다
function compare() {
  const base = put || g.party[pos], B = E.stats(g, base, bare), L = (put ? g.party : crew()).filter(h => h !== base);
  const row = h => {
    const s = E.stats(g, h, bare), me = h === base, i = g.party.indexOf(h), eq = Object.values(M(h).eq).filter(Boolean);
    const cells = Object.keys(LBL).map(k => { const n = r2(s[k] - B[k]); return `<span><small>${LBL[k]}</small><b>${r2(s[k])}</b><em class="${n > 0 ? 'up' : n < 0 ? 'dn' : ''}">${me ? '기준' : n > 0 ? `▲${n}` : n < 0 ? `▼${-n}` : '같음'}</em></span>`; }).join('');
    const inner = `<span class="who">${face(h)}<span><b>${M(h).name}${plus(h)}</b> <small>${J(h).name} Lv.${lvl(h)}, ${i < 0 ? '대기 중' : seat(i)}</small>${skills(h)}</span></span><span class="cells">${cells}</span><span class="worn ${bare ? 'off' : ''}">${eq.length ? eq.map(gear).join('') : '<small>장비 없음</small>'}</span>`;
    return me ? `<div class="cmp me">${inner}</div>` : `<button class="cmp" data-${put ? `slot="${i}"` : `sel="${h}"`}>${inner}</button>`;
  };
  return `<section class="cmps"><div class="top"><h2>${josa(M(base).name, '과', '와')} 비교</h2><div class="pre" role="group" aria-label="비교 방식"><button data-bare="" aria-pressed="${!bare}">장비 포함</button><button data-bare="1" aria-pressed="${bare}">장비 빼고</button></div></div>
  <p><small>누르면 ${put ? '그 자리에 대신 섭니다' : '이 자리로 옵니다'}. 자리를 바꿔도 장비는 각자 그대로 끼고 있습니다.</small></p>${[base, ...L].map(row).join('')}</section>`;
}
function farewell() {
  const L = E.heirs(g, sel), n = M(sel).name, btn = (k, t) => `<button data-bye="${k}">${bye === k ? `정말 ${josa(n, '을', '를')} 보내기` : t}</button>`;
  return `<div class="sk"><h3>은퇴</h3>${E.busyMerc(g, sel) ? '<p>출전하거나 전투, 원정 중인 용병은 은퇴할 수 없습니다.</p>'
    : `<p>${josa(n, '은', '는')} 용병단을 떠나고 돌아오지 않습니다. 배운 스킬과 레벨은 사라지고 장비는 남습니다. ${L.length ? '같은 직업의 동료 한 명에게 강화를 물려줍니다.' : '강화를 물려줄 같은 직업의 동료가 없어 골드를 받습니다.'}</p><div class="pre">${L.length ? L.map(h => btn(h, `${M(h).name}${plus(h)}에게 +${Math.min(M(sel).lv, E.MAXLV - M(h).lv)}`)).join('') : btn('gold', `${E.GACHA.hero.refund}골드 받고 보내기`)}</div>`}</div>`;
}
// 영구 사망한 용병들. 최근 사람부터
const graves = () => g.dead?.length ? `<section class="box graves"><h2>돌아오지 못한 이들 <small>${g.dead.length}명</small></h2><div class="tomb">${g.dead.filter(x => E.HEROES[x.job]).slice(-12).reverse().map(x => `<span>${pic(x.job)}<b>${x.name}${x.lv > 1 ? ` +${x.lv - 1}` : ''}</b><small>${E.HEROES[x.job].name}, ${x.at}번째 칸</small></span>`).join('')}</div></section>` : '';
function team() {
  const s = E.stats(g, sel), H = M(sel), base = { ...J(sel), hp: J(sel).hp * E.LIFE };
  const items = Object.keys(g.inv).filter(i => !E.ITEMS[i].who || E.ITEMS[i].who === base.w);
  return `${board()}${tabs()}<div class="two"><section class="box"><h2>${H.name} <small class="jb">${base.name}</small> <span class="gold">${rank(H.job)}${plus(sel)}</span> <small>${g.party.includes(sel) ? '출전' : '대기 중'}</small></h2><button class="${g.party.includes(sel) ? '' : 'go '}wide" data-put="${sel}">${g.party.includes(sel) ? '자리 바꾸기' : '출전시키기'}</button><div class="stat">${Object.keys(LBL).map(k => `<div>${ico(k)}<small>${LBL[k]}</small>${r2(s[k])}${s[k] > base[k] ? `<small class="r2">+${r2(s[k] - base[k])}</small>` : ''}</div>`).join('')}</div>
  ${(V => `<div class="sk"><h3>레벨 ${V.L} <small>${V.need ? `경험치 ${V.x}/${V.need}` : '최대 레벨'}</small></h3><div class="bar"><i style="width:${V.need ? 100 * V.x / V.need : 100}%"></i></div><p>전투에서 이기면 함께 나간 네 명 모두 경험치를 얻습니다. 레벨마다 체력, 공격, 방어가 ${Math.round(E.GROW * 100)}%씩 오릅니다.</p></div>`)(E.level(H))}
  ${base.luck ? `<div class="sk"><h3>이벤트 주사위 ${base.luck > 0 ? '+' : ''}${base.luck}</h3><p>출전하면 ${base.luck > 0 ? '긍정' : '부정'} 이벤트가 더 자주 나옵니다.</p></div>` : ''}<div class="sk"><h3>사거리 ${E.rangeOf(H.job)}칸, ${E.KIN[E.kinOf(H.job)].name}</h3><p>${E.KIN[E.kinOf(H.job)].name} 2명 이상이 함께 나가면 네 명 모두 ${E.KIN[E.kinOf(H.job)].desc}</p></div><div class="sk"><h3>숨이 ${100 * E.CALM.at}% 이상이면: 고른 숨</h3><p>${calmTxt}</p></div><div class="sk"><h3>숨이 다하면: ${E.CHOKE[base.choke].name}</h3><p>${E.CHOKE[base.choke].desc}</p></div>
  ${['A'].map(x => { const k = E.skillOf(H.job, x); return `<div class="sk"><h3>${k.name} <small>숨 ${k.cost}</small></h3><p>${k.desc}${power(k, s, H.sk[x])}</p>${H.sk[x] ? `<small class="r2">레벨 ${H.sk[x]}</small>` : '<small>봉인됨. 스킬 가챠에서 얻습니다</small>'}</div>`; }).join('')}${farewell()}</section>
  <section class="box"><h2>장비</h2>${Object.entries(E.SLOTS).map(([sl, nm]) => { const L = items.filter(i => E.ITEMS[i].slot === sl).sort((a, b) => E.ITEMS[b].rare - E.ITEMS[a].rare); return `<h3 style="margin-top:12px">${nm}</h3>${L.map(i => { const w = E.wearer(g, i); return `<button class="item" data-eq="${i}" aria-pressed="${w === sel}">${gear(i)}<span>${E.ITEMS[i].name} +${g.inv[i] - 1}<br><small style="color:inherit">${RN[E.ITEMS[i].rare]}, ${stTxt(E.itemStats(i, g.inv[i]))}</small></span><small style="color:inherit">${w === sel ? '장착 중' : w ? M(w).name + ' 장착' : '장착'}</small></button>`; }).join('') || '<small>아직 없습니다. 장비 가챠에서 얻을 수 있어요.</small>'}`; }).join('')}</section></div>${graves()}`;
}
const PAGES = { skill: '스킬', gear: '장비' };
const rank = h => '★'.repeat(E.HEROES[h].rare);
const pullBtns = (kind, off, room = 99) => { const c = E.GACHA[kind].cost; return `<div class="pulls">${[1, 5].map(n => `<button class="go" data-pull="${n}" ${off || room < n || g.gold < c * n ? 'disabled' : ''}>${n}회 뽑기<br><small>${c * n}골드</small></button>`).join('')}</div>`; };
const odds = (r, N) => `<div class="odds">${[3, 2, 1].map(k => `<span class="r${k}">${N[k]} ${r[k]}%</span>`).join('')}</div>`;
const card = (x, i) => {
  const face = x.type === 'gear' ? gear(x.id) : pic(x.job);
  const note = x.refund ? `최대 등급, ${x.refund}골드 환급` : x.type === 'hero' ? (x.isNew ? '새로운 직업!' : '용병단에 합류') : x.type === 'skill' ? (x.isNew ? '스킬 해금!' : `레벨 ${x.lv}로 강화`) : x.isNew ? `새 ${E.SLOTS[E.ITEMS[x.id].slot]}` : `+${x.lv - 1} 강화`;
  return `<div class="${x.isNew ? 'new' : ''}" style="animation-delay:${i * .09}s">${face}${x.job ? `<small>${x.type === 'skill' ? `${x.who}, ` : ''}${E.HEROES[x.job].name}</small><br>` : ''}<b class="r${x.rare}">${x.name}</b><br><small>${note}</small></div>`;
};
const resBox = () => `<div class="res" aria-live="polite">${results.map(card).join('')}</div>`;
function gacha() {
  return `<div class="gtabs" role="group" aria-label="가챠 종류">${Object.entries(PAGES).map(([k, n]) => `<button data-page="${k}" aria-pressed="${k === page}">${n} 가챠</button>`).join('')}</div>
  ${page === 'gear' ? gearPage(E.GACHA.gear) : skillPage(E.GACHA.skill)}
  ${coin}`;
}
const coin = '<p><small>게임에서 번 골드만 사용합니다.</small></p>';
function hire() {
  const G = E.GACHA.hero, all = roster().sort((a, b) => E.HEROES[b].rare - E.HEROES[a].rare), have = j => E.mercs(g).filter(h => M(h).job === j).length, left = all.filter(j => !have(j)).length, room = E.CAP - E.mercs(g).length;
  return `<div class="banner" style="background-image:radial-gradient(circle at 50% 70%,#ff9a3c40,#0b040800 34%,#0b0408a0 75%),url(${Art.prop('floor')}),url(${Art.prop('wall')})">${all.slice(0, 5).map(h => pic(h, E.HEROES[h].name)).join('')}</div>
  <section class="box"><h2>용병 구하기</h2><p>주점 주인이 떠돌이 용병을 소개해 줍니다. 같은 직업이라도 저마다 다른 사람입니다. 편성에서 한 명을 은퇴시키면 같은 직업의 동료가 최대 +4까지 강화되어 체력, 공격, 방어가 5%씩 올라갑니다.</p>${odds(G.rate, HN)}
  ${left ? `<p class="gold">새로운 직업 확정까지 ${G.pity - g.pity.hero}회</p>` : '<p class="gold">모든 직업을 모았습니다.</p>'}<p>용병단 ${E.CAP - room}/${E.CAP}명${room < 5 ? `. ${room ? `${room}자리 남았습니다` : '가득 찼습니다'}. 편성에서 은퇴시키면 자리가 납니다.` : ''}</p>${pullBtns('hero', false, room)}</section>${resBox()}
  <div class="dex">${all.map(h => { const H = E.HEROES[h], o = have(h); return `<div class="${o ? '' : 'no'}">${pic(h)}<b>${H.name}</b><small class="r${H.rare}">${rank(h)}</small><small>${o ? `${o}명 보유` : '미보유'}</small></div>`; }).join('')}</div>${coin}`;
}
function skillPage(G) {
  const pool = E.skillPool(g), sealed = pool.filter(([h, s]) => !g.heroes[h].sk[s]).length, mine = crew(), any = mine.some(h => g.heroes[h].sk.A);
  return `<section class="box"><h2>스킬 두루마리</h2><p>보유한 용병 ${mine.length}명의 스킬 중 하나가 무작위로 나옵니다. <b>${G.party}%는 출전 중인 4명</b>의 스킬입니다. 봉인된 스킬이면 해금되고, 이미 배운 스킬이면 레벨이 올라 효과가 10%씩 강해집니다.</p>
  <p class="gold">${!pool.length ? '모든 스킬이 최대 레벨입니다.' : !any ? '첫 뽑기는 반드시 스킬이 해금됩니다.' : sealed ? `봉인된 스킬 확률 ${G.rate}%, 확정까지 ${Math.max(1, G.pity - g.pity.skill)}회` : '모두 해금했습니다. 이제 강화만 나옵니다.'}</p>${pullBtns('skill', !pool.length)}</section>${resBox()}
  <div class="skl">${mine.map(h => `<div>${face(h)}<b>${M(h).name} <small class="jb">${J(h).name}${g.party.includes(h) ? ', 출전' : ''}</small></b>${['A'].map(s => { const k = E.skillOf(M(h).job, s), lv = g.heroes[h].sk[s]; return `<span class="${lv ? '' : 'no'}" title="${k.desc}">${k.name}<small class="${lv ? 'r2' : ''}">${lv ? lv >= E.MAXLV ? '최대' : `Lv.${lv}` : '봉인'}</small></span>`; }).join('')}</div>`).join('')}</div>`;
}
function gearPage(G) {
  const by = Object.keys(E.ITEMS), who = { war: '검', rog: '단검', mag: '지팡이', cle: '철퇴와 홀' };
  return `<section class="box"><h2>장비 상자</h2><p>모든 무기, 갑옷, 장신구가 나옵니다. 같은 장비는 최대 +4까지 강화되고, 그 뒤에는 ${G.refund}골드를 돌려받습니다.</p>${odds(G.rate, RN)}
  <p class="gold">전설 확정까지 ${G.pity - g.pity.gear}회</p>${pullBtns('gear')}</section>${resBox()}
  <div class="dex gear">${by.map(i => { const I = E.ITEMS[i], o = g.inv[i]; return `<div class="${o ? '' : 'no'}">${gear(i)}<b class="r${I.rare}">${I.name}</b><small>${I.who ? who[I.who] : E.SLOTS[I.slot]}, ${stTxt(E.itemStats(i, o || 1))}</small><small>${o ? `보유 +${o - 1}` : '미보유'}</small></div>`; }).join('')}</div>`;
}

// ---- 전투 진행 ----
const el = id => app.querySelector(`.hu[data-id="${id}"]`);
function paint() {
  const b = g.battle; if (!b) return;
  for (const u of units(b)) { const e = el(u.id); if (!e) continue; const mad = u.stun > sim?.t && u.hp > 0;
    e.style.left = X(u.c, u.r) + '%'; e.style.top = foot(u.r) + '%'; e.style.zIndex = 10 + u.r;
    e.classList.toggle('dead', u.hp <= 0); e.classList.toggle('mad', mad); e.classList.toggle('hid', !!u.hidden); e.classList.toggle('ice', u.buffs?.frozen > sim?.t);
    const [h, m] = e.querySelectorAll('.hb'); h.firstChild.style.width = 100 * u.hp / u.max + '%'; h.classList.toggle('sh', u.sh > 0); h.lastChild.innerHTML = Math.ceil(u.hp) + (u.sh > 0 ? `<u>+${Math.round(u.sh)}</u>` : '');
    if (m) { m.firstChild.style.width = (mad ? 100 : 100 * u.br / u.maxbr) + '%'; m.classList.toggle('low', !mad && u.br < u.maxbr * .3); m.lastChild.textContent = mad ? '질식' : Math.floor(u.br); }
    const t = sim?.units.find(x => x.id === u.goal); if (t && t.c !== u.c) e.classList.toggle('flip', X(t.c, t.r) < X(u.c, u.r));
    const tag = e.querySelector('.htag'); if (mad && !tag) e.insertAdjacentHTML('beforeend', `<span class="htag">${E.CHOKE[u.choke].name}</span>`); else if (!mad && tag) tag.remove(); }
}
const flash = (e, c, ms) => { if (!e) return; e.classList.remove(c); void e.offsetWidth; e.classList.add(c); setTimeout(() => e.classList.remove(c), ms); };
function pop(cls, u, txt, dx = 0) { const p = document.createElement('span'), B = $('.hexb'); p.className = 'hpop ' + cls; p.textContent = txt; p.style.left = `calc(${X(u.c, u.r)}% + ${dx}px)`; p.style.top = foot(u.r) - 15 + '%';
  const e = el(u.id), t = performance.now(); if (e) { e.pops = (e.pops || []).filter(x => t - x < 500); p.style.marginTop = -17 * Math.min(3, e.pops.length) + 'px'; e.pops.push(t); }   // 잇달아 뜨면 위로 쌓는다
  B.append(p); setTimeout(() => p.remove(), 1000); }
const ring = (u, n, c) => app.querySelectorAll('.hx').forEach(e => { if (Arena.dist(u, { c: +e.dataset.c, r: +e.dataset.r }) <= n) flash(e, c, 600); });
// 모션 시트가 있는 캐릭터만. 동작이 끝나면 대기로 돌아간다
function motion(u, m) {
  if (!Art.skins[u.kind]?.sheet) return; const a = el(u.id)?.querySelector('.ani'); if (!a) return;
  const n = document.createElement('div'); n.innerHTML = body(u.kind, m); const x = n.firstChild; a.replaceWith(x);
  if (m !== 'down') setTimeout(() => { if (x.isConnected) { n.innerHTML = body(u.kind); x.replaceWith(n.firstChild); } }, { attack: 600, skill: 900, hurt: 300 }[m] * (fast ? .5 : 1));
}
let strong = false;   // 지금 나오는 피해가 스킬이나 폭주에서 나온 것인가
function show(e) {
  const by = id => sim.units.find(x => x.id === id), u = by(e.id), t = by(e.to);
  if (['cast', 'hit', 'choke', 'event'].includes(e.k)) strong = e.k !== 'hit';
  // 흰색: 적이 받은 피해, 붉은색: 용병이 받은 피해, 노란 큰 글씨: 스킬, 파란색: 방어막이 막은 양
  if (e.k === 'dmg') { const dx = Math.random() * 36 - 18; if (e.n) pop(`${e.own ? 'own' : u.side === 'hero' ? 'in' : ''} ${strong ? 'big' : ''}`, u, `${e.own ? '아군 ' : ''}-${e.n}`, dx); else if (e.block) pop('wall', u, `막음 ${Math.round(e.block)}`, dx); flash(el(u.id), 'ow', 90); }
  if (e.k === 'down') motion(u, 'down');
  if (e.k === 'heal' && e.n) pop('heal', u, `+${e.n}`);
  if (e.k === 'cast') {
    pop('cast', u, e.s); motion(u, 'skill'); if (e.fx === 'fire') ring(t, 1, 'zap'); if (e.fx === 'spin' || e.fx === 'taunt') ring(u, 2, 'zap');
    if (Art.skins[u.kind]?.['fx' + e.slot]) e.hit.forEach(id => { const f = document.createElement('i'); f.className = `fxs f${e.slot}-${u.kind}`; f.style.cssText = `left:50%;top:40%;--t:${fast ? .5 : 1}`; f.onanimationend = () => f.remove(); el(id)?.append(f); });
  }
  if (e.k === 'choke' && u.choke === 'burst') ring(u, 2, 'boom');
  if (e.k === 'hit') {
    motion(u, 'attack'); flash(el(u.id), 'hit', 230);
    if (u.range > 1) { const p = document.createElement('i'), B = $('.hexb'); p.className = 'shot'; p.style.cssText = `left:${X(u.c, u.r)}%;top:${Y(u.r) - 5}%`; B.append(p); requestAnimationFrame(() => { p.style.left = X(t.c, t.r) + '%'; p.style.top = Y(t.r) - 5 + '%'; }); setTimeout(() => p.remove(), 190); }
  }
  if (e.k === 'event') strike(e.e, e.id && by(e.id));
}
const stop = () => { cancelAnimationFrame(timer); sim = null; clearFx(); };
// 시작한 전투를 처음부터 재생한다. 중간에 새로고침해도 같은 싸움이 다시 나온다
function play() {
  const b = g.battle; if (!b || view !== 'map') return;
  if (!b.go || b.over) { paint(); return; }
  sim = Arena.start(b); mark(); paint();
  let prev = performance.now(), acc = 0, n = 0, held = false;
  const loop = now => {
    if (!sim) return; if (held) { prev = now; timer = requestAnimationFrame(loop); return; }
    acc += Math.min(.25, (now - prev) / 1000) * (fast ? 2 : 1); prev = now; let moved = false;
    while (acc >= Arena.DT && !sim.over) {
      // 주사위를 굴리는 동안 싸움을 멈춘다. 다 구르면 띠에 결과를 적고 이어서 효과가 나온다
      if (sim.event && !sim.told && sim.t >= E.EVENT_AT - Arena.DT * 1.5) { held = true; acc = 0; omenFx(() => { held = false; sim.told = true; const o = $('.omen'); if (o) o.outerHTML = omen(b); }); if (!fx) { held = false; sim.told = true; } break; }
      acc -= Arena.DT; Arena.tick(sim); sim.ev.forEach(show); moved = true; }
    if (moved) { paint(); if (n++ % 5 === 0) mark(); }
    if (!sim.over) { timer = requestAnimationFrame(loop); return; }
    E.settle(g, sim); if (!M(sel)) sel = g.party[0]; save(); $('#gold').textContent = `골드 ${g.gold}`;
    const S = sim; setTimeout(() => { if (sim !== S) return; look = null; mark(); const L = $('.fbar .lives'); if (L) L.outerHTML = lives(g.run); const q = $('[data-quit]'); if (q) { q.textContent = '나가기'; q.hidden = b.run; } $('#cmd').scrollTop = 0; }, 700);
  };
  timer = requestAnimationFrame(loop);
}
// ---- 자리 옮기기 ---- 시작 전에 용병을 끌어다 놓는다
let drag = null, dragged = false;
const cellAt = e => document.elementsFromPoint(e.clientX, e.clientY).find(x => x.matches('.prep .hx.my'));
document.addEventListener('pointerdown', e => { dragged = false; const t = e.target.closest?.('.prep .hero [data-u]'); if (t && g.battle && !g.battle.go) drag = { id: t.dataset.u, x: e.clientX, y: e.clientY, el: null }; });
document.addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.el) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return; drag.el = document.createElement('div'); drag.el.className = 'ghost'; drag.el.innerHTML = pic(M(drag.id).job); document.body.append(drag.el); el(drag.id)?.classList.add('lift'); }
  drag.el.style.left = e.clientX + 'px'; drag.el.style.top = e.clientY + 'px';
  const c = cellAt(e); app.querySelectorAll('.hx.on').forEach(x => x !== c && x.classList.remove('on')); c?.classList.add('on');
});
const drop = e => { const d = drag; drag = null; if (!d?.el) return; d.el.remove(); dragged = true; setTimeout(() => { dragged = false; }, 60); const c = e && cellAt(e); if (c && E.stand(g, d.id, +c.dataset.c, +c.dataset.r)) save(); look = d.id; render(); };
document.addEventListener('pointerup', drop); document.addEventListener('pointercancel', () => drop());
// ---- 이벤트 연출 ---- 전투 중 그 시간이 되면 싸움을 멈추고 주사위를 굴린 뒤 효과가 나온다. 판 위에 따로 띄운다
let fx = null, rolling = 0;
const clearFx = () => { fx?.remove(); fx = null; clearTimeout(rolling); rolling = 0; };
function layer() {
  const r = app.querySelector('.scene')?.getBoundingClientRect(); clearFx(); if (!r) return null;
  fx = document.createElement('div'); fx.className = 'fx'; fx.setAttribute('role', 'status'); fx.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;--t:${fast ? .5 : 1}`; document.body.append(fx); return fx;
}
const shake = () => { if (!matchMedia('(prefers-reduced-motion:reduce)').matches) app.querySelector('.scene')?.animate([0, -7, 6, -4, 3, 0].map((x, i) => ({ transform: `translate(${x}px,${i % 2 ? 4 : 0}px)` })), { duration: 380, easing: 'steps(6)' }); };
function omenFx(done) {
  const e = g.battle.event, V = E.EVENTS[e.k], good = V.good, box = layer(); if (!box) return;
  box.innerHTML = `<div class="die"><img src="${Art.prop('die')}" alt=""><b></b></div><p class="odd">${e.need} 이상이면 긍정</p>`;
  const n = box.querySelector('b'), k = fast ? .5 : 1; let i = 0;
  (function spin() { if (!box.isConnected) return; if (i++ < 11) { n.textContent = 1 + Math.floor(Math.random() * 12); setTimeout(spin, (40 + i * 9) * k); } else { n.textContent = e.die; box.classList.add(good ? 'good' : 'bad', 'set'); box.querySelector('.odd').textContent = `${e.die}! ${V.name}`; } })();
  rolling = setTimeout(() => { clearFx(); done(); }, 2100 * k);
}
function strike(k, u) {
  const V = E.EVENTS[k], many = (n, f) => Array.from({ length: n }, (_, i) => f(i, Math.random)).join(''), pos = u ? `--x:${X(u.c, u.r)}%;--y:${foot(u.r)}%` : '--x:50%;--y:60%', box = layer(); if (!box) return;
  box.classList.add('ev-' + k);
  box.innerHTML = {
    air: () => many(16, (i, q) => `<i style="top:${5 + q() * 88}%;width:${18 + q() * 30}%;animation-delay:calc(${(q() * .9).toFixed(2)}s*var(--t))"></i>`),
    warm: () => `<i class="ray" style="${pos}"></i>` + many(12, (i, q) => `<i class="mote" style="${pos};--d:${Math.round(q() * 90 - 45)}px;animation-delay:calc(${(q() * .9).toFixed(2)}s*var(--t))"></i>`),
    lucky: () => `<img class="boulder" style="${pos}" src="${Art.prop('rock')}" alt="">`,
    rock: () => `<img class="boulder" style="${pos}" src="${Art.prop('rock')}" alt="">`,
    whisper: () => many(5, (i, q) => `<i style="top:${i * 18}%;animation-delay:calc(${-i * .3}s*var(--t))"></i>`) + ['숨을 멈춰', '두고 가', '너도 곧', '아무도 안 와', '포기해'].map((s, i) => `<em style="left:${6 + i * 19}%;top:${[36, 62, 44, 72, 32][i]}%;animation-delay:calc(${i * .16}s*var(--t))">${s}</em>`).join(''),
    candle: () => many(5, i => `<img src="${Art.prop('wick')}" alt="" style="left:${10 + i * 18}%;animation-delay:calc(${.15 + i * .2}s*var(--t))">`),
    face: () => many(26, (i, q) => `<i style="left:${q() * 110}%;top:${q() * -40}%;animation-delay:calc(${(q() * .5).toFixed(2)}s*var(--t))"></i>`) + '<u></u>',
  }[k]() + `<div class="strike ${V.good ? 'good' : 'bad'}">${V.name}</div>`;
  if (['rock', 'lucky', 'face'].includes(k)) setTimeout(shake, 300);
  setTimeout(() => { if (fx === box) clearFx(); }, 2000 * (fast ? .5 : 1));
}

const go = v => { stop(); scrollTo(0, 0); pos = put = null; resetAsk = false; view = v; render(); play(); };
document.addEventListener('click', ev => {
  if (dragged) { dragged = false; return; }
  const t = ev.target.closest('button'); if (!t) return; const d = t.dataset, b = g.battle, prep = b && !b.go;
  if (!d.bye) bye = null;
  if (!('home' in d)) homeAsk = false;
  if (d.go) { if (d.go === 'map' && view === 'map' && b && !b.over) return; if (b && b.over) g.battle = null; results = []; go(d.go); }
  else if (d.stage) { if (g.run) return; E.startBattle(g, +d.stage); look = null; go('map'); }
  else if ('quit' in d && b && !b.over && !quitAsk && (b.run || b.go)) { quitAsk = true; t.textContent = b.run ? '골드 절반만' : '정말 후퇴'; setTimeout(() => { quitAsk = false; const q = $('[data-quit]'); if (q && g.battle && !g.battle.over) q.textContent = '후퇴'; }, 3000); }
  else if ('leave' in d || 'quit' in d) { quitAsk = false; if (b?.run && !b.over?.win && g.run.phase !== 'end') E.endRun(g, 'fled'); g.battle = null; go('map'); }
  else if ('on' in d) { g.battle = null; go('map'); }
  else if ('run' in d) { g.battle = null; look = null; E.startRun(g); go('map'); }
  else if (d.enter) { look = null; E.enter(g, d.enter); go('map'); }
  else if (d.loot) { E.takeLoot(g, d.loot); go('map'); }
  else if (d.camp) { E.camp(g, d.camp); go('map'); }
  else if ('look' in d) { E.search(g, !!d.look); go('map'); }
  else if ('home' in d) { if (homeAsk) { homeAsk = false; E.endRun(g, 'home'); } else homeAsk = true; render(); }
  else if ('endrun' in d) { g.run = null; go('map'); }
  else if ('begin' in d) { if (!prep) return; E.begin(g); look = null; go('map'); }
  else if ('again' in d) { if (E.again(g)) { look = null; go('map'); } }
  else if ('fast' in d) { fast = !fast; t.setAttribute('aria-pressed', fast); }
  else if (d.u) { if (b?.over) return; look = look === d.u ? null : d.u; mark(); }
  else if (d.c) { const h = prep && b.heroes.find(x => x.id === look), o = prep && b.heroes.find(x => x.c === +d.c && x.r === +d.r); if (h) { E.stand(g, look, +d.c, +d.r); look = null; render(); } else if (o) { look = o.id; mark(); } }
  else if ('pace' in d) { E.pace(g, look, !!d.pace); mark(); }
  else if (d.slot) {
    const i = +d.slot;
    if (put || (pos !== null && pos !== i)) { const h = put || g.party[pos]; E.place(g, h, i); sel = h; pos = put = null; }
    else pos = pos === i ? null : i;
    render();
  }
  else if (d.put) { put = d.put; pos = null; render(); $('.form').scrollIntoView({ block: 'nearest' }); }
  else if ('bare' in d) { bare = !!d.bare; render(); }
  else if ('unpos' in d) { pos = put = null; render(); }
  else if (d.page) { page = d.page; results = []; render(); }
  else if (d.sel) { sel = d.sel; put = null; if (pos !== null) { E.place(g, sel, pos); pos = null; } results = []; render(); }
  else if (d.bye) {
    if (bye !== d.bye) bye = d.bye;
    else { const to = bye === 'gold' ? undefined : bye, r = E.retire(g, sel, to); bye = null; if (r) { sel = to || g.party[0]; toast(`${josa(r.name, '이', '가')} 떠났습니다. ${to ? `${M(to).name}의 강화가${plus(to)}이 됐습니다.` : `${r.gold}골드를 받았습니다.`}`); } }
    render();
  }
  else if (d.eq) { E.equip(g, sel, d.eq); render(); }
  else if (d.pull) { results = []; for (let i = 0; i < +d.pull; i++) { const r = view === 'hire' ? E.pullHero(g) : page === 'gear' ? E.pullGear(g) : E.pullSkill(g); if (r) results.push(r); } render(); }
  else if ('reset' in d) { if (resetAsk) { const { gift } = g; g = E.newGame(); if (gift) g.gift = gift; resetAsk = false; } else resetAsk = true; render(); }
  save();
});
// 캐릭터 목록이나 권한이 바뀌었을 때. 운영자 입력 중에는 폼을 다시 그리지 않는다
function changed(why, id) {
  if (!g) return;
  if (why === 'give') { const h = E.recruit(g, id); if (h) save(); toast(h ? `${E.HEROES[id].name} ${josa(M(h).name, '이', '가')} 합류했습니다. 주점 탁자에서 편성하세요.` : '용병단이 가득 찼습니다. 먼저 한 명을 은퇴시켜 주세요.'); return; }
  if (why === 'roster') { const had = !!g.battle; E.sync(g); if (!E.mercs(g).includes(sel)) sel = g.party[0]; save(); if (view === 'admin') return; if (had && !g.battle) return go('map'); if (!sim) render(); }
  else if (why === 'owner') { $('#adm').hidden = !Admin.owner; if (view === 'admin' && !Admin.owner) go('home'); }
  else if (view === 'admin') render();
}
function adopt(x) {
  g = x?.v === 1 ? x : E.newGame();
  E.sync(g);
  if (!E.mercs(g).includes(sel)) sel = g.party[0];
}
function start(s) {
  const saved = Cloud.read();
  Admin.boot(changed, s);
  adopt(s?.g || saved);
  if (s?.view) ({ view, sel, fast, page = 'skill' } = s); else if (g.battle) view = 'map';
  if (!E.mercs(g).includes(sel)) sel = g.party[0];
  save(); render(); play();   // 새로 붙인 이름을 바로 저장한다
  Cloud.boot({ load: x => { adopt(x); save(); results = []; look = null; go(view === 'home' && g.battle ? 'map' : view === 'admin' ? 'home' : view); }, note: toast, gift: rows => {
    const n = rows.filter(r => r.id > (g.gift || 0)); if (!n.length) return;
    const sum = n.reduce((a, r) => a + r.gold, 0); g.gold += sum; g.gift = n[n.length - 1].id; save(); $('#gold').textContent = `골드 ${g.gold}`; toast(`${sum}골드를 받았습니다!`);
    if (view !== 'admin' && !g.battle) render();
  }, draw: () => { head(); if (view === 'home' || view === 'map' && !g.battle) render(); }, auth: Admin.recheck });
}
const hot = window.claude?.hot;
hot?.snapshot?.(state);
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
