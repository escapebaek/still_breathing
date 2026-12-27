{
const E = Engine, $ = s => document.querySelector(s), app = $('#app');
const roster = () => Object.keys(E.HEROES), LBL = { hp: '체력', mp: '숨', atk: '공격', def: '방어', spd: '속도' }, RN = { 1: '일반', 2: '희귀', 3: '전설' }, HN = { 1: '1성', 2: '2성', 3: '3성' };   // 장비 등급, 용병 등급
let g, view = 'home', sel = 'war', picking = null, look = null, autoOn = false, fast = false, busy = false, results = [], page = 'skill', last = null, timer = 0, resetAsk = false, quitAsk = false, homeAsk = false, table = false, bye = null, pos = null, put = null, bare = false, shown = null;   // pos: 편성판에서 고른 자리, put: 자리를 기다리는 용병, bare: 비교할 때 장비를 뺄지, shown: 이벤트 연출 동안 보여 주는 직전 상태
const pic = (id, alt = '') => `<img src="${Art.sprite(id)}" alt="${alt}">`;
const ico = n => `<img class="ic" src="${Art.icon(n)}" alt="">`;
const gear = i => `<img class="gi" src="${Art.item(i)}" alt="">`;
const M = h => g.heroes[h], J = h => E.HEROES[M(h).job], face = h => pic(M(h).job), job = u => u.job ? `<small class="jb">${E.HEROES[u.job].name}</small>` : '';   // 용병 한 사람, 그 직업, 그림, 직업 이름표
const state = () => ({ g, view, sel, autoOn, fast, page, ...Admin.state() });
const save = () => Cloud.write(g);
const josa = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 44032) % 28 ? a : b);
const stTxt = o => Object.entries(o).map(([k, v]) => `${LBL[k]} +${v}`).join(', ');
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
const KIND = { fight: ['싸운다', '이기면 전리품 1개, 깨달음 1번'], elite: ['강적과 싸운다', '이기면 전리품 2개, 깨달음 2번'], boss: ['보스와 싸운다', '이기면 전리품 2개, 깨달음 2번'], event: ['샛길로 들어간다', '무슨 일이 있을지 모른다'], camp: ['불을 피운다', '쉬거나 짐을 뒤진다'] };
const track = r => `<ol class="track">${E.ROAD.map((c, i) => { const n = i + 1, on = n === r.n, k = c.kinds.length > 1 ? '갈림길' : { fight: '전투', boss: '보스', camp: '야영' }[c.kinds[0]]; return `<li class="${n < r.n || r.end?.how === 'won' ? 'past' : on ? 'on' : ''} k-${c.kinds[0]}" ${on ? 'aria-current="step"' : ''}><b>${n}</b><small>${k}</small></li>`; }).join('')}</ol>`;
const squad = r => `<div class="squad">${r.party.map(h => { const s = r.st[h], S = E.runStats(g, h), hp = Math.round(S.hp * s.hp), mp = Math.round(S.mp * s.mp), k = s.mp < .3 ? 'panic' : s.mp < .6 ? 'pant' : ''; return `<div>${face(h)}<span><b>${M(h).name} <small class="jb">${J(h).name}</small></b><span class="mini"><i style="width:${100 * s.hp}%"></i><b>${hp}/${S.hp}</b></span><span class="mini mp ${k}"><i style="width:${100 * s.mp}%"></i><b>${mp}/${S.mp}</b></span><span class="sks">${['A', 'B'].map(x => `<i class="${r.sk[h][x] ? 'on' : ''}">${E.skillOf(M(h).job, x).name}${r.sk[h][x] ? '' : ' 잠김'}</i>`).join('')}</span></span></div>`; }).join('')}</div>`;
const bag = r => Object.keys(r.bag).length ? `<div class="bag">${Object.entries(r.bag).map(([k, n]) => `<span title="${E.BOONS[k].desc}">${ico(E.BOONS[k].ic)}${E.BOONS[k].name}${n > 1 ? ` ×${n}` : ''}</span>`).join('')}</div>` : '';
function road() {
  const r = g.run, C = E.ROAD[r.n - 1], P = Math.round, pc = v => P(v * 100);
  const act = (d, t, s, x = '') => `<button ${d} class="${x}"><b>${t}</b><small>${s}</small></button>`;
  const body = {
    path: () => `<h2>${r.n}. ${C.name}</h2>${r.foes && C.sets ? `<div class="show foes" style="background-image:url(${Art.scene(C.scene)})"><div>${r.foes.map(f => pic(f, E.FOES[f].name)).join('')}</div></div>` : ''}<div class="opts">${C.kinds.map((k, i) => act(`data-enter="${k}"`, KIND[k][0], r.n === E.ROAD.length ? '원정의 마지막 싸움' : KIND[k][1], i ? '' : 'go')).join('')}</div>
      <p class="back"><button data-home>${homeAsk ? `정말 끝내기 (${r.gold}골드)` : '원정 끝내기'}</button><small>지금 끝내면 모은 골드를 모두 가져갑니다. 전멸하거나 전투 중에 후퇴하면 절반만 남습니다.</small></p>`,
    loot: () => `<h2>전리품 고르기</h2><p><small>이번 원정 동안만 모두에게 적용됩니다.${r.left > 1 ? ` ${r.left}개 고를 수 있습니다.` : ''}</small></p><div class="opts">${r.offer.map(k => act(`data-loot="${k}"`, `${ico(E.BOONS[k].ic)}${E.BOONS[k].name}`, E.BOONS[k].desc + (r.bag[k] ? `<br>지금 ${r.bag[k]}개` : ''))).join('')}</div>`,
    camp: () => `<h2>${C.name}</h2><p>어느 쪽을 골라도 숨은 가득 찹니다.</p><div class="opts">${act('data-camp="rest"', '상처를 돌본다', `모두 체력 ${pc(E.RUN.camp)}% 회복`, 'go')}${act('data-camp="loot"', '짐을 뒤진다', '전리품 1개를 고른다')}</div>`,
    event: () => `<h2>샛길</h2><p>${r.n > 5 ? '무너진 벽 너머에서 희미한 빛이 새어 나온다.' : '덤불 사이로 누군가 지나간 흔적이 있다.'}</p><div class="opts">${act('data-look="1"', '살펴본다', '70%는 좋은 일, 30%는 나쁜 일')}${act('data-look=""', '그냥 지나간다', '아무 일도 일어나지 않는다')}</div>`,
    end: () => { const e = r.end; return `<div class="end"><h2>${{ won: '원정 성공!', home: '무사히 돌아왔습니다', lost: '원정대가 쓰러졌습니다', fled: '후퇴했습니다' }[e.how]}</h2><p>${e.how === 'won' ? '열 번째 칸까지 모두 살아서 나왔습니다.' : `${e.at}번째 칸, ${C.name}에서 끝났습니다.`}</p><p class="gold">${e.gold}골드 획득${e.lost ? ` (${e.lost}골드를 잃음)` : ''}</p>${e.open.length ? `<p>${e.open.map(x => `${x.who}: ${x.name} 해금!`).join('<br>')}</p>` : ''}<p><small>원정 ${g.runs.n}번 중 ${g.runs.won}번 성공, 최고 기록 ${g.runs.best}칸</small></p><div><button class="go" data-endrun>확인</button></div></div>`; },
  }[r.phase];
  return `<section class="trip"><div class="top"><h3>원정</h3><span class="gold">모은 골드 ${r.gold}</span></div>${track(r)}${r.news.length ? `<div class="news" role="status">${r.news.map(x => `<p>${x}</p>`).join('')}</div>` : ''}<div class="box">${body ? body() : ''}</div>${squad(r)}${bag(r)}</section>`;
}
const map = () => `<section class="box depart"><div><h2>원정</h2><p>열 칸을 이어서 갑니다. 상처와 숨은 다음 칸까지 이어지고, 길에서 얻은 전리품과 깨달음은 그 원정에서만 쓸 수 있습니다.</p>${g.runs ? `<p><small>${g.runs.n}번 중 ${g.runs.won}번 성공, 최고 기록 ${g.runs.best}칸</small></p>` : ''}<p><small>출전: ${g.party.map(h => M(h).name).join(', ')}. 편성과 장비는 출발할 때의 것이 끝까지 갑니다.</small></p></div><button class="go" data-run>원정 떠나기</button></section>
<h2 class="prac">연습 전투</h2><p><small>전투마다 체력은 모두 회복됩니다. 골드는 주점에서 용병, 스킬, 장비를 얻는 데 씁니다.</small></p>
<div class="stages">${E.STAGES.map((s, i) => `<button data-stage="${i}" class="${i === g.cleared ? 'now' : ''}" ${i > g.cleared ? 'disabled' : ''}><div>${s.foes.map(f => pic(f)).join('')}</div><b>${i + 1}. ${s.name}</b><br><small>${i < g.cleared ? '클리어' : i === g.cleared ? '도전 가능' : '이전 스테이지를 깨면 열림'} / 보상 ${E.reward(i, i >= g.cleared)}골드</small></button>`).join('')}</div>
${Cloud.html()}<button data-reset>${resetAsk ? '정말 지우고 처음부터 시작' : '처음부터 다시'}</button>`;

