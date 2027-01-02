{
const E = Engine, $ = s => document.querySelector(s), app = $('#app');
const roster = () => Object.keys(E.HEROES), LBL = { hp: '체력', mp: '숨', atk: '공격', def: '방어', spd: '공격 속도', rng: '사거리' }, RN = E.IRANK;   // RN: 장비 등급
let g, view = 'home', sel = 'war', look = null, fast = false, results = [], page = 'skill', timer = 0, resetAsk = false, quitAsk = false, homeAsk = false, adding = false, pos = null, put = null, bare = false, sim = null, mp = '', course = 'basic', errand = 'watch', seatAt = null, tmode = 'form', slotAt = null, itemAt = null, gall = false;   // tmode: 편성 화면의 탭, slotAt: 고른 장비 칸 [용병, 칸], itemAt: 고른 장비, gall: 모든 용병 보기, adding: 빈자리에 넣을 용병을 고르는 중, look: 전투에서 고른 유닛, pos: 비교할 파티 용병, put: 비교할 대기 용병, bare: 비교할 때 장비를 뺄지, sim: 진행 중인 싸움(arena.js). 저장하지 않는다
const pic = (id, alt = '') => `<img src="${Art.sprite(id)}" alt="${alt}" ${Art.big(id) ? `class="cu${Art.wide(id) ? ' wd' : ''}${Art.huge(id) ? ' ex' : ''}"` : ''}>`;   // cu: 사람 비율로 그린 큰 그림. 머리 큰 도트보다 크게 보여준다
// 클래스 이름표. 직업 이름이 클래스 이름과 같으면 이름표만 보인다
const clt = j => { const C = E.classOf(j); return `<i class="cl c-${E.HEROES[j].cl}">${C.name}</i>${E.specialOf(j) ? ` <i class="cl sp c-${E.HEROES[j].sp}">${E.specialOf(j).name}</i>` : ''}`; }, jt = j => E.HEROES[j].title || E.HEROES[j].name, jn = j => jt(j) === E.classOf(j).name ? clt(j) : `<span class="jn">${jt(j)} </span>${clt(j)}`;   // jt: 이름이 정해진 영웅은 직업 대신 별명
const gc = h => `g${J(h)?.rare || 1}`;   // 등급 색. 용병 이름에 쓴다
const ico = n => `<img class="ic" src="${Art.icon(n)}" alt="">`;
const kindOf = I => I.who ? E.WEAPONS[I.who] : E.SLOTS[I.slot];   // 무기는 종류, 나머지는 칸 이름
const gear = i => `<img class="gi" src="${Art.item(i)}" alt="">`;
const si = k => `<img class="si" src="${Art.item(k)}" alt="">`, boon = k => `<img class="ic" src="${Art.item('b_' + k)}" alt="">`;   // 스킬과 전리품 그림
const M = h => g.heroes[h], J = h => E.HEROES[M(h).job], face = h => pic(M(h).job);   // 용병 한 사람, 그 직업, 그림
const state = () => ({ g, view, sel, fast, page, ...Admin.state() });
const save = () => Cloud.write(g);
const josa = (w, a, b) => w + ((w.charCodeAt(w.length - 1) - 44032) % 28 ? a : b);
const lvl = h => E.level(M(h)).L;
// 레벨과 경험치 막대. got: 방금 얻은 경험치
const xpBar = (h, got = 0) => { const V = E.level(M(h)); return `<span class="xp" title="${V.need ? `다음 레벨까지 경험치 ${V.need - V.x}` : '최대 레벨'}"><em>Lv.${V.L}</em><span><i style="width:${V.need ? 100 * V.x / V.need : 100}%"></i><b>${V.need ? `${V.x}/${V.need}` : '최대'}</b></span>${got ? `<u>+${got}</u>` : ''}</span>`; };
const r2 = v => +v.toFixed(2), sv = (k, v) => r2(k === 'spd' ? v * E.PACE : v);   // sv: 능력치 표시. 공격 속도는 실제로 때리는 횟수로 보여준다
const stTxt = o => Object.entries(o).map(([k, v]) => `${LBL[k]} +${sv(k, v)}`).join(', ');
let toastT;
function toast(s) { $('#toast').textContent = s; $('#toast').hidden = false; clearTimeout(toastT); toastT = setTimeout(() => $('#toast').hidden = true, 3200); }

// 어느 화면에서나 로그인 상태를 보여 준다
function head() {
  $('#adm').hidden = !Admin.owner; $('#acct').hidden = !Cloud.on;
  $('#who').textContent = Cloud.user ? Cloud.email || '로그인됨' : '로그인 안 됨'; $('#who').title = Cloud.user ? Cloud.email : '';
  badge(); $('#sv').hidden = !Cloud.failing;
  $('#lg').hidden = !!Cloud.user; $('#out').hidden = !Cloud.user; if (Cloud.user) $('#out').disabled = false;
}
// ---- 우편함 ---- inbox: 서버에서 받은 우편. 이미 받은 것은 E.unread가 거른다
let inbox = [], mailNo = 0;
const txt = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const present = x => x.t === 'gold' ? `<span><i class="coins"></i><b class="gold">${+x.n}골드</b></span>` : x.t === 'hero' ? own(E.HEROES, x.id) ? `<span>${pic(x.id)}<b class="g${E.HEROES[x.id].rare}">${E.HEROES[x.id].name}</b><small>${rank(x.id)} Lv.${+x.lv}${+x.sk ? ', 스킬 해금' : ''}${x.n > 1 ? `, ${+x.n}명` : ''}</small></span>` : '<span><b>떠난 용병</b><small>지금은 없는 캐릭터</small></span>'
  : own(E.ITEMS, x.id) ? `<span>${gear(x.id)}<b class="r${E.ITEMS[x.id].rare}">${E.ITEMS[x.id].name}${x.n > 1 ? ` +${x.n - 1}` : ''}</b><small>${RN[E.ITEMS[x.id].rare]} ${kindOf(E.ITEMS[x.id])}${g.inv[x.id] ? ', 가진 장비가 강화됨' : ''}</small></span>` : '<span><b>없어진 장비</b></span>';
function mailbox() {
  const L = E.unread(g, inbox);
  return `<section class="box inbox"><div class="top"><h2>우편함 <small>${L.length}통</small></h2>${L.length > 1 ? '<button class="go" data-mail="all">모두 받기</button>' : ''}</div>
  ${!Cloud.user ? '<p>우편은 계정으로 옵니다. 로그인하면 받을 수 있습니다.</p><button class="go" data-cloud="in">로그인</button>' : L.length ? L.slice().reverse().map(m => `<article class="letter"><div class="top"><b>운영자가 보낸 선물</b><small>${new Date(m.created_at).toLocaleDateString('ko-KR', { month: 'long', day: 'numeric' })}</small></div>${m.note ? `<p>${txt(m.note)}</p>` : ''}<div class="presents">${m.gift.map(present).join('')}</div><button class="go wide" data-mail="${m.id}">받기</button></article>`).join('') : '<p>받을 우편이 없습니다.</p>'}</section>`;
}
const badge = () => { const n = E.unread(g, inbox).length, p = $('#post'); p.hidden = !Cloud.on; p.innerHTML = `우편함${n ? ` <em>${n}</em>` : ''}`; };
function take(k) {
  const L = k === 'all' ? E.unread(g, inbox).map(m => m.id) : [+k]; let n = 0, why = null, back = 0, twin = 0;
  for (const id of L) { const r = E.claim(g, inbox, id); if (r.ok) { n++; back += r.refund; twin += r.twin; } else why = r; }
  if (n) Snd.play('coin');
  toast([n ? `우편 ${n}통을 받았습니다.${back ? ` 최대로 강화된 장비는 ${back}골드로 바꿨습니다.` : ''}${twin ? ` 이미 있는 영웅은 레벨과 스킬만 더하고 ${twin}골드를 받았습니다.` : ''}` : '', why?.why === 'full' ? `용병단 자리가 ${why.short}명 모자랍니다. 편성에서 이적시켜 자리를 비운 뒤 받아 주세요.` : why?.why === 'gone' ? '지금은 없는 캐릭터가 들어 있어 받을 수 없습니다. 운영자에게 알려 주세요.' : ''].filter(Boolean).join(' '));
  render();
}
// 화면에 맞는 배경음악
const tune = () => Snd.music(Tale.on ? 'road' : view !== 'map' ? 'inn' : g.battle ? g.battle.foes.some(f => f.boss) ? 'boss' : 'battle' : 'road');
const hub = () => view === 'map' && !g.battle && !mp;   // 문밖에서 네 구역을 고르는 화면
function render() {
  if (view === 'map' && g.battle) mp = g.battle.run ? roadOf() : 'prac';   // 전투가 끝나면 그 전투를 시작한 구역으로 돌아간다
  $('#gold').textContent = `골드 ${g.gold}`;
  $('#back').hidden = view === 'home'; document.body.classList.toggle('home', view === 'home' || hub());
  head();
  document.body.classList.toggle('fight', view === 'map' && !!g.battle);   // 전투 중에는 메뉴를 숨기고 한 화면에 맞춘다
  app.innerHTML = view === 'home' ? home() : view === 'hire' ? hire() : view === 'admin' ? Admin.html() : view === 'team' ? team() : view === 'gacha' ? gacha() : view === 'mail' ? mailbox() : g.battle ? battle() : doors();
  if (view === 'admin') Admin.mounted();
  Snd.mark(); tune();
  if (view === 'map' && g.battle) { mark(); paint(); } else tip();
}
// ---- 첫 안내 ---- g.tut: 지금 몇 번째 안내인지(1부터), 0이면 끝. 누를 곳이 빛나고 한두 문장이 따라다닌다
// go: 그 안내가 나오는 화면, way: 다른 화면에 있을 때의 안내, on: 빛낼 곳, ok: 읽고 넘기는 단추, done: 저절로 넘어가는 조건
const live = () => g.battle && !g.battle.over, lost = () => g.battle?.over && !g.battle.over.win;
const TUT = [
  { go: 'map', way: '장부지기님, 큰일을 맡기 전에 신참들 솜씨부터 봅시다. 빛나는 문을 누르세요.', t: '원정은 용병이 죽을 수도 있는 긴 길입니다. 먼저 져도 죽지 않는 연습 전투부터 해 봅시다.', on: () => $('[data-stage="0"]') ? '[data-stage="0"]' : '[data-mp="prac"]', done: () => g.battle },
  { go: 'map', t: '푸른 칸이 우리 자리입니다. 용병을 누르고 빈 칸을 누르면 옮겨집니다. 튼튼한 전사는 앞에, 마법사와 사제는 뒤에 세우는 편이 좋습니다.', on: '.hexb', ok: '알겠어요', done: () => g.battle?.go },
  { go: 'map', t: '빨간 막대는 체력, 파란 막대는 숨입니다. 숨은 스킬을 쓰거나 맞으면 줄어듭니다. 얼마 안 남으면 느려지고, 바닥나면 숨이 막혀 제멋대로 움직입니다.', on: '.hu.hero', ok: '알겠어요', done: () => g.battle?.go },
  { go: 'map', t: '준비됐으면 시작하세요. 싸움은 용병들이 알아서 합니다.', on: '[data-begin]', done: () => g.battle?.go },
  { go: 'map', t: () => `지켜보면 됩니다. ${E.EVENT_AT}초가 되면 두 신의 주사위가 구릅니다. 눈이 높으면 아엘라가, 낮으면 네마르가 손을 뻗습니다.`, done: () => g.battle?.over },
  { go: 'map', t: () => lost() ? '괜찮습니다. 연습에서는 아무도 죽지 않습니다. 자리를 바꿔 다시 도전해 보세요.' : '이겼습니다! 골드와 경험치를 얻었습니다. 이제 주점으로 돌아가 스킬을 배워 봅시다.', on: () => lost() ? '[data-again]' : '.end [data-go="home"]', done: () => view !== 'map' || !g.battle },
  { go: 'gacha', way: '신참들은 아직 스킬을 못 씁니다. 수상한 상인이 잊힌 제국의 호흡법 두루마리를 판다는군요.', t: '스킬을 한 번 뽑아 봅시다. 봉인이 풀리면 그 용병이 전투에서 스킬을 씁니다.', on: '[data-pull="1"]', done: () => view === 'gacha' && (results.length || page !== 'skill' || $('[data-pull="1"]')?.disabled) },
  { go: 'team', way: () => view === 'home' ? '탁자에서 파티를 꾸립니다.' : '좋습니다. 같은 스킬이 또 나오면 경험치가 됩니다. 주점으로 돌아가세요.', t: () => `한 파티에 ${E.SIZE}명까지 넣고, 전투마다 ${E.FIELD}명이 나가 싸웁니다. 새 용병은 주점의 용병 구하기에서 얻고, 빈자리 +를 눌러 넣습니다.`, on: '.mates.in', ok: '알겠어요' },
  { t: () => `준비가 끝났습니다. 그런데 촌장들이 새 의뢰를 들고 왔습니다. 원정을 떠나면 이번 달 이야기가 이어집니다. 가는 동안 상처와 숨은 다음 칸으로 그대로 이어집니다. ${E.RUN.lives}번 전멸하면 마지막에 싸운 용병은 영영 돌아오지 못합니다. 행운을 빕니다.`, ok: '시작하기' },
];
const val = x => typeof x === 'function' ? x() : x;
let tipAt = '';
function tip() {
  const box = $('#tip'), was = g.tut;
  if (g.tut > 1 && g.tut < 7 && view === 'map' && !g.battle && !g.run) g.tut = g.cleared ? 7 : 1;   // 전투에서 나갔으면 처음으로, 이미 이겼으면 다음으로
  if (g.tut === 6 && live()) g.tut = 4;                                                            // 다시 도전
  while (g.tut && TUT[g.tut - 1]?.done?.()) g.tut++;
  if (g.tut > TUT.length) g.tut = 0;
  if (g.tut !== was) save();
  app.querySelectorAll('.lit').forEach(e => e.classList.remove('lit')); $('#back').classList.remove('lit');
  const s = TUT[g.tut - 1], off = !s || view === 'admin' || g.run || fx || Tale.on;   // 원정 중에는 쉬었다가 끝나면 이어진다
  if (fresh() && view === 'home') {
    box.hidden = false; document.body.classList.add('tipped'); if (tipAt === 'hello' + !!Cloud.user) return; tipAt = 'hello' + !!Cloud.user; box.classList.remove('high');
    box.innerHTML = `<p>${Cloud.on && !Cloud.user ? '처음 오셨나요? 이미 계정이 있다면 로그인해서 이어 하세요.' : '용병단의 이야기를 시작합니다.'}</p><div><button class="go" data-hello>새로 시작</button>${Cloud.on && !Cloud.user ? '<button data-hello="in">로그인</button>' : ''}</div>`; return;
  }
  box.hidden = !!off; document.body.classList.toggle('tipped', !off); if (off) { tipAt = ''; return; }
  const here = !s.go || s.go === view, home = view === 'home';
  const el = here ? s.on && $(val(s.on)) : home ? $(`.spot[data-go="${s.go}"]`) : $('#back');
  const say = here ? val(s.t) : val(s.way) && (home || s.go === 'team') ? val(s.way) : '안내를 이어 가려면 주점으로 돌아가세요.';
  if (el) el.classList.add('lit');
  const k = g.tut + view + say;
  if (k === tipAt) return; tipAt = k;
  box.innerHTML = `<p><small>${g.tut}/${TUT.length}</small> ${say}</p><div>${here && s.ok ? `<button class="go" data-tip="1">${s.ok}</button>` : here || home ? '' : '<button class="go" data-go="home">주점으로</button>'}<button data-tip="">안내 끄기</button></div>`;
  box.classList.remove('high');
  // 빛나는 곳을 가리지 않는 쪽에 놓는다
  if (el) { if (el.id !== 'back') el.scrollIntoView({ block: document.body.classList.contains('fight') ? 'nearest' : 'center' }); const r = el.getBoundingClientRect(); box.classList.toggle('high', r.bottom > innerHeight - box.offsetHeight - 12 && r.top > box.offsetHeight + 12); }
}
// 시작 이야기는 계정마다 한 번만. 틀자마자 본 것으로 적어 중간에 나가도 다시 뜨지 않는다
// 로그인하지 않은 사람에게는 먼저 물어, 이미 계정이 있는 사람이 새 기기에서 또 보지 않게 한다
function tale(then = tip) { g.seen = 1; save(); Tale.open(() => { then(); tune(); }); tip(); tune(); }
const fresh = () => g.seen === 0 && !Tale.on;
// 첫 화면. 주점 그림 속 물건이 곧 메뉴다. 크기는 도트 한 칸(--px) 기준이라 화면에 맞춰 함께 커진다
// 레벨 체계 알림은 한 번 읽으면 끝. 저장과 브라우저 양쪽에 적어, 다른 기록을 불러와도 다시 뜨지 않는다
const NEWS = 'merc-news', read1 = () => { try { return localStorage.getItem(NEWS) === 'lv30'; } catch { return false; } };
const news = () => g.lvmsg && !read1(), newsOk = () => { if (!g.lvmsg) return; delete g.lvmsg; try { localStorage.setItem(NEWS, 'lv30'); } catch {} };
function home() {
  const spot = (k, to, n, what, inner, note = '') => `<button class="spot ${k}" data-go="${to}" ${k === 'table' ? '' : `style="background-image:url(${Art.prop(k)})"`}>${inner}<span class="sign"><b>${n}</b><small>${what}</small>${note}</span></button>`;
  const on = g.battle && !g.battle.over;
  const deco = n => `<img class="${n}" src="${Art.prop(n)}" alt="">`, back = n => `style="background-image:url(${Art.prop(n)})"`, L = E.seated(g).map(h => h && face(h)), due = E.finished(g);
  return `${g.uni ? `<section class="box lvmsg"><p><b class="gold">같은 영웅은 이제 한 명만 둘 수 있습니다.</b> ${g.uni.map(x => `${x.name} ${x.n}명`).join(', ')}을 각각 한 명으로 정리했습니다. 가장 많이 키운 용병이 남아 떠난 용병의 강화와 스킬을 물려받았고, 장비는 가방에 있습니다. N등급은 그대로입니다. 파티에 빈자리가 생겼으면 편성에서 채워 주세요.</p><button class="go" data-uniok>확인</button></section>` : ''}${news() ? '<section class="box lvmsg"><p><b class="gold">레벨 체계가 바뀌었습니다.</b> 최대 레벨이 30으로 늘고 특성이 생겨, 모든 용병이 레벨 1부터 다시 시작합니다. 스킬, 장비, 강화는 그대로입니다.</p><button class="go" data-lvok>확인</button></section>' : ''}<div class="tav"><div class="stg"><i class="wall" ${back('wall')}></i><i class="floor" ${back('floor')}></i>${['moon', 'claw', 'web', 'stain', 'junk', 'post'].map(deco).join('')}${deco('chand')}<i class="beam" ${back('beam')}></i>
  <i class="cold"></i><i class="glow"></i><i class="lamp"></i>${deco('cage')}<div class="fire">${deco('pit')}<i ${back('flame')}></i></div>
  ${spot('door', 'map', g.run && g.run.phase !== 'end' ? '원정 이어하기' : on ? '전투 이어하기' : '원정', '문밖으로', '<i class="night"><i></i><i></i><i></i></i>', due ? `<em class="due">받을 것 ${due}</em>` : '')}
  ${spot('bar', 'hire', '용병 구하기', '주점 주인', `<i class="tavkeep" ${back('keep')}></i>${deco('barf')}`)}
  ${spot('shop', 'gacha', '가챠, 상점', '수상한 상인', deco('sell') + deco('shopf'))}
  ${spot('table', 'team', '편성', '내 용병들', L.slice(0, 2).join('') + deco('table') + L.slice(2).join('') + deco('sign').replace('"sign"', '"plate"'))}
  </div></div>`;
}
// ---- 원정 ---- 길, 전리품, 야영지, 사건, 결과 화면
const KIND = { fight: ['싸운다', '이기면 전리품 1개'], elite: ['강적과 싸운다', '이기면 전리품 2개'], boss: ['보스와 싸운다', '이기면 전리품 2개'], event: ['샛길로 들어간다', '무슨 일이 있을지 모른다'], camp: ['불을 피운다', '쉬거나 짐을 뒤진다'] };
// 대원정은 지금 있는 열 층만 보여 준다
const track = r => `<ol class="track">${Array.from({ length: 10 }, (_, i) => i).map(i => { const n = (E.isLong(r) ? Math.floor((r.n - 1) / 10) * 10 : 0) + i + 1, c = E.cellOf(r, n), on = n === r.n, k = c.kinds.length > 1 ? '갈림길' : { fight: '전투', elite: '강적', boss: '보스', camp: '야영' }[c.kinds[0]]; return `<li class="${n < r.n || r.end?.how === 'won' ? 'past' : on ? 'on' : ''} k-${c.kinds[0]}" ${on ? 'aria-current="step"' : ''}><b>${n}</b><small>${k}</small></li>`; }).join('')}</ol>`;
const mates4 = (r, L, tap) => `<div class="squad">${L.map(h => { const s = r.st[h], S = E.runStats(g, h), hp = Math.max(1, Math.round(S.hp * s.hp)), mp = Math.round(S.mp * s.mp), k = s.mp < .3 ? 'panic' : s.mp < .6 ? 'pant' : ''; return `<${tap ? `button data-relay="${h}" aria-pressed="${look === h}"` : 'div'}>${face(h)}<span><b class="${gc(h)}">${M(h).name} <small class="jb">${jn(M(h).job)}</small></b>${xpBar(h)}<span class="mini"><i style="width:${100 * s.hp}%"></i><b>${hp}/${S.hp}</b></span><span class="mini mp ${k}"><i style="width:${100 * s.mp}%"></i><b>${mp}/${S.mp}</b></span><span class="sks">${['A'].map(x => `<i class="${r.sk[h][x] ? 'on' : ''}">${E.skillOf(M(h).job, x).name}${r.sk[h][x] ? '' : ' 봉인'}</i>`).join('')}</span></span></${tap ? 'button' : 'div'}>`; }).join('')}</div>`;
// 전투와 전투 사이에 다음에 나갈 용병을 고른다. 위아래에서 한 명씩 누르면 바뀐다
function squad(r) {
  if (r.party.length <= E.slots(g) || r.phase === 'end') return mates4(r, r.party.filter(h => M(h)), false);
  const L = E.lineup(g, r.party), rest = r.party.filter(h => !L.includes(h)), on = look && r.party.includes(look);
  return `<section class="relay"><h3>다음 전투에 나갈 ${E.slots(g)}명 <small>${on ? `${josa(M(look).name, '과', '와')} 바꿀 용병을 ${L.includes(look) ? '대기석' : '위'}에서 누르세요` : '바꿀 용병을 누르세요'}</small></h3>${mates4(r, r.party.filter(h => L.includes(h)), true)}<h3>대기석 <small>이길 때마다 체력과 숨을 회복하고 경험치를 절반 얻습니다</small></h3>${mates4(r, rest, true)}</section>`;
}
const lives = r => `<span class="lives" title="전멸하면 하나를 잃고, 같은 전투에 다시 도전할 수 있습니다">남은 기회 ${Array.from({ length: E.RUN.lives }, (_, i) => `<i class="${i < r.lives ? 'on' : ''}"></i>`).join('')}<b>${r.lives}</b></span>`;
const bag = r => Object.keys(r.bag).length ? `<div class="bag">${Object.entries(r.bag).map(([k, n]) => `<span title="${E.BOONS[k].desc}">${boon(k)}${E.BOONS[k].name}${n > 1 ? ` ×${n}` : ''}</span>`).join('')}</div>` : '';
const hex1 = r => { const K = E.CURSES[r?.curse]; return K ? `<p class="curse"><b>이 구역의 저주: ${K.name}</b> <small>${K.desc}</small></p>` : ''; };
function road() {
  const r = g.run, long = E.isLong(r), C = E.cellOf(r), P = Math.round, pc = v => P(v * 100);
  const act = (d, t, s, x = '') => `<button ${d} class="${x}"><b>${t}</b><small>${s}</small></button>`;
  const body = {
    path: () => `<h2>${long ? `${r.n}층` : `${r.n}.`} ${C.name}</h2>${hex1(r)}${r.foes && C.sets ? `<div class="show foes" style="background-image:url(${Art.scene(C.scene)})"><div>${r.foes.map(f => pic(f, E.FOES[f].name)).join('')}</div></div>` : ''}<div class="opts">${C.kinds.map((k, i) => act(`data-enter="${k}"`, KIND[k][0], r.n === E.lenOf(r) ? '마지막 싸움' : long ? `이기면 ${E.floorGold(r.n)}골드${r.n % E.LONG.loot ? '' : '와 전리품 1개'}` : KIND[k][1], i ? '' : 'go')).join('')}</div>
      <p class="back"><button data-home>${homeAsk ? `정말 끝내기 (${r.gold}골드)` : long ? `후퇴하고 ${r.gold}골드 받기` : '원정 끝내기'}</button><small>${long ? '언제 물러나도, 싸우는 중이라도 그때까지 모은 골드를 모두 받습니다. 마지막 기회에서 전멸하면 골드는 절반만 남고, 싸운 용병은 영구 사망합니다.' : `지금 끝내면 모은 골드를 모두 가져갑니다. 전투 앞에서 후퇴하면 절반만 남습니다. 기회를 모두 잃으면 마지막 전투에서 싸운 용병은 영구 사망합니다.`}</small></p>`,
    loot: () => `<h2>전리품 고르기</h2><p><small>이번 원정 동안만 모두에게 적용됩니다.${r.left > 1 ? ` ${r.left}개 고를 수 있습니다.` : ''}</small></p><div class="opts">${r.offer.map(k => act(`data-loot="${k}"`, `${boon(k)}${E.BOONS[k].name}`, E.BOONS[k].desc + (r.bag[k] ? `<br>지금 ${r.bag[k]}개` : ''))).join('')}</div>`,
    camp: () => `<h2>${C.name}</h2><p>어느 쪽을 골라도 숨은 가득 찹니다.</p><div class="opts">${act('data-camp="rest"', '상처를 돌본다', `모두 체력 ${pc(E.RUN.camp)}% 회복`, 'go')}${act('data-camp="loot"', '짐을 뒤진다', '전리품 1개를 고른다')}</div>`,
    event: () => `<h2>샛길</h2><p>${r.n > 5 ? '무너진 벽 너머에서 희미한 빛이 새어 나온다.' : '덤불 사이로 누군가 지나간 흔적이 있다.'}</p><div class="opts">${act('data-look="1"', '살펴본다', '70%는 좋은 일, 30%는 나쁜 일')}${act('data-look=""', '그냥 지나간다', '아무 일도 일어나지 않는다')}</div>`,
    end: () => { const e = r.end; return `<div class="end"><h2>${{ won: long ? '백 층을 모두 내려갔습니다!' : '원정 성공!', home: '무사히 돌아왔습니다', lost: '원정대가 돌아오지 못했습니다', fled: '후퇴했습니다' }[e.how]}</h2><p>${e.moved ? '새 달이 시작되어 지난달 원정을 마치고 돌아왔습니다.' : e.how === 'won' ? long ? '무덤의 바닥을 보고 살아 돌아온 용병단은 이곳뿐입니다.' : `${E.SEASON.name}을 막아 냈습니다.` : long ? `${e.at}층, ${C.name}에서 ${e.dead ? '끝났습니다' : '돌아왔습니다'}.` : `${e.at}번째 칸, ${C.name}에서 끝났습니다.`}</p>${e.skin ? `<p class="gold"><b>스킨 티켓 1장 획득!</b> <small>스킨 상점이 열리면 쓸 수 있습니다. 지금 ${g.goods.skin}장</small></p>` : ''}<p class="gold">${e.gold}골드 획득${e.lost ? ` (${e.lost}골드를 잃음)` : ''}</p>${e.dead ? `<div class="tomb">${e.dead.map(x => `<span>${pic(x.job)}<b>${x.name}</b><small>${jt(x.job)}</small></span>`).join('')}</div><p>싸우던 용병은 모두 숨을 거뒀습니다. 장비는 돌려받았습니다.</p>` : ''}<p><small>${record(long)}</small></p><div><button class="go" data-endrun>확인</button></div></div>`; },
  }[r.phase];
  return `<section class="trip"><div class="top"><h3>${long ? `대원정 <small>${r.n}/${E.LONG.floors}층</small>` : '원정'}</h3>${lives(r)}<span class="gold">모은 골드 ${r.gold}</span></div>${track(r)}${r.news.length ? `<div class="news" role="status">${r.news.map(x => `<p>${x}</p>`).join('')}</div>` : ''}<div class="box">${body ? body() : ''}</div>${r.end?.dead ? '' : squad(r)}${bag(r)}</section>`;
}
const record = long => { const S = g[long ? 'longs' : 'runs']; return S ? `${long ? '대원정' : '원정'} ${S.n}번 중 ${S.won}번 ${long ? '완주' : '성공'}, 최고 기록 ${S.best}${long ? '층' : '칸'}` : ''; };
// 파티 고르기. 고른 파티가 원정과 연습 전투에 나간다
const partyOf = i => i === g.cur ? g.party : g.teams[i];
const ptabs = () => `<div class="ptabs" role="group" aria-label="파티">${g.teams.map((_, i) => `<button data-team="${i}" aria-pressed="${i === g.cur}">${i + 1}파티 <small>${partyOf(i).length}/${E.SIZE}</small></button>`).join('')}</div>`;
// 문밖 화면의 다섯 갈래. 원정 중에도 훈련소와 의뢰는 볼 수 있다
const DOORS = { run: '원정', long: '대원정', prac: '연습 전투', school: '훈련소', job: '의뢰' };
// 장면 그림. 480x160칸이고 1칸은 캐릭터 그림의 한 칸과 같다. --x는 왼쪽에서, --b는 바닥에서 잰 칸 수
const spr = (x, b, c, in_) => `<i class="${c}" style="--x:${x};--b:${b}">${in_}</i>`, pc = n => `<img src="art/out/${n}.png" alt="">`;
const man = (h, x, b, flip) => h ? spr(x, b, flip ? 'man flip' : 'man', face(h)) : '';
const torch = (x, b) => spr(x, b, 'torch', '');
const SCENE = {
  long: () => spr(168, 30, 'art boss1', pic('lich')) + [60, 112, 300, 352, 404].map((x, i) => spr(x, [14, 30, 34, 20, 30][i], 'art dead', pic(['skel', 'ghoul', 'wight', 'dknight', 'ghost'][i]))).join(''),
  run: () => { const L = (g.run ? g.run.party.filter(h => g.heroes[h]) : E.ready(g)).slice(0, 3); return man(L[2], 200, 66) + spr(154, 24, 'art wagon', pc('wagon')) + spr(238, 23, 'horse', '') + man(L[0], 134, 14) + man(L[1], 364, 12, true); },
  prac: () => { const L = E.ready(g).slice(0, 2); return [108, 198, 284].map(x => spr(x, 18, 'art dummy', pc('dummy'))).join('') + man(L[0], 180, 12) + man(L[1], 364, 8, true); },
  school: () => { const L = g.train.map(x => x.id); return torch(146, 103) + torch(294, 103) + spr(318, 42, 'art sack', pc('bag')) + man(L[1], 236, 12) + man(L[2], 146, 8) + man(L[0], 368, 12, true); },
  job: () => { const L = E.mercs(g).filter(h => !g.party.includes(h) && !E.away(g, h)).concat(E.ready(g)).slice(0, 2); return man(L[0], 116, 2) + man(L[1], 360, 2, true); },
  hire: () => spr(220, 54, 'keep', '') + spr(132, 24, 'art', pc('counter')) + roster().sort((a, b) => E.HEROES[b].rare - E.HEROES[a].rare).slice(0, 4).map((j, i) => spr(110 + (i > 1 ? i + 1 : i) * 65, i % 2 ? 2 : 8, i > 1 ? 'man flip' : 'man', pic(j, E.HEROES[j].name))).join(''),
  gacha: () => spr(208, 46, 'art', `<img src="${Art.prop('sell')}" alt="">`) + spr(165, 20, 'art', pc('stall')) + (page === 'gear' ? spr(318, 8, `chest ${results.length ? 'open' : ''}`, '') : page === 'shop' ? spr(212, 56, 'art', pc('goods')) : spr(336, 14, 'art float', pc('scroll'))),
};
const scene = (k, over = '') => `<div class="scn s-${k}"><div class="in" aria-hidden="true" style="background-image:url(art/out/${k === 'long' ? 'run' : k}.png)">${SCENE[k]()}</div>${over}</div>`;
const plate = (t, s) => `<span class="plate2" style="background-image:url(${Art.prop('sign')})"><b>${t}</b>${s ? `<small>${s}</small>` : ''}</span>`;
const count = k => { const c = k === 'school' ? g.train : k === 'job' ? g.jobs : []; return [c.length, c.filter(x => !E.leftOf(x)).length]; };
function doors() {
  const due = k => { const [n, d] = count(k); return d ? ` <em class="due">완료 ${d}</em>` : ''; };
  const on = g.run && roadOf(), sub = { run: on === 'run' ? `${g.run.n}번째 칸에서 이어 가기` : E.SEASON.name, long: on === 'long' ? `${g.run.n}층에서 이어 가기` : `${E.SEASON.deep.name}, 언제든 돌아올 수 있다`, prac: `져도 죽지 않는다, ${Math.min(g.cleared, E.STAGES.length)}/${E.STAGES.length} 클리어`, school: `돈을 내고 경험치, ${g.train.length}/${E.DESKS}명 훈련 중`, job: `쉬는 파티로 돈벌이${g.jobs.length ? `, ${g.jobs.length}파티 나감` : ''}` };
  if (!mp) return `<div class="zones">${Object.entries(DOORS).map(([k, n]) => `<button class="zone" data-mp="${k}">${scene(k, plate(n, sub[k]) + due(k))}</button>`).join('')}</div>`;
  const tabs = `<div class="gtabs mtabs" role="group" aria-label="문밖에서 할 일"><button data-mp="" aria-pressed="false">전체</button>${Object.entries(DOORS).map(([k, n]) => `<button data-mp="${k}" aria-pressed="${k === mp}">${n}${due(k) || (count(k)[0] ? ` <small>${count(k)[0]}</small>` : '')}</button>`).join('')}</div>`;
  return `${tabs}${scene(mp)}<div class="zbody z-${mp}">${{ run: () => way('run'), long: () => way('long'), prac, school, job }[mp]()}</div>${g.run && mp === roadOf() ? '' : tail()}`;
}
const AWAY = { train: '훈련 중', job: '의뢰 중' }, tag = h => { const a = E.away(g, h); return a ? `<em class="away">${AWAY[a]}</em>` : ''; };
const absent = () => { const n = g.party.length - E.ready(g).length; return n ? ` <b class="bad">${n}명은 훈련이나 의뢰로 자리를 비워 빼고 싸웁니다.</b>` : ''; };
const roadOf = () => E.isLong(g.run) ? 'long' : 'run';
// 원정과 대원정은 한 번에 하나만 간다
const way = k => !g.run ? (k === 'long' ? depart2 : depart)() : roadOf() === k ? road() : `<section class="box"><h2>${DOORS[k]}</h2><p>지금은 ${DOORS[roadOf()]} 중입니다. 먼저 끝내거나 물러나야 떠날 수 있습니다.</p><button class="go" data-mp="${roadOf()}">${DOORS[roadOf()]} 이어 가기</button></section>`;
const chips = (L, max = L.length) => `<span class="chips">${L.map((h, i) => `<span class="${i < max ? '' : 'out'}">${face(h)}<em>Lv.${lvl(h)}</em></span>`).join('')}</span>`;
const nobody = () => g.party.length ? '이 파티는 모두 자리를 비웠습니다.' : '빈 파티입니다. 편성에서 용병을 넣어 주세요.';
// 지나온 이야기 다시 보기
const past = () => { const L = E.story(g).open; return L.length ? `<details class="past1"><summary>이번 달 이야기 다시 보기 <small>${L.length}/${Object.keys(E.SEASON.tales).length}</small></summary><div>${[...L].sort((a, b) => (+a || (a === '0' ? 0 : a === 'in' ? 90 : 91)) - (+b || (b === '0' ? 0 : b === 'in' ? 90 : 91))).map(k => `<button data-replay="${k}">${k === '0' ? '의뢰' : k === 'in' ? '대원정 시작' : k === 'out' ? '대원정 끝' : `${k}. ${E.SEASON.road[k - 1].name}`}</button>`).join('')}</div></details>` : ''; };
const depart = () => { const L = E.ready(g), out = absent(); return `<section class="box depart"><div><h2>이번 달 원정: ${E.SEASON.name}</h2><p class="gold">${E.SEASON.sub}</p><p>열 칸을 지나며 이야기가 이어지고, 마지막 칸에서 이번 달 사건이 끝납니다. 상처와 숨은 다음 칸까지 이어지고, 길에서 얻은 전리품은 그 원정에서만 씁니다. 네 명씩 골라 싸우고(<b class="gold">${E.WIDE}번째 칸부터는 다섯 명</b>), 전투가 끝날 때마다 다음에 나갈 용병을 바꿀 수 있습니다. 전멸해도 ${E.RUN.lives - 1}번까지는 다시 도전할 수 있습니다. <b class="bad">마지막 기회에서 전멸하면 그 전투에서 싸운 용병은 영구 사망합니다.</b></p>${g.runs ? `<p><small>${record(false)}</small></p>` : ''}${ptabs()}<p><small>${L.length ? `${chips(L)}파티와 장비는 출발할 때의 것이 끝까지 갑니다.${L.length > E.FIELD ? ` <b class="bad">${L.length}명이 떠나면 적이 ${Math.round((E.crowd(L.length) - 1) * 100)}% 강해지고, ${E.WIDE}번째 칸부터는 한 명이 더 서는 만큼 더 강해집니다.</b>` : ''}` : nobody()}${out}</small></p>${past()}</div><button class="go" data-run ${L.length ? '' : 'disabled'}>원정 떠나기</button></section>`; };
const depart2 = () => { const L = E.ready(g), n = E.LONG.party, D = E.SEASON.deep; return `<section class="box depart"><div><h2>이번 달 대원정: ${D.name}</h2><p class="gold">${D.sub}</p><p>${E.LONG.floors}층을 내려갑니다. 열 층마다 보스가 있고, 구역마다 저주가 걸립니다. 다섯 층마다 전리품을 하나 고릅니다. <b class="gold">언제든 물러나 그때까지 모은 골드를 모두 받을 수 있습니다.</b> 전멸해도 ${E.RUN.lives - 1}번까지는 다시 도전할 수 있습니다. <b class="bad">마지막 기회에서 전멸하면 골드는 절반만 남고, 싸운 용병은 영구 사망합니다.</b></p>
<ul class="prize">${[10, 30, 50, E.LONG.floors].map(f => { let s = 0; for (let i = 1; i <= f; i++) s += E.floorGold(i); return `<li><b>${f}층</b> 모두 ${s.toLocaleString()}골드${f === E.LONG.floors ? '와 <b class="gold">스킨 티켓 1장</b>' : ''}</li>`; }).join('')}</ul>${g.longs ? `<p><small>${record(true)}</small></p>` : ''}${ptabs()}<p><small>${L.length ? `${chips(L, n)}${L.length > n ? `파티의 앞에서부터 ${n}명만 갑니다. 순서는 편성에서 바꿀 수 있습니다.` : `${n}명까지 갈 수 있습니다.`} 층 사이에서 나가도 진행은 저장됩니다.` : nobody()}${absent()}</small></p>${past()}</div><button class="go" data-run="long" ${L.length ? '' : 'disabled'}>대원정 떠나기</button></section>`; };
const prac = () => { const L = E.ready(g), out = absent() + (g.run ? ' <b class="bad">원정을 끝내야 할 수 있습니다.</b>' : ''); return `<section class="box"><h2>연습 전투</h2><p><small>전투마다 체력은 모두 회복되고, 져도 용병이 죽지 않습니다. 이기면 경험치도 얻습니다. 골드는 주점에서 용병, 스킬, 장비를 얻는 데 씁니다.</small></p>
${ptabs()}<p><small>${out}</small></p><div class="stages">${E.STAGES.map((s, i) => `<button data-stage="${i}" class="${i === g.cleared ? 'now' : ''}" ${i > g.cleared || !L.length || g.run ? 'disabled' : ''}><div>${s.foes.map(f => pic(f)).join('')}</div><b>${i + 1}. ${s.name}</b><br><small>${i < g.cleared ? '클리어' : i === g.cleared ? '도전 가능' : '이전 스테이지를 깨면 열림'} / 보상 ${E.reward(i, i >= g.cleared)}골드, 경험치 ${E.stageXp(i)}</small></button>`).join('')}</div></section>`; };
const clock = ms => { const m = Math.ceil(ms / 6e4); return ms <= 0 ? '완료' : m >= 60 ? `${Math.floor(m / 60)}시간${m % 60 ? ` ${m % 60}분` : ''} 남음` : `${m}분 남음`; };
// 남은 시간 막대. 시간은 아래의 시계가 고쳐 쓴다
const wait = x => `<span class="wait1" data-at="${x.at}" data-end="${x.end}"><i style="width:${100 * (1 - E.leftOf(x) / (x.end - x.at))}%"></i><b>${clock(E.leftOf(x))}</b></span>`;
const plans = (O, now, key, sub) => `<div class="plans">${Object.entries(O).map(([k, P]) => `<button data-${key}="${k}" aria-pressed="${k === now}"><b>${P.name} <small>${P.hour}시간</small></b><span class="gold">${sub(P)}</span><small>${P.desc}</small></button>`).join('')}</div>`;
function school() {
  const S = E.SCHOOL[course], full = g.train.length >= E.DESKS, poor = g.gold < S.cost;
  const L = E.mercs(g).filter(h => !E.away(g, h)).sort((a, b) => (M(a).xp || 0) - (M(b).xp || 0));
  return `<section class="box"><h2>훈련소</h2><p>수업료를 내고 용병을 맡기면, 정해진 시간이 지난 뒤 경험치를 얻습니다. 파티에 없는 용병도 맡길 수 있고 ${E.DESKS}명까지 받습니다. <small>훈련하는 동안에는 싸울 수 없습니다. 게임을 꺼 두어도 시간은 갑니다.</small></p>
  <div class="desks">${Array.from({ length: E.DESKS }, (_, i) => { const x = g.train[i]; if (!x) return '<div class="desk none"><small>빈자리</small></div>'; const P = E.SCHOOL[x.k], ok = !E.leftOf(x); return `<div class="desk">${face(x.id)}<div><b class="${gc(x.id)}">${M(x.id).name}</b> <small>Lv.${lvl(x.id)}, ${P.name}</small>${wait(x)}<button class="${ok ? 'go' : ''}" data-grad="${x.id}">${ok ? `경험치 ${P.xp} 받기` : ask === `g${x.id}` ? `정말 그만두기 (${P.cost}골드 환불)` : '그만두기'}</button></div></div>`; }).join('')}</div>
  ${full ? '<p class="gold">자리가 모두 찼습니다.</p>' : `<h3>무엇을 배울까요?</h3>${plans(E.SCHOOL, course, 'course', P => `경험치 ${P.xp}, 수업료 ${P.cost}골드`)}<h3>누구를 맡길까요? <small>${poor ? '골드가 모자랍니다' : '누르면 바로 맡깁니다'}</small></h3><div class="pupils">${L.map(h => { const no = E.fighting(g, h) ? '싸우는 중' : lvl(h) >= E.TOP ? '최대 레벨' : '', to = E.level({ xp: (M(h).xp || 0) + S.xp }).L; return `<button data-enroll="${h}" ${no || poor ? 'disabled' : ''}>${face(h)}<b class="${gc(h)}">${M(h).name}</b><small>${no || `Lv.${lvl(h)}${to > lvl(h) ? ` → ${to}` : ''}`}</small></button>`; }).join('')}</div>`}</section>`;
}
function job() {
  return `<section class="box"><h2>의뢰</h2><p>쉬고 있는 파티를 보내 골드를 벌어 옵니다. 보수는 <b class="gold">떠나는 용병들의 레벨을 모두 더한 만큼</b> 커집니다. 다칠 일은 없습니다. <small>의뢰를 나간 용병은 돌아올 때까지 싸울 수 없습니다. 게임을 꺼 두어도 시간은 갑니다.</small></p>
  <h3>어떤 의뢰를 맡을까요?</h3>${plans(E.JOBS, errand, 'errand', P => `레벨 합 × ${P.pay}골드`)}
  ${g.teams.map((_, i) => { const P = partyOf(i), x = g.jobs.find(q => q.team === i), ids = x ? x.ids : E.idle(g, P), sum = ids.reduce((n, h) => n + lvl(h), 0), ok = x && !E.leftOf(x), less = P.length - ids.length;
    return `<div class="crewrow"><div><h3>${i + 1}파티 <small>${x ? `${E.JOBS[x.k].name}, ${x.ids.length}명` : ids.length ? `${ids.length}명, 레벨 합 ${sum}${less ? `. ${less}명은 다른 일을 하는 중` : ''}` : P.length ? '모두 다른 일을 하는 중입니다' : '빈 파티입니다. 편성에서 용병을 넣어 주세요'}</small></h3>${ids.length ? `<span class="chips">${ids.map(h => `<span>${face(h)}<em>Lv.${lvl(h)}</em></span>`).join('')}</span>` : ''}${x ? wait(x) : ''}</div>
    ${x ? `<button class="${ok ? 'go' : ''}" data-recall="${i}">${ok ? `${x.gold}골드 받기` : ask === `j${i}` ? '정말 빈손으로 부르기' : `불러들이기<br><small>끝나면 ${x.gold}골드</small>`}</button>` : `<button class="go" data-send="${i}" ${ids.length ? '' : 'disabled'}>보내기<br><small>${ids.length ? `${E.wage(g, ids, errand)}골드` : ''}</small></button>`}</div>`; }).join('')}</section>`;
}
// 남은 시간을 고쳐 쓰고, 끝난 것이 생기면 화면을 다시 그린다
let doneN = 0;
setInterval(() => {
  if (!g || document.hidden || sim || Tale.on) return; const n = E.finished(g);
  if (n !== doneN) { doneN = n; if (view === 'home' || view === 'map' && !g.battle) return render(); }
  app.querySelectorAll('[data-end]').forEach(e => { const x = { at: +e.dataset.at, end: +e.dataset.end }, l = E.leftOf(x); e.firstChild.style.width = 100 * (1 - l / (x.end - x.at)) + '%'; e.lastChild.textContent = clock(l); });
}, 5000);
const tail = () => `<div class="foot">${Cloud.html()}<button data-reset>${resetAsk ? '정말 지우고 처음부터 시작' : '처음부터 다시'}</button> <button data-retut>안내 다시 보기</button> <button data-retale>이야기 다시 보기</button></div>`;

// ---- 전투 화면 ---- 육각 판. 시작 전에는 용병을 끌어다 놓거나 용병을 누르고 칸을 눌러 자리를 정한다
const X = (c, r) => (c + .6 + (r & 1 ? .5 : 0)) / 7.7 * 100, Y = r => (r * .66 + .5) / 5.65 * 100, foot = r => Y(r) + 4;   // 판 위의 위치(%)
const at = u => `left:${X(u.c, u.r)}%;top:${foot(u.r)}%;z-index:${10 + u.r}`;
// 모션 시트가 있는 캐릭터는 동작을 재생하고, 없으면 그림 한 장을 쓴다
function body(k, m = 'idle') {
  const S = Art.skins[k]; if (!S?.sheet) return pic(k);
  const a = S.rows[Art.MOVES.findIndex(x => x[0] === m)] === '1' ? m : 'idle';
  return `<span class="ani s-${k} a-${a} ${m === 'down' && a !== m ? 'fall' : ''} ${S.sheet.startsWith('art/') ? 'mv' : ''}" style="--t:${fast ? .5 : 1}"></span>`;
}
// 유닛 막대 옆의 레벨과, 숨 막대 아래의 가는 경험치 막대. 마지막 기회에서 죽은 용병은 기록이 없다
const rankTag = h => { if (!M(h)) return ''; const V = E.level(M(h)); return `<span class="lx"><i style="width:${V.need ? 100 * V.x / V.need : 100}%"></i></span><span class="lv">${V.L}</span>`; };
const units = b => sim ? sim.units : [...b.heroes.map(h => ({ ...h, side: 'hero', kind: h.job, maxbr: h.mp })), ...b.foes.map(f => ({ ...f, side: 'foe' }))];
function battle() {
  const b = g.battle, prep = !b.go; let cells = '';
  for (let r = 0; r < E.ROWS; r++) for (let c = 0; c < E.COLS; c++) { const my = r >= E.MINE, h = my && b.heroes.find(x => x.c === c && x.r === r), T = my && prep ? 'button' : 'i'; cells += `<${T} class="hx ${my ? 'my' : ''}" data-c="${c}" data-r="${r}" ${T === 'button' ? `aria-label="${r - 3}번째 줄 ${c + 1}번째 칸${h ? `, ${h.name}` : ', 빈 칸'}"` : ''} style="left:${X(c, r)}%;top:${Y(r)}%"></${T}>`; }
  return `<div class="fbar"><h2>${b.title || `${b.stage + 1}. ${E.STAGES[b.stage].name}`}</h2>${b.run ? lives(g.run) : ''}<button data-snd aria-pressed="${Snd.on}">${Snd.on ? '소리 켬' : '소리 끔'}</button><button data-fast aria-pressed="${fast}">2배속</button>${b.run && E.isLong(g.run) ? `<button data-auto2 aria-pressed="${autoGo}">연속</button>` : ''}<button data-quit ${b.run && b.go && !E.isLong(g.run) ? 'hidden' : ''}>${b.over ? '나가기' : prep && !b.run ? '나가기' : '후퇴'}</button></div>
  ${omen(b)}<div class="field"><div class="scene hexb ${prep ? 'prep' : ''}" style="background-image:url(${Art.ground(b.stage)})">${cells}${units(b).map(u => `<div class="hu ${u.side} ${u.boss ? 'boss' : ''} ${Art.big(u.kind) ? 'cu' : ''}" data-id="${u.id}" style="${at(u)}"><span class="hb hp"><i class="lag"></i><i></i><b></b></span>${u.side === 'hero' ? `<span class="hb br"><i></i><b></b></span>${rankTag(u.id)}` : ''}${body(u.kind)}<button data-u="${u.id}" aria-label="${u.name}"></button></div>`).join('')}</div></div>
  <div class="cmd" id="cmd"></div>`;
}
// 운명의 주사위 띠. 굴리기 전에는 긍정이 나올 눈만, 굴린 뒤에는 결과를 보여 준다
function omen(b) {
  const e = b.event, V = e && E.EVENTS[e.k], need = E.odds(b);
  if (!V || !(sim ? sim.told : b.over && b.sec >= E.EVENT_AT)) return `<div class="omen">${ico('ev')}<div><b>전투 ${E.EVENT_AT}초에 운명의 주사위</b> <br><span>${need} 이상이면 좋은 일 (${Math.round((13 - need) / 12 * 100)}%), 아니면 나쁜 일</span></div></div>`;
  return `<div class="omen ${V.good ? 'good' : 'bad'}">${ico('ev')}<div><b>${V.name}</b> <small>주사위 ${e.die}, ${e.need} 이상이면 긍정</small><br><span>${V.desc}</span></div></div>`;
}
// 클래스별 인원과 걸린 효과. party면 아직 싸울 사람을 고르기 전이라 인원만 보여 주고, 효과 표를 접어 둔다
const clRow = k => { const S = E.SPECIAL[k], C = S || E.CLASS[k]; return `<div class="clr"><i class="cl ${S ? 'sp ' : ''}c-${k}">${C.name}</i>${Object.entries(C.fx).map(([n, [, d]]) => `<span class="${S || n < 4 ? 'good' : 'bad'}"><b>${n}명</b> ${d}</span>`).join('')}</div>`; };
const kinList = (jobs, party) => { const L = E.bonds(jobs), tab = `<details class="clt"><summary>클래스 효과 모두 보기</summary><p><small>판에 선 용병만 셉니다. 같은 클래스가 2~3명이면 모두에게 좋은 효과, 4~5명이면 좋은 효과 대신 나쁜 효과가 걸립니다.</small></p><div class="clrs">${Object.keys(E.CLASS).map(clRow).join('')}</div><p><b class="gold">특수 클래스</b><br><small>SSR과 EX 용병은 하나씩 더 갖고 있습니다. 2명부터 모두에게 좋은 효과가 걸리고, 4명과 5명이 모여도 나빠지지 않고 더 강해집니다.</small></p><div class="clrs">${Object.keys(E.SPECIAL).map(clRow).join('')}</div></details>`;
  if (party) return `<div class="kins"><p>${L.map(x => `<span><i class="cl ${x.sp ? 'sp ' : ''}c-${x.k}">${x.name}</i> ${x.n}</span>`).join('')}</p>${tab}</div>`;
  return `<div class="kins">${L.filter(x => x.on).map(x => `<div class="${x.good ? 'good' : 'bad'}"><i class="cl ${x.sp ? 'sp ' : ''}c-${x.k}">${x.name}</i> ${x.n}명 <small>${x.on}</small></div>`).join('')}<p>${L.filter(x => !x.on).map(x => `<span><i class="cl ${x.sp ? 'sp ' : ''}c-${x.k}">${x.name}</i> ${x.n}/2</span>`).join('')}</p></div>`; };
const calmTxt = `주는 피해 +${100 * E.CALM.hit}%, 받는 피해 -${100 * E.CALM.guard}%`;
const lowTxt = `공격 속도 -${Math.round(100 - 100 * E.AIR.slow)}%. 숨이 스킬 비용보다 적으면 스킬을 쓰지 못합니다. 맞을 때마다 숨이 새서, 집중 공격을 받으면 질식합니다.`;
// 스킬이 실제로 내는 값. 계산은 arena.js와 같다
function power(k, u, pk = []) {
  const pw = (u.cpw || 1) * (pk.includes('keen') ? 1.12 : 1), x = `${u.cpw && u.cpw !== 1 ? ` × ${u.cpw}(클래스)` : ''}${pk.includes('keen') ? ' × 1.12(특성)' : ''}`, a = Math.round(u.atk);
  const wall = k.shield ? `<br><small class="calc">방어막 = (${k.shield[0]} + 방어 ${u.def} × ${k.shield[1]})${x} = <b>${Math.round((k.shield[0] + u.def * k.shield[1]) * pw)}</b></small>` : '', heal = k.heal || k.id === 'heal';
  return wall + (k.mult ? `<br><small class="calc">${heal ? '치유' : '피해'} = 공격 ${a} × ${k.mult}${x} = <b>${Math.round(u.atk * k.mult * pw)}</b>${heal ? '' : k.pierce || k.id === 'erode' ? ' (방어 무시)' : ' (상대 방어만큼 감소)'}</small>` : '');
}
// SR 이상이 처음부터 갖고 있는 능력
const innate = j => { const I = E.INNATE[E.HEROES[j].inn]; return I ? `<p><b class="gold">${I.name}</b> <small>고유 능력</small><br>${I.desc}</p>` : ''; };
// 고른 유닛 설명
function about(u) {
  // 동료 효과까지 더한 실제 값. 시작 전에는 전투를 차려 보고 읽는다
  const rest = g.battle.bench.includes(u.id);
  if (!sim) u = Arena.start(rest ? { ...g.battle, heroes: [{ ...u, c: 0, r: 7 }] } : g.battle).units.find(x => x.id === u.id);
  const R = Math.round, st = (k, n, v, x = '') => `<span>${k ? ico(k) : ''}<small>${n}</small><b>${v}</b>${x ? `<small>${x}</small>` : ''}</span>`, now = Arena.haste(sim || { t: 0, units: [] }, u);
  const top = `<div class="top"><h3>${u.side === 'hero' ? `<span class="${gc(u.id)}">${u.name}</span>` : u.name}${u.side === 'hero' ? ` <small class="jb">${jn(u.kind)}${rest ? ' 대기석' : ''}</small>` : ''}</h3></div>${u.side === 'hero' ? xpBar(u.id) : ''}<p class="sts">${st('hp', '체력', `${R(u.hp)}/${u.max}`, u.sh ? `방어막 ${R(u.sh)}` : '')}${u.side === 'hero' ? st('mp', '숨', `${R(u.br)}/${u.maxbr}`) : ''}${st('atk', '공격', R(u.atk))}${st('spd', '공격 속도', `1초에 ${r2(u.rate * now)}번`, `한 번에 공격의 ${100 / E.PACE}%`)}${st('def', '방어', R(u.def), `받는 피해 ${R(100 - 100 * Arena.soak(u.def))}% 감소`)}${st('', '사거리', `${u.range}칸`)}</p>`;
  if (u.side === 'foe') { const T = E.TRAITS[E.FOES[u.kind].trait]; return `${top}<p><b class="gold">${T.name}</b> ${T.desc}</p>`; }
  const h = rest ? E.unit(g, u.id, g.battle.run) : g.battle.heroes.find(x => x.id === u.id), C = E.CHOKE[E.HEROES[u.kind].choke];
  return `${top}${['A'].map(s => { const k = E.skillOf(u.kind, s), lv = h.sk[s]; return `<p class="${lv ? '' : 'no'}"><b>${si(k.id)}${k.name}</b> <small>${lv ? `숨 ${u.skills?.[0]?.cost ?? k.cost}` : '봉인됨. 스킬 가챠에서 얻는다'}</small><br>${k.desc}${power(k, u, h.pk)}</p>`; }).join('')}${innate(u.kind)}<p class="${Arena.calm(sim || { t: 0 }, u) ? '' : 'no'}"><b class="good">고른 숨</b> <small>숨 ${100 * E.CALM.at}% 이상일 때</small><br>${calmTxt}</p><p class="${Arena.winded(sim || { t: 0 }, u) ? '' : 'no'}"><b class="warn">가쁜 숨</b> <small>숨 ${100 * E.AIR.low}% 미만일 때</small><br>${lowTxt}</p>${(h.pk || []).map(x => `<p><b class="gold">${E.PERKS[x].name}</b> <small>특성</small><br>${E.PERKS[x].desc}</p>`).join('')}<p><b class="bad">숨이 다하면 ${C.name}</b><br>${C.desc}</p>`;
}
const score = b => `<table class="score"><tr><th>용병</th><th>레벨</th><th>준 피해</th><th>질식</th><th>아군 피해</th></tr>${(sim ? sim.units.filter(u => u.side === 'hero').map(u => ({ ...u, hp: u.hp / u.max })) : b.rep || []).map(u => `<tr><td><span class="${M(u.id) ? gc(u.id) : 'g1'}">${b.heroes.find(h => h.id === u.id).name}</span>${u.hp <= 0 ? ' <small>쓰러짐</small>' : ''}</td><td>${M(u.id) ? lvl(u.id) : ''}</td><td>${u.dealt}${u.healed ? ` <small>치유 ${u.healed}</small>` : ''}</td><td class="${u.chokes ? 'bad' : ''}">${u.chokes}</td><td class="${u.oops ? 'bad' : ''}">${u.oops}</td></tr>`).join('')}</table>`;
function panel() {
  const b = g.battle, u = look && (b.bench.includes(look) && !b.over ? E.unit(g, look, b.run) : units(b).find(x => x.id === look));
  if (b.over) return over(b);
  if (b.go) return `${u ? about(u) : '<p><small>유닛을 누르면 자세히 볼 수 있습니다. 숨 막대가 주황색으로 깜빡이면 가쁜 숨, 붉게 떨리면 숨이 막힌 상태입니다.</small></p>'}${kinList(b.heroes.map(h => h.job))}${score(b)}`;
  return `<button class="go start" data-begin>전투 시작</button>${b.run && g.run.lives === 1 ? `<p class="last">마지막 기회입니다. ${E.isLong(g.run) ? '여기서 전멸하면 싸운 용병이 모두 영구 사망합니다. 지금 물러나면 모두 살아서 골드를 전부 받습니다.' : '여기서 전멸하면 싸운 용병이 모두 영구 사망합니다.'}</p>` : ''}${b.run ? hex1(g.run) : ''}${kinList(b.heroes.map(h => h.job))}${bench(b)}${u ? about(u) : `<h3>자리를 정하세요</h3><p>용병을 끌어다 놓거나, 용병을 누르고 푸른 칸을 누르세요. 적을 누르면 성향을 볼 수 있습니다.</p>`}`;
}
// 대기석. 용병을 누르고 판의 용병이나 빈 칸을 누르면 교체된다
const bench = b => b.bench.length || b.heroes.length < Math.min(E.slots(g), b.heroes.length + b.bench.length) ? `<div class="bench"><h3>대기석 <small>출전 ${b.heroes.length}/${E.slots(g)}명</small></h3><p><small>${b.bench.includes(look) ? `${josa(M(look).name, '과', '와')} 바꿀 용병을 판에서 누르세요.` : look && b.heroes.some(h => h.id === look) && b.bench.length ? `${josa(M(look).name, '과', '와')} 바꿀 용병을 여기서 누르세요.` : '용병을 누르고 판의 용병을 누르면 바뀝니다. 대기석도 경험치를 절반 얻습니다.'}</small></p><div>${b.bench.map(h => { const u = E.unit(g, h, b.run); return `<button data-b="${h}" aria-pressed="${look === h}">${face(h)}<b class="${gc(h)}">${M(h).name}</b><small>${jn(M(h).job)}</small><em class="lvt">Lv.${lvl(h)}</em><span class="thin"><i style="width:${100 * u.hp / u.max}%"></i></span><span class="thin br"><i style="width:${100 * u.br / u.mp}%"></i></span></button>`; }).join('')}${look && b.heroes.length > 1 && b.heroes.some(h => h.id === look) ? '<button data-down>대기석으로 내리기</button>' : ''}</div></div>` : '';
function over(b) {
  const w = b.over, r = g.run, end = b.run && r.phase === 'end', pickNow = b.run && w.win && r.phase === 'loot';   // 전리품은 승리 화면에서 바로 고른다. 더 고를 것이 남으면 길 화면에서 이어진다
  const btn = b.run ? w.win ? E.isLong(r) && !end ? `<button class="go" data-next>${r.n}층으로</button><button data-on>길에서 쉬기</button>` : `<button class="go" data-on>${end ? '원정 결과 보기' : '계속'}</button>` : end ? '<button class="go" data-on>원정 결과 보기</button>' : '<button class="go" data-again>자리 바꿔 다시 도전</button>'
    : `${w.win && b.stage < 5 ? `<button class="go" data-stage="${b.stage + 1}">다음 스테이지</button>` : ''}${w.win ? '' : '<button class="go" data-again>자리 바꿔 다시 도전</button>'}<button data-leave>스테이지 선택</button><button data-go="home">주점으로</button>`;
  return `<div class="end ${pickNow ? 'now' : ''}" role="status"><h2 class="${w.win ? 'gold' : 'bad'}">${w.win ? '승리!' : b.sec >= Arena.LIMIT ? '시간이 다 됐습니다' : '전멸했습니다'}</h2>${w.gold ? `<p class="gold">${w.gold}골드 ${b.run ? '챙김' : '획득'}${w.first ? ' (첫 클리어 보너스 포함)' : ''}</p>` : ''}${pickNow ? `<h3>전리품 고르기 ${r.left > 1 ? `<small>${r.left}개</small>` : ''}</h3><div class="picks">${r.offer.map(k => `<button class="go" data-loot="${k}">${boon(k)}<b>${E.BOONS[k].name}${r.bag[k] ? ` <small>${r.bag[k]}개 있음</small>` : ''}</b><small>${E.BOONS[k].desc}</small></button>`).join('')}</div>` : w.win || !b.run ? '' : `<div>${btn}</div>`}${w.got ? `<div class="gain">${w.got.filter(([h]) => M(h)).map(([h, n]) => `<div class="${w.up.some(x => x.name === M(h).name) ? 'up' : ''}">${face(h)}<b class="${gc(h)}">${M(h).name}</b>${xpBar(h, n)}</div>`).join('')}</div>${w.up.length ? `<p class="lvup">${w.up.map(x => `${x.name} 레벨 ${x.L}!`).join(', ')}</p>` : ''}` : ''}${w.win ? '' : `<p>${b.run ? end ? `마지막 기회를 잃었습니다. 싸우던 용병이 모두 숨을 거뒀습니다.` : `기회를 하나 잃었습니다. ${w.left}번 더 도전할 수 있습니다.` : ''} ${end ? '' : '자리나 나갈 용병을 바꿔 보세요. 운명의 주사위는 다시 굴립니다.'}</p>`}${pickNow || b.run && !w.win ? '' : `<div>${btn}</div>`}${w.win ? pickUp(w) : ''}</div>${score(b)}`;
}
// 판은 그대로 두고 고른 표시와 설명만 바꾼다
function mark() {
  const c = $('#cmd'); if (!c || !g.battle) return;
  app.querySelectorAll('.hu').forEach(e => e.classList.toggle('sel', e.dataset.id === look)); c.innerHTML = panel(); tip();
}

const crew = () => [...g.party, ...E.mercs(g).filter(h => !g.party.includes(h))];   // 출전 중인 용병부터
const due = h => E.perkDue(g, h).length ? '<em class="due">특성 고르기</em>' : '';
// 10, 20, 30레벨 특성. 단계마다 다섯 갈래 중 하나. 누르면 한 번 더 묻는다
let ask = '', autoGo = false;   // autoGo: 대원정에서 이기면 저절로 다음 층으로
const pick5 = (h, t) => `<div>${Object.entries(E.PERKS).filter(([, P]) => P.lv === t).map(([k, P]) => { const me = ask === `${h}:${k}`; return `<button data-perk="${k}" data-who="${h}" aria-pressed="${me}"><b>${P.name} <small>${E.AXES[P.ax]}</small></b><small>${P.desc}</small>${me ? '<small class="sure">한 번 더 누르면 정해집니다. 나중에 바꾸려면 망각의 물약이 필요합니다.</small>' : ''}</button>`; }).join('')}</div>`;
function perks(h) {
  const L = lvl(h), H = M(h), n = g.goods?.forget || 0, busy = E.fighting(g, h);
  return `<div class="sk perks"><h3>특성 <small>10, 20, 30레벨에 하나씩 고릅니다. 한 번 고르면 바꿀 수 없습니다.</small></h3>${H.sk.A ? '' : '<p><small>스킬이 봉인된 동안에는 스킬 갈래와 아낀 숨이 효과가 없습니다.</small></p>'}${E.TIERS.map(t => { const P = E.PERKS[H.pk?.[t]];
    return P ? `<div class="got"><p><small>레벨 ${t}, ${E.AXES[P.ax]}</small><br><b class="gold">${P.name}</b><br><small>${P.desc}</small></p>${n ? `<button data-forget="${t}" ${busy ? 'disabled' : ''}>${ask === `x${h}${t}` ? '정말 지우기' : '물약으로 지우기'}</button>` : ''}</div>`
      : L >= t ? `<p class="gold">레벨 ${t}: 하나를 고르세요</p>${pick5(h, t)}` : `<details data-t="${t}"><summary>레벨 ${t} <small>${t - L}레벨 남음. 미리 보기</small></summary>${pick5(h, t).replaceAll('<button', '<button disabled')}</details>`; }).join('')}
  <p><small>망각의 물약 ${n}개${n ? busy ? '. 원정이나 전투가 끝나면 쓸 수 있습니다.' : '' : '. 가챠의 상점에서 팝니다.'}</small></p></div>`;
}
// 승리 화면에서 바로 고른다. 여러 명이면 한 명씩
function pickUp(w) { const h = w.got?.map(x => x[0]).find(x => M(x) && E.perkDue(g, x).length); if (!h) return ''; const t = E.perkDue(g, h)[0]; return `<div class="perks"><h3>${M(h).name}의 레벨 ${t} 특성</h3>${pick5(h, t)}<p><small>나중에 편성에서 골라도 됩니다.</small></p></div>`; }
function shopPage() {
  return `<section class="box"><h2>상점</h2>${Object.entries(E.GOODS).map(([k, G]) => `<div class="good1"><p><b class="gold">${G.name}</b> <small>${g.goods?.[k] || 0}개 있음</small><br>${G.desc}</p><button class="go" data-buy="${k}" ${g.gold < G.cost ? 'disabled' : ''}>${G.cost}골드에 사기</button></div>`).join('')}<h3>스킨 상점 <small>준비 중</small></h3><p>스킨 티켓 <b class="gold">${g.goods?.skin || 0}장</b>. 대원정 ${E.LONG.floors}층을 깰 때마다 한 장을 얻습니다.</p><p><small>물약은 편성에서 용병을 고른 뒤 특성 칸에서 씁니다. 원정이나 전투 중인 용병에게는 쓸 수 없습니다.</small></p></section>`;
}
const plus = h => M(h).lv > 1 ? ` +${M(h).lv - 1}` : '';
// ---- 편성 ---- 파티 3개, 한 파티에 10명까지. 파티 용병과 대기 용병을 하나씩 누르면 나란히 비교하고 바로 바꾼다
const worn = h => `<span class="worn3">${Object.keys(E.SLOTS).map(k => { const i = M(h).eq[k]; return i ? `<span class="r${E.ITEMS[i].rare}" title="${E.ITEMS[i].name}">${gear(i)}</span>` : `<span title="${E.SLOTS[k]} 없음"></span>`; }).join('')}</span>`;
const mate = h => { const s = E.stats(g, h), V = E.level(M(h)), inn = g.party.includes(h), k = E.skillOf(M(h).job, 'A').name, full = g.party.length >= E.SIZE;
  return `<div class="mate ${h === pos || h === put ? 'on' : ''}" data-id="${h}"><button data-sel="${h}" aria-pressed="${h === pos || h === put}"><em class="lvt">Lv.${V.L}</em>${face(h)}<b class="${gc(h)}">${M(h).name}${plus(h)}</b><small>${jn(M(h).job)}</small>${tag(h)}${manual(h) ? '<small>월급 직접</small>' : ''}${due(h)}<span class="xp"><span><i style="width:${V.need ? 100 * V.x / V.need : 100}%"></i><b>${V.need ? `${V.x}/${V.need}` : '최대'}</b></span></span><span class="nums"><span>${ico('hp')}${s.hp}</span><span>${ico('atk')}${s.atk}</span></span><small class="skn ${M(h).sk.A ? 'has' : ''}">${M(h).sk.A ? k : '스킬 봉인'}</small>${worn(h)}</button>
  <span class="acts"><button class="act" data-${inn ? 'drop' : 'add'}="${h}" ${!inn && full ? 'disabled' : ''} aria-label="${M(h).name} ${inn ? '빼기' : '넣기'}">${inn ? '빼기' : full ? '가득 참' : '넣기'}</button><button class="act out" data-bye="${h}" aria-label="${M(h).name} 이적">이적</button></span></div>`; };
function board() {
  const rest = E.mercs(g).filter(h => !g.party.includes(h)), room = E.SIZE - g.party.length, busy = g.run && g.run.phase !== 'end' ? '원정 중에 바꾼 파티와 장비는 다음 원정부터 적용됩니다.' : g.battle && !g.battle.over ? '전투 중에 바꾼 파티와 장비는 다음 전투부터 적용됩니다.' : '';
  return `<section class="box form"><div class="top"><h2>파티 편성</h2>${ptabs()}</div><p><small>전투마다 ${E.FIELD}명(원정 ${E.WIDE}번째 칸부터 ${E.FIELD + 1}명)이 싸우고 나머지는 대기석에 앉습니다. ${busy}</small></p>
  <div class="mates in">${g.party.map(mate).join('')}${Array.from({ length: room }, () => `<button class="mate empty" data-empty aria-label="빈자리에 용병 넣기" ${rest.length ? '' : 'disabled'}><span>+</span></button>`).join('')}</div>${kinList(g.party.map(h => M(h).job), true)}
  <div class="top wait"><h3>${adding ? '<span class="gold">넣을 용병을 누르세요</span>' : '파티에 없는 용병'} <small>용병단 ${E.mercs(g).length}/${E.CAP}명, 스킬 해금 ${opened()}/${E.mercs(g).length}</small></h3>${adding ? '<button data-unadd>다 골랐어요</button>' : room && rest.length ? '<button data-fill>레벨 높은 순으로 채우기</button>' : ''}</div>
  <div class="wages"><p><b>월급</b> <small>${E.PAYDAY}번 싸운 용병에게 나갑니다. 모두 한 번씩 주면 ${E.mercs(g).reduce((n, h) => n + E.payOf(g, h), 0)}골드. ${E.mercs(g).some(manual) ? `직접 주는 용병 ${E.mercs(g).filter(manual).length}명` : '모두 자동으로 줍니다'}</small></p><button data-wall="1" ${E.mercs(g).some(manual) ? '' : 'disabled'}>모두 자동</button><button data-wall="" ${E.mercs(g).every(manual) ? 'disabled' : ''}>모두 직접</button></div>
  ${rest.length ? `<div class="mates out ${adding ? 'adding' : ''}">${rest.map(mate).join('')}</div>` : '<div class="mates out"><p><small>모두 파티에 있습니다. 주점의 용병 구하기에서 새 용병을 얻을 수 있습니다.</small></p></div>'}</section>`;
}
// 주점 탁자에 앉을 대표 용병. 고르지 않은 자리는 파티에서 채운다
function seats() {
  const L = E.seated(g), N = ['뒤 왼쪽', '뒤 오른쪽', '앞 왼쪽', '앞 오른쪽'];
  return `<section class="box seats"><h2>주점의 대표 용병 <small>주점 탁자에 나올 네 명을 고릅니다</small></h2><div class="seat4">${L.map((h, i) => `<button data-seat="${i}" aria-pressed="${seatAt === i}"><small>${N[i]}</small>${h ? `${face(h)}<b class="${gc(h)}">${M(h).name}</b>` : '<b>비어 있음</b>'}<small>${g.seat[i] ? '직접 고름' : '자동'}</small></button>`).join('')}</div>
  ${seatAt === null ? '' : `<h3>${N[seatAt]} 자리에 앉힐 용병</h3><div class="pupils">${g.seat[seatAt] ? '<button data-sit=""><b>자동</b><small>파티에서 채우기</small></button>' : ''}${E.mercs(g).map(h => `<button data-sit="${h}" aria-pressed="${L[seatAt] === h}">${face(h)}<b class="${gc(h)}">${M(h).name}</b><small>${jt(M(h).job)}</small></button>`).join('')}</div>`}</section>`;
}
// 스킬 표시. 스킬은 가챠로만 얻는다
const skills = h => `<span class="sks">${['A'].map(x => { const n = M(h).sk[x], k = E.skillOf(M(h).job, x); return n ? `<i class="on">${si(k.id)}${k.name}</i>` : `<i title="${k.name}, 봉인됨" style="--p:0%">${k.name} 봉인</i>`; }).join('')}</span>`;
const opened = () => E.mercs(g).reduce((n, h) => n + !!M(h).sk.A, 0);
// 능력치 막대. 용병단에서 가장 높은 값을 가득 찬 막대로 본다. 밝은 부분은 장비로 오른 만큼이다
const tops = () => Object.fromEntries(Object.keys(LBL).map(k => [k, Math.max(...E.mercs(g).map(h => E.stats(g, h)[k]))]));
const meter = (h, k, T) => { const a = E.stats(g, h)[k], b = Math.min(a, E.stats(g, h, true)[k]); return `<span class="meter"><i style="width:${100 * b / T[k]}%"></i>${bare ? '' : `<u style="width:${100 * (a - b) / T[k]}%"></u>`}</span>`; };
// 왼쪽은 파티 용병, 오른쪽은 대기 용병. 바꾸면 좋아지는 값은 초록, 나빠지는 값은 붉은색
function compare() {
  const A = E.stats(g, pos, bare), B = E.stats(g, put, bare), T = tops();
  const who = (h, t) => `<div class="who"><small>${t}</small>${face(h)}<b class="${gc(h)}">${M(h).name}${plus(h)}</b><small>${jn(M(h).job)} ${rank(M(h).job)}</small>${xpBar(h)}${worn(h)}${skills(h)}<small>무기 ${E.WEAPONS[E.HEROES[M(h).job].w]}</small></div>`;
  return `<section class="box vs"><div class="top"><h2>비교</h2><div class="pre" role="group" aria-label="비교 방식"><button data-bare="" aria-pressed="${!bare}">장비 포함</button><button data-bare="1" aria-pressed="${bare}">장비 빼고</button><button data-unpos>닫기</button></div></div>
  <div class="duel">${who(pos, '지금 파티')}<div class="rows">${Object.keys(LBL).map(k => { const n = sv(k, B[k] - A[k]); return `<div><b>${sv(k, A[k])}</b>${meter(pos, k, T)}<span class="lb">${ico(k)}${LBL[k]}<em class="${n > 0 ? 'up' : n < 0 ? 'dn' : ''}">${n > 0 ? `▲ ${n}` : n < 0 ? `▼ ${-n}` : '같음'}</em></span>${meter(put, k, T)}<b>${sv(k, B[k])}</b></div>`; }).join('')}</div>${who(put, '바꿀 용병')}</div>
  <button class="go wide" data-trade>${M(pos).name} 대신 ${M(put).name} 넣기</button><p><small>장비는 각자 그대로 끼고 있습니다.</small></p></section>`;
}
// ---- 물어보는 창 ---- 이적 확인과 월급날
let dlg = null, byeId = null, payL = null;
function popup(html, hard) {
  if (!dlg) { dlg = document.createElement('dialog'); dlg.className = 'login asks'; document.body.append(dlg); dlg.addEventListener('cancel', e => { if (payL) e.preventDefault(); else byeId = null; }); }
  dlg.setAttribute('aria-labelledby', 'askh'); dlg.innerHTML = html; if (!dlg.open) dlg.showModal();
}
const shutDlg = () => { byeId = payL = null; if (dlg?.open) dlg.close(); };
// 못 보내는 까닭. 비어 있으면 보낼 수 있다
const noBye = h => E.fighting(g, h) ? '원정이나 전투가 끝나야 이적시킬 수 있습니다.' : E.away(g, h) ? '훈련이나 의뢰에서 돌아와야 이적시킬 수 있습니다.' : E.mercs(g).length <= E.FIELD ? `용병단에는 ${E.FIELD}명이 남아야 합니다.` : '';
function byeAsk(h) {
  const why = noBye(h); if (why) return toast(why); byeId = h;
  const n = M(h).name, T = E.teamsOf(g, h), L = E.heirs(g, h), eq = Object.keys(M(h).eq).length;
  popup(`<h2 id="askh">${josa(n, '을', '를')} 이적시킬까요?</h2><div class="bye1">${face(h)}<div><b class="${gc(h)}">${n}${plus(h)}</b> ${rank(M(h).job)} <small>Lv.${lvl(h)}${M(h).sk.A ? ', 스킬 배움' : ''}</small><br>이적료 <b class="gold">${E.FEE[J(h).rare]}골드</b></div></div>
  <p>레벨, 특성, 배운 스킬은 사라지고 되돌릴 수 없습니다.${eq ? ' 끼고 있던 장비는 가방에 남습니다.' : ''}${T.length ? ` <b class="bad">${T.map(i => i + 1).join(', ')}파티에서도 빠집니다.</b>` : ''}</p>
  <div class="alt"><button data-byeok="">이적시키기 (+${E.FEE[J(h).rare]}골드)</button><button class="go" data-askno autofocus>취소</button></div>
  ${L.length ? `<p><small>골드 대신 같은 직업의 동료에게 강화를 물려줄 수도 있습니다.</small></p><div class="alt">${L.map(x => `<button data-byeok="${x}">${M(x).name}${plus(x)} 강화 +${Math.min(M(h).lv, E.MAXLV - M(x).lv)}</button>`).join('')}</div>` : ''}`);
}
// 월급날. payL: { 아이디: pay|wait|bye }
function payAsk(L) {
  if (L) { payL = {}; let left = g.gold; for (const h of L) { const n = E.owed(g, h); payL[h] = n <= left ? 'pay' : E.canWait(g, h) ? 'wait' : 'bye'; if (n <= left) left -= n; } }
  const ids = Object.keys(payL), sum = ids.filter(h => payL[h] === 'pay').reduce((n, h) => n + E.owed(g, h), 0), all = ids.reduce((n, h) => n + E.owed(g, h), 0), out = ids.filter(h => payL[h] === 'bye').length, keep = dlg?.querySelector('#payauto')?.checked, top = !L && dlg?.querySelector('.pays')?.scrollTop || 0;
  popup(`<h2 id="askh">월급날입니다</h2><p>${E.PAYDAY}번 싸운 용병에게 월급을 줍니다. 주지 않으면 이적료 없이 떠납니다. <span class="gold">가진 골드 ${g.gold}</span></p>
  <div class="pays">${ids.map(h => `<div>${face(h)}<span><b class="${gc(h)}">${M(h).name}${plus(h)}</b><br><small>Lv.${lvl(h)}</small> <b class="gold">${E.owed(g, h)}골드</b></span><span class="pk" role="group" aria-label="${M(h).name} 월급">${[['pay', '주기'], ...(all > g.gold && E.canWait(g, h) ? [['wait', '미루기']] : []), ['bye', '이적']].map(([k, t]) => `<button data-pk="${k}" data-h="${h}" aria-pressed="${payL[h] === k}">${t}</button>`).join('')}</span></div>`).join('')}</div>
  ${all > g.gold ? '<p><small>골드가 모자라면 한 번만 미룰 수 있습니다. 다섯 번 더 싸운 뒤에 다시 묻습니다.</small></p>' : ''}<label class="pa"><input type="checkbox" id="payauto" ${keep ? 'checked' : ''}> 이번에 월급을 준 용병은 앞으로 자동으로 주기</label>
  ${sum > g.gold ? `<p class="bad">${sum - g.gold}골드가 모자랍니다.</p>` : ''}<button class="go wide" data-payok ${sum > g.gold ? 'disabled' : ''}>${sum ? `${sum}골드 주기` : '확인'}${out ? `, ${out}명 떠나보내기` : ''}</button>`); dlg.querySelector('.pays').scrollTop = top;
}
// 싸움과 원정이 끝나 있을 때 부른다. 겹친 영웅을 정리하고 월급을 준다
function books() {
  if (E.running(g) || g.battle || payL) return;
  const r = E.payday(g); if (r.n) { toast(`월급날: ${r.n}명에게 ${r.gold}골드를 줬습니다.`); $('#gold').textContent = `골드 ${g.gold}`; } if (r.n || r.ask.length) save(); if (r.ask.length) payAsk(r.ask);
}
function tidy() { if (!Admin.ready || g.battle) return; const L = E.unify(g); if (L.length) { g.uni = L; if (!M(sel)) sel = g.party[0] || E.mercs(g)[0]; save(); } }
const manual = h => M(h).auto === false;
const wageRow = h => `<div class="wage"><p><b>월급 <span class="gold">${E.payOf(g, h)}골드</span></b> <small>${E.PAYDAY}번 싸울 때마다. 다음 월급까지 ${E.owed(g, h) ? '0' : E.PAYDAY - (M(h).wk || 0)}번</small></p><button data-wauto="${h}" aria-pressed="${!manual(h)}">자동 지급 ${manual(h) ? '끔' : '켬'}</button></div>`;
// 영구 사망한 용병들. 최근 사람부터
const graves = () => g.dead?.length ? `<section class="box graves"><h2>돌아오지 못한 이들 <small>${g.dead.length}명</small></h2><div class="tomb">${g.dead.filter(x => E.HEROES[x.job]).slice(-12).reverse().map(x => `<span>${pic(x.job)}<b class="g${E.HEROES[x.job].rare}">${x.name}${x.lv > 1 ? ` +${x.lv - 1}` : ''}</b><small>${jt(x.job)}, ${x.deep ? `대원정 ${x.at}층` : `${x.at}번째 칸`}</small></span>`).join('')}</div></section>` : '';
// ---- 장비 관리 ---- 용병과 장비 칸을 한눈에 보고 바꾼다. 칸을 먼저 눌러도 되고, 장비를 먼저 눌러도 된다
const teamTabs = () => `<div class="gtabs" role="group" aria-label="편성 화면"><button data-tm="form" aria-pressed="${tmode === 'form'}">파티 편성</button><button data-tm="gear" aria-pressed="${tmode === 'gear'}">장비 관리</button></div>`;
const plus1 = i => g.inv[i] > 1 ? ` +${g.inv[i] - 1}` : '';
const slots3 = h => Object.entries(E.SLOTS).map(([s, n]) => { const i = M(h).eq[s], on = slotAt?.[0] === h && slotAt[1] === s, can = itemAt && E.ITEMS[itemAt].slot === s && E.fits(g, h, itemAt);
  return `<button class="gs ${i ? `q${E.ITEMS[i].rare}` : 'none'} ${can ? 'can' : ''}" data-gs="${h}:${s}" aria-pressed="${on}" ${itemAt && !can ? 'disabled' : ''} aria-label="${M(h).name} ${n}: ${i ? E.ITEMS[i].name : '비어 있음'}">${i ? gear(i) : `<i>${n}</i>`}<small>${i ? E.ITEMS[i].name + plus1(i) : '비어 있음'}</small></button>`; }).join('');
// 지금 낀 것과 바꿨을 때 달라지는 값
const gainOf = (h, i) => { const now = M(h).eq[E.ITEMS[i].slot], a = E.itemStats(i, g.inv[i]), c = now ? E.itemStats(now, g.inv[now]) : {}; return Object.keys(LBL).map(x => [x, sv(x, (a[x] || 0) - (c[x] || 0))]).filter(x => x[1]).map(([x, n]) => `<em class="${n > 0 ? 'up' : 'dn'}">${LBL[x]} ${n > 0 ? `▲${n}` : `▼${-n}`}</em>`).join(' '); };
function picker() {
  const own = Object.keys(g.inv), by = (a, b) => E.ITEMS[b].rare - E.ITEMS[a].rare || g.inv[b] - g.inv[a];
  if (slotAt) {
    const [h, s] = slotAt, now = M(h).eq[s], L = own.filter(i => E.ITEMS[i].slot === s && E.fits(g, h, i) && i !== now).sort((a, b) => E.worth(g, h, b) - E.worth(g, h, a)), v = now ? E.worth(g, h, now) : 0;
    return `<div class="top"><h3><span class="${gc(h)}">${M(h).name}</span>의 ${E.SLOTS[s]}${s === 'w' ? ` <small>${E.WEAPONS[E.HEROES[M(h).job].w]}</small>` : ''}</h3><button data-gx>닫기</button></div>${now ? `<div class="gnow">${gear(now)}<span><b class="r${E.ITEMS[now].rare}">${E.ITEMS[now].name}${plus1(now)}</b><br><small>${stTxt(E.itemStats(now, g.inv[now]))}</small></span><button data-geq="${now}">빼기</button></div>` : '<p><small>지금은 비어 있습니다.</small></p>'}
    ${L.map((i, k) => { const w = E.wearer(g, i); return `<button class="item" data-geq="${i}">${gear(i)}<span><b class="r${E.ITEMS[i].rare}">${E.ITEMS[i].name}${plus1(i)}</b>${!k && E.worth(g, h, i) > v ? ' <em class="best">추천</em>' : ''}<br><small>${gainOf(h, i) || '지금과 같음'}</small></span>${w ? `<small class="from">${face(w)}${now && E.fits(g, w, now) ? `${josa(M(w).name, '과', '와')} 맞바꾸기` : `${M(w).name}에게서 가져오기`}</small>` : '<small>남는 장비</small>'}</button>`; }).join('') || `<p><small>바꿔 낄 ${E.SLOTS[s]}이(가) 없습니다. 장비 가챠에서 얻을 수 있습니다.</small></p>`}`.replace('무기이(가)', '무기가').replace('갑옷이(가)', '갑옷이').replace('장신구이(가)', '장신구가');
  }
  if (itemAt) { const I = E.ITEMS[itemAt], w = E.wearer(g, itemAt); return `<div class="top"><h3 class="r${I.rare}">${I.name}${plus1(itemAt)}</h3><button data-gx>닫기</button></div><p><small>${RN[I.rare]} ${kindOf(I)}</small><br>${stTxt(E.itemStats(itemAt, g.inv[itemAt]))}<br><small>${w ? `${josa(M(w).name, '이', '가')} 끼고 있습니다.` : '남는 장비입니다.'} 빛나는 칸을 누르면 그 용병이 낍니다.</small></p>${E.mercs(g).filter(h => E.fits(g, h, itemAt) && h !== w).sort((a, b) => g.party.includes(b) - g.party.includes(a)).slice(0, 8).map(h => `<button class="item" data-gto="${h}">${face(h)}<span><b class="${gc(h)}">${M(h).name}</b> <small>${jt(M(h).job)}${g.party.includes(h) ? ', 지금 파티' : ''}</small><br><small>${gainOf(h, itemAt) || '지금과 같음'}</small></span></button>`).join('')}`; }
  return `<h3>가진 장비 <small>${own.length}/${Object.keys(E.ITEMS).length}종, 종류마다 하나뿐이라 한 명만 낄 수 있습니다</small></h3>${own.length ? Object.entries(E.SLOTS).map(([s, n]) => { const L = own.filter(i => E.ITEMS[i].slot === s).sort(by); return (s === 'w' ? Object.entries(E.WEAPONS).map(([k, t]) => [t, L.filter(i => E.ITEMS[i].who === k)]) : [[n, L]]).filter(x => x[1].length).map(([t, L]) => `<h4>${t}</h4><div class="bagg">${L.map(i => { const w = E.wearer(g, i); return `<button class="gs q${E.ITEMS[i].rare}" data-gi="${i}" title="${stTxt(E.itemStats(i, g.inv[i]))}">${gear(i)}${w ? `<span class="wr">${face(w)}</span>` : ''}<small>${E.ITEMS[i].name}${plus1(i)}</small></button>`; }).join('')}</div>`).join(''); }).join('') : '<p><small>아직 장비가 없습니다. 장비 가챠에서 얻을 수 있습니다.</small></p>'}`;
}
function gearRoom() {
  const L = gall ? E.mercs(g) : g.party, busy = g.run && g.run.phase !== 'end' ? '원정 중에 바꾼 장비는 다음 원정부터 적용됩니다.' : g.battle && !g.battle.over ? '전투 중에 바꾼 장비는 다음 전투부터 적용됩니다.' : '';
  return `${teamTabs()}<section class="box"><div class="top"><h2>장비 관리</h2>${ptabs()}</div><div class="gact"><button class="go" data-auto ${g.party.length && Object.keys(g.inv).length ? '' : 'disabled'}>${g.cur + 1}파티 자동 장착</button><button data-strip ${g.party.some(h => Object.keys(M(h).eq).length) ? '' : 'disabled'}>${g.cur + 1}파티 모두 벗기기</button><button data-gall aria-pressed="${gall}">모든 용병 보기</button></div><p><small>칸을 누르면 바꿔 낄 장비가, 장비를 누르면 낄 수 있는 용병이 나옵니다. 자동 장착은 다른 파티의 장비를 가져오지 않습니다. ${busy}</small></p></section>
  <div class="groom"><div class="gmen">${L.map(h => { const s = E.stats(g, h); return `<div class="gman"><div>${face(h)}<b class="${gc(h)}">${M(h).name}</b><small>${jt(M(h).job)} Lv.${lvl(h)}</small></div><div class="gslots">${slots3(h)}</div><p class="gst">${Object.keys(LBL).map(k => `<span title="${LBL[k]}">${ico(k)}${sv(k, s[k])}</span>`).join('')}</p></div>`; }).join('') || '<p>빈 파티입니다. 파티 편성에서 용병을 넣어 주세요.</p>'}</div><aside class="box gpick ${slotAt || itemAt ? 'open' : ''}">${picker()}</aside></div>`;
}
function team() {
  if (slotAt && !M(slotAt[0])) slotAt = null;
  if (tmode === 'gear') return gearRoom();
  const s = E.stats(g, sel), b0 = E.stats(g, sel, true), H = M(sel), base = J(sel), on = g.party.includes(sel), T = tops(), K = E.classOf(H.job), C = E.CHOKE[base.choke], k = E.skillOf(H.job, 'A');
  const one = (t, d) => `<p><b>${t}</b><br>${d}</p>`;
  return `${teamTabs()}${board()}${pos && put ? compare() : ''}${seats()}<div class="two"><section class="box one"><div class="me">${face(sel)}<div><h2><span class="${gc(sel)}">${H.name}</span>${plus(sel)} <small class="jb">${jn(H.job)}</small> <span class="gold">${rank(H.job)}</span></h2>${base.line ? `<p class="line">“${base.line}”</p>` : ''}${xpBar(sel)}<p><small>이기면 싸운 용병은 경험치를 모두, 대기석은 절반을 얻습니다. 가장 높은 동료보다 ${E.GAP}레벨 이상 낮으면 두 배, 너무 쉬운 상대면 절반만 얻습니다. 레벨마다 체력, 공격, 방어가 ${Math.round(E.GROW * 100)}%씩 오릅니다.</small></p></div></div>
  ${on ? `<button class="wide" data-out>파티에서 빼기</button>` : `<button class="go wide" data-in ${g.party.length >= E.SIZE ? 'disabled' : ''}>${g.party.length >= E.SIZE ? '파티가 가득 찼습니다. 바꿀 용병을 누르세요' : `${g.cur + 1}파티에 넣기`}</button>`}
  <button class="wide out" data-bye="${sel}">이적시키기 <small>이적료 ${E.FEE[base.rare]}골드</small></button>${wageRow(sel)}
  <div class="rows solo">${Object.keys(LBL).map(x => `<div><span class="lb">${ico(x)}${LBL[x]}</span>${meter(sel, x, T)}<b>${sv(x, s[x])}</b><em class="up">${s[x] > b0[x] ? `장비 +${sv(x, s[x] - b0[x])}` : ''}</em></div>`).join('')}</div>
  <div class="sk"><h3>${k.name} <small>${H.sk.A ? `숨 ${k.cost}` : '봉인됨. 스킬 가챠에서 얻습니다'}</small></h3><p>${k.desc}${power(k, s, E.perksOf(H))}</p>${innate(H.job)}</div>
  ${perks(sel)}
  <details><summary>사거리, 무기, 클래스, 숨 효과</summary><p><b>사거리 ${E.stats(g, sel).rng}칸</b>${E.stats(g, sel).rng > E.rangeOf(H.job) ? ' <small>장비로 늘어남</small>' : ''}, 무기 <b>${E.WEAPONS[base.w]}</b></p>${clRow(base.cl)}${E.specialOf(H.job) ? clRow(base.sp) : ''}${one(`숨이 ${100 * E.CALM.at}% 이상이면 고른 숨`, calmTxt)}${one(`숨이 ${100 * E.AIR.low}% 미만이면 가쁜 숨`, lowTxt)}${one(`숨이 다하면 ${C.name}`, C.desc)}${base.luck ? one(`이벤트 주사위 ${base.luck > 0 ? '+' : ''}${base.luck}`, `함께 싸우면 ${base.luck > 0 ? '긍정' : '부정'} 이벤트가 더 자주 나옵니다.`) : ''}</details></section>
  <section class="box"><div class="top"><h2><span class="${gc(sel)}">${H.name}</span>의 장비</h2><button data-tm="gear">장비 관리 열기</button></div><p><small>칸을 누르면 바꿔 낄 장비를 고릅니다.</small></p><div class="gslots big">${slots3(sel)}</div></section></div>${graves()}`;
}
const shut = new Set();   // 접어 둔 장비 종류
document.addEventListener('toggle', e => { const k = e.target.dataset?.kd; if (k) shut[e.target.open ? 'delete' : 'add'](k); }, true);
const PAGES = { skill: '스킬 가챠', gear: '장비 가챠', shop: '상점' };
const rank = h => `<b class="g${E.HEROES[h].rare}">${E.HRANK[E.HEROES[h].rare]}</b>`;
const pullBtns = (kind, off, room = 99) => { const c = E.GACHA[kind].cost; return `<div class="pulls">${[1, 5].map(n => `<button class="go" data-pull="${n}" ${off || room < n || g.gold < c * n ? 'disabled' : ''}>${n}회 뽑기<br><small>${c * n}골드</small></button>`).join('')}</div>`; };
const odds = (r, N) => `<div class="odds">${Object.keys(r).reverse().map(k => `<span class="r${k}">${N[k]} ${r[k]}%</span>`).join('')}</div>`;
const card = (x, i) => {
  const face = x.type === 'gear' ? gear(x.id) : pic(x.job);
  const note = x.refund ? `최대 등급, ${x.refund}골드 환급` : x.type === 'hero' ? (x.isNew ? E.HEROES[x.job].title ? '새로운 영웅!' : '새로운 직업!' : '용병단에 합류') : x.type === 'skill' ? (x.isNew ? '스킬 해금!' : `경험치 +${x.xp}, Lv.${x.lv}`) : `${RN[x.rare]} ${kindOf(E.ITEMS[x.id])}, ${x.isNew ? '새 장비' : `+${x.lv - 1} 강화`}`;
  return `<div class="${x.isNew ? 'new' : ''}" style="animation-delay:${i * .09}s">${face}${x.job ? `<small>${x.type === 'skill' ? `${x.who}, ` : ''}${jt(x.job)}</small><br>` : ''}<b class="${x.type === 'hero' ? 'g' : 'r'}${x.type === 'skill' ? x.isNew ? 5 : 3 : x.rare}">${x.type === 'hero' ? `${E.HRANK[x.rare]} ` : ''}${x.name}</b><br><small>${note}</small></div>`;
};
const resBox = () => `<div class="res" aria-live="polite">${results.map(card).join('')}</div>`;
function gacha() {
  return `<div class="gtabs" role="group" aria-label="가챠 종류">${Object.entries(PAGES).map(([k, n]) => `<button data-page="${k}" aria-pressed="${k === page}">${n}</button>`).join('')}</div>
  ${scene('gacha')}<div class="z-gacha">${page === 'shop' ? shopPage() : page === 'gear' ? gearPage(E.GACHA.gear) : skillPage(E.GACHA.skill)}</div>
  ${coin}`;
}
const coin = '<p><small>게임에서 번 골드만 사용합니다.</small></p>';
// 아직 용병이 없는 등급은 확률을 적지 않고 준비 중이라고만 알린다
const hodds = () => { const now = E.heroOdds(g), K = Object.keys(E.HRANK).reverse(), full = E.heroOdds(), no = K.filter(k => !full[k]).reverse(), got = K.filter(k => full[k] && !now[k]).reverse(); return `<div class="odds">${K.filter(k => now[k]).map(k => `<span class="g${k}">${E.HRANK[k]} ${+now[k].toFixed(1)}%</span>`).join('')}</div>${no.length ? `<p><small>${no.map(k => E.HRANK[k]).join(', ')} 등급은 준비 중이라 아직 나오지 않습니다.</small></p>` : ''}${got.length ? `<p><small>${got.map(k => E.HRANK[k]).join(', ')} 등급은 모두 데리고 있어 나오지 않습니다.</small></p>` : ''}`; };
let dexAt = null;
const dexMore = h => { const H = E.HEROES[h], k = E.skillOf(h, 'A'), C = E.CHOKE[H.choke]; return `<div class="more">${pic(h)}<h3><span class="g${H.rare}">${H.name}</span> <small>${jn(h)} ${rank(h)}, 사거리 ${E.rangeOf(h)}칸, 무기 ${E.WEAPONS[H.w]}</small></h3>${H.line ? `<p class="line">“${H.line}”</p>` : ''}<p><b>${si(k.id)}${k.name}</b> <small>스킬, 숨 ${k.cost}. 스킬 가챠에서 해금</small><br>${k.desc}</p>${innate(h)}${E.specialOf(h) ? `<p><b class="gold">특수 클래스</b></p>${clRow(H.sp)}` : ''}<p><b class="bad">${C.name}</b> <small>숨이 다하면</small><br>${C.desc}</p></div>`; };
function hire() {
  const G = E.GACHA.hero, all = roster().sort((a, b) => E.HEROES[b].rare - E.HEROES[a].rare), have = j => E.mercs(g).filter(h => M(h).job === j).length, room = E.CAP - E.mercs(g).length;
  return `${scene('hire')}<div class="z-hire">  <section class="box"><h2>용병 구하기</h2><p>주점 주인이 떠돌이 용병을 소개해 줍니다. R등급부터는 같은 영웅을 한 명만 데리고 있을 수 있어, 이미 있는 영웅은 나오지 않습니다. 죽거나 이적한 영웅은 다시 만날 수 있습니다.</p>${hodds()}
  <p>용병단 ${E.CAP - room}/${E.CAP}명${room < 5 ? `. ${room ? `${room}자리 남았습니다` : '가득 찼습니다'}. 편성에서 이적시키면 자리가 납니다.` : ''}</p><p><small>월급은 ${E.PAYDAY}번 싸울 때마다 ${Object.entries(E.PAY).map(([k, n]) => `${E.HRANK[k]} ${n}`).join(', ')}골드입니다.</small></p>${pullBtns('hero', false, room)}</section>${resBox()}
  <p><small>용병을 누르면 스킬과 능력을 볼 수 있습니다.</small></p><div class="dex">${all.map(h => { const H = E.HEROES[h], o = have(h); return `<button data-dex="${h}" aria-pressed="${dexAt === h}" class="${o ? '' : 'no'}">${pic(h)}<b class="g${H.rare}">${H.name}</b><small>${clt(h)} ${rank(h)}</small><small>${o ? `${o}명 보유` : '미보유'}</small></button>${dexAt === h ? dexMore(h) : ''}`; }).join('')}</div></div>${coin}`;
}
function skillPage(G) {
  const pool = E.skillPool(g), sealed = pool.filter(([h, s]) => !g.heroes[h].sk[s]).length, mine = crew(), any = mine.some(h => g.heroes[h].sk.A);
  return `<section class="box"><h2>스킬 두루마리</h2><p>보유한 용병 ${mine.length}명의 스킬 중 하나가 무작위로 나옵니다. <b>${G.party}%는 지금 파티에 있는 용병</b>의 스킬입니다. 봉인된 스킬이면 해금되고, 이미 배운 스킬이면 그 용병이 <b>경험치 ${E.SCROLL}</b>을 얻습니다. 스킬 효과는 용병 레벨을 따라 강해집니다.</p>
  <p class="gold">${!pool.length ? '모두 스킬을 배웠고 최대 레벨입니다.' : !any ? '첫 뽑기는 반드시 스킬이 해금됩니다.' : sealed ? `봉인된 스킬 확률 ${G.rate}%, 확정까지 ${Math.max(1, G.pity - g.pity.skill)}회` : '모두 해금했습니다. 이제 경험치만 나옵니다.'}</p>${pullBtns('skill', !pool.length)}</section>${resBox()}
  <div class="skl">${mine.map(h => `<div>${face(h)}<b class="${gc(h)}">${M(h).name} <small class="jb">${jt(M(h).job)}${g.party.includes(h) ? ', 파티' : ''}</small></b>${xpBar(h)}${['A'].map(s => { const k = E.skillOf(M(h).job, s), lv = g.heroes[h].sk[s]; return `<span class="${lv ? '' : 'no'}" title="${k.desc}"><span>${si(k.id)}${k.name}</span><small class="${lv ? 'r3' : ''}">${lv ? '해금' : '봉인'}</small></span>`; }).join('')}</div>`).join('')}</div>`;
}
function gearPage(G) {
  const L = Object.keys(E.ITEMS), able = E.gearPool(g), left = (n, a) => Math.max(1, n - a);
  const cell = i => { const I = E.ITEMS[i], o = g.inv[i]; return `<div class="q${I.rare} ${o ? '' : 'no'}">${gear(i)}<b class="r${I.rare}">${I.name}</b><small>${RN[I.rare]}, ${stTxt(E.itemStats(i, o || 1))}</small><small>${o ? `보유 +${o - 1}` : '미보유'}</small></div>`; };
  const part = (n, sub, K) => `<details class="kind" data-kd="${n}" ${shut.has(n) ? '' : 'open'}><summary>${n} <small>${K.filter(i => g.inv[i]).length}/${K.length}종${sub}</small></summary><div class="dex gear">${K.sort((a, b) => E.ITEMS[a].rare - E.ITEMS[b].rare).map(cell).join('')}</div></details>`;
  return `<section class="box"><h2>장비 상자</h2><p>갑옷, 장신구, 그리고 <b>지금 데리고 있는 용병이 낄 수 있는 무기</b>가 나옵니다. 같은 장비는 최대 +4까지 강화되고, 그 뒤에는 ${G.refund}골드를 돌려받습니다.</p>${odds(G.rate, RN)}
  <p class="gold">유물 이상 확정까지 ${left(G.soft, g.pity.soft || 0)}회, 전설 확정까지 ${left(G.pity, g.pity.gear)}회</p>${pullBtns('gear')}</section>${resBox()}
  ${Object.entries(E.WEAPONS).map(([k, n]) => { const K = L.filter(i => E.ITEMS[i].who === k); return part(n, `${E.WHAT[k] ? `, ${E.WHAT[k]}` : ''}${able.includes(K[0]) ? '' : ', 쓸 수 있는 용병이 없어 나오지 않음'}`, K); }).join('')}${['a', 't'].map(x => part(E.SLOTS[x], '', L.filter(i => E.ITEMS[i].slot === x))).join('')}`;
}

// ---- 전투 진행 ----
const el = id => app.querySelector(`.hu[data-id="${id}"]`);
function paint() {
  const b = g.battle; if (!b) return;
  for (const u of units(b)) { const e = el(u.id); if (!e) continue; const mad = u.stun > sim?.t && u.hp > 0;
    e.style.left = X(u.c, u.r) + '%'; e.style.top = foot(u.r) + '%'; e.style.zIndex = 10 + u.r;
    e.classList.toggle('dead', u.hp <= 0); e.classList.toggle('mad', mad); e.classList.toggle('low', u.hp > 0 && Arena.winded(sim || { t: 0 }, u)); e.classList.toggle('hid', !!u.hidden); e.classList.toggle('ice', u.buffs?.frozen > sim?.t);
    const [h, m] = e.querySelectorAll('.hb'); h.firstChild.style.width = h.children[1].style.width = 100 * u.hp / u.max + '%'; h.classList.toggle('sh', u.sh > 0); h.lastChild.innerHTML = Math.ceil(u.hp) + (u.sh > 0 ? `<u>+${Math.round(u.sh)}</u>` : '');
    if (m) { m.firstChild.style.width = (mad ? 100 : 100 * u.br / u.maxbr) + '%'; m.classList.toggle('low', !mad && u.br < u.maxbr * .3); m.lastChild.textContent = mad ? '질식' : Math.floor(u.br); }
    const t = sim?.units.find(x => x.id === u.goal); if (t && t.c !== u.c) e.classList.toggle('flip', X(t.c, t.r) < X(u.c, u.r));
    const sg = sim && u.hp > 0 ? Arena.signs(sim, u).map(([c, t]) => `<i class="s-${c}">${t}</i>`).join('') : ''; if ((e.sg || '') !== sg) { e.sg = sg; e.querySelector('.hst')?.remove(); if (sg) e.insertAdjacentHTML('beforeend', `<span class="hst">${sg}</span>`); }
    const tag = e.querySelector('.htag'); if (mad && !tag) e.insertAdjacentHTML('beforeend', `<span class="htag">${E.CHOKE[u.choke].name}</span>`); else if (!mad && tag) tag.remove(); }
}
const flash = (e, c, ms) => { if (!e) return; e.classList.remove(c); void e.offsetWidth; e.classList.add(c); setTimeout(() => e.classList.remove(c), ms); };
// 전투 숫자. 종류마다 뜨는 자리가 다르다. out: 적이 받은 피해(가운데), in: 용병이 받은 피해(오른쪽), heal: 회복(왼쪽), own: 아군에게 맞은 피해, wall: 방어막이 막은 양
// 같은 대상이 잇달아 맞으면 새로 띄우지 않고 떠 있는 숫자에 더한다
const SIGN = { out: n => n, in: n => `-${n}`, own: n => `아군 -${n}`, heal: n => `+${n}`, wall: n => `막음 ${n}`, miss: () => '피함' };
function pop(kind, u, n, big) {
  const e = el(u.id), B = $('.hexb'); if (!e || !B) return; const P = e.pops ||= {}, old = P[kind], sp = fast ? .6 : 1, t = performance.now();
  let p = old?.p.isConnected && t - old.t < 450 * sp && t - old.t0 < 1200 * sp ? old.p : null; const sum = n + (p ? old.n : 0); big ||= !!p && old.big;
  if (!p) { p = document.createElement('span'); B.append(p); p.style.left = X(u.c, u.r) + '%'; p.style.top = foot(u.r) + '%'; P[kind] = { t0: t }; }
  p.className = `hpop ${kind} ${big ? 'big' : ''}`; p.textContent = SIGN[kind](Math.round(sum)); p.style.animation = 'none'; void p.offsetWidth; p.style.animation = ''; p.style.setProperty('--t', sp);
  clearTimeout(P[kind].off); Object.assign(P[kind], { p, n: sum, t, big, off: setTimeout(() => p.remove(), 1100 * sp) });
}
// 스킬 이름은 숫자와 섞이지 않게 머리 위의 이름표로 띄운다
function shout(u, s) { const e = el(u.id); if (!e) return; e.querySelector('.hsay')?.remove(); const p = document.createElement('span'); p.className = 'hsay'; p.textContent = s; e.append(p); setTimeout(() => p.remove(), fast ? 600 : 1000); }
const ring = (u, n, c) => app.querySelectorAll('.hx').forEach(e => { if (Arena.dist(u, { c: +e.dataset.c, r: +e.dataset.r }) <= n) flash(e, c, 600); });
// 모션 시트가 있는 캐릭터만. 동작이 끝나면 대기로 돌아간다
function motion(u, m) {
  if (!Art.skins[u.kind]?.sheet) return; const a = el(u.id)?.querySelector('.ani'); if (!a) return;
  const n = document.createElement('div'); n.innerHTML = body(u.kind, m); const x = n.firstChild; a.replaceWith(x);
  if (m !== 'down') setTimeout(() => { if (x.isConnected) { n.innerHTML = body(u.kind); x.replaceWith(n.firstChild); } }, { attack: 420, skill: 900, hurt: 300 }[m] * (fast ? .5 : 1));
}
// 무료 이펙트 그림(free.js). 운영 화면에서 올린 스킬 효과가 있으면 그것을 대신 쓴다
const FX = { taunt: 'ward', guard: 'ward', snipe: 'bolt', plague: 'plague', spin: 'spin', stab: 'slash', gale: 'slash', fire: 'fire', ice: 'frost', heal: 'heal', bless: 'ring',
  hold: 'ward', gash: 'slash', fuse: 'fire', tonic: 'heal', hook: 'bolt', lance: 'slash', bulwark: 'ward', curse: 'dark', stim: 'heal', bomb: 'fire', lunge: 'slash', leap: 'slash', piercer: 'bolt', rimefield: 'frost', aegis: 'ward', sunwall: 'fire', reave: 'spin', storm: 'bolt', erode: 'plague', grace: 'heal', inferno: 'fire', frostwall: 'frost', fang: 'plague', siphon: 'dark', dance: 'ring', smash: 'quake', iai: 'slash', rip: 'bolt', javelin: 'bolt', fandance: 'fire', solaris: 'ward', ragnarok: 'fire', meteor: 'ring', judgment: 'bolt', soulreap: 'dark' };
const SFX = { taunt: 'ward', guard: 'ward', snipe: 'shot', plague: 'plague', spin: 'slash', stab: 'slash', gale: 'slash', fire: 'fire', ice: 'frost', heal: 'heal', bless: 'magic',
  hold: 'ward', gash: 'slash', fuse: 'fire', tonic: 'heal', hook: 'shot', lance: 'slash', bulwark: 'ward', curse: 'shot', stim: 'heal', bomb: 'fire', lunge: 'slash', leap: 'slash', piercer: 'shot', rimefield: 'frost', aegis: 'ward', sunwall: 'fire', reave: 'slash', storm: 'shot', erode: 'plague', grace: 'heal', inferno: 'fire', frostwall: 'frost', fang: 'plague', siphon: 'magic', dance: 'magic', smash: 'quake', iai: 'slash', rip: 'slash', javelin: 'shot', fandance: 'fire', solaris: 'ward', ragnarok: 'fire', meteor: 'magic', judgment: 'shot', soulreap: 'magic' };
function spark(id, cls, size = 122, turn = '') { const f = document.createElement('i'); f.className = 'fxs ' + cls; f.style.cssText = `left:50%;top:60%;width:${size}%;--t:${fast ? .5 : 1};${turn}`; f.onanimationend = () => f.remove(); el(id)?.append(f); }
let strong = false;   // 지금 나오는 피해가 스킬이나 폭주에서 나온 것인가
function show(e) {
  const by = id => sim.units.find(x => x.id === id), u = by(e.id), t = by(e.to);
  if (['cast', 'hit', 'choke', 'event'].includes(e.k)) strong = e.k !== 'hit';
  if (e.k === 'dmg') { const hero = u.side === 'hero'; if (e.n) pop(e.own && hero ? 'own' : hero ? 'in' : 'out', u, e.n, strong); else if (e.block) pop('wall', u, e.block); flash(el(u.id), hero ? 'hurt' : 'ow', hero ? 160 : 90); }
  if (e.k === 'down') { Snd.play(u.side === 'foe' ? 'down' : 'hurt'); motion(u, 'down'); spark(u.id, 'x-puff', 130); }
  if (e.k === 'heal' && e.n) { pop('heal', u, e.n, true); flash(el(u.id), 'cure', 500); }
  if (e.k === 'cast') {
    Snd.play(u.boss ? 'roar' : SFX[e.fx]); if (u.boss) Snd.play(u.kind === 'golem' ? 'quake' : 'fire');
    shout(u, e.s); motion(u, 'skill'); if (e.fx === 'fire') ring(t, 1, 'zap'); if (['spin', 'taunt', 'reave', 'smash', 'sunwall'].includes(e.fx)) ring(u, 2, 'zap');
    const cls = Art.skins[u.kind]?.['fx' + e.slot] ? `f${e.slot}-${u.kind}` : 'x-' + (u.kind === 'golem' ? 'quake' : FX[e.fx]); e.hit.forEach(id => spark(id, cls, by(id)?.boss ? 90 : 150));
  }
  if (e.k === 'miss') pop('miss', u, 1);
  if (e.k === 'choke') Snd.play('choke');
  if (e.k === 'choke' && u.choke === 'burst') { ring(u, 2, 'boom'); spark(u.id, 'x-dark', 190); }
  if (e.k === 'choke' && ['swing', 'dud', 'chill'].includes(u.choke)) ring(u, 1, 'boom');
  if (e.k === 'choke' && ['quake', 'venom'].includes(u.choke)) ring(u, 2, 'boom');
  if (e.k === 'hit') {
    Snd.play(u.range > 1 ? 'shot' : 'blade');
    motion(u, 'attack'); flash(el(u.id), 'hit', 230);
    const size = t.boss ? 50 : 86; if (u.range > 1) setTimeout(() => sim && spark(t.id, 'x-hit', size * .7), 170 * (fast ? .5 : 1)); else spark(t.id, 'x-slash', size, X(t.c, t.r) < X(u.c, u.r) ? 'scale:-1 1' : '');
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
    E.settle(g, sim); Snd.play(b.over?.win ? 'win' : 'lose'); if (!M(sel)) sel = g.party[0] || E.mercs(g)[0]; save(); $('#gold').textContent = `골드 ${g.gold}`;
    const S = sim; setTimeout(() => { if (sim !== S) return; look = null; $('#cmd').scrollTop = 0; mark(); const L = $('.fbar .lives'); if (L) L.outerHTML = lives(g.run); const q = $('[data-quit]'); if (q) { q.textContent = '나가기'; q.hidden = b.run; }
      if (autoGo && E.isLong(g.run) && g.run.phase === 'path' && b.over.win) if (g.run.lives < 2) { autoGo = false; $('[data-auto2]')?.setAttribute('aria-pressed', false); toast('마지막 기회라 연속 전투를 멈췄습니다. 여기서부터 전멸하면 용병이 죽습니다.'); } else setTimeout(() => { if (sim === S && g.battle === b && autoGo && view === 'map') descend(true); }, 900); }, 700);
  };
  timer = requestAnimationFrame(loop);
}
// ---- 자리 옮기기 ---- 시작 전에 용병을 끌어다 놓는다
let drag = null, dragged = false;
const cellAt = e => document.elementsFromPoint(e.clientX, e.clientY).find(x => x.matches('.prep .hx.my'));
// 편성 화면에서도 끌어다 놓는다. 손가락은 화면을 밀어야 하므로 마우스만
const zone = e => document.elementsFromPoint(e.clientX, e.clientY).find(x => x.matches('.mate')) || document.elementsFromPoint(e.clientX, e.clientY).find(x => x.matches('.mates'));
function settleTeam(h, e) {
  const z = e && zone(e), to = z?.dataset.id, P = g.party, from = P.indexOf(h); if (!z || to === h) return;
  const inn = !!z.closest('.mates.in');
  if (inn) { if (to) E.place(g, h, P.indexOf(to)); else if (from < 0) E.place(g, h); }
  else if (from >= 0) { if (to) E.place(g, to, from); else E.leave(g, h); }
  sel = h; pos = put = null; save(); render();
}
document.addEventListener('dragstart', e => { if (e.target.closest?.('.mates')) e.preventDefault(); });
document.addEventListener('pointerdown', e => { dragged = false; const m = e.pointerType === 'mouse' && e.target.closest?.('.mates [data-sel]'); if (m) { drag = { id: m.dataset.sel, x: e.clientX, y: e.clientY, el: null, team: true }; return; } const t = e.target.closest?.('.prep .hero [data-u],.bench [data-b]'); if (t && g.battle && !g.battle.go) drag = { id: t.dataset.u || t.dataset.b, x: e.clientX, y: e.clientY, el: null }; });
document.addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.el) { if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return; drag.el = document.createElement('div'); drag.el.className = 'ghost'; drag.el.innerHTML = pic(M(drag.id).job); document.body.append(drag.el); el(drag.id)?.classList.add('lift'); }
  drag.el.style.left = e.clientX + 'px'; drag.el.style.top = e.clientY + 'px';
  if (drag.team) { const z = zone(e); app.querySelectorAll('.over').forEach(x => x !== z && x.classList.remove('over')); z?.classList.add('over'); return; }
  const c = cellAt(e); app.querySelectorAll('.hx.on').forEach(x => x !== c && x.classList.remove('on')); c?.classList.add('on');
});
const drop = e => { const d = drag; drag = null; if (!d?.el) return; d.el.remove(); dragged = true; setTimeout(() => { dragged = false; }, 60); if (d.team) { app.querySelectorAll('.over').forEach(x => x.classList.remove('over')); return settleTeam(d.id, e); } const c = e && cellAt(e); const b = g.battle, sit = b.bench.includes(d.id), on = c && b.heroes.find(x => x.c === +c.dataset.c && x.r === +c.dataset.r);
  const ok = sit ? c && E.swap(g, d.id, on?.id, +c.dataset.c, +c.dataset.r) : c ? E.stand(g, d.id, +c.dataset.c, +c.dataset.r) : e && document.elementFromPoint(e.clientX, e.clientY)?.closest('.bench') && E.swap(g, null, d.id);
  if (ok) save(); else if (sit && c) toast(`이 전투에는 ${E.slots(g)}명까지 싸웁니다. 바꿀 용병 위에 놓으세요.`); look = ok && !b.bench.includes(d.id) ? d.id : null; render(); };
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
  Snd.play('dice');
  const e = g.battle.event, V = E.EVENTS[e.k], good = V.good, box = layer(); if (!box) return;
  box.innerHTML = `<div class="die"><img src="${Art.prop('die')}" alt=""><b></b></div><p class="odd">${e.need} 이상이면 긍정</p>`;
  const n = box.querySelector('b'), k = fast ? .5 : 1; let i = 0;
  (function spin() { if (!box.isConnected) return; if (i++ < 11) { n.textContent = 1 + Math.floor(Math.random() * 12); setTimeout(spin, (40 + i * 9) * k); } else { n.textContent = e.die; box.classList.add(good ? 'good' : 'bad', 'set'); box.querySelector('.odd').textContent = `${e.die}! ${V.name}`; } })();
  rolling = setTimeout(() => { clearFx(); done(); }, 2100 * k);
}
function strike(k, u) {
  Snd.play(E.EVENTS[k].good ? 'heal' : 'roar');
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

// 파티에 넣는다. 빈자리를 채우는 중이면 가득 찰 때까지 이어서 고른다
function join(h) { if (!E.place(g, h)) toast('파티가 가득 찼습니다. 먼저 한 명을 빼 주세요.'); sel = h; pos = put = null; if (g.party.length >= E.SIZE || g.party.length === E.mercs(g).length) adding = false; render(); }
// 이번 달 이야기. 새로 열린 장면이 있으면 길 화면에서 한 번만 저절로 보여 준다
function chapter() {
  if (view !== 'map' || g.battle || !g.run || Tale.on || fx) return; const S = E.story(g), L = S.open.filter(k => !S.seen.includes(k)); if (!L.length) return;
  S.seen.push(...L); save(); Tale.open(() => { tip(); tune(); }, L.flatMap(k => E.SEASON.tales[k]), E.SEASON.name); tune();
}
// 대원정의 다음 층으로 바로 내려간다. 연속 전투면 시작까지 누른다
function descend(now) { g.battle = null; look = null; if (!E.enter(g, E.cellOf(g.run).kinds[0])) return go('map'); if (now) E.begin(g); go('map'); }
const go = v => { stop(); tidy(); scrollTo(0, 0); seatAt = slotAt = itemAt = null; tmode = 'form'; ask = ''; if (view === 'home' && v !== 'home') newsOk(); if (v === 'map' && view !== 'map') mp = g.run ? roadOf() : '';  pos = put = null; adding = false; resetAsk = false; view = v; render(); play(); chapter(); books(); };
document.addEventListener('click', ev => {
  if (dragged) { dragged = false; return; }
  if (Tale.on) { const k = ev.target.closest('[data-tale]'); if (ev.target.closest('.tale')) Tale.step(k ? k.dataset.tale : 'next'); return; }   // 기다리기 싫으면 아무 곳이나 눌러 다음 장면
  const t = ev.target.closest('button'); if (!t) return; if ('snd' in t.dataset) return Snd.toggle();
  Snd.play('geq' in t.dataset || 'gto' in t.dataset || 'auto' in t.dataset ? 'equip' : t.dataset.pull ? 'pull' : 'click'); const d = t.dataset, b = g.battle, prep = b && !b.go;
  if ('tip' in d) { g.tut = d.tip ? g.tut + 1 : 0; if (!d.tip) toast('안내는 원정 화면 아래에서 다시 볼 수 있습니다.'); tip(); return save(); }
  if ('hello' in d) { if (d.hello) $('#lg').click(); else tale(); return; }
  if (d.go && d.go !== 'admin' && fresh()) return tale(() => go(d.go));   // 물음에 답하지 않고 바로 메뉴를 눌러도 이야기를 먼저 본다
  if ('retale' in d) return tale();
  if ('retut' in d) { g.tut = 1; tip(); return save(); }
  if (!('home' in d)) homeAsk = false;
  if (d.go) { if (d.go === 'map' && view === 'map' && b && !b.over) return; if (b && b.over) g.battle = null; results = []; go(d.go); }
  else if (d.team) { E.team(g, +d.team); slotAt = itemAt = null; gall = false; pos = put = null; adding = false; if (view === 'team') sel = g.party[0] || E.mercs(g)[0]; render(); }
  else if (d.relay) { const r = g.run, L = E.lineup(g, r.party), a = look, b2 = d.relay; if (a && r.party.includes(a) && L.includes(a) !== L.includes(b2)) { E.relay(g, L.includes(a) ? a : b2, L.includes(a) ? b2 : a); look = null; } else look = a === b2 ? null : b2; render(); }
  else if (d.stage) { if (g.run || !E.ready(g).length) return; mp = 'prac'; E.startBattle(g, +d.stage); look = null; go('map'); }
  else if ('quit' in d && b && !b.over && !quitAsk && (b.run || b.go)) { quitAsk = true; t.textContent = E.isLong(g.run) && b.run ? `${g.run.gold}골드 받고 후퇴` : b.run ? '골드 절반만' : '정말 후퇴'; setTimeout(() => { quitAsk = false; const q = $('[data-quit]'); if (q && g.battle && !g.battle.over) q.textContent = '후퇴'; }, 3000); }
  else if ('leave' in d || 'quit' in d) { quitAsk = false; if (b?.run && !b.over?.win && g.run.phase !== 'end') E.endRun(g, 'fled'); g.battle = null; go('map'); }
  else if ('on' in d) { g.battle = null; look = null; go('map'); }
  else if ('mp' in d) { mp = d.mp; ask = ''; scrollTo(0, 0); render(); }
  else if (d.course) { course = d.course; render(); }
  else if (d.errand) { errand = d.errand; render(); }
  else if (d.enroll) { if (E.enroll(g, d.enroll, course)) { Snd.play('coin'); toast(`${josa(M(d.enroll).name, '이', '가')} 훈련을 시작했습니다.`); } render(); }
  else if (d.grad) { const x = g.train.find(q => q.id === d.grad); if (x && E.leftOf(x) && ask !== `g${d.grad}`) ask = `g${d.grad}`; else { ask = ''; const r = E.graduate(g, d.grad); if (r) { if (r.done) Snd.play('win'); toast(r.done ? `${josa(r.name, '이', '가')} 경험치 ${r.xp}을 얻었습니다.${r.to > r.from ? ` 레벨 ${r.from} → ${r.to}` : ''}` : `${josa(r.name, '이', '가')} 훈련을 그만뒀습니다. ${r.gold}골드를 돌려받았습니다.`); } } render(); }
  else if (d.send) { if (E.dispatch(g, +d.send, errand)) { Snd.play('coin'); toast(`${+d.send + 1}파티가 ${josa(E.JOBS[errand].name, '을', '를')} 떠났습니다.`); } render(); }
  else if (d.recall) { const x = g.jobs.find(q => q.team === +d.recall); if (x && E.leftOf(x) && ask !== `j${d.recall}`) ask = `j${d.recall}`; else { ask = ''; const r = E.recall(g, +d.recall); if (r) { if (r.done) Snd.play('coin'); toast(r.done ? `${r.gold}골드를 벌어 왔습니다!` : '빈손으로 돌아왔습니다.'); } } render(); }
  else if (d.seat) { seatAt = seatAt === +d.seat ? null : +d.seat; render(); }
  else if ('sit' in d) { E.sit(g, seatAt, d.sit); seatAt = null; render(); }
  else if ('run' in d) { if (g.run) return; g.battle = null; look = null; E.startRun(g, Math.random, d.run); mp = roadOf(); go('map'); }
  else if ('next' in d) descend(autoGo);
  else if ('auto2' in d) { autoGo = !autoGo; t.setAttribute('aria-pressed', autoGo); toast(autoGo ? '이기면 저절로 다음 층으로 내려갑니다. 전리품을 고를 때는 멈춥니다.' : '연속 전투를 껐습니다.'); }
  else if (d.replay) { const L = E.story(g).open.filter(k => d.replay === 'all' || k === d.replay); Tale.open(tune, L.flatMap(k => E.SEASON.tales[k]), E.SEASON.name); tune(); }
  else if (d.enter) { look = null; E.enter(g, d.enter); go('map'); }
  else if (d.loot) { if (g.battle?.over) { g.battle = null; look = null; } E.takeLoot(g, d.loot); go('map'); }
  else if (d.camp) { E.camp(g, d.camp); go('map'); }
  else if ('look' in d) { E.search(g, !!d.look); go('map'); }
  else if ('home' in d) { if (homeAsk) { homeAsk = false; E.endRun(g, 'home'); } else homeAsk = true; render(); }
  else if ('endrun' in d) { g.run = null; go('map'); }
  else if ('begin' in d) { if (!prep) return; E.begin(g); look = null; go('map'); }
  else if ('again' in d) { if (E.again(g)) { look = null; go('map'); } }
  else if ('fast' in d) { fast = !fast; t.setAttribute('aria-pressed', fast); }
  else if (d.b) { if (!prep) return; const h = b.heroes.some(x => x.id === look) && look; if (h) { E.swap(g, d.b, h); look = null; render(); } else { look = look === d.b ? null : d.b; mark(); } }
  else if ('down' in d) { if (prep && E.swap(g, null, look)) { look = null; render(); } }
  else if (d.u) { if (b?.over) return; if (prep && b.bench.includes(look) && E.swap(g, look, d.u)) { look = null; render(); } else { look = look === d.u ? null : d.u; mark(); } }
  else if (d.c) { const h = prep && b.heroes.find(x => x.id === look), o = prep && b.heroes.find(x => x.c === +d.c && x.r === +d.r); if (prep && b.bench.includes(look)) { if (E.swap(g, look, o?.id, +d.c, +d.r)) { look = null; render(); } else toast(`이 전투에는 ${E.slots(g)}명까지 싸웁니다. 바꿀 용병을 누르세요.`); } else if (h) { E.stand(g, look, +d.c, +d.r); look = null; render(); } else if (o) { look = o.id; mark(); } }
  else if ('trade' in d) { const h = put; if (E.place(g, h, g.party.indexOf(pos))) { sel = pos = h; put = null; } render(); }
  else if ('in' in d) { E.place(g, sel); pos = put = null; render(); }
  else if (d.perk) { const k = `${d.who}:${d.perk}`; if (ask === k) { E.setPerk(g, d.who, d.perk); ask = ''; } else ask = k; if (view === 'team') render(); else mark(); }
  else if (d.forget) { const k = `x${sel}${d.forget}`; if (ask === k) { E.forget(g, sel, +d.forget); ask = ''; } else ask = k; render(); }
  else if (d.buy) { if (E.buy(g, d.buy)) Snd.play('coin'); render(); }
  else if ('uniok' in d) { delete g.uni; render(); }
  else if ('lvok' in d) { newsOk(); render(); }
  else if ('out' in d) { E.leave(g, sel); pos = put = null; render(); }
  else if ('bare' in d) { bare = !!d.bare; render(); }
  else if ('unpos' in d) { pos = put = null; render(); }
  else if (d.page) { page = d.page; results = []; render(); }
  else if ('empty' in d) { if (put) { join(put); put = null; } else { adding = !adding; render(); $('.wait')?.scrollIntoView({ block: 'nearest' }); } }
  else if (d.add) join(d.add);
  else if (d.drop) { E.leave(g, d.drop); if (pos === d.drop) pos = null; render(); }
  else if ('unadd' in d) { adding = false; render(); }
  else if ('fill' in d) { const L = E.mercs(g).filter(h => !g.party.includes(h)).sort((a, b) => (M(b).xp || 0) - (M(a).xp || 0)); L.slice(0, E.SIZE - g.party.length).forEach(h => E.place(g, h)); pos = put = null; render(); }
  else if (d.sel && adding && !g.party.includes(d.sel)) join(d.sel);
  else if (d.sel) { sel = d.sel; if (g.party.includes(sel)) pos = sel; else put = sel; results = []; render(); if (pos && put) $('.vs')?.scrollIntoView({ block: 'nearest' }); }
  else if (d.bye) byeAsk(d.bye);
  else if ('askno' in d) shutDlg();
  else if ('byeok' in d) { const h = byeId, to = d.byeok || undefined, r = h && !noBye(h) && E.retire(g, h, to); shutDlg(); if (r) { if (!to) Snd.play('coin'); if (!M(sel)) sel = to || g.party[0] || E.mercs(g)[0]; pos = put = null; toast(`${josa(r.name, '이', '가')} 떠났습니다. ${to ? `${M(to).name}의 강화가${plus(to)}이 됐습니다.` : `이적료 ${r.gold}골드를 받았습니다.`}`); } render(); }
  else if (d.pk) { payL[d.h] = d.pk; payAsk(); }
  else if ('payok' in d) { const how = payL, auto = $('#payauto')?.checked, r = E.settlePay(g, how); if (!r) return payAsk(); if (auto) for (const h in how) if (how[h] === 'pay' && M(h)) delete M(h).auto; shutDlg(); if (!M(sel)) sel = g.party[0] || E.mercs(g)[0]; toast([r.paid ? `${r.paid}명에게 월급 ${r.gold}골드를 줬습니다.` : '', r.names.length ? `${josa(r.names.join(', '), '이', '가')} 떠났습니다.` : ''].filter(Boolean).join(' ') || '월급을 미뤘습니다.'); render(); }
  else if (d.wauto) { const H = M(d.wauto); if (H.auto === false) delete H.auto; else H.auto = false; render(); }
  else if ('wall' in d) { for (const h of E.mercs(g)) if (d.wall) delete M(h).auto; else M(h).auto = false; render(); }
  else if (d.tm) { tmode = d.tm; slotAt = itemAt = null; scrollTo(0, 0); render(); }
  else if (d.gs) { const [h, s] = d.gs.split(':'); if (itemAt) { if (E.wearer(g, itemAt) !== h) E.equip(g, h, itemAt); itemAt = null; } else { slotAt = tmode === 'gear' && slotAt?.[0] === h && slotAt[1] === s ? null : [h, s]; if (tmode !== 'gear') { tmode = 'gear'; gall = !g.party.includes(h); } } render(); app.querySelector('.gs[aria-pressed=true]')?.closest('.gman')?.scrollIntoView({ block: innerWidth > 900 ? 'nearest' : 'start' }); }
  else if (d.geq) { E.equip(g, slotAt[0], d.geq); render(); }
  else if (d.gi) { itemAt = d.gi; slotAt = null; render(); }
  else if (d.gto) { E.equip(g, d.gto, itemAt); itemAt = null; render(); }
  else if ('gx' in d) { slotAt = itemAt = null; render(); }
  else if ('gall' in d) { gall = !gall; slotAt = itemAt = null; render(); }
  else if ('auto' in d) { const n = E.autoEquip(g, g.party); slotAt = itemAt = null; toast(n ? `장비 ${n}칸을 바꿨습니다.` : '이미 가장 어울리는 장비입니다.'); render(); }
  else if ('strip' in d) { E.strip(g, g.party); slotAt = itemAt = null; render(); }
  else if (d.pull) { results = []; for (let i = 0; i < +d.pull; i++) { const r = view === 'hire' ? E.pullHero(g) : page === 'gear' ? E.pullGear(g) : E.pullSkill(g); if (r) results.push(r); } if (results.some(r => r.rare >= (r.type === 'gear' ? 4 : 3))) Snd.play('win'); render(); }
  else if (d.dex) { dexAt = dexAt === d.dex ? null : d.dex; render(); }
  else if (d.mail) take(d.mail);
  else if ('reset' in d) { if (resetAsk) { const { mail } = g; g = E.newGame(); g.tut = g.seen = 1; view = 'home'; g.mail = mail; resetAsk = false; } else resetAsk = true; render(); }
  save();
});
// 캐릭터 목록이나 권한이 바뀌었을 때. 운영자 입력 중에는 폼을 다시 그리지 않는다
function changed(why, id) {
  if (!g) return;
  if (why === 'give') { const h = E.recruit(g, id); if (h) save(); toast(!h && E.taken(g, id) ? '이미 데리고 있는 영웅입니다. R등급부터는 한 명만 둘 수 있습니다.' : h ? `${jt(id)} ${josa(M(h).name, '이', '가')} 합류했습니다. 주점 탁자에서 편성하세요.` : '용병단이 가득 찼습니다. 먼저 한 명을 이적시켜 주세요.'); return; }
  if (why === 'roster') { const had = !!g.battle; E.sync(g); tidy(); if (!E.mercs(g).includes(sel)) sel = g.party[0] || E.mercs(g)[0]; save(); if (view === 'admin') return; if (had && !g.battle) return go('map'); if (!sim) render(); }
  else if (why === 'owner') { $('#adm').hidden = !Admin.owner; if (view === 'admin' && !Admin.owner) go('home'); }
  else if (view === 'admin') render();
}
function adopt(x) {
  g = x?.v === 1 ? x : E.newGame();
  E.sync(g);
  const old = g.cleared || g.runs || g.battle || g.run || g.gold !== 500 || g.seq || Object.keys(g.inv).length;   // 아직 아무것도 하지 않은 저장에만 시작 이야기와 첫 안내를 보인다
  g.tut ??= old ? 0 : 1; g.seen ??= old ? 1 : 0;
  if (!E.mercs(g).includes(sel)) sel = g.party[0] || E.mercs(g)[0];
}
function start(s) {
  const saved = Cloud.read();
  Admin.boot(changed, s);
  adopt(s?.g || saved);
  if (s?.view) ({ view, sel, fast, page = 'skill' } = s); else if (g.battle) view = 'map';
  if (!E.mercs(g).includes(sel)) sel = g.party[0] || E.mercs(g)[0];
  save(); render(); play(); books();   // 새로 붙인 이름을 바로 저장한다
  Cloud.boot({ load: x => { adopt(x); save(); results = []; look = null; go(view === 'home' && g.battle ? 'map' : view === 'admin' ? 'home' : view); if (Cloud.user && fresh()) tale(); }, made: () => { if (fresh()) tale(); }, note: toast, mail: rows => {
    inbox = rows.filter(r => Number.isInteger(r.id) && Array.isArray(r.gift)); const L = E.unread(g, inbox), top = Math.max(0, ...L.map(m => m.id)); badge();
    if (top > mailNo) { mailNo = top; toast(`우편이 ${L.length}통 있습니다. 위쪽의 우편함에서 받으세요.`); }
    if (view === 'mail') render();
  }, draw: () => { head(); if (view === 'home' || view === 'map' && !g.battle) render(); }, auth: Admin.recheck });
}
const hot = window.claude?.hot;
hot?.snapshot?.(state);
hot?.ready ? hot.ready(start) : start(hot?.data ?? {});
}
