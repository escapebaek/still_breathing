{
const E = Engine, $ = s => document.querySelector(s), app = $('#app'), KEY = 'merc-proto-1';
const roster = () => Object.keys(E.HEROES), LBL = { hp: '체력', mp: '마나', atk: '공격', def: '방어', spd: '속도' }, RN = { 1: '일반', 2: '희귀', 3: '전설' };
let g, view = 'map', sel = 'war', picking = null, look = null, autoOn = false, fast = false, busy = false, results = [], last = null, timer = 0, resetAsk = false;
const pic = (id, alt = '') => `<img src="${Art.sprite(id)}" alt="${alt}">`;
const ico = n => `<img class="ic" src="${Art.icon(n)}" alt="">`;
const state = () => ({ g, view, sel, autoOn, fast, ...Admin.state() });
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(g)); } catch {} };
const josa = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 44032) % 28 ? a : b);
const stTxt = o => Object.entries(o).map(([k, v]) => `${LBL[k]} +${v}`).join(', ');
let toastT;
function toast(s) { $('#toast').textContent = s; $('#toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $('#toast').hidden = true, 3200); }

function render() {
  $('#gold').textContent = `골드 ${g.gold}`;
  document.querySelectorAll('[data-go]').forEach(b => b.setAttribute('aria-pressed', b.dataset.go === view));
  $('#adm').hidden = !Admin.owner;
  app.innerHTML = view === 'admin' ? Admin.html() : view === 'team' ? team() : view === 'gacha' ? gacha() : g.battle ? battle() : map();
  if (view === 'admin') Admin.mounted();
}
const map = () => `<h2>어디로 갈까요?</h2><p><small>전투마다 체력은 모두 회복됩니다. 골드는 가챠에서 스킬과 장비를 얻는 데 씁니다.</small></p>
<div class="stages">${E.STAGES.map((s, i) => `<button data-stage="${i}" class="${i === g.cleared ? 'now' : ''}" ${i > g.cleared ? 'disabled' : ''}><div>${s.foes.map(f => pic(f)).join('')}</div><b>${i + 1}. ${s.name}</b><br><small>${i < g.cleared ? '클리어' : i === g.cleared ? '도전 가능' : '이전 스테이지를 깨면 열림'} / 보상 ${100 + 40 * i + (i >= g.cleared ? 100 : 0)}골드</small></button>`).join('')}</div>
<p style="margin-top:16px"><small>진행 상황은 이 브라우저에만 저장됩니다.</small></p><button data-reset>${resetAsk ? '정말 지우고 처음부터 시작' : '처음부터 다시'}</button>`;

function battle() {
  const b = g.battle, foes = b.units.filter(u => u.side === 'foe');
  const pos = [[40, 66], [36, 97], [14, 66], [11, 97]];
  const fp = foes.map(f => {
    const row = foes.filter(x => x.row === f.row), back = f.row === 'back';
    if (f.boss) return [back ? 82 : 70, 89];
    return [back ? 86 : 62, row.length === 1 ? 79 : row.indexOf(f) ? 97 : 57];
  });
  const unit = (u, [x, y], z) => {
    const i = u.intent, t = i && i.target && E.byId(b, i.target);
    const txt = i && u.hp > 0 ? (i.k === 'all' ? '전체 공격 예고' : i.k === 'guard' ? '방어막 준비' : t && t.hp > 0 ? `${t.name} ${Math.round(E.damage(u, t, i.mult))}` : '대상 변경') : '';
    return `<button class="unit ${u.side} ${u.boss ? 'boss' : ''} ${Art.custom[u.id]?.startsWith('data:') ? 'cu' : ''} ${u.hp <= 0 ? 'dead' : ''} ${b.cur === u.id ? 'cur' : ''} ${u.row} ${picking && canPick(b, u) ? 'pick' : ''} ${look === u.id ? 'look' : ''}" data-u="${u.id}" style="left:${x}%;top:${y}%;z-index:${Math.round(y / 40)}" aria-label="${u.name}, 체력 ${u.hp}/${u.max}${E.shieldOf(u) ? ', 방어막 ' + E.shieldOf(u) : ''}">
    ${txt ? `<span class="int ${t && t.id === b.cur ? 'me' : ''}">${txt}</span>` : ''}${pic(u.kind || u.id)}<span class="nm">${u.name} ${u.hp}</span>${E.rage(u) > 1 && u.hp > 0 ? `<span class="rg">격노 +${Math.round(E.rage(u) * 100 - 100)}%</span>` : ''}${E.shieldOf(u) && u.hp > 0 ? `<span class="sh">방어막 ${E.shieldOf(u)}, ${E.shieldLeft(u)}턴</span>` : ''}
    <div class="bar"><i style="width:${100 * u.hp / u.max}%"></i></div>${u.side === 'hero' ? `<div class="bar mp"><i style="width:${100 * u.mp / u.maxmp}%"></i></div>` : ''}</button>`;
  };
  return `<div class="top"><h3>${b.stage + 1}. ${E.STAGES[b.stage].name}</h3><nav><button data-auto aria-pressed="${autoOn}">자동</button><button data-fast aria-pressed="${fast}">2배속</button><button data-quit>후퇴</button></nav></div>
  <div class="line"><small>행동 순서</small>${E.preview(b, 14).map(id => { const u = E.byId(b, id); return `<span class="${u.side === 'hero' ? 'h' : ''}" title="${u.name}">${pic(u.kind || id, u.name)}</span>`; }).join('')}</div>
  <div class="scene" style="background-image:url(${Art.scene(Math.floor(b.stage / 2))})">${b.units.filter(u => u.side === 'hero').map((u, i) => unit(u, pos[i])).join('')}${foes.map((f, i) => unit(f, fp[i])).join('')}</div>
  <div class="cmd">${b.over ? over(b) : command(b)}</div>`;
}
const over = b => `<div class="end"><h2>${b.over.win ? '승리!' : '전멸했습니다'}</h2><p class="gold">${b.over.gold}골드 획득${b.over.first ? ' (첫 클리어 보너스 포함)' : ''}</p>
<p><small>${b.over.win ? (b.stage === 5 ? '마지막 스테이지까지 클리어했습니다.' : '가챠로 전력을 보강하고 다음으로 가 보세요.') : '가챠에서 장비를 뽑아 장착한 뒤 다시 도전해 보세요.'}</small></p>
<div>${b.over.win && b.stage < 5 ? `<button class="go" data-stage="${b.stage + 1}">다음 스테이지</button>` : `<button class="go" data-stage="${b.stage}">다시 도전</button>`}<button data-go="gacha">가챠</button><button data-leave>스테이지 선택</button></div></div>`;
// 능력치 판: 체력과 마나는 막대, 공격/방어/속도는 아이콘 + 이 전투에서 가장 높은 유닛과 비교한 막대
function sheet(b, u) {
  const val = { atk: E.power, def: x => x.def, spd: E.spd }, sh = E.shieldOf(u);
  const big = (k, n, m) => `<div class="big ${k}">${ico(k)}<div><i style="width:${100 * n / m}%"></i><b>${LBL[k]} ${n} / ${m}</b></div></div>`;
  return `<div class="sheet"><div class="face ${u.side}">${pic(u.kind || u.id)}</div><div class="bars">${big('hp', u.hp, u.max)}${u.side === 'hero' ? big('mp', u.mp, u.maxmp) : ''}
  <div class="tags"><span class="rw">${u.row === 'back' ? '후열' : '전열'}</span>${sh ? `<span class="sh">방어막 ${sh}, ${E.shieldLeft(u)}턴 남음</span>` : ''}${E.rage(u) > 1 ? `<span class="rg">격노 +${Math.round(E.rage(u) * 100 - 100)}%</span>` : ''}${u.taunt ? '<span class="sh">도발 중</span>' : ''}${u.buffs.map(x => `<span class="sh">${LBL[x.k]} +${Math.round(x.m * 100 - 100)}%, ${x.t}번 남음</span>`).join('')}</div>${u.kind ? `<div class="trait"><b>${E.TRAITS[E.traitOf(u)].name}</b> ${E.TRAITS[E.traitOf(u)].desc}</div>` : ''}</div>
  <div class="trio">${Object.keys(val).map(k => { const v = val[k](u), top = Math.max(1, ...E.alive(b).map(val[k])), up = Math.round(v) > u[k]; return `<div class="${up ? 'up' : ''}">${ico(k)}<small>${LBL[k]}</small><b>${Math.round(v)}</b><span class="bar ${k}"><i style="width:${Math.min(100, 100 * v / top)}%"></i></span></div>`; }).join('')}</div></div>`;
}
// 고른 행동이 적을 노리는지 아군을 노리는지. 대상이 필요 없으면 null
const sideOf = (b, k) => k === 'atk' ? 'foe' : k === 'def' ? 'hero' : { enemy: 'foe', ally: 'hero' }[E.skillOf(b.cur, k).tgt] || null;
const pickSide = b => picking && sideOf(b, picking);
const canPick = (b, t) => t.hp > 0 && t.side === pickSide(b) && (t.side === 'hero' || E.reach(b, 'foe').includes(t));
function picker(b, u) {
  const side = pickSide(b), k = 'AB'.includes(picking) ? E.skillOf(u.id, picking) : null;
  const q = picking === 'atk' ? '누구를 공격할까요?' : picking === 'def' ? '누구에게 방어막을 줄까요?' : `${k.name}: 대상을 고르세요`;
  const info = t => {
    if (side === 'foe' && !canPick(b, t)) return '전열을 먼저 쓰러뜨려야 해요';
    if (side === 'foe') return `체력 ${t.hp}, ${E.shieldOf(t) ? `방어막 ${E.shieldOf(t)}` : `방어 ${t.def}`}<br>예상 피해 ${Math.round(E.damage(u, t, k?.mult, k?.pierce))}`;
    if (picking !== 'def') return `체력 ${t.hp}/${t.max}`;
    const d = E.threat(b, t, u); return `체력 ${t.hp}/${t.max}<br>${d ? `곧 받을 피해 ${d}` : '예고된 피해 없음'}`;
  };
  return `<div class="top"><h3>${q}</h3><button data-cancel>취소</button></div><div class="acts">${b.units.filter(t => t.side === side).map(t => `<button data-pick="${t.id}" ${canPick(b, t) ? '' : 'disabled'}><b>${t.name}${t === u ? ' (자신)' : ''}</b><small>${t.hp > 0 ? info(t) : '쓰러짐'}</small></button>`).join('')}</div>`;
}
function command(b) {
  const u = b.cur && E.byId(b, b.cur), log = `<div class="log">${b.log.slice(-2).map(l => `<div>${l}</div>`).join('')}</div>`;
  const L = look && E.byId(b, look);
  if (L && !picking) return `<div class="top"><h3>${L.name} 능력치</h3><button data-unlook>닫기</button></div>${sheet(b, L)}${log}`;
  if (!u || u.side === 'foe') return `<div class="top"><h3>${u ? josa(u.name, '이', '가') + ' 움직입니다' : '다음 행동을 기다리는 중'}</h3></div>${sheet(b, u || E.byId(b, last) || b.units[0])}${log}`;
  if (picking) return picker(b, u) + log;
    const sk = s => { const k = E.skillOf(u.id, s), open = g.heroes[u.id].sk[s]; return `<button data-act="${s}" ${!open || u.mp < k.cost || autoOn ? 'disabled' : ''}><b>${k.name} <em>마나 ${k.cost}</em></b><small>${open ? k.desc : `봉인됨. ${cond(u.id, s)} 또는 가챠`}</small></button>`; };
  return `<div class="top"><h3>${u.name}의 차례</h3><small>캐릭터나 적을 누르면 능력치를 볼 수 있어요</small></div>${sheet(b, u)}
  <div class="acts"><button data-act="atk" ${autoOn ? 'disabled' : ''}><b>공격</b><small>적 하나를 골라 공격<br>마나 소모 없음, 4 회복</small></button><button data-act="def" ${autoOn ? 'disabled' : ''}><b>방어</b><small>자신이나 아군에게 방어막 ${E.shieldPower(u)} (${E.SHIELD_TURNS}턴)<br>마나 소모 없음, 12 회복</small></button>${sk('A')}${sk('B')}</div>${log}`;
}
const cond = (h, s) => { const c = E.skillOf(h, s).cond, p = E.progress(g, h, s); return c.key === 'stage' ? `스테이지 ${c.n} 클리어` : `${E.COND[c.key]} ${p}/${c.n}`; };
const tabs = () => `<div class="tabs">${roster().map(h => `<button data-sel="${h}" aria-pressed="${sel === h}">${pic(h)}${E.HEROES[h].name}</button>`).join('')}</div>`;
function team() {
  const s = E.stats(g, sel), base = E.HEROES[sel], H = g.heroes[sel];
  const items = Object.keys(g.inv).filter(i => !E.ITEMS[i].who || E.ITEMS[i].who === base.w);
  return `${tabs()}${g.battle && !g.battle.over ? '<p><small>전투 중에 바꾼 편성과 장비는 다음 전투부터 적용됩니다.</small></p>' : ''}<div class="two"><section class="box"><h2>${base.name} <small>${g.party.includes(sel) ? (g.party.indexOf(sel) > 1 ? '후열 출전' : '전열 출전') : '대기 중'}</small></h2><h3>출전 위치</h3><div class="slots">${g.party.map((h, i) => `<button data-slot="${i}" aria-pressed="${h === sel}"><small>${i > 1 ? '후열' : '전열'} ${i % 2 + 1}</small>${E.HEROES[h].name}</button>`).join('')}</div><p><small>자리를 누르면 ${josa(base.name, '이', '가')} 그 자리에 섭니다.</small></p><div class="stat">${Object.keys(LBL).map(k => `<div>${ico(k)}<small>${LBL[k]}</small>${s[k]}${s[k] > base[k] ? `<small class="r2">+${s[k] - base[k]}</small>` : ''}</div>`).join('')}</div>
  ${['A', 'B'].map(x => { const k = E.skillOf(sel, x), p = E.progress(g, sel, x); return `<div class="sk"><h3>${k.name} <small>마나 ${k.cost}</small></h3><p>${k.desc}</p>${H.sk[x] ? '<small class="r2">해금됨</small>' : `<small>봉인됨. ${cond(sel, x)}, 또는 가챠에서 획득</small><div class="bar"><i style="width:${100 * p / k.cond.n}%"></i></div>`}</div>`; }).join('')}</section>
  <section class="box"><h2>장비</h2>${Object.entries(E.SLOTS).map(([sl, nm]) => { const L = items.filter(i => E.ITEMS[i].slot === sl).sort((a, b) => E.ITEMS[b].rare - E.ITEMS[a].rare); return `<h3 style="margin-top:12px">${nm}</h3>${L.map(i => { const w = E.wearer(g, i); return `<button class="item" data-eq="${i}" aria-pressed="${w === sel}"><span>${E.ITEMS[i].name} +${g.inv[i] - 1}<br><small style="color:inherit">${RN[E.ITEMS[i].rare]}, ${stTxt(E.itemStats(i, g.inv[i]))}</small></span><small style="color:inherit">${w === sel ? '장착 중' : w ? E.HEROES[w].name + ' 장착' : '장착'}</small></button>`; }).join('') || '<small>아직 없습니다. 가챠에서 얻을 수 있어요.</small>'}`; }).join('')}</section></div>`;
}
function gacha() {
  const H = g.heroes[sel], sealed = !H.sk.A || !H.sk.B, r = E.RATE, n = E.HEROES[sel].name;
  return `${tabs()}<div class="two"><div class="show" style="background-image:url(${Art.scene(0)})">${pic(sel, n)}</div><section class="box"><h2>${n} 가챠</h2><p>${n} 전용 무기, 공용 갑옷과 장신구${sealed ? ', 봉인된 스킬' : ''}이 나옵니다.</p>
  <p><small>${sealed ? `스킬 ${r.skill}%, ` : ''}전설 ${r[3] + (sealed ? 0 : r.skill)}%, 희귀 ${r[2]}%, 일반 ${r[1]}%. 같은 장비가 나오면 강화됩니다(최대 +4, 이후 40골드 환급).</small></p>
  ${sealed ? `<p class="gold">스킬 확정까지 ${E.PITY - H.pity}회</p>` : '<p class="r2">스킬을 모두 해금해 전설 확률이 올랐습니다.</p>'}
  <div class="top" style="justify-content:start"><button class="go" data-pull="1" ${g.gold < 100 ? 'disabled' : ''}>1회 (100골드)</button><button class="go" data-pull="5" ${g.gold < 500 ? 'disabled' : ''}>5회 (500골드)</button></div><small>게임에서 번 골드만 사용합니다.</small></section></div>
  <div class="res" aria-live="polite">${results.map((x, i) => x.type === 'skill' ? `<div style="animation-delay:${i * .09}s"><b class="r3">${x.name}</b><br><small>스킬 해금!</small></div>` : `<div style="animation-delay:${i * .09}s"><b class="r${x.rare}">${E.ITEMS[x.id].name}</b><br><small>${RN[x.rare]} ${E.SLOTS[E.ITEMS[x.id].slot]}, ${x.refund ? '40골드 환급' : x.lv > 1 ? `+${x.lv - 1} 강화` : '새 장비'}</small></div>`).join('')}</div>
  ${results.some(x => x.type === 'item') ? '<p><button data-go="team">장비 장착하러 가기</button></p>' : ''}`;
}

// ---- 전투 진행 ----
const wait = (f, ms) => { clearTimeout(timer); timer = setTimeout(f, fast ? ms / 2 : ms); };
function step() {
  clearTimeout(timer);
  const b = g.battle; if (!b || b.over || view !== 'map') return;
  if (!b.cur) E.next(g);
  busy = false; if (!autoOn && E.byId(b, b.cur).side === 'hero') look = null;
  render();
  const u = E.byId(b, b.cur);
  if (u.side === 'foe') wait(() => run(null), 550); else if (autoOn) wait(() => run(E.auto(g)), 450);
}
function run(cmd) {
  if (busy) return;
  const r = E.act(g, cmd); if (!r) return;
  busy = true; picking = null; last = r.actor; save(); render();
  const count = {};
  r.ev.forEach(e => {
    const el = app.querySelector(`[data-u="${e.id}"]`); if (!el) return;
    const p = document.createElement('span'), n = count[e.id] = (count[e.id] || 0) + 1;
    p.className = 'pop'; p.style.top = 5 + n * 14 + '%';
    p.textContent = e.t === 'dmg' ? e.block ? (e.n ? `-${e.n} (${e.block} 막음)` : `${e.block} 막음`) : `-${e.n}` : e.t === 'heal' ? `+${e.n}` : e.t === 'mp' ? `마나 +${e.n}` : e.s;
    p.style.color = e.t === 'dmg' ? '#fff' : e.t === 'heal' ? '#a6f08a' : e.t === 'mp' ? '#8fd0ff' : '#ffd166';
    el.append(p); if (e.t === 'dmg') { el.classList.add('hurt'); setTimeout(() => el.classList.remove('hurt'), 130); }
  });
  if (r.unlocked.length) toast(r.unlocked.map(x => `${E.HEROES[x.hero].name}: ${x.name} 해금!`).join('  '));
  wait(() => { busy = false; step(); }, 750);
}
const go = v => { clearTimeout(timer); busy = false; picking = null; resetAsk = false; view = v; render(); step(); };
document.addEventListener('click', ev => {
  const t = ev.target.closest('button'); if (!t) return; const d = t.dataset, b = g.battle;
  const mine = b && !b.over && b.cur && E.byId(b, b.cur).side === 'hero' && !busy && !autoOn;
  if (d.go) { if (d.go === 'map' && view === 'map' && b && !b.over) return; if (b && b.over) g.battle = null; if (d.go !== 'gacha') results = []; go(d.go); }
  else if (d.stage) { E.startBattle(g, +d.stage); look = last = null; go('map'); }
  else if ('leave' in d || 'quit' in d) { g.battle = null; go('map'); }
  else if ('auto' in d) { autoOn = !autoOn; picking = null; if (busy) render(); else step(); }
  else if ('fast' in d) { fast = !fast; t.setAttribute('aria-pressed', fast); }
  else if (d.u) { const u = E.byId(b, d.u); if (picking && mine && canPick(b, u)) run({ k: picking, target: u.id }); else if (!picking && b && !b.over && u.hp > 0) { look = look === u.id ? null : u.id; render(); } }
  else if ('unlook' in d) { look = null; render(); }
  else if (d.pick) { if (mine && picking) run({ k: picking, target: d.pick }); }
  else if ('cancel' in d) { picking = null; render(); }
  else if (d.act) { if (!mine) return; const k = d.act; look = null; if (sideOf(b, k)) { picking = k; render(); } else run({ k }); }
  else if (d.slot) { E.place(g, sel, +d.slot); render(); }
  else if (d.sel) { sel = d.sel; results = []; render(); }
  else if (d.eq) { E.equip(g, sel, d.eq); render(); }
  else if (d.pull) { results = []; for (let i = 0; i < +d.pull; i++) { const r = E.pull(g, sel); if (r) results.push(r); } render(); }
  else if ('reset' in d) { if (resetAsk) { g = E.newGame(); resetAsk = false; } else resetAsk = true; render(); }
  save();
});
// 캐릭터 목록이나 권한이 바뀌었을 때. 운영자 입력 중에는 폼을 다시 그리지 않는다
function changed(why) {
  if (!g) return;
  if (why === 'roster') { const had = !!g.battle; E.sync(g); if (!E.HEROES[sel]) sel = 'war'; save(); if (view === 'admin') return; if (had && !g.battle) return go('map'); if (!busy) render(); }
  else if (why === 'owner') { $('#adm').hidden = !Admin.owner; if (view === 'admin' && !Admin.owner) go('map'); }
  else if (view === 'admin') render();
}
function start(s) {
  try { g = s?.g || JSON.parse(localStorage.getItem(KEY)); } catch {}
  Admin.boot(changed, s);
  if (g?.v !== 1) g = E.newGame();
  E.sync(g);
  if (g.battle) E.setRows(g.battle);
  if (s?.view) ({ view, sel, autoOn, fast } = s);
  render(); step();
}
const hot = window.claude?.hot;
hot?.snapshot?.(state);
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