// 전투 중 움직임. mo[유닛] = { m: 동작, t: 시작 시각 }. 화면을 다시 그려도 이어지도록 지난 시간만큼 앞당겨 재생한다
let mo = {};
const moved = u => mo[u.id] ? `mv-${mo[u.id].m}` : '';
function body(u) {
  const S = u.job && Art.skins[u.job], M = mo[u.id], now = performance.now();
  if (!S?.sheet) return pic(u.kind || u.job);
  const want = u.hp <= 0 ? 'down' : M?.m || 'idle', i = Art.MOVES.findIndex(m => m[0] === want), k = S.rows[i] === '1' ? want : 'idle';
  return `<span class="ani s-${u.job} a-${k} ${u.hp <= 0 ? k === 'down' ? M ? '' : 'still' : 'fall' : ''}" style="--t:${fast ? .5 : 1};animation-delay:-${Math.round(M && k === want ? now - M.t : now % 800)}ms"></span>`;
}
// 스킬 효과를 맞은 유닛마다 한 번씩 띄운다
function burst(r, k, job) {
  if (!Art.skins[job]?.['fx' + k]) return;
  new Set(r.ev.filter(e => e.t !== 'mp').map(e => e.id)).forEach(id => {
    const el = app.querySelector(`.scene [data-u="${id}"]`), im = el?.querySelector('img,.ani'); if (!im) return;
    const f = document.createElement('i'); f.className = `fxs f${k}-${job}`; f.style.cssText = `left:${im.offsetLeft + im.offsetWidth * (im.tagName === 'IMG' ? .5 : .42)}px;top:${im.offsetTop + im.offsetHeight * (im.tagName === 'IMG' ? .5 : .6)}px;--t:${fast ? .5 : 1}`;
    f.onanimationend = () => f.remove(); el.append(f);
  });
}
function battle() {
  const b = shown || g.battle, foes = b.units.filter(u => u.side === 'foe');
  const pos = [[40, 66], [36, 97], [14, 66], [11, 97]];
  const fp = foes.map(f => {
    const row = foes.filter(x => x.row === f.row), back = f.row === 'back';
    if (f.boss) return [back ? 82 : 70, 89];
    return [back ? 86 : 62, row.length === 1 ? 79 : row.indexOf(f) ? 97 : 57];
  });
  const unit = (u, [x, y], z) => {
    const i = u.intent, t = i && i.target && E.byId(b, i.target);
    const txt = i && u.hp > 0 ? (b.dark ? '???' : i.k === 'all' ? '전체 공격 예고' : i.k === 'guard' ? '방어막 준비' : t && t.hp > 0 ? `${t.name} ${Math.round(E.damage(u, t, i.mult))}` : '대상 변경') : '';
    return `<button class="unit ${u.side} ${u.boss ? 'boss' : ''} ${Art.custom[u.job]?.startsWith('data:') ? 'cu' : ''} ${u.hp <= 0 ? 'dead' : u.hidden ? 'hid' : ''} ${b.cur === u.id ? 'cur' : ''} ${moved(u)} ${u.row} ${picking && canPick(b, u) ? 'pick' : ''} ${look === u.id ? 'look' : ''}" data-u="${u.id}" style="left:${x}%;top:${y}%;z-index:${Math.round(y / 40)}" aria-label="${u.name}${u.job ? ` (${E.HEROES[u.job].name})` : ''}, 체력 ${u.hp}/${u.max}${E.shieldOf(u) ? ', 방어막 ' + E.shieldOf(u) : ''}">
    ${txt ? `<span class="int ${t && t.id === b.cur ? 'me' : ''}">${txt}</span>` : ''}${body(u)}<span class="nm">${u.name} ${u.hp}</span>${moodTag(u)}${u.hidden && u.hp > 0 ? '<span class="rw">숨음</span>' : ''}${E.rage(u) > 1 && u.hp > 0 ? `<span class="rg">격노 +${Math.round(E.rage(u) * 100 - 100)}%</span>` : ''}${E.shieldOf(u) && u.hp > 0 ? `<span class="sh">방어막 ${E.shieldOf(u)}, ${E.shieldLeft(u)}턴</span>` : ''}
    <div class="bar"><i style="width:${100 * u.hp / u.max}%"></i></div>${u.side === 'hero' ? `<div class="bar mp ${E.breathOf(u)}"><i style="width:${100 * u.mp / u.maxmp}%"></i></div>` : ''}</button>`;
  };
  return `<div class="fbar"><h2>${b.title || `${b.stage + 1}. ${E.STAGES[b.stage].name}`}</h2><button class="mob" data-table aria-pressed="${table}">능력치</button><button data-auto aria-pressed="${autoOn}">자동</button><button data-fast aria-pressed="${fast}">2배속</button><button data-quit>${quitAsk && !b.over ? b.run ? '골드 절반만' : '정말 후퇴' : b.over ? '나가기' : '후퇴'}</button></div>
  <div class="line">${E.preview(b, 18).map((id, n) => { const u = E.byId(b, id); return `<span class="${u.side === 'hero' ? 'h' : ''}" title="${u.name}">${pic(u.kind || u.job, u.name)}</span>${b.event && n === b.event.at - b.acts - 1 ? `<span class="evt" title="운명의 주사위">${ico('ev')}</span>` : ''}`; }).join('')}</div>${omen(b)}
  <div class="scene ${b.dark ? 'dark' : ''}" style="background-image:url(${Art.scene(b.stage)})">${b.units.filter(u => u.side === 'hero').map((u, i) => unit(u, pos[i])).join('')}${foes.map((f, i) => unit(f, fp[i])).join('')}</div>
  <aside class="ros ${table ? 'show-ros' : ''}">${roll(b)}</aside>
  <div class="cmd">${b.over ? over(b) : command(b)}</div>`;
}
const logs = (b, n) => `<div class="log">${b.log.slice(-n).map(l => `<div>${l}</div>`).join('')}</div>`;
// 전황표: 모든 유닛의 체력, 숨, 공격, 방어, 속도를 한눈에. 줄을 누르면 전투 화면에서 누른 것과 같다
function roll(b) {
  const row = u => { const m = (k, n, x) => `<span class="mini ${k} ${k === 'mp' ? E.breathOf(u) : ''}"><i style="width:${100 * n / x}%"></i><b>${n}/${x}</b></span>`, st = (k, v) => `<span class="${v > u[k] ? 'up' : v < u[k] ? 'dn' : ''}">${ico(k)}${v}</span>`;
    return `<button class="rr ${u.side} ${b.cur === u.id ? 'cur' : ''} ${look === u.id ? 'look' : ''} ${u.hp <= 0 ? 'out' : ''} ${picking && canPick(b, u) ? 'pick' : ''}" data-u="${u.id}"><span class="rf">${pic(u.kind || u.job)}</span><span class="rn"><b>${u.name}</b>${job(u)}${moodTag(u)}${E.shieldOf(u) && u.hp > 0 ? `<span class="sh">막 ${E.shieldOf(u)}</span>` : ''}</span><span class="rs">${st('atk', Math.round(E.power(u)))}${st('def', u.def)}${st('spd', Math.round(E.spd(u)))}</span><span class="rb">${m('hp', u.hp, u.max)}${u.side === 'hero' ? m('mp', u.mp, u.maxmp) : `<small>${E.TRAITS[E.traitOf(u)].name}, ${u.row === 'back' ? '후열' : '전열'}</small>`}</span></button>`; };
  const u = E.byId(b, look || b.cur || last) || b.units[0];
  return `<h3>아군</h3>${b.units.filter(u => u.side === 'hero').map(row).join('')}<h3>적</h3>${b.units.filter(u => u.side === 'foe').map(row).join('')}
  <div class="about"><b>${u.name}</b> ${job(u)} ${u.kind ? `${E.TRAITS[E.traitOf(u)].name}: ${E.TRAITS[E.traitOf(u)].desc}` : `${E.BREATH[E.breathOf(u)].name}: ${breathTxt(u)}`}${E.luckOf(u) || u.bold || u.buffs.length || u.taunt || u.hidden || E.rage(u) > 1 ? `<div class="tags">${states(u)}</div>` : ''}</div>${logs(b, 4)}`;
}
const over = b => b.run ? `<div class="end"><h2>${b.over.win ? '승리!' : '전멸했습니다'}</h2>${b.over.win ? `<p class="gold">${b.over.gold}골드를 챙겼습니다</p>` : ''}<div><button class="go" data-on>${g.run.phase === 'end' ? '원정 결과 보기' : '전리품 고르기'}</button></div></div>` : `<div class="end"><h2>${b.over.win ? '승리!' : '전멸했습니다'}</h2><p class="gold">${b.over.gold}골드 획득${b.over.first ? ' (첫 클리어 보너스 포함)' : ''}</p>
<p><small>${b.over.win ? (b.stage === 5 ? '마지막 스테이지까지 클리어했습니다.' : '가챠로 전력을 보강하고 다음으로 가 보세요.') : '가챠에서 장비를 뽑아 장착한 뒤 다시 도전해 보세요.'}</small></p>
<div>${b.over.win && b.stage < 5 ? `<button class="go" data-stage="${b.stage + 1}">다음 스테이지</button>` : `<button class="go" data-stage="${b.stage}">다시 도전</button>`}<button data-go="home">주점으로</button><button data-leave>스테이지 선택</button></div></div>`;
const states = u => `${E.luckOf(u) ? `<span class="rw">주사위 ${E.luckOf(u) > 0 ? '+' : ''}${E.luckOf(u)}</span>` : ''}${u.bold ? '<span class="rg">어둠 +20%</span>' : ''}${E.rage(u) > 1 ? `<span class="rg">격노 +${Math.round(E.rage(u) * 100 - 100)}%</span>` : ''}${u.taunt ? '<span class="sh">도발 중</span>' : ''}${u.hidden ? '<span class="rw">숨음</span>' : ''}${u.buffs.map(x => `<span class="sh">${LBL[x.k]} +${Math.round(x.m * 100 - 100)}%, ${x.t}번 남음</span>`).join('')}`;
const breathTxt = u => { const k = E.breathOf(u), C = E.CHOKE[E.HEROES[u.job].choke]; return k === 'choke' ? `질식하면 ${C.name}: ${C.desc}` : E.BREATH[k].desc + (k === 'panic' ? `. 숨이 다하면 ${C.name}` : ''); };
const moodTag = u => { const k = E.breathOf(u); return u.side === 'hero' && u.hp > 0 && k !== 'calm' ? `<span class="md ${k}">${E.BREATH[k].name}</span>` : ''; };
// 다가오는 이벤트 안내
function omen(b) {
  if (!b.event || b.over) return '';
  const left = b.event.at - b.acts, n = E.need(b), who = {}; E.alive(b).forEach(u => { const l = E.luckOf(u), k = u.kind ? E.FOES[u.kind].name : E.HEROES[u.job].name; if (l) who[k] = (who[k] || 0) + l; });
  const by = Object.entries(who).map(([k, l]) => `${k} ${l > 0 ? '+' : ''}${l}`).join(', ');
  return `<div class="omen ${left <= 3 ? 'near' : ''}">${ico('ev')}<div><b>${left > 0 ? `${left}턴 뒤 ` : ''}운명의 주사위</b> <span>12면 중 ${n} 이상이면 긍정${by ? ` (${by})` : ''}${b.dark ? `. 촛불이 꺼져 있다 (${b.dark}턴 남음)` : ''}</span><br><small>방어막이 있으면 악마의 속삭임과 낙석을 버틸 수 있다</small></div></div>`;
}
// 능력치 판: 체력과 숨은 막대, 공격/방어/속도는 아이콘 + 이 전투에서 가장 높은 유닛과 비교한 막대
function sheet(b, u) {
  const val = { atk: E.power, def: x => x.def, spd: E.spd }, sh = E.shieldOf(u);
  const big = (k, n, m) => `<div class="big ${k} ${k === 'mp' ? E.breathOf(u) : ''}">${ico(k)}<div><i style="width:${100 * n / m}%"></i><b>${LBL[k]} ${n} / ${m}</b></div></div>`;
  return `<div class="sheet ${u.side}-sheet"><div class="face ${u.side}">${pic(u.kind || u.job)}</div><div class="bars">${big('hp', u.hp, u.max)}${u.side === 'hero' ? big('mp', u.mp, u.maxmp) : ''}
  <div class="tags"><b>${u.name}</b>${job(u)}${u.side === 'hero' ? `<span class="md ${E.breathOf(u)}">${E.BREATH[E.breathOf(u)].name}</span>` : ''}<span class="rw">${u.row === 'back' ? '후열' : '전열'}</span>${sh ? `<span class="sh">방어막 ${sh}, ${E.shieldLeft(u)}턴 남음</span>` : ''}${states(u)}</div>${u.side === 'hero' ? `<div class="trait">${breathTxt(u)}</div>` : ''}${u.kind ? `<div class="trait"><b>${E.TRAITS[E.traitOf(u)].name}</b> ${E.TRAITS[E.traitOf(u)].desc}</div>` : ''}</div>
  <div class="trio">${Object.keys(val).map(k => { const v = val[k](u), top = Math.max(1, ...E.alive(b).map(val[k])), up = Math.round(v) - u[k]; return `<div class="${up > 0 ? 'up' : up < 0 ? 'down' : ''}">${ico(k)}<small>${LBL[k]}</small><b>${Math.round(v)}</b><span class="bar ${k}"><i style="width:${Math.min(100, 100 * v / top)}%"></i></span></div>`; }).join('')}</div></div>`;
}
// 고른 행동이 적을 노리는지 아군을 노리는지. 대상이 필요 없으면 null
const sideOf = (b, k) => k === 'atk' ? 'foe' : k === 'def' ? 'hero' : { enemy: 'foe', ally: 'hero' }[E.skillOf(E.byId(b, b.cur).job, k).tgt] || null;
const pickSide = b => picking && sideOf(b, picking);
const canPick = (b, t) => t.hp > 0 && t.side === pickSide(b) && (t.side === 'hero' || E.reach(b, 'foe').includes(t));
function picker(b, u) {
  const side = pickSide(b), k = 'AB'.includes(picking) ? E.skillOf(u.job, picking) : null;
  const q = picking === 'atk' ? '누구를 공격할까요?' : picking === 'def' ? '누구에게 방어막을 줄까요?' : `${k.name}: 대상을 고르세요`;
  const info = t => {
    if (side === 'foe' && !canPick(b, t)) return '전열을 먼저 쓰러뜨려야 해요';
    if (side === 'foe') return `체력 ${t.hp}, ${E.shieldOf(t) ? `방어막 ${E.shieldOf(t)}` : `방어 ${t.def}`}<br>예상 피해 ${Math.round(E.damage(u, t, k ? k.mult * E.skillPower(g, u.id, picking) : 1, k?.pierce))}`;
    if (picking !== 'def') return `체력 ${t.hp}/${t.max}`;
    if (b.dark) return `체력 ${t.hp}/${t.max}<br>어두워서 예고가 안 보임`;
    const d = E.threat(b, t, u); return `체력 ${t.hp}/${t.max}<br>${d ? `곧 받을 피해 ${d}` : '예고된 피해 없음'}`;
  };
  return `<div class="top"><h3>${q}</h3><button data-cancel>취소</button></div><div class="acts">${b.units.filter(t => t.side === side).map(t => `<button data-pick="${t.id}" ${canPick(b, t) ? '' : 'disabled'}><b>${t.name}${t === u ? ' (자신)' : ''} ${job(t)}</b><small>${t.hp > 0 ? info(t) : '쓰러짐'}</small></button>`).join('')}</div>`;
}
function command(b) {
  const u = b.cur && E.byId(b, b.cur), log = logs(b, 2);
  const L = look && E.byId(b, look);
  const own = u && u.side === 'hero' && u.mp > 0;
  if (L && !picking && !own) return `<div class="top"><h3>${L.name} 능력치</h3><button data-unlook>닫기</button></div>${sheet(b, L)}${log}`;
  if (!u || u.side === 'foe') return `<div class="top"><h3>${u ? josa(u.name, '이', '가') + ' 움직입니다' : '다음 행동을 기다리는 중'}</h3></div>${sheet(b, u || E.byId(b, last) || b.units[0])}${log}`;
  if (u.mp <= 0) return `<div class="top"><h3>${josa(u.name, '은', '는')} 숨을 쉴 수 없다. ${E.CHOKE[E.HEROES[u.job].choke].name}!</h3></div>${sheet(b, u)}<p class="cdesc">${E.CHOKE[E.HEROES[u.job].choke].desc}</p>${log}`;
  if (picking) return picker(b, u) + log;
    const sk = s => { const k = E.skillOf(u.job, s), lv = E.learned(g, u.id)[s], open = lv; return `<button data-act="${s}" ${!open || u.mp < k.cost || autoOn ? 'disabled' : ''}><b>${k.name}${lv > 1 ? ' Lv.' + lv : ''} <em>숨 ${k.cost}</em></b><small>${open ? k.desc : b.run ? '잠겨 있다. 원정 중 깨달음을 얻으면 열린다' : `봉인됨. ${cond(u.id, s)} 또는 스킬 가챠`}</small></button>`; };
  return `<div class="top turn"><h3>${u.name}의 차례 ${job(u)}</h3><small>캐릭터나 적을 누르면 자세히 볼 수 있어요</small></div>${sheet(b, L || u)}
  <div class="acts"><button data-act="atk" ${autoOn ? 'disabled' : ''}><b>공격</b><small>${E.breathOf(u) === 'panic' ? '공황: 대상이 무작위로 정해짐' : '적 하나를 골라 공격'}<br>숨 4 회복</small></button><button data-act="def" ${autoOn ? 'disabled' : ''}><b>방어</b><small>아군 한 명에게 방어막 ${E.shieldPower(u)}, ${E.SHIELD_TURNS}턴<br>숨 ${E.calming(u)} 회복</small></button>${sk('A')}${sk('B')}</div>`;
}
const cond = (h, s) => { const c = E.skillOf(M(h).job, s).cond, p = E.progress(g, h, s); return c.key === 'stage' ? `스테이지 ${c.n} 클리어` : `${E.COND[c.key]} ${p}/${c.n}`; };
const crew = () => [...g.party, ...E.mercs(g).filter(h => !g.party.includes(h))];   // 출전 중인 용병부터
const plus = h => M(h).lv > 1 ? ` +${M(h).lv - 1}` : '';
// 편성판. 자리를 먼저 누르고 용병을 고르거나, 용병을 고르고 자리를 누른다
// 전투 화면의 왼쪽 절반과 같은 배치. 오른쪽이 전열이고 적을 마주 본다
const seat = i => `${i > 1 ? '후열' : '전열'} ${i % 2 ? '아래' : '위'}`;
function board() {
  const say = put ? `${josa(M(put).name, '이', '가')} 설 자리를 누르세요` : pos !== null ? `${seat(pos)}에 세울 용병을 누르세요` : '바꿀 자리를 누르세요';
  return `<section class="box form ${put || pos !== null ? 'on' : ''}"><div class="top"><h2>출전 편성</h2>${put || pos !== null ? '<button data-unpos>취소</button>' : ''}</div><p class="gold" role="status">${say}</p>
  <div class="camp"><div class="scene" style="background-image:url(${Art.scene(Math.min(g.cleared, E.STAGES.length - 1))})"><i class="tag" style="left:27%">후열</i><i class="tag" style="left:70%">전열</i><i class="tag foes">적 →</i>
  ${g.party.map((h, i) => { const [x, y] = [[73, 57], [66, 97], [30, 57], [24, 97]][i]; return `<button class="post ${Art.custom[M(h).job]?.startsWith('data:') ? 'cu' : ''}" data-slot="${i}" aria-pressed="${pos === i}" aria-label="${seat(i)}, ${M(h).name} (${J(h).name})" style="left:${x}%;top:${y}%">${face(h)}<b class="nm">${M(h).name}${plus(h)}</b><small class="nm">${J(h).name}</small></button>`; }).join('')}</div>
  <div class="side"><div class="posts">${g.party.map((h, i) => { const s = E.stats(g, h); return `<p><small>${seat(i)}</small><b>${M(h).name}</b><small>체력 ${s.hp}, 공격 ${s.atk}, 방어 ${s.def}, 속도 ${s.spd}</small>${skills(h)}</p>`; }).join('')}</div>
  <p><small>적의 단일 공격은 전열이 먼저 맞습니다. 전열에는 체력과 방어가 높은 용병이 좋습니다.${g.run && g.run.phase !== 'end' ? ' 원정 중에 바꾼 편성과 장비는 다음 원정부터 적용됩니다.' : g.battle && !g.battle.over ? ' 전투 중에 바꾼 편성과 장비는 다음 전투부터 적용됩니다.' : ''}</small></p></div></div></section>`;
}
// 스킬 해금 표시. 풀린 것은 레벨, 봉인된 것은 조건을 채운 만큼 차오른다
const skills = h => `<span class="sks">${['A', 'B'].map(x => { const n = M(h).sk[x], k = E.skillOf(M(h).job, x), p = E.progress(g, h, x); return n ? `<i class="on" title="${k.name}">${x} 레벨 ${n}</i>` : `<i title="${k.name}, 봉인됨" style="--p:${100 * p / k.cond.n}%">${x}<s> 봉인</s> ${p}/${k.cond.n}</i>`; }).join('')}</span>`;
const opened = () => E.mercs(g).reduce((n, h) => n + !!M(h).sk.A + !!M(h).sk.B, 0);
const tabs = () => put || pos !== null ? compare() : `<h2>내 용병 <small>${E.mercs(g).length}/${E.CAP}명, 스킬 해금 ${opened()}/${E.mercs(g).length * 2}</small></h2><div class="tabs">${crew().map(h => `<button data-sel="${h}" aria-pressed="${sel === h}">${face(h)}${M(h).name}${plus(h)}<small>${J(h).name}${g.party.includes(h) ? ', 출전' : ''}</small>${skills(h)}</button>`).join('')}</div>`;
// 자리를 바꾸는 동안 용병 목록 대신 나오는 비교표. 기준은 그 자리의 용병이거나 자리를 기다리는 용병이다
function compare() {
  const base = put || g.party[pos], B = E.stats(g, base, bare), L = (put ? g.party : crew()).filter(h => h !== base);
  const row = h => {
    const s = E.stats(g, h, bare), me = h === base, i = g.party.indexOf(h), eq = Object.values(M(h).eq).filter(Boolean);
    const cells = Object.keys(LBL).map(k => { const n = s[k] - B[k]; return `<span><small>${LBL[k]}</small><b>${s[k]}</b><em class="${n > 0 ? 'up' : n < 0 ? 'dn' : ''}">${me ? '기준' : n > 0 ? `▲${n}` : n < 0 ? `▼${-n}` : '같음'}</em></span>`; }).join('');
    const inner = `<span class="who">${face(h)}<span><b>${M(h).name}${plus(h)}</b> <small>${J(h).name}, ${i < 0 ? '대기 중' : seat(i)}</small>${skills(h)}</span></span><span class="cells">${cells}</span><span class="worn ${bare ? 'off' : ''}">${eq.length ? eq.map(gear).join('') : '<small>장비 없음</small>'}</span>`;
    return me ? `<div class="cmp me">${inner}</div>` : `<button class="cmp" data-${put ? `slot="${i}"` : `sel="${h}"`}>${inner}</button>`;
  };
  return `<section class="cmps"><div class="top"><h2>${josa(M(base).name, '과', '와')} 비교</h2><div class="pre" role="group" aria-label="비교 방식"><button data-bare="" aria-pressed="${!bare}">장비 포함</button><button data-bare="1" aria-pressed="${bare}">장비 빼고</button></div></div>
  <p><small>누르면 ${put ? '그 자리에 대신 섭니다' : '이 자리로 옵니다'}. 자리를 바꿔도 장비는 각자 그대로 끼고 있습니다.</small></p>${[base, ...L].map(row).join('')}</section>`;
}
function farewell() {
  const L = E.heirs(g, sel), n = M(sel).name, btn = (k, t) => `<button data-bye="${k}">${bye === k ? `정말 ${josa(n, '을', '를')} 보내기` : t}</button>`;
  return `<div class="sk"><h3>은퇴</h3>${E.busyMerc(g, sel) ? '<p>출전하거나 전투, 원정 중인 용병은 은퇴할 수 없습니다.</p>'
    : `<p>${josa(n, '은', '는')} 용병단을 떠나고 돌아오지 않습니다. 배운 스킬은 사라지고 장비는 남습니다. ${L.length ? '같은 직업의 동료 한 명에게 강화를 물려줍니다.' : '강화를 물려줄 같은 직업의 동료가 없어 골드를 받습니다.'}</p><div class="pre">${L.length ? L.map(h => btn(h, `${M(h).name}${plus(h)}에게 +${Math.min(M(sel).lv, E.MAXLV - M(h).lv)}`)).join('') : btn('gold', `${E.GACHA.hero.refund}골드 받고 보내기`)}</div>`}</div>`;
}
function team() {
  const s = E.stats(g, sel), H = M(sel), base = J(sel);
  const items = Object.keys(g.inv).filter(i => !E.ITEMS[i].who || E.ITEMS[i].who === base.w);
  return `${board()}${tabs()}<div class="two"><section class="box"><h2>${H.name} <small class="jb">${base.name}</small> <span class="gold">${rank(H.job)}${plus(sel)}</span> <small>${g.party.includes(sel) ? (g.party.indexOf(sel) > 1 ? '후열 출전' : '전열 출전') : '대기 중'}</small></h2><button class="${g.party.includes(sel) ? '' : 'go '}wide" data-put="${sel}">${g.party.includes(sel) ? '자리 바꾸기' : '출전시키기'}</button><div class="stat">${Object.keys(LBL).map(k => `<div>${ico(k)}<small>${LBL[k]}</small>${s[k]}${s[k] > base[k] ? `<small class="r2">+${s[k] - base[k]}</small>` : ''}</div>`).join('')}</div>
  ${base.luck ? `<div class="sk"><h3>이벤트 주사위 ${base.luck > 0 ? '+' : ''}${base.luck}</h3><p>출전해 살아 있는 동안 ${base.luck > 0 ? '긍정' : '부정'} 이벤트가 더 자주 나옵니다.</p></div>` : ''}<div class="sk"><h3>숨이 다하면: ${E.CHOKE[base.choke].name}</h3><p>${E.CHOKE[base.choke].desc}</p></div>
  ${['A', 'B'].map(x => { const k = E.skillOf(H.job, x), p = E.progress(g, sel, x); return `<div class="sk"><h3>${k.name} <small>숨 ${k.cost}</small></h3><p>${k.desc}</p>${H.sk[x] ? `<small class="r2">레벨 ${H.sk[x]}</small>` : `<small>봉인됨. ${cond(sel, x)}, 또는 스킬 가챠에서 획득</small><div class="bar"><i style="width:${100 * p / k.cond.n}%"></i></div>`}</div>`; }).join('')}${farewell()}</section>
  <section class="box"><h2>장비</h2>${Object.entries(E.SLOTS).map(([sl, nm]) => { const L = items.filter(i => E.ITEMS[i].slot === sl).sort((a, b) => E.ITEMS[b].rare - E.ITEMS[a].rare); return `<h3 style="margin-top:12px">${nm}</h3>${L.map(i => { const w = E.wearer(g, i); return `<button class="item" data-eq="${i}" aria-pressed="${w === sel}">${gear(i)}<span>${E.ITEMS[i].name} +${g.inv[i] - 1}<br><small style="color:inherit">${RN[E.ITEMS[i].rare]}, ${stTxt(E.itemStats(i, g.inv[i]))}</small></span><small style="color:inherit">${w === sel ? '장착 중' : w ? M(w).name + ' 장착' : '장착'}</small></button>`; }).join('') || '<small>아직 없습니다. 장비 가챠에서 얻을 수 있어요.</small>'}`; }).join('')}</section></div>`;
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
  const pool = E.skillPool(g), sealed = pool.filter(([h, s]) => !g.heroes[h].sk[s]).length, mine = crew(), any = mine.some(h => g.heroes[h].sk.A || g.heroes[h].sk.B);
  return `<section class="box"><h2>스킬 두루마리</h2><p>보유한 용병 ${mine.length}명의 스킬 중 하나가 무작위로 나옵니다. <b>${G.party}%는 출전 중인 4명</b>의 스킬입니다. 봉인된 스킬이면 해금되고, 이미 배운 스킬이면 레벨이 올라 효과가 10%씩 강해집니다.</p>
  <p class="gold">${!pool.length ? '모든 스킬이 최대 레벨입니다.' : !any ? '첫 뽑기는 반드시 스킬이 해금됩니다.' : sealed ? `봉인된 스킬 확률 ${G.rate}%, 확정까지 ${Math.max(1, G.pity - g.pity.skill)}회` : '모두 해금했습니다. 이제 강화만 나옵니다.'}</p>${pullBtns('skill', !pool.length)}</section>${resBox()}
  <div class="skl">${mine.map(h => `<div>${face(h)}<b>${M(h).name} <small class="jb">${J(h).name}${g.party.includes(h) ? ', 출전' : ''}</small></b>${['A', 'B'].map(s => { const k = E.skillOf(M(h).job, s), lv = g.heroes[h].sk[s]; return `<span class="${lv ? '' : 'no'}" title="${k.desc}">${k.name}<small class="${lv ? 'r2' : ''}">${lv ? lv >= E.MAXLV ? '최대' : `Lv.${lv}` : '봉인'}</small></span>`; }).join('')}</div>`).join('')}</div>`;
}
function gearPage(G) {
  const by = Object.keys(E.ITEMS), who = { war: '검', rog: '단검', mag: '지팡이', cle: '철퇴와 홀' };
  return `<section class="box"><h2>장비 상자</h2><p>모든 무기, 갑옷, 장신구가 나옵니다. 같은 장비는 최대 +4까지 강화되고, 그 뒤에는 ${G.refund}골드를 돌려받습니다.</p>${odds(G.rate, RN)}
  <p class="gold">전설 확정까지 ${G.pity - g.pity.gear}회</p>${pullBtns('gear')}</section>${resBox()}
  <div class="dex gear">${by.map(i => { const I = E.ITEMS[i], o = g.inv[i]; return `<div class="${o ? '' : 'no'}">${gear(i)}<b class="r${I.rare}">${I.name}</b><small>${I.who ? who[I.who] : E.SLOTS[I.slot]}, ${stTxt(E.itemStats(i, o || 1))}</small><small>${o ? `보유 +${o - 1}` : '미보유'}</small></div>`; }).join('')}</div>`;
}

