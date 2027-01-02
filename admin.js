// 운영자 화면: 캐릭터 추가/수정/삭제. 실제 쓰기 권한은 서버 규칙이 막는다 (Supabase는 admins 명단, claude.ai는 소유자).
const Admin = (() => {
const E = Engine, BASE = Object.keys(E.HEROES), CK = 'merc-roster-1', $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const F = { hp: ['체력', 130], mp: ['숨', 60], atk: ['공격', 30], def: ['방어', 20], spd: ['공격 속도', 0.55] };
const FAM = Object.fromEntries(Object.entries(E.WEAPONS).map(([k, n]) => [k, E.WHAT[k] ? `${n} (${E.WHAT[k]})` : n]));
let db = null, owner = false, ready = false, onChange = () => {}, src = null, opt = { cell: 0, x: 0, y: 0, bg: false, flip: false, lone: true }, bits = 0, del = null, msg = '';
const blank = () => ({ id: null, name: '', ...Object.fromEntries(Object.keys(F).map(k => [k, E.HEROES.war[k]])), rare: 2, range: 1, w: 'war', cl: 'war', sp: '', choke: 'swing', A: 'stab', An: '', img: '', sheet: '', rows: '', fxA: '' });
let d = blank(), edits = [], looks = {};     // edits: 고친 기본 캐릭터와 몬스터 [{id: 'cbasewar', 바꾼 값만}], looks: 몬스터의 모션 시트
const isBase = () => E.baseOf(d.id), isFoe = () => E.foeOf(d.id), isOwn = () => isBase() || isFoe(), show = (k, v) => k === 'spd' ? +(v * E.PACE).toFixed(2) : v;   // 공격 속도는 실제로 때리는 횟수로 보여준다

function apply(list) {           // list: [{id, ...}] 서버나 캐시에서 온 값. 반드시 검사 후 사용
  for (const id in E.HEROES) if (!BASE.includes(id)) { delete E.HEROES[id]; delete Art.custom[id]; }
  for (const k of BASE) { E.HEROES[k] = { ...E.ORIGIN[k] }; delete Art.custom[k]; }
  for (const k in E.FOES) { Object.assign(E.FOES[k], { name: E.FOENAME[k], ...E.FOEBASE[k] }); delete Art.custom[k]; } looks = {};
  edits = list.filter(r => E.baseOf(r?.id) || E.foeOf(r?.id));
  for (const r of edits) { const k = E.foeOf(r.id), f = k && E.cleanFoe(r); if (!f) continue; for (const x of ['name', ...Object.keys(E.FOEBASE[k])]) E.FOES[k][x] = f[x]; if (f.img) Art.custom[k] = f.img; if (f.sheet) looks[k] = f; }
  for (const r of list) { const h = E.cleanHero(r), b = E.baseOf(r?.id), id = b || r.id; if (!h) continue; E.HEROES[id] = b ? { ...E.ORIGIN[b], ...h } : h; if (h.img) Art.custom[id] = h.img; }
  Art.skin({ ...E.HEROES, ...looks });
}
const raw = () => Object.keys(E.HEROES).filter(id => !BASE.includes(id)).map(id => ({ ...E.HEROES[id], id }));
function boot(changed, hot) {
  onChange = changed;
  let list = hot?.roster; if (!list) try { list = JSON.parse(localStorage.getItem(CK)) || []; } catch { list = []; }
  apply(Array.isArray(list) ? list : []);
  if (hot?.draft) d = { ...blank(), ...hot.draft };
  connect();
}
let first = null;                // 첫 목록 받기. 저장을 불러오기 전에 끝나야 한다
const loaded = () => first ||= Cloud.chars.list().then(got, e => { first = null; msg = '캐릭터 목록을 받지 못했어요. 목록이 최신이 아닐 수 있습니다.'; status(); throw e; });
function got(rows) {
  ready = true; apply(rows);
  // 큰 그림까지 넣으면 게임 저장 공간을 밀어낼 수 있어 뺀다
  try { localStorage.setItem(CK, JSON.stringify([...raw(), ...edits].map(({ sheet, rows, fxA, ...h }) => h))); } catch {}
  onChange('roster'); lists(); if ($('#asave')) $('#asave').disabled = false; msg = ''; status();
}
const recheck = () => Cloud.isAdmin().then(v => { owner = v; onChange('owner'); }, () => {});
async function connect() {
  if (Cloud.on) {
    const again = p => p.then(() => { first = null; return loaded(); });
    db = { set: (id, h) => again(Cloud.chars.set(id, h)), del: id => again(Cloud.chars.del(id)) };
    loaded().catch(() => {}); return;
  }
  const use = window.claude?.use; if (!use) return;
  use('user').then(async u => { owner = (await u?.isOwner?.()) ?? false; onChange('owner'); });
  const store = await use('db'); if (!store) { onChange('owner'); return; }
  db = { set: (id, h) => store.doc('chars/' + id).set(h), del: id => store.doc('chars/' + id).delete() };
  const t = setTimeout(() => { msg = '저장소에 아직 연결하지 못했어요. 목록이 최신이 아닐 수 있습니다.'; status(); }, 10000);
  store.collection('chars').onSnapshot(s => {
    if (s.metadata.fromCache) return;
    clearTimeout(t); got(s.docs.map(x => ({ ...x.data(), id: x.id })));
  }, () => { clearTimeout(t); msg = '저장소 연결이 끊겼습니다. 페이지를 다시 열어 주세요.'; status(); });
}
const status = () => { if ($('#amsg')) $('#amsg').textContent = msg; };
const face = img => img ? `<img src="${img.startsWith('sprite:') ? Art.sprite(img.slice(7), true) : esc(img)}" alt="" ${Art.wideImg(img) ? 'class="wd"' : ''}>` : '<small>그림 없음</small>';
const grade = h => ` <b class="g${h.rare}">${E.HRANK[h.rare]}</b>`;   // 용병 등급
const klass = h => ` <i class="cl c-${h.cl}">${E.CLASS[h.cl].name}</i>${h.rare >= 4 && E.SPECIAL[h.sp] ? ` <i class="cl sp c-${h.sp}">${E.SPECIAL[h.sp].name}</i>` : ''} <small>질식: ${E.CHOKE[h.choke].name}</small>`;
const chokes = () => sel('achoke', Object.fromEntries(Object.entries(E.CHOKE).map(([k, c]) => [k, `${c.name}${k === E.CLASS[d.cl].choke ? ` (${E.CLASS[d.cl].name} 기본)` : ''}: ${c.desc}`])), d.choke);
const spfx = () => E.SPECIAL[d.sp] ? (d.rare >= 4 ? '' : '<span class="bad">지금 등급에서는 쓰이지 않습니다. SSR부터 걸립니다.</span>') + Object.entries(E.SPECIAL[d.sp].fx).map(([n, [, t]]) => `<span class="good"><b>${n}명</b> ${t}</span>`).join('') : '';
const clfx = () => Object.entries(E.CLASS[d.cl].fx).map(([n, [, t]]) => `<span class="${n < 4 ? 'good' : 'bad'}"><b>${n}명</b> ${t}</span>`).join('');
const stats = h => Object.keys(F).filter(k => h[k] !== undefined).map(k => `${F[k][0]} ${show(k, h[k])}`).join(', ');
// ---- 목록 ---- 한 명씩 늘어놓고 찾기, 거르기, 정렬. 고르면 수정 화면으로 바뀌고, 거기서 이전과 다음으로 걸러진 목록을 차례로 넘긴다
let tab = 'hero', open = false, dirty = '', leave = '', seen1 = [];
const Q = { hero: { q: '', rare: '', cl: '', is: '', by: 'rare' }, foe: { q: '', at: '', boss: '', is: '', by: '' } };
const PLACE = { run: '이번 달 원정', long: '이번 달 대원정', prac: '연습 전투' };
const heroes = () => Object.keys(E.HEROES).map((k, i) => { const own = BASE.includes(k), id = own ? 'cbase' + k : k; return { k, id, i, h: E.HEROES[k], own, on: own && edits.some(r => r.id === id), lent: own && Art.lent(k) }; });
const foes = () => Object.keys(E.FOES).map((k, i) => { const id = 'cfoe' + k, S = E.sights(k); return { k, id, i, h: E.FOES[k], S, at: new Set(S.map(x => x.kind)), on: edits.some(r => r.id === id) }; });
const IS = { on: ['수정함', x => x.on], lent: ['임시 그림', x => x.lent], add: ['직접 추가', x => !x.own] };
function picked(skip = '') {     // 걸러서 정렬한 목록. skip: 이 조건은 빼고 센다
  const f = { ...Q[tab], ...(skip ? { [skip]: '' } : {}) }, q = f.q.trim().toLowerCase(), skill = h => h.An || E.SKILLS[h.A]?.name || '';
  const L = tab === 'hero' ? heroes().filter(x => (!q || [x.h.name, x.h.title || '', skill(x.h)].some(t => t.toLowerCase().includes(q))) && (!f.rare || x.h.rare === +f.rare) && (!f.cl || x.h.cl === f.cl || x.h.rare >= 4 && x.h.sp === f.cl) && (!f.is || IS[f.is][1](x)))
    : foes().filter(x => (!q || x.h.name.toLowerCase().includes(q) || E.FOENAME[x.k].includes(q)) && (!f.at || (f.at === 'none' ? !x.S.length : x.at.has(f.at))) && (!f.boss || !!x.h.boss === (f.boss === 'boss')) && (!f.is || x.on));
  const by = f.by, name = (a, b) => a.h.name.localeCompare(b.h.name, 'ko');
  return L.sort(by === 'name' ? name : by === 'rare' ? (a, b) => b.h.rare - a.h.rare || name(a, b) : by ? (a, b) => b.h[by] - a.h[by] || name(a, b) : (a, b) => b.S.length - a.S.length || a.i - b.i);
}
const pick = (k, o) => `<select data-q="${k}">${Object.entries(o).map(([v, n]) => `<option value="${v}" ${v === Q[tab][k] ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
const seg = (k, o) => { const L = picked(k), hit = { rare: (x, v) => x.h.rare === +v, at: (x, v) => v === 'none' ? !x.S.length : x.at.has(v) }[k]; return [['', '전체'], ...Object.entries(o)].map(([v, n]) => `<button data-seg="${k}" data-v="${v}" aria-pressed="${Q[tab][k] === v}"><span class="${k === 'rare' && v ? 'g' + v : ''}">${n}</span> <small>${v ? L.filter(x => hit(x, v)).length : L.length}</small></button>`).join(''); };
const segs = () => tab === 'hero' ? seg('rare', E.HRANK) : seg('at', { ...PLACE, none: '안 나옴' });
const tools = () => `<div class="tools"><label>이름${tab === 'hero' ? '이나 스킬' : ''} 찾기<input data-q="q" type="search" maxlength="20" autocomplete="off" value="${esc(Q[tab].q)}"></label>${tab === 'hero'
  ? `<label>클래스${pick('cl', { '': '전체', ...Object.fromEntries([...Object.entries(E.CLASS), ...Object.entries(E.SPECIAL).map(([k, c]) => [k, { name: `특수: ${c.name}` }])].map(([k, c]) => [k, c.name])) })}</label><label>상태${pick('is', { '': '전체', ...Object.fromEntries(Object.entries(IS).map(([k, [n]]) => [k, n])) })}</label><label>정렬${pick('by', { rare: '등급 높은 순', name: '이름 순', ...Object.fromEntries(Object.entries(F).map(([k, [n]]) => [k, `${n} 높은 순`])) })}</label>`
  : `<label>종류${pick('boss', { '': '전체', mob: '일반', boss: '보스' })}</label><label>상태${pick('is', { '': '전체', on: '수정함' })}</label><label>정렬${pick('by', { '': '나오는 곳 많은 순', name: '이름 순', ...Object.fromEntries(Object.keys(E.FOELIMIT).map(k => [k, `${F[k][0]} 높은 순`])) })}</label>`}</div>`;
const undo = x => x.own === false ? `<button data-ad="del" data-id="${x.id}">${del === x.id ? '정말 삭제' : '삭제'}</button>` : x.on ? `<button data-ad="del" data-id="${x.id}">${del === x.id ? '정말 되돌리기' : '원래대로'}</button>` : '';
const tag = t => ` <small class="gold">${t}</small>`;
const row = x => `<div class="crow" data-row="${x.id}"><button class="ce" data-ad="edit" data-id="${x.id}"><span class="cface"><img src="${Art.sprite(x.k)}" alt="" ${Art.wide(x.k) ? 'class="wd"' : ''}></span><span>${tab === 'hero' ? `<b class="g${x.h.rare}">${esc(x.h.name)}</b>${grade(x.h)}${klass(x.h)}` : `<b>${esc(x.h.name)}</b> <small>${x.h.boss ? '보스' : E.TRAITS[x.h.trait].name}</small>`}${x.on ? tag('수정함') : ''}${x.lent ? tag('임시 그림') : ''}${x.own === false ? tag('직접 추가') : ''}<br><small>${stats(x.h)}</small>${x.S?.length ? `<br><small class="at">${[...x.at].map(k => PLACE[k]).join(', ')}</small>` : ''}</span></button>${tab === 'hero' ? `<button data-ad="give" data-id="${x.k}">받기</button>` : ''}${undo(x)}</div>`;
const rows = () => { const L = picked(); seen1 = L.map(x => x.id); return L.map(row).join('') || '<p>조건에 맞는 것이 없습니다. <button data-ad="clear">조건 지우기</button></p>'; };
const counted = () => { const f = Q[tab], on = f.q || f.rare || f.cl || f.is || f.at || f.boss; return `${seen1.length}${tab === 'hero' ? '명' : '종'}${on ? ' 찾음 <button data-ad="clear">조건 지우기</button>' : ''}`; };
const listing = () => { const L = rows(); return `<section class="box roster"><div class="top"><h2>${tab === 'hero' ? '캐릭터' : '몬스터'}</h2>${tab === 'hero' ? '<button class="go" data-ad="new">캐릭터 추가</button>' : ''}</div>${tools()}<div class="segs" id="asegs" role="group" aria-label="${tab === 'hero' ? '등급' : '나오는 곳'}">${segs()}</div><p id="acount" role="status">${counted()}</p><div id="alist">${L}</div><p id="amsg" role="status"><small>${ready ? '' : '저장소에 연결하는 중입니다.'}</small></p></section>`; };
const lists = () => { if (!$('#alist')) return; $('#alist').innerHTML = rows(); $('#acount').innerHTML = counted(); $('#asegs').innerHTML = segs(); };
// 몬스터가 나오는 곳과 그곳에서의 실제 수치
const near = ([a, b], f) => { const x = f(a), y = f(b); return x === y ? x : `${x}~${y}`; };
const might = h => Math.sqrt(h.hp * (1 + h.def / 60) * h.atk * h.spd);
const power = () => { const k = isFoe(), B = E.FOEBASE[k], S = E.sights(k), F1 = E.FOES[k], r = Math.round(might(d) / might(B) * 100);
  return `<p>이 몬스터의 세기: 원래의 <b class="${r > 100 ? 'bad' : 'gold'}">${r}%</b></p>${S.length ? `<div class="sight"><table><thead><tr><th>나오는 곳</th><th>체력</th><th>한 대 피해</th></tr></thead><tbody>${S.map(x => `<tr><td>${x.at}</td><td>${near(x.pow, p => Math.round(d.hp * E.LIFE * p * (F1.boss ? 0.8 : 1)))}</td><td>${near(x.pow, p => Math.round(d.atk * p / E.PACE))}</td></tr>`).join('')}</tbody></table></div><p><small>피해는 용병의 방어로 줄기 전 값입니다. 방어와 공격 속도는 어디서나 같습니다. 대원정의 저주와, 원정에 다섯 명 이상이 떠날 때 붙는 보정은 넣지 않았습니다.</small></p>` : '<p><small>지금은 어디에도 나오지 않습니다. 나오는 곳은 달마다 season.js에서 정합니다.</small></p>'}`; };
const mine = () => d.img ? face(d.img) : isOwn() ? `<img src="${Art.sprite(isOwn(), true)}" alt="" ${Art.wideImg('sprite:' + isOwn()) ? 'class="wd"' : ''}>` : face('');
const sel = (id, o, v) => `<select id="${id}">${Object.entries(o).map(([k, n]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
const effects = Object.fromEntries(Object.entries(E.SKILLS).map(([k, s]) => [k, `${s.name}: ${s.desc}`]));
// ---- 우편 보내기 ---- bag: 담은 선물, sure: 보내기 전에 한 번 더 확인하는 중, gkey: 응답을 못 받고 다시 눌러도 한 번만 들어가게 하는 표
let gf = { to: 'me', who: '', note: '', gold: '1000', hero: 'war', hn: '1', lv: '1', sk: '0', gear: 'war1', gn: '1' }, bag = [], sure = false, gmsg = '', gkey = {};
const nums = (a, b, f = n => n) => Object.fromEntries(Array.from({ length: b - a + 1 }, (_, i) => [a + i, f(a + i)]));
const gsel = (k, o) => `<select data-gf="${k}">${Object.entries(o).map(([v, n]) => `<option value="${v}" ${v === gf[k] ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select>`;
const what = x => x.t === 'gold' ? `${x.n}골드` : x.t === 'hero' ? `<b class="g${E.HEROES[x.id]?.rare}">${esc(E.HEROES[x.id]?.name || x.id)}</b> Lv.${x.lv}${x.sk ? ', 스킬 해금' : ''}, ${x.n}명` : `<b class="r${E.ITEMS[x.id].rare}">${E.ITEMS[x.id].name}</b>${x.n > 1 ? ` +${x.n - 1}` : ''}`;
const post = () => !Cloud.on ? '' : `<section class="box gifts"><h2>우편 보내기</h2><p><small>골드, 용병, 장비를 한 우편에 10개까지 담을 수 있습니다. 받는 유저는 우편함에서 직접 받습니다.</small></p>
<div class="pair"><label>받는 사람${gsel('to', { me: '나', user: '다른 유저' })}</label>${gf.to === 'user' ? `<label>받을 유저의 이메일<input data-gf="who" type="email" maxlength="200" autocomplete="off" value="${esc(gf.who)}"></label>` : ''}<label>한마디 (비워도 됩니다)<input data-gf="note" maxlength="60" value="${esc(gf.note)}"></label></div>
<div class="pair"><label>골드<input data-gf="gold" inputmode="numeric" maxlength="7" value="${esc(gf.gold)}"></label><button data-ad="bgold">골드 담기</button></div>
<div class="pair"><label>용병${gsel('hero', Object.fromEntries(Object.entries(E.HEROES).sort((a, b) => b[1].rare - a[1].rare).map(([k, h]) => [k, `${E.HRANK[h.rare]} ${h.name}`])))}</label><label>레벨${gsel('lv', nums(1, E.TOP))}</label><label>스킬${gsel('sk', { 0: '봉인', 1: '해금' })}</label><label>인원${gsel('hn', nums(1, 5, n => `${n}명`))}</label><button data-ad="bhero">용병 담기</button></div>
<div class="pair"><label>장비${gsel('gear', Object.fromEntries(Object.entries(E.ITEMS).sort((a, b) => b[1].rare - a[1].rare).map(([k, i]) => [k, `${E.IRANK[i.rare]} ${i.who ? E.WEAPONS[i.who] : E.SLOTS[i.slot]}: ${i.name}`])))}</label><label>강화${gsel('gn', nums(1, 5, n => `+${n - 1}`))}</label><button data-ad="bgear">장비 담기</button></div>
<h3>담은 선물 <small>${bag.length}/10</small></h3><div class="bagl">${bag.map((x, i) => `<span>${what(x)} <button data-ad="bdel" data-id="${i}" aria-label="빼기">빼기</button></span>`).join('') || '<small>아직 비어 있습니다.</small>'}</div>
<button data-ad="gsend" class="wide ${bag.length ? 'go' : ''}" ${bag.length ? '' : 'disabled'}>${sure ? '정말 보내기' : '우편 보내기'}</button><p id="agmsg" class="gold" role="status">${esc(gmsg)}</p></section>`;
const gdraw = s => { gmsg = s; const b = $('.gifts'); if (b) b.outerHTML = post(); };
function put(x) { sure = false; if (bag.length >= 10) return gdraw('한 우편에 10개까지 담을 수 있습니다.'); bag.push(x); gdraw(''); }
function packGold() { const n = /^\d+$/.test(gf.gold.trim()) ? +gf.gold : 0; if (n < 1 || n > 1000000) return gdraw('골드는 1에서 1000000 사이의 숫자로 적어 주세요.'); put({ t: 'gold', n }); }
async function mail() {
  const who = gf.to === 'me' ? null : gf.who.trim(), note = gf.note.trim(); if (!bag.length) return;
  if (who !== null && !/^\S+@\S+\.\S+$/.test(who)) { sure = false; return gdraw('받을 유저의 이메일을 확인해 주세요.'); }
  if (who !== null && !sure) { sure = true; return gdraw(`${who}에게 선물 ${bag.length}개를 보냅니다. 맞으면 한 번 더 눌러 주세요.`); }
  const id = JSON.stringify([who, note, bag]); if (gkey.id !== id) gkey = { id, key: crypto.randomUUID() };
  sure = false; gdraw('보내는 중...'); document.querySelectorAll('.gifts button').forEach(b => b.disabled = true);
  try { const r = await Cloud.send(bag, note, gkey.key, who); if (r === 'ok') { gkey = {}; bag = []; gf.note = ''; } gdraw(r === 'ok' ? `${who === null ? '내' : `${who}의`} 우편함으로 보냈습니다.` : r === 'bad' ? '담은 선물을 확인해 주세요.' : '그 이메일로 가입한 유저가 없습니다.'); }
  catch (e) { gdraw(e.code === '42501' ? '운영자 계정만 보낼 수 있습니다.' : '보내지 못했습니다. 다시 눌러도 두 번 들어가지 않습니다.'); }
}
const editor = () => `<div class="two"><section class="box"><h2>${isFoe() ? `몬스터 수정: ${esc(E.FOENAME[isFoe()])}` : isBase() ? `기본 캐릭터 수정: ${esc(E.ORIGIN[isBase()].name)}` : d.id ? '캐릭터 수정' : '캐릭터 추가'}</h2>
${isFoe() ? '<p><small>이름, 그림, 모션, 능력치, 성향을 바꿀 수 있습니다.</small></p>' : ''}${isOwn() ? '<p><small>저장하면 모든 유저의 게임에 반영됩니다. 이미 시작한 전투는 다음 전투부터 바뀝니다.</small></p>' : ''}
<label for="aname">이름</label><input id="aname" maxlength="10" value="${esc(d.name)}" placeholder="예: 궁수">
${isFoe() ? '' : `<h3>등급</h3><label for="arare">용병 구하기에서 나올 확률</label>${sel('arare', Object.fromEntries(Object.entries(E.HRANK).map(([k, n]) => [k, `${n} (등급 전체 ${E.GACHA.hero.rate[k]}%)`])), String(d.rare))}`}
<h3>그림</h3><div class="pick1"><span class="cface big1" id="aface">${mine()}</span><div><label for="afile">내 도트 그림 올리기 (PNG, GIF, WebP)</label><input id="afile" type="file" accept="image/png,image/gif,image/webp"><small>오른쪽을 보는 그림. 영웅은 분홍 배경의 4:3 그림을 그대로 올리면 배경과 구석 표시를 지우고 크기를 맞춥니다. 작은 도트는 16×16~64×64.</small></div></div>
${isOwn() ? '<button data-ad="orig">원래 그림으로</button>' : ''}<div id="atool" ${src ? '' : 'hidden'}>${tool()}</div>
<details><summary>내장 그림에서 고르기</summary><div class="gal">${Art.builtin.map(i => `<button data-ad="spr" data-id="${i}" aria-label="내장 그림 ${i}">${face('sprite:' + i)}</button>`).join('')}</div></details>
<h3>${isFoe() ? '모션' : '모션과 스킬 효과'} (없어도 됩니다)</h3><div id="amo">${moves()}</div>
${isFoe() ? '' : `<h3>능력치</h3><p><small>체력은 게임에서 4배로 쓰입니다. 공격 속도는 1초에 때리는 횟수이고, 한 번에 공격의 ${100 / E.PACE}%만큼 피해를 줍니다.</small></p><div class="pre"><small>기준 불러오기</small>${BASE.filter(b => !E.ORIGIN[b].title).map(b => `<button data-ad="base" data-id="${b}">${E.HEROES[b].name}</button>`).join('')}</div>
${sliders(E.LIMIT, E.ORIGIN[isBase()])}`}
</section><section class="box">${isFoe() ? `<h2>능력치</h2><p><small>아래는 기본값이고, 나오는 곳의 세기를 곱해 실제 수치가 됩니다.</small></p>${sliders(E.FOELIMIT, E.FOEBASE[isFoe()])}${E.FOES[isFoe()].boss ? '' : `<h3>성향</h3><label for="atrait">누구를 노리는가</label>${sel('atrait', Object.fromEntries(['wild', 'fly', 'hunt', 'guard'].map(k => [k, `${E.TRAITS[k].name}: ${E.TRAITS[k].desc}`])), d.trait)}`}<h3>실제 수치</h3><div id="apow">${power()}</div>` : `<h2>스킬과 무기</h2>
${['A'].map(s => `<h3>스킬</h3><label for="a${s}">효과</label>${sel('a' + s, effects, d[s])}<label for="a${s}n">스킬 이름 (비우면 기본 이름)</label><input id="a${s}n" maxlength="12" value="${esc(d[s + 'n'])}">`).join('')}
${E.INNATE[E.ORIGIN[isBase()]?.inn] ? `<p><small>고유 능력 ${E.INNATE[E.ORIGIN[isBase()].inn].name}: ${E.INNATE[E.ORIGIN[isBase()].inn].desc}. 스킬을 바꿔도 그대로입니다.</small></p>` : ''}
<h3>클래스</h3><label for="acl">같은 클래스를 몇 명 세우느냐에 따라 효과가 걸립니다</label>${sel('acl', Object.fromEntries(Object.entries(E.CLASS).map(([k, c]) => [k, c.name])), d.cl)}<div class="clr" id="aclfx">${clfx()}</div>
<h3>특수 클래스</h3><label for="asp">SSR과 EX만 갖습니다. 2명부터 좋은 효과가 걸리고, 4명과 5명에서 더 강해집니다</label>${sel('asp', { '': '없음', ...Object.fromEntries(Object.entries(E.SPECIAL).map(([k, c]) => [k, c.name])) }, d.sp || '')}<div class="clr" id="aspfx">${spfx()}</div>
<h3>질식 효과</h3><label for="achoke">숨이 0이 되면 나오는 효과. 클래스를 바꾸면 그 클래스의 기본 효과로 바뀝니다</label><span id="achk">${chokes()}</span><p><small id="ackd">${E.CHOKE[d.choke].desc}</small></p>
<h3>사거리</h3><label for="arange">몇 칸 떨어진 적까지 공격할지. 무기 종류를 바꿔도 달라지지 않고, 사거리가 붙은 특수 장비를 끼면 늘어납니다</label>${sel('arange', { 1: '1칸 (검, 단검)', 2: '2칸 (창)', 3: '3칸 (마법)', 4: '4칸 (활)' }, String(d.range))}
<h3>무기 종류</h3><label for="aw">가챠에서 나오고 장착할 수 있는 무기</label>${sel('aw', FAM, d.w)}<p><small>종류를 바꾸면 안 맞게 된 무기는 벗겨져 가방에 남습니다. 어디에도 들지 않는 무기는 기타로 두세요.</small></p>`}

<p id="amsg" role="status"><small>${ready ? '' : '저장소에 연결하는 중입니다.'}</small></p></section></div>`;
const sliders = (L, o) => Object.keys(L).map(k => `<div class="rng"><label for="a${k}">${F[k][0]}</label><input id="a${k}" type="range" step="${k === 'spd' ? 0.01 : 1}" min="${show(k, L[k][0])}" max="${show(k, L[k][1])}" value="${show(k, d[k])}"><output id="o${k}">${show(k, d[k])}</output>${o ? `<small>원래 ${show(k, o[k])}</small>` : ''}</div>`).join('');
const bar = () => { const n = seen1.indexOf(d.id), at = i => seen1[i] ? `data-ad="edit" data-id="${seen1[i]}"` : 'disabled'; return `<div class="ebar"><button data-ad="back">목록으로</button>${n < 0 ? '' : `<span>${n + 1}/${seen1.length}</span><button ${at(n - 1)}>이전</button><button ${at(n + 1)}>다음</button>`}<button class="go" id="asave" data-ad="save" ${ready ? '' : 'disabled'}>${d.id ? '저장' : '캐릭터 추가'}</button><p id="aerr" class="err" role="alert"></p></div>`; };
const html = () => `<div class="gtabs atabs" role="group" aria-label="운영 화면">${Object.entries({ hero: `캐릭터 <small>${Object.keys(E.HEROES).length}</small>`, foe: `몬스터 <small>${Object.keys(E.FOES).length}</small>`, ...(Cloud.on ? { mail: '우편 보내기' } : {}) }).map(([k, n]) => `<button data-atab="${k}" aria-pressed="${tab === k}">${n}</button>`).join('')}</div>${tab === 'mail' ? post() : open ? bar() + editor() : listing()}`;

// ---- 모션과 효과 ----
// 캐릭터 시트 384x240(48칸 가로 8, 세로 5줄), 효과 512x64(64칸 8개). 같은 비율로 확대한 그림도 받아 줄인다
let note = '', dot = '';
const moves = () => `<label for="ash">캐릭터 시트 한 장 (384×240)</label><input id="ash" type="file" data-mo="all" accept="image/png,image/gif,image/webp">
<p id="amonote" class="gold" role="status">${note}</p><div class="mos">${Art.MOVES.map(([k, n, c], i) => `<div><b>${n}</b>${d.sheet && d.rows[i] === '1' ? `<span class="ani a-${k}" style="background-image:url(${d.sheet})"></span>` : '<small class="none">없음</small>'}<label for="am${i}"><small>${n} 한 줄만 (${c * 48}×48)</small></label><input id="am${i}" type="file" data-mo="${i}" accept="image/png,image/gif,image/webp"></div>`).join('')}
${(isFoe() ? [] : ['A']).map(s => `<div><b>스킬 효과</b>${d['fx' + s] ? `<i class="fxs" style="background-image:url(${d['fx' + s]})"></i>` : '<small class="none">없음</small>'}<label for="af${s}"><small>8칸 한 줄 (512×64)</small></label><input id="af${s}" type="file" data-mo="fx${s}" accept="image/png,image/gif,image/webp"></div>`).join('')}</div>
${d.sheet || d.fxA ? `<button data-ad="nomo">${isFoe() ? '모션' : '모션과 효과'} 모두 빼기</button>` : ''}`;
// 배경을 지우고 정확한 크기로 줄인다. 확대된 도트는 칸마다 가장 많은 색을 고른다
function fit(im, W, H) {
  const w = im.width, h = im.height, c = cv(w, h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0);
  const D = x.getImageData(0, 0, w, h), p = D.data, k = [p[0], p[1], p[2]], solid = [0, w - 1, (h - 1) * w, h * w - 1].every(i => p[i * 4 + 3] > 250);
  if (solid) {
    const pink = k[0] > 180 && k[2] > 180 && k[1] < 110, near = (i, t) => Math.abs(p[i] - k[0]) + Math.abs(p[i + 1] - k[1]) + Math.abs(p[i + 2] - k[2]) < t;
    if (pink) { for (let i = 0; i < p.length; i += 4) if (near(i, 150)) p[i + 3] = 0; }       // 분홍 배경은 안쪽까지 모두
    else { const q = [], seen = new Uint8Array(w * h); for (let i = 0; i < w; i++) q.push(i, (h - 1) * w + i); for (let j = 0; j < h; j++) q.push(j * w, j * w + w - 1);
      while (q.length) { const n = q.pop(); if (seen[n] || !near(n * 4, 40)) continue; seen[n] = 1; p[n * 4 + 3] = 0; const a = n % w; if (a) q.push(n - 1); if (a < w - 1) q.push(n + 1); if (n >= w) q.push(n - w); if (n < w * (h - 1)) q.push(n + w); } }
  }
  const o = cv(W, H), y = o.getContext('2d', { willReadFrequently: true }), O = y.createImageData(W, H), q = O.data, sx = w / W, sy = h / H;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const m = new Map(), x0 = Math.floor(i * sx), x1 = Math.max(x0 + 1, Math.floor((i + 1) * sx)), y0 = Math.floor(j * sy), y1 = Math.max(y0 + 1, Math.floor((j + 1) * sy)); let best = null;
    for (let b = y0; b < y1; b++) for (let a = x0; a < x1; a++) { const n = (b * w + a) * 4, key = p[n + 3] < 40 ? -1 : (p[n] >> 4) << 8 | (p[n + 1] >> 4) << 4 | p[n + 2] >> 4, e = m.get(key) || [0, n]; e[0]++; m.set(key, e); if (!best || e[0] > best[0]) best = e; }
    const n = best[1], t = (j * W + i) * 4; if (p[n + 3] >= 40) { q[t] = p[n]; q[t + 1] = p[n + 1]; q[t + 2] = p[n + 2]; q[t + 3] = p[n + 3]; }
  }
  y.putImageData(O, 0, 0); return o;
}
// 용량이 넘으면 색 수를 줄여 맞춘다
function pack(c, max) {
  const x = c.getContext('2d', { willReadFrequently: true });
  for (const s of [1, 8, 16, 32, 64]) { if (s > 1) { const D = x.getImageData(0, 0, c.width, c.height), p = D.data; for (let i = 0; i < p.length; i++) p[i] = i % 4 === 3 ? (p[i] > 200 ? 255 : p[i] >> 5 << 5) : Math.min(255, Math.round(p[i] / s) * s); x.putImageData(D, 0, 0); } const u = c.toDataURL('image/png'); if (u.length <= max) return u; }
  return '';
}
const filled = (c, a, b, s) => c.getContext('2d', { willReadFrequently: true }).getImageData(a * s, b * s, s, s).data.some((v, i) => i % 4 === 3 && v > 40);
async function picture(f) { const u = URL.createObjectURL(f), i = new Image(); try { i.src = u; await i.decode(); } finally { URL.revokeObjectURL(u); } if (i.width > 8192 || i.height > 8192) throw new Error('big'); return i; }
async function motion(k, f) {
  if (!f) return;
  const say = s => { note = s; if ($('#amo')) $('#amo').innerHTML = moves(); };
  let im; try { im = await picture(f); } catch { return say('그림을 읽지 못했습니다. PNG 파일인지 확인해 주세요.'); }
  const row = k === 'all' || k[0] === 'f' ? -1 : +k, sizes = k === 'all' ? [[384, 240]] : row < 0 ? [[512, 64]] : [[Art.MOVES[row][2] * 48, 48], [384, 48]];
  const z = sizes.find(([W, H]) => Math.abs(im.width / im.height / (W / H) - 1) < .02 && im.width >= W);
  if (!z) return say(`크기가 맞지 않습니다. 올린 그림은 ${im.width}×${im.height}입니다. ${sizes[0].join('×')}이거나 같은 비율로 더 크게 만든 그림이어야 합니다.`);
  const c = fit(im, ...z), scaled = im.width !== z[0] ? ` ${im.width}×${im.height}에서 줄였으니 모양이 뭉개지지 않았는지 봐 주세요.` : '';
  if (row < 0 && k !== 'all') { const u = pack(c, 80000); if (!u || ![...Array(8).keys()].some(i => filled(c, i, 0, 64))) return say('효과 그림이 비어 있거나 너무 복잡합니다.'); d[k] = u; return say(`효과를 넣었습니다.${scaled}`); }
  const sh = cv(384, 240), x = sh.getContext('2d', { willReadFrequently: true });
  if (row >= 0) { if (d.sheet) { const old = new Image(); old.src = d.sheet; await old.decode(); x.drawImage(old, 0, 0, 384, 240); } x.clearRect(0, row * 48, 384, 48); x.drawImage(c, 0, row * 48); } else x.drawImage(c, 0, 0);
  const holes = [], rows = Art.MOVES.map(([, n, cnt], j) => { const on = Array.from({ length: cnt }, (_, i) => filled(sh, i, j, 48)); if (on.some(Boolean)) on.forEach((v, i) => v || holes.push(`${n} ${i + 1}번째`)); return on[0] ? '1' : '0'; }).join('');
  if (rows[0] !== '1') return say(row > 0 ? '대기 줄을 먼저 올려 주세요.' : '대기 첫 칸이 비어 있습니다. 첫 줄이 대기 동작이어야 합니다.');
  const u = pack(sh, 200000); if (!u) return say('그림이 너무 복잡합니다. 색 수를 줄여 주세요.');
  d.sheet = u; d.rows = rows;
  if (row <= 0) { const keep = [src, opt]; src = sh; opt = { cell: 48, x: 0, y: 0, bg: false, flip: false, lone: false }; d.img = make(); [src, opt] = keep; src = null; $('#atool').hidden = true; $('#aface').innerHTML = face(d.img); }
  say(`${row < 0 ? '시트를' : `${Art.MOVES[row][1]} 줄을`} 넣었습니다.${holes.length ? ` 빈 칸이 있습니다: ${holes.join(', ')}.` : ''}${scaled}`);
}

// ---- 그림 처리 ----
const tool = () => src && opt.wide ? `<p class="gold" role="status">${dot}</p><label><input type="checkbox" id="aflip" ${opt.flip ? 'checked' : ''}> 좌우 뒤집기</label>` : src ? `<div class="pre"><label for="acell">시트에서 한 칸 고르기</label><select id="acell">${[0, 8, 16, 24, 32, 48, 64].map(n => `<option value="${n}" ${n === opt.cell ? 'selected' : ''}>${n ? `${n}×${n} 칸` : '그림 전체 사용'}</option>`).join('')}</select>
<label><input type="checkbox" id="abg" ${opt.bg ? 'checked' : ''}> 단색 배경 지우기</label><label><input type="checkbox" id="aflip" ${opt.flip ? 'checked' : ''}> 좌우 뒤집기</label>${bits ? `<label><input type="checkbox" id="alone" ${opt.lone ? 'checked' : ''}> 몸에서 떨어진 작은 조각 ${bits}개 빼기</label>` : ''}</div>${dot ? `<p class="gold" role="status">${dot}</p>` : ''}${opt.cell ? '<small>아래 그림에서 쓸 칸을 누르세요.</small>' : ''}<div class="scroll"><canvas id="asheet"></canvas></div>` : '';
const cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
function drawSheet() {
  const c = $('#asheet'); if (!c || !src) return;
  const z = Math.max(1, Math.min(8, Math.floor(320 / src.width))); c.width = src.width * z; c.height = src.height * z;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0, c.width, c.height);
  if (opt.cell) { const s = opt.cell * z; x.strokeStyle = '#5fe0cf55'; for (let a = 0; a <= c.width; a += s) x.strokeRect(a, 0, 0, c.height); for (let b = 0; b <= c.height; b += s) x.strokeRect(0, b, c.width, 0); x.strokeStyle = '#ffd166'; x.lineWidth = 3; x.strokeRect(opt.x * s, opt.y * s, s, s); }
  c.dataset.z = z;
}
// 크게 저장한 도트 그림에서 도트 한 칸의 크기와 시작 위치를 찾는다. 색이 바뀌는 자리가 일정한 간격에 몰려 있으면 그 간격이 한 칸이다
function dots(c) {
  const w = c.width, h = c.height, p = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data;
  const edges = (n, m, at) => { const E = new Array(n).fill(0); for (let j = 3; j < m; j += Math.max(1, m >> 7)) for (let i = 1; i < n; i++) { const a = at(i, j) * 4, b = at(i - 1, j) * 4; if (Math.abs(p[a] - p[b]) + Math.abs(p[a + 1] - p[b + 1]) + Math.abs(p[a + 2] - p[b + 2]) + Math.abs(p[a + 3] - p[b + 3]) > 60) E[i]++; } return E; };
  const X = edges(w, h, (i, j) => j * w + i), Y = edges(h, w, (i, j) => i * w + j);
  const phase = (E, s) => { const S = new Array(s).fill(0); let all = 0; E.forEach((v, i) => { S[i % s] += v; all += v; }); const V = S.map((v, i) => s < 8 ? v : v + S[(i + 1) % s] + S[(i + s - 1) % s]), k = V.indexOf(Math.max(...V)); return [all ? V[k] / all : 0, k]; };
  for (let s = Math.min(64, Math.min(w, h) >> 3); s >= 4; s--) { const [a, x] = phase(X, s), [b, y] = phase(Y, s); if (Math.min(a, b) > .65) return { s, x, y }; }
  return null;
}
// 몸에서 떨어져 있는 작은 조각(그림 도구가 남긴 표시, 튄 점)을 지운다. 지운 개수를 돌려준다
function tidy(im) {
  const { width: w, height: h, data: p } = im, id = new Int32Array(w * h), L = [];
  for (let s = 0; s < w * h; s++) { if (id[s] || p[s * 4 + 3] <= 8) continue; const q = [s], n = L.length + 1, all = []; id[s] = n;
    while (q.length) { const a = q.pop(), x = a % w, y = (a - x) / w; all.push(a); for (let j = -1; j < 2; j++) for (let i = -1; i < 2; i++) { const u = x + i, v = y + j, b = v * w + u; if (u >= 0 && u < w && v >= 0 && v < h && !id[b] && p[b * 4 + 3] > 8) { id[b] = n; q.push(b); } } }
    L.push(all); }
  const top = Math.max(...L.map(x => x.length)), small = L.filter(x => x.length < top * .04); small.flat().forEach(a => { p[a * 4 + 3] = 0; }); return small.length;
}
// 영웅 그림: 가로 128칸, 세로 96칸으로 그린 4:3 그림(분홍이나 단색, 투명 배경)을 114x80으로 만든다. 칸이 고르지 않으면 이 규격이 아니다
function heroic(c) {
  const w = c.width, h = c.height, W = 128, H = 96, O = cv(114, 80), y = O.getContext('2d');
  if (w === 114 && h === 80) { y.drawImage(c, 0, 0); return O; }
  if (w < W || Math.abs(w / h - 4 / 3) > .01) return null;
  const p = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h).data, s = w / W, t = h / H, g = new Uint8ClampedArray(W * H * 4); let even = 0;
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
    const P = []; for (const b of [.3, .4, .5, .6, .7]) for (const a of [.3, .4, .5, .6, .7]) P.push((Math.floor((j + b) * t) * w + Math.floor((i + a) * s)) * 4);
    const m = [0, 1, 2, 3].map(k => P.map(n => p[n + k]).sort((a, b) => a - b)[12]); g.set([m[0], m[1], m[2], m[3] < 40 ? 0 : m[3]], (j * W + i) * 4);
    if (P.every(n => Math.abs(p[n] - m[0]) + Math.abs(p[n + 1] - m[1]) + Math.abs(p[n + 2] - m[2]) < 90)) even++;
  }
  if (even < W * H * .9) return null;
  const at = (x, v) => (v * W + x) * 4, k = [g[0], g[1], g[2]], isPink = n => g[n] > 150 && g[n + 2] > 150 && g[n + 1] < 90 && Math.abs(g[n] - g[n + 2]) < 70 && Math.min(g[n], g[n + 2]) - g[n + 1] > 130;
  const pink = isPink(0);
  if (pink) for (let n = 0; n < g.length; n += 4) { if (isPink(n)) g[n + 3] = 0; else if (g[n + 3] && g[n] > 190 && g[n + 2] > 110 && g[n + 1] < 160 && g[n + 2] - g[n + 1] > 30) g.set([255, 214, 120, Math.max(.4, Math.min(1, g[n + 1] / 210)) * 255], n); }   // 빛이 배경과 섞인 점은 금빛으로
  const flood = (x, v, ok, got = []) => { const q = [[x, v]], seen = new Set(); while (q.length) { const [a, b] = q.pop(), n = b * W + a; if (a < 0 || b < 0 || a >= W || b >= H || seen.has(n) || !ok(n * 4)) continue; seen.add(n); got.push([a, b]); for (let d = -1; d < 2; d++) for (let e = -1; e < 2; e++) q.push([a + d, b + e]); } return got; };
  if (!pink && g[3]) for (const [a, b] of [[0, 0], [W - 1, 0], [0, H - 1], [W - 1, H - 1]]) flood(a, b, n => g[n + 3] && Math.abs(g[n] - k[0]) + Math.abs(g[n + 1] - k[1]) + Math.abs(g[n + 2] - k[2]) < 40).forEach(([x, v]) => { g[at(x, v) + 3] = 0; });
  for (let v = 71; v < H; v++) for (let x = 96; x < W; x++) if (g[at(x, v) + 3]) { const L = flood(x, v, n => g[n + 3]); if (L.length < 150 && L.every(([a, b]) => a > 95 && b > 70)) L.forEach(([a, b]) => { g[at(a, b) + 3] = 0; }); }   // 그림 도구가 남긴 오른쪽 아래 별
  let l = W, r = -1, top = H, b = -1; for (let v = 0; v < H; v++) for (let x = 0; x < W; x++) if (g[at(x, v) + 3]) { l = Math.min(l, x); r = Math.max(r, x); top = Math.min(top, v); b = Math.max(b, v); } else g.set([0, 0, 0], at(x, v));
  if (r < 0 || r - l > 113 || b - top > 79) return null;
  const dx = Math.max(-l, Math.min(113 - r, 2)), dy = 79 - b;   // 몸 중심이 가운데, 발이 맨 아래
  y.putImageData(new ImageData(g, W, H), dx, dy); return O;
}
function make() {               // 자르기 → 배경 제거 → 여백 정리 → 정사각형, 최대 64px
  if (opt.wide) { const o = cv(114, 80), y = o.getContext('2d', { willReadFrequently: true }); if (opt.flip) { y.translate(114, 0); y.scale(-1, 1); } y.drawImage(src, 0, 0); return pack(o, 30000); }
  const s = opt.cell, w = s || src.width, h = s || src.height, c = cv(w, h), x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(src, -opt.x * s, -opt.y * s);
  const im = x.getImageData(0, 0, w, h), p = im.data;
  if (opt.bg) {
    const k = [p[0], p[1], p[2]], same = i => p[i + 3] && Math.abs(p[i] - k[0]) + Math.abs(p[i + 1] - k[1]) + Math.abs(p[i + 2] - k[2]) < 12, q = [];
    for (let i = 0; i < w; i++) q.push(i, (h - 1) * w + i); for (let j = 0; j < h; j++) q.push(j * w, j * w + w - 1);
    while (q.length) { const n = q.pop(), i = n * 4; if (!same(i)) continue; p[i + 3] = 0; const a = n % w; if (a) q.push(n - 1); if (a < w - 1) q.push(n + 1); if (n >= w) q.push(n - w); if (n < w * (h - 1)) q.push(n + w); }
    x.putImageData(im, 0, 0);
  }
  const copy = new ImageData(new Uint8ClampedArray(p), w, h); bits = tidy(copy); if (opt.lone && bits) { p.set(copy.data); x.putImageData(im, 0, 0); }
  let l = w, t = h, r = -1, b = -1;
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (p[(j * w + i) * 4 + 3] > 8) { l = Math.min(l, i); r = Math.max(r, i); t = Math.min(t, j); b = Math.max(b, j); }
  if (r < 0) return '';
  const cw = r - l + 1, ch = b - t + 1, side = Math.max(cw, ch), out = Math.min(64, side), k = out / side, o = cv(out, out), y = o.getContext('2d');
  y.imageSmoothingEnabled = false; if (opt.flip) { y.translate(out, 0); y.scale(-1, 1); }
  y.drawImage(c, l, t, cw, ch, Math.floor((out - cw * k) / 2), out - Math.round(ch * k), Math.round(cw * k), Math.round(ch * k));
  return o.toDataURL('image/png');
}
function refresh() { d.img = make(); $('#aface').innerHTML = face(d.img); $('#atool').innerHTML = tool(); $('#atool').hidden = false; drawSheet(); err(d.img ? '' : '이 칸은 비어 있습니다. 다른 칸을 골라 주세요.'); }
const err = s => { if ($('#aerr')) $('#aerr').textContent = s; };
async function load(f) {
  if (!f) return;
  try {
    const u = URL.createObjectURL(f), i = new Image(); i.src = u; await i.decode();
    if (i.width > 4096 || i.height > 4096) { err('그림이 너무 큽니다. 가로세로 4096px 이하로 올려 주세요.'); return; }
    src = cv(i.width, i.height); src.getContext('2d').drawImage(i, 0, 0); URL.revokeObjectURL(u); dot = '';
    const big = isFoe() ? null : heroic(src); if (big) { src = big; dot = '영웅 규격 그림이라 배경을 지우고 크기를 맞췄습니다.'; opt = { cell: 0, x: 0, y: 0, bg: false, flip: false, lone: false, wide: true }; return refresh(); }
    const D = dots(src); if (D) { const W = Math.floor((src.width - D.x) / D.s), H = Math.floor((src.height - D.y) / D.s), c = cv(W * D.s, H * D.s); c.getContext('2d').drawImage(src, -D.x, -D.y); dot = `도트 한 칸이 ${D.s}픽셀인 그림이라 원래 크기 ${W}×${H}로 되돌렸습니다.`; src = fit(c, W, H); }
    opt = { cell: 0, x: 0, y: 0, bg: false, flip: false, lone: true }; refresh();
  } catch { err('그림을 읽지 못했습니다. PNG 파일인지 확인해 주세요.'); }
}
async function save() {
  d.name = d.name.trim();
  if (!d.name) return err('이름을 입력해 주세요.');
  const base = isBase(), foe = isFoe(); if (!d.img && !base && !foe) return err('그림을 올리거나 내장 그림을 골라 주세요.');
  if (!d.id && raw().length >= 40) return err('캐릭터는 40명까지 추가할 수 있습니다.');
  const id = d.id || 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), h = (foe ? E.cleanFoe : E.cleanHero)({ ...d, id });
  if (!h) return err('이름이나 그림을 다시 확인해 주세요.');
  const b = $('#asave'); b.disabled = true; err('저장하는 중...');
  let data = h;
  if (base) {   // 원래와 다른 값만 저장한다. 나중에 게임의 기본값이 바뀌어도 고치지 않은 값은 따라간다
    const o = { img: '', An: '', sp: '', ...E.ORIGIN[base] }; data = Object.fromEntries(Object.entries(h).filter(([k, v]) => v !== o[k]));
    if (data.choke) data.cl = h.cl;   // 클래스 없이 온 질식 효과는 예전 것으로 보고 버리므로 함께 적는다
    if (!Object.keys(data).length && !edits.some(r => r.id === id)) { b.disabled = false; return err('바뀐 것이 없습니다.'); }
  }
  if (foe) { const o = { name: E.FOENAME[foe], ...E.FOEBASE[foe] }; data = Object.fromEntries(Object.entries(h).filter(([k, v]) => v !== o[k])); if (!Object.keys(data).length && !edits.some(r => r.id === id)) { b.disabled = false; return err('바뀐 것이 없습니다.'); } }
  try { await (Object.keys(data).length ? db.set(id, data) : db.del(id)); const n = h.name; d = { ...d, ...h, id, An: h.An || '' }; if (!seen1.includes(id)) seen1 = []; src = null; note = ''; mark(); onChange('saved'); err(base || foe ? `${n} 수정 완료. 게임에 바로 반영됩니다.` : `${n} 저장 완료. 용병 구하기에 등장합니다. 바로 써 보려면 목록에서 받기를 누르세요.`); }
  catch (e) { b.disabled = false; err(['invalid_argument', '42501'].includes(e.code) ? '저장이 거부됐습니다. 운영자 계정인지 확인해 주세요.' : '저장하지 못했습니다. 잠시 뒤 다시 시도해 주세요.'); }
}
const mark = () => { dirty = JSON.stringify(d); leave = ''; }, changed = () => open && JSON.stringify(d) !== dirty;
// 고친 것을 저장하지 않고 떠나려 하면 한 번 묻는다
const stay = to => { if (!changed() || leave === to) return false; leave = to; err('저장하지 않은 내용이 있습니다. 버리고 나가려면 한 번 더 누르세요.'); return true; };
document.addEventListener('input', e => {
  const q = e.target.dataset.q; if (q) { Q[tab][q] = e.target.value; lists(); return; }
  const f = e.target.dataset.gf; if (f) { gf[f] = e.target.value; if (f === 'to') { sure = false; return gdraw(''); } if (sure) { sure = false; $('[data-ad=gsend]').textContent = '우편 보내기'; $('#agmsg').textContent = gmsg = ''; } return; }
  const m = /^a(name|hp|mp|atk|def|spd|w|cl|sp|choke|A|An|rare|range|trait)$/.exec(e.target.id); if (!m) return;
  const k = m[1]; d[k] = F[k] ? +e.target.value : e.target.value; if (k === 'spd') d.spd = +(d.spd / E.PACE).toFixed(3); if (F[k]) $('#o' + k).textContent = show(k, d[k]); if ($('#apow')) $('#apow').innerHTML = power();
  if (k === 'sp' || k === 'rare') $('#aspfx') && ($('#aspfx').innerHTML = spfx());
  if (k === 'cl') { d.choke = E.CLASS[d.cl].choke; $('#achk').innerHTML = chokes(); $('#aclfx').innerHTML = clfx(); } if (k === 'cl' || k === 'choke') $('#ackd').textContent = E.CHOKE[d.choke].desc;
});
document.addEventListener('change', e => {
  const i = e.target.id;
  if (e.target.dataset.mo) motion(e.target.dataset.mo, e.target.files[0]);
  if (i === 'afile') load(e.target.files[0]);
  if (i === 'acell') { opt.cell = +e.target.value; opt.x = opt.y = 0; refresh(); }
  if (i === 'abg') { opt.bg = e.target.checked; refresh(); }
  if (i === 'alone') { opt.lone = e.target.checked; refresh(); }
  if (i === 'aflip') { opt.flip = e.target.checked; refresh(); }
});
document.addEventListener('click', e => {
  if (e.target.id === 'asheet' && opt.cell) { const c = e.target, r = c.getBoundingClientRect(), s = opt.cell * c.dataset.z; opt.x = Math.floor((e.clientX - r.left) * c.width / r.width / s); opt.y = Math.floor((e.clientY - r.top) * c.height / r.height / s); refresh(); return; }
  const T = e.target.closest('[data-atab]')?.dataset.atab; if (T) { if (stay('tab' + T)) return; if (T !== tab) seen1 = []; tab = T; open = false; del = null; onChange('saved'); return; }
  const S = e.target.closest('[data-seg]')?.dataset; if (S) { Q[tab][S.seg] = S.v; lists(); $(`[data-seg=${S.seg}][data-v="${S.v}"]`)?.focus(); return; }
  if (e.target.closest('#adm')) open = false;
  const t = e.target.closest('[data-ad]'); if (!t) return; const a = t.dataset.ad, id = t.dataset.id;
  if (a === 'spr') { d.img = 'sprite:' + id; src = null; $('#atool').hidden = true; $('#aface').innerHTML = face(d.img); }
  if (a === 'base') { for (const k in F) { d[k] = E.HEROES[id][k]; $('#a' + k).value = $('#o' + k).textContent = show(k, d[k]); } d.range = E.HEROES[id].range; $('#arange').value = d.range; }
  if (a === 'orig') { d.img = d.sheet = d.rows = d.fxA = ''; src = null; note = ''; $('#atool').hidden = true; $('#aface').innerHTML = mine(); $('#amo').innerHTML = moves(); }
  if (a === 'nomo') { d.sheet = d.rows = d.fxA = ''; note = '모션과 효과를 뺐습니다. 저장해야 반영됩니다.'; $('#amo').innerHTML = moves(); }
  if (a === 'bgold') packGold();
  if (a === 'bhero') put({ t: 'hero', id: gf.hero, n: +gf.hn, lv: +gf.lv, sk: +gf.sk });
  if (a === 'bgear') put({ t: 'gear', id: gf.gear, n: +gf.gn });
  if (a === 'bdel') { bag.splice(+id, 1); sure = false; gdraw(''); }
  if (a === 'gsend') mail();
  if (a === 'save') save();
  if (a === 'clear') { Q[tab] = { ...Q[tab], ...Object.fromEntries(Object.keys(Q[tab]).filter(k => k !== 'by').map(k => [k, ''])) }; onChange('saved'); }
  if (a === 'back') { if (stay('back')) return; const id = d.id; open = false; onChange('saved'); $(`[data-row="${id}"]`)?.scrollIntoView({ block: 'center' }); }
  if (a === 'new') { d = blank(); src = null; note = ''; open = true; mark(); onChange('saved'); scrollTo(0, 0); }
  if (a === 'edit' && open && stay(id)) return;
  if (a === 'give') onChange('give', id);
  if (a === 'edit' && E.foeOf(id)) { const k = E.foeOf(id); d = { ...blank(), img: Art.custom[k] || '', ...(looks[k] || Art.moving()[k]), name: E.FOES[k].name, ...Object.fromEntries(Object.keys(E.FOEBASE[k]).map(x => [x, E.FOES[k][x]])), id }; src = null; note = ''; open = true; mark(); onChange('saved'); scrollTo(0, 0); }
  else if (a === 'edit') { d = { ...blank(), ...E.HEROES[E.baseOf(id) || id], id }; src = null; note = ''; open = true; mark(); onChange('saved'); scrollTo(0, 0); }
  if (a === 'del') {
    if (del !== id) { del = id; lists(); return; }
    del = null; db.del(id).then(() => { if (d.id === id) { d = blank(); onChange('saved'); } }, () => { msg = '삭제하지 못했습니다.'; status(); });
  }
});
return { boot, loaded, recheck, html, mounted: drawSheet, state: () => ({ roster: [...raw(), ...edits], draft: d }), get owner() { return owner; }, get ready() { return ready; } };
})();