// ---- 전투 진행 ----
const wait = (f, ms) => { clearTimeout(timer); timer = setTimeout(f, fast ? ms / 2 : ms); };
function step() {
  clearTimeout(timer);
  const b = g.battle; if (!b || b.over || view !== 'map') return;
  mo = {}; if (!b.cur) E.next(g);
  busy = false; if (!autoOn && E.byId(b, b.cur).side === 'hero') look = null;
  render();
  const u = E.byId(b, b.cur);
  if (u.side === 'foe') wait(() => run(null), 550); else if (u.mp <= 0) wait(() => run({ k: 'def' }), 1500); else if (autoOn) wait(() => run(E.auto(g)), 450);
}
function run(cmd) {
  if (busy) return;
  const u = E.byId(g.battle, g.battle.cur), guard = u.intent?.k === 'guard', r = E.act(g, cmd); if (!r) return;
  const t = performance.now(), k = r.choke || !cmd ? null : cmd.k, S = Art.skins[u.job], m = r.choke ? 'skill' : u.kind ? guard ? null : 'attack' : { atk: 'attack', A: 'skill', B: 'skill' }[k];
  mo = {}; r.ev.forEach(e => { if (e.t === 'dmg' && e.n) mo[e.id] = { m: E.byId(r.before || g.battle, e.id).hp > 0 ? 'hurt' : 'down', t }; });
  if (m) mo[u.id] = { m, t };
  busy = true; picking = null; last = r.actor; shown = r.before; save(); render();
  const hit = () => { pops(r.ev); if (k === 'A' || k === 'B') burst(r, k, u.job); }, slow = m && S?.sheet;
  if (slow) setTimeout(hit, fast ? 150 : 300); else hit();   // 모션이 있으면 무기가 닿을 때쯤 숫자를 띄운다
  if (r.unlocked.length) toast(r.unlocked.map(x => `${x.who}: ${x.name} 해금!`).join('  '));
  wait(r.event ? () => rollDie(r) : done, r.choke ? 1300 : slow && m === 'skill' || S?.['fx' + k] ? 1050 : 750);
}
const done = () => { clearFx(); busy = false; step(); };
function pops(list) {
  const count = {};
  list.forEach(e => {
    const el = app.querySelector(`.scene [data-u="${e.id}"]`); if (!el) return;
    const p = document.createElement('span'), n = count[e.id] = (count[e.id] || 0) + 1;
    p.className = 'pop'; p.style.top = 5 + n * 14 + '%';
    p.textContent = e.t === 'dmg' ? e.block ? (e.n ? `-${e.n} (${e.block} 막음)` : `${e.block} 막음`) : `-${e.n}` : e.t === 'heal' ? `+${e.n}` : e.t === 'mp' ? `숨 ${e.n > 0 ? '+' : ''}${e.n}` : e.s;
    p.style.color = e.t === 'dmg' ? '#fff' : e.t === 'heal' ? '#a6f08a' : e.t === 'mp' ? (e.n > 0 ? '#8fd0ff' : '#ff8f7a') : '#ffd166';
    el.append(p); if (e.t === 'dmg') { el.classList.add('hurt'); setTimeout(() => el.classList.remove('hurt'), 130); }
  });
}
// ---- 이벤트 연출 ---- 주사위 → 결과 → 이벤트 효과. 전장이 다시 그려져도 남도록 전장 위에 따로 띄운다
let fx = null;
const clearFx = () => { fx?.remove(); fx = null; shown = null; };
function layer() {
  const r = app.querySelector('.scene')?.getBoundingClientRect(); fx?.remove(); if (!r) { fx = null; return; }
  fx = document.createElement('div'); fx.className = 'fx'; fx.setAttribute('role', 'status'); fx.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;--t:${fast ? .5 : 1}`; document.body.append(fx);
}
const shake = () => { if (!matchMedia('(prefers-reduced-motion:reduce)').matches) app.querySelector('.scene')?.animate([0, -7, 6, -4, 3, 0].map((x, i) => ({ transform: `translate(${x}px,${i % 2 ? 4 : 0}px)` })), { duration: 380, easing: 'steps(6)' }); };
function rollDie(r) {
  layer(); if (!fx) return done();
  const good = r.dice.die >= r.dice.need, box = fx;
  box.innerHTML = `<div class="die"><img src="${Art.prop('die')}" alt=""><b></b></div><p class="odd">${r.dice.need} 이상이면 긍정</p>`;
  const n = box.querySelector('b'); let i = 0;
  (function spin() { if (!box.isConnected) return; if (i++ < 11) { n.textContent = 1 + Math.floor(Math.random() * 12); setTimeout(spin, (40 + i * 9) * (fast ? .5 : 1)); } else { n.textContent = r.dice.die; box.classList.add(good ? 'good' : 'bad', 'set'); box.querySelector('.odd').textContent = `${r.dice.die}! ${good ? '긍정' : '부정'}`; } })();
  wait(() => strike(r), 1900);
}
function strike(r) {
  const V = E.EVENTS[r.event], id = r.evs[0]?.id, at = app.querySelector(`.scene [data-u="${id}"]`), many = (n, f) => Array.from({ length: n }, (_, i) => f(i, Math.random)).join('');
  const pos = at ? `--x:${at.style.left};--y:${at.style.top}` : '';
  layer(); if (!fx) return done();
  fx.classList.add('ev-' + r.event);
  fx.innerHTML = {
    air: () => many(16, (i, q) => `<i style="top:${5 + q() * 88}%;width:${18 + q() * 30}%;animation-delay:calc(${(q() * .9).toFixed(2)}s*var(--t))"></i>`),
    warm: () => `<i class="ray" style="${pos}"></i>` + many(12, (i, q) => `<i class="mote" style="${pos};--d:${Math.round(q() * 90 - 45)}px;animation-delay:calc(${(q() * .9).toFixed(2)}s*var(--t))"></i>`),
    lucky: () => `<img class="boulder" style="${pos}" src="${Art.prop('rock')}" alt="">`,
    rock: () => `<img class="boulder" style="${pos}" src="${Art.prop('rock')}" alt="">`,
    whisper: () => many(5, (i, q) => `<i style="top:${i * 18}%;animation-delay:calc(${-i * .3}s*var(--t))"></i>`) + ['숨을 멈춰', '두고 가', '너도 곧', '아무도 안 와', '포기해'].map((s, i) => `<em style="left:${6 + i * 19}%;top:${[36, 62, 44, 72, 32][i]}%;animation-delay:calc(${i * .16}s*var(--t))">${s}</em>`).join(''),
    candle: () => many(5, i => `<img src="${Art.prop('wick')}" alt="" style="left:${10 + i * 18}%;animation-delay:calc(${.15 + i * .2}s*var(--t))">`),
    face: () => many(26, (i, q) => `<i style="left:${q() * 110}%;top:${q() * -40}%;animation-delay:calc(${(q() * .5).toFixed(2)}s*var(--t))"></i>`) + '<u></u>',
  }[r.event]() + `<div class="strike ${V.good ? 'good' : 'bad'}">${V.name}<small>${V.desc}</small></div>`;
  const heavy = ['rock', 'lucky', 'face'].includes(r.event);
  wait(() => { shown = null; mo = {}; render(); pops(r.evs); if (heavy) shake(); wait(done, 1500); }, 550);
}
const go = v => { clearTimeout(timer); scrollTo(0, 0); clearFx(); busy = false; picking = pos = put = null; resetAsk = false; view = v; render(); step(); };
document.addEventListener('click', ev => {
  const t = ev.target.closest('button'); if (!t) return; const d = t.dataset, b = g.battle;
  const mine = b && !b.over && b.cur && E.byId(b, b.cur).side === 'hero' && E.byId(b, b.cur).mp > 0 && !busy && !autoOn;
  if (!d.bye) bye = null;
  if (!('home' in d)) homeAsk = false;
  if (d.go) { if (d.go === 'map' && view === 'map' && b && !b.over) return; if (b && b.over) g.battle = null; results = []; go(d.go); }
  else if (d.stage) { if (g.run) return; table = false; E.startBattle(g, +d.stage); look = last = null; go('map'); }
  else if ('quit' in d && b && !b.over && !quitAsk) { quitAsk = true; t.textContent = b.run ? '골드 절반만' : '정말 후퇴'; setTimeout(() => { quitAsk = false; const q = $('[data-quit]'); if (q && g.battle && !g.battle.over) q.textContent = '후퇴'; }, 3000); }
  else if ('leave' in d || 'quit' in d) { quitAsk = false; if (b?.run && !b.over) E.endRun(g, 'fled'); g.battle = null; go('map'); }
  else if ('on' in d) { g.battle = null; go('map'); }
  else if ('run' in d) { g.battle = null; table = false; look = last = null; E.startRun(g); go('map'); }
  else if (d.enter) { look = last = null; E.enter(g, d.enter); go('map'); }
  else if (d.loot) { E.takeLoot(g, d.loot); go('map'); }
  else if (d.camp) { E.camp(g, d.camp); go('map'); }
  else if ('look' in d) { E.search(g, !!d.look); go('map'); }
  else if ('home' in d) { if (homeAsk) { homeAsk = false; E.endRun(g, 'home'); } else homeAsk = true; render(); }
  else if ('endrun' in d) { g.run = null; go('map'); }
  else if ('table' in d) { table = !table; render(); }
  else if ('auto' in d) { autoOn = !autoOn; picking = null; if (busy) render(); else step(); }
  else if ('fast' in d) { fast = !fast; t.setAttribute('aria-pressed', fast); }
  else if (d.u) { const u = E.byId(b, d.u); if (picking && mine && canPick(b, u)) table = false, run({ k: picking, target: u.id }); else if (!picking && b && !b.over && u.hp > 0) { look = look === u.id ? null : u.id; render(); } }
  else if ('unlook' in d) { look = null; render(); }
  else if (d.pick) { if (mine && picking) run({ k: picking, target: d.pick }); }
  else if ('cancel' in d) { picking = null; render(); }
  else if (d.act) { if (!mine) return; const k = d.act; look = null; if (sideOf(b, k) && !(sideOf(b, k) === 'foe' && E.breathOf(E.byId(b, b.cur)) === 'panic')) { picking = k; render(); } else run({ k }); }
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
  if (why === 'roster') { const had = !!g.battle; E.sync(g); if (!E.mercs(g).includes(sel)) sel = g.party[0]; save(); if (view === 'admin') return; if (had && !g.battle) return go('map'); if (!busy) render(); }
  else if (why === 'owner') { $('#adm').hidden = !Admin.owner; if (view === 'admin' && !Admin.owner) go('home'); }
  else if (view === 'admin') render();
}
function adopt(x) {
  g = x?.v === 1 ? x : E.newGame();
  E.sync(g); if (g.battle) E.setRows(g.battle);
  if (!E.mercs(g).includes(sel)) sel = g.party[0];
}
function start(s) {
  const saved = Cloud.read();
  Admin.boot(changed, s);
  adopt(s?.g || saved);
  if (s?.view) ({ view, sel, autoOn, fast, page = 'skill' } = s); else if (g.battle) view = 'map';
  if (!E.mercs(g).includes(sel)) sel = g.party[0];
  save(); render(); step();   // 새로 붙인 이름을 바로 저장한다
  Cloud.boot({ load: x => { adopt(x); save(); autoOn = false; results = []; look = last = null; go(view === 'home' && g.battle ? 'map' : view === 'admin' ? 'home' : view); }, note: toast, gift: rows => {
    const n = rows.filter(r => r.id > (g.gift || 0)); if (!n.length) return;
    const sum = n.reduce((a, r) => a + r.gold, 0); g.gold += sum; g.gift = n[n.length - 1].id; save(); $('#gold').textContent = `골드 ${g.gold}`; toast(`${sum}골드를 받았습니다!`);
    if (view !== 'admin' && !g.battle) render();
  }, draw: () => { head(); if (view === 'home' || view === 'map' && !g.battle) render(); }, auth: Admin.recheck });
}
const hot = window.claude?.hot;
hot?.snapshot?.(state);
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
