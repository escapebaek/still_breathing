// 게임 규칙만 담은 파일. 화면(ui.js)과 분리되어 있어 밸런스 시뮬레이션에도 그대로 쓴다.
(function (root) {
const HEROES = {
  war: { name: '전사', rare: 1, w: 'war', choke: 'fury', hp: 130, mp: 40, atk: 22, def: 20, spd: 60, A: 'taunt', B: 'spin' },
  rog: { name: '도적', rare: 1, w: 'rog', choke: 'hide', hp: 85, mp: 40, atk: 24, def: 8, spd: 100, A: 'stab', B: 'gale' },
  mag: { name: '마법사', rare: 1, men: true, w: 'mag', choke: 'burst', hp: 72, mp: 60, atk: 30, def: 5, spd: 70, A: 'fire', B: 'ice' },
  cle: { name: '사제', rare: 1, w: 'cle', choke: 'pray', luck: 1, hp: 92, mp: 60, atk: 17, def: 11, spd: 80, A: 'heal', B: 'bless' },
  // 아래부터는 캐릭터 가챠로 얻는다
  arc: { name: '궁수', rare: 2, w: 'rog', choke: 'hide', hp: 80, mp: 45, atk: 26, def: 6, spd: 95, A: 'stab', B: 'ice', An: '저격', Bn: '발목 사격' },
  lan: { name: '창병', rare: 2, w: 'war', choke: 'fury', hp: 115, mp: 40, atk: 24, def: 15, spd: 72, A: 'spin', B: 'taunt', An: '휩쓸기', Bn: '버티기' },
  hex: { name: '주술사', rare: 3, w: 'mag', choke: 'burst', luck: -1, hp: 78, mp: 70, atk: 27, def: 6, spd: 82, A: 'fire', B: 'bless', An: '역병', Bn: '피의 의식' },
  ber: { name: '광전사', rare: 3, men: true, w: 'war', choke: 'fury', hp: 120, mp: 45, atk: 34, def: 8, spd: 85, A: 'gale', B: 'spin', An: '광란', Bn: '학살' },
};
// cond: 해금 조건. key가 stage면 스테이지 클리어, 나머지는 캐릭터별 누적 횟수
const SKILLS = {
  taunt: { name: '도발', cost: 10, tgt: 'self', desc: '적의 단일 공격을 모두 나에게 돌리고 방어막을 얻는다', cond: { key: 'def', n: 5 } },
  spin: { name: '회전베기', cost: 20, tgt: 'all', mult: 1.1, desc: '적 전체에게 공격력 110% 피해', cond: { key: 'kill', n: 5 } },
  stab: { name: '급소 찌르기', cost: 12, tgt: 'enemy', mult: 1.8, pierce: true, desc: '방어력을 무시하고 180% 피해', cond: { key: 'atk', n: 12 } },
  gale: { name: '질풍', cost: 16, tgt: 'enemy', mult: 1, desc: '100% 피해를 주고 3턴간 속도 +50%', cond: { key: 'kill', n: 6 } },
  fire: { name: '화염구', cost: 18, tgt: 'all', mult: 1.05, desc: '적 전체에게 공격력 105% 피해', cond: { key: 'dmg', n: 250 } },
  ice: { name: '빙결', cost: 16, tgt: 'enemy', mult: 1.2, desc: '120% 피해를 주고 다음 행동을 크게 늦춘다', cond: { key: 'stage', n: 3 } },
  heal: { name: '치유', cost: 14, tgt: 'ally', mult: 2.4, desc: '아군 한 명을 공격력 240%만큼 회복하고 숨도 10 회복', cond: { key: 'def', n: 4 } },
  bless: { name: '축복', cost: 20, tgt: 'party', desc: '2턴간 아군 전체 공격력 +30%', cond: { key: 'stage', n: 4 } },
};
const skillOf = (h, s) => { const id = HEROES[h][s]; return { ...SKILLS[id], id, name: HEROES[h][s + 'n'] || SKILLS[id].name }; };
// 운영자가 추가한 캐릭터 데이터 검사. 형식이 틀리면 null
const LIMIT = { hp: [40, 250], mp: [20, 120], atk: [8, 60], def: [0, 50], spd: [30, 200] };
function cleanHero(r) {
  const text = (v, n) => String(v ?? '').replace(/[<>&"'`]/g, '').trim().slice(0, n);
  if (!r || !/^c[a-z0-9]{5,20}$/.test(r.id) || !text(r.name, 10)) return null;
  if (typeof r.img !== 'string' || r.img.length > 30000 || !/^(sprite:[a-z]{3,8}|data:image\/png;base64,[A-Za-z0-9+/=]+)$/.test(r.img)) return null;
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  if (!own(SKILLS, r.A) || !own(SKILLS, r.B) || r.A === r.B || !['war', 'rog', 'mag', 'cle'].includes(r.w)) return null;
  const h = { name: text(r.name, 10), rare: [1, 2, 3].includes(+r.rare) ? +r.rare : 2, w: r.w, choke: own(CHOKE, r.choke) ? r.choke : { war: 'fury', rog: 'hide', mag: 'burst', cle: 'pray' }[r.w], A: r.A, B: r.B, An: text(r.An, 12), Bn: text(r.Bn, 12), img: r.img };
  // 모션 시트와 스킬 효과 (없어도 된다). rows: 대기, 공격, 스킬, 맞음, 쓰러짐 줄에 그림이 있는지
  const png = (v, n) => typeof v === 'string' && v.length <= n && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(v);
  if (png(r.sheet, 200000) && /^1[01]{4}$/.test(r.rows)) { h.sheet = r.sheet; h.rows = r.rows; }
  for (const k of ['fxA', 'fxB']) if (png(r[k], 80000)) h[k] = r[k];
  for (const k in LIMIT) h[k] = Math.round(Math.min(LIMIT[k][1], Math.max(LIMIT[k][0], +r[k] || 0)));
  return h;
}
const COND = { def: '방어', kill: '적 처치', atk: '기본 공격', dmg: '누적 피해', stage: '스테이지 클리어' };
const SLOTS = { w: '무기', a: '갑옷', t: '장신구' };
const it = (name, slot, rare, st, who) => ({ name, slot, rare, st, who });
const ITEMS = {
  war1: it('낡은 장검', 'w', 1, { atk: 3 }, 'war'), war2: it('기사의 대검', 'w', 2, { atk: 4, def: 2 }, 'war'), war3: it('용살검', 'w', 3, { atk: 6, hp: 10 }, 'war'),
  rog1: it('녹슨 단검', 'w', 1, { atk: 2, spd: 3 }, 'rog'), rog2: it('쌍둥이 칼날', 'w', 2, { atk: 3, spd: 4 }, 'rog'), rog3: it('그림자 송곳니', 'w', 3, { atk: 5, spd: 8 }, 'rog'),
  mag1: it('참나무 지팡이', 'w', 1, { atk: 3 }, 'mag'), mag2: it('수정 지팡이', 'w', 2, { atk: 4, mp: 4 }, 'mag'), mag3: it('별의 지팡이', 'w', 3, { atk: 6, mp: 10 }, 'mag'),
  cle1: it('나무 철퇴', 'w', 1, { atk: 2, hp: 6 }, 'cle'), cle2: it('은빛 홀', 'w', 2, { atk: 3, mp: 5 }, 'cle'), cle3: it('새벽의 성배', 'w', 3, { atk: 4, mp: 10, spd: 4 }, 'cle'),
  arm1: it('가죽 갑옷', 'a', 1, { def: 3, hp: 6 }), arm2: it('사슬 갑옷', 'a', 2, { def: 4, hp: 8 }), arm3: it('수호자의 판금', 'a', 3, { def: 6, hp: 16 }),
  tri1: it('여행자의 반지', 't', 1, { spd: 4 }), tri2: it('고요의 목걸이', 't', 2, { mp: 6, spd: 5 }), tri3: it('질주의 부적', 't', 3, { spd: 8, atk: 2 }),
};
const FOES = {
  slime: { name: '슬라임', hp: 62, atk: 15, def: 3, spd: 50, trait: 'wild' },
  bat: { name: '동굴박쥐', hp: 44, atk: 13, def: 0, spd: 110, trait: 'fly' },
  goblin: { name: '고블린', hp: 82, atk: 20, def: 8, spd: 75, trait: 'hunt' },
  skel: { name: '해골병사', hp: 100, atk: 25, def: 18, spd: 65, trait: 'guard', luck: -1 },
  golem: { name: '바위골렘', hp: 330, atk: 33, def: 30, spd: 50, boss: 1, trait: 'boss' },
  dragon: { name: '붉은 용', hp: 620, atk: 40, def: 24, spd: 90, boss: 1, trait: 'boss', luck: -2 },
};
const TRAITS = {
  wild: { name: '제멋대로', desc: '앞에 있는 용병을 무작위로 공격' },
  fly: { name: '비행', desc: '전열을 넘어 후열을 공격' },
  hunt: { name: '사냥꾼', desc: '닿는 용병 중 체력이 가장 낮은 쪽을 공격' },
  guard: { name: '호위병', desc: '2번째 행동마다 다친 동료에게 방어막' },
  boss: { name: '보스', desc: '3번째 행동마다 전체 공격' },
};
const PARTY = ['war', 'rog', 'mag', 'cle']; // 기본 편성: 앞 2칸이 전열, 뒤 2칸이 후열
const STAGES = [
  { name: '숲 어귀', foes: ['slime', 'slime', 'slime'], back: [2], pow: 1.1 },
  { name: '박쥐 굴', foes: ['bat', 'slime', 'bat'], back: [0, 2], pow: 1.45 },
  { name: '골렘의 문', foes: ['golem'], back: [], pow: 1.6 },
  { name: '고블린 야영지', foes: ['goblin', 'goblin', 'bat'], back: [2], pow: 2.12 },
  { name: '잊힌 묘지', foes: ['skel', 'goblin', 'skel'], back: [1], pow: 2.22 },
  { name: '용의 둥지', foes: ['bat', 'dragon', 'bat'], back: [1], pow: 1.06 },
];
const MAXLV = 5, SHIELD_TURNS = 10;
// 가챠 3종. 캐릭터와 장비의 rate는 등급별 확률(%), 스킬의 rate는 봉인된 스킬이 나올 확률(%), party는 출전 중인 용병의 스킬일 확률(%)
const GACHA = {
  hero: { cost: 200, rate: { 1: 60, 2: 30, 3: 10 }, pity: 10, refund: 80 },
  skill: { cost: 150, rate: 60, pity: 3, party: 70 },
  gear: { cost: 100, rate: { 1: 55, 2: 32, 3: 13 }, pity: 10, refund: 40 },
};

// ---- 용병 ---- g.heroes[아이디] = 한 사람. job은 직업(HEROES의 키). 아이디는 계정 안에서 고유하고 은퇴해도 다시 쓰지 않는다 (기본 4명은 직업 이름이 아이디)
const CAP = 20;
const MEN = ['찰스', '톰', '네드', '잭', '윌', '로빈', '휴', '월터', '랠프', '사이먼', '피터', '에드', '길버트', '헨리', '조지', '배질', '덩컨', '앨런', '루크', '바트', '샘', '핀', '해럴드', '오언'];
const NAMES = [...MEN, '마사', '베스', '앨리스', '에마', '메그', '넬', '조앤', '아그네스', '이디스', '로즈', '모드', '애니', '시빌', '틸다', '키티', '헬렌'];
const rookie = job => ({ job, lv: 1, eq: {}, sk: { A: 0, B: 0 }, cnt: { atk: 0, def: 0, kill: 0, dmg: 0 } });
const mercs = g => Object.keys(g.heroes).filter(h => HEROES[g.heroes[h].job]);   // 직업이 삭제된 용병은 기록만 남기고 뺀다
// 안 쓰는 이름부터 고른다. 다 쓰면 겹칠 수 있다
function pickName(g, job, rnd) { const all = HEROES[job].men ? MEN : NAMES, used = Object.values(g.heroes).map(H => H.name), free = all.filter(n => !used.includes(n)); return any(free.length ? free : all, rnd); }
function recruit(g, job, rnd = Math.random) {
  if (!HEROES[job] || mercs(g).length >= CAP) return null;
  const id = 'm' + (g.seq = (g.seq || 0) + 1), H = rookie(job); H.name = pickName(g, job, rnd); g.heroes[id] = H;
  return id;
}
// 저장 데이터를 현재 캐릭터 목록에 맞춘다
function sync(g) {
  // 직업마다 한 명이던 예전 저장: 보유한 직업을 한 사람으로 옮긴다. own도 없던 더 예전 저장은 쓰던 흔적으로 판단한다
  for (const h in g.heroes) { const H = g.heroes[h]; if (H.job) continue;
    const lv = g.own ? g.own[h] : PARTY.includes(h) || g.party?.includes(h) || H.sk.A || H.sk.B || Object.keys(H.eq).length || H.cnt.atk || H.cnt.def ? 1 : 0;
    if (lv) Object.assign(H, { job: h, lv }); else delete g.heroes[h]; }
  delete g.own;
  for (const h in g.heroes) { const H = g.heroes[h]; if (HEROES[H.job]) H.name ||= pickName(g, H.job, Math.random); else H.eq = {}; }
  for (const job of PARTY) if (mercs(g).length < 4) recruit(g, job);
  g.pity ||= { hero: 0, gear: 0 }; g.pity.skill ??= 0;
  const all = mercs(g), p = (g.party || PARTY).filter((h, i, a) => all.includes(h) && a.indexOf(h) === i);
  g.party = (g.party || PARTY).map(h => p.includes(h) ? h : all.find(x => !p.includes(x) && p.push(x)));
  if (g.run && g.run.party.some(h => !all.includes(h))) g.run = null;
  if (g.battle?.run && !g.run) g.battle = null;
  if (g.battle && !g.battle.over && !g.battle.event) nextEvent(g.battle, EVERY);
  g.battle?.units.forEach(u => { if (u.side === 'hero' && !u.job) { u.job = u.id; u.name = g.heroes[u.id]?.name || u.name; } });
  if (g.battle?.units.some(u => u.side === 'hero' && !all.includes(u.id))) g.battle = null;
  return g;
}
function place(g, id, slot) { if (!mercs(g).includes(id)) return; const old = g.party.indexOf(id); if (old >= 0) g.party[old] = g.party[slot]; g.party[slot] = id; }
// 은퇴: 같은 직업의 다른 용병에게 강화를 물려준다. 물려줄 사람이 없으면 골드를 받는다
const busyMerc = (g, id) => g.party.includes(id) || !!(g.run && g.run.phase !== 'end' && g.run.party.includes(id)) || !!(g.battle && !g.battle.over && byId(g.battle, id));
const heirs = (g, id) => mercs(g).filter(h => h !== id && g.heroes[h].job === g.heroes[id].job && g.heroes[h].lv < MAXLV);
function retire(g, id, to) {
  if (!mercs(g).includes(id) || busyMerc(g, id)) return null;
  const L = heirs(g, id), H = g.heroes[id];
  if (L.length ? !L.includes(to) : to) return null;
  if (to) g.heroes[to].lv = Math.min(MAXLV, g.heroes[to].lv + H.lv); else g.gold += GACHA.hero.refund;
  delete g.heroes[id];
  return { name: H.name, to, gold: to ? 0 : GACHA.hero.refund };
}
const newGame = () => sync({
  v: 1, gold: 500, cleared: 0, inv: {}, battle: null, seq: 0,
  heroes: Object.fromEntries(PARTY.map(h => [h, rookie(h)])), party: null,
});
const itemStats = (id, lv) => Object.fromEntries(Object.entries(ITEMS[id].st).map(([k, v]) => [k, Math.round(v * (1 + 0.1 * (lv - 1)))]));
function stats(g, id, bare) {          // bare: 장비를 뺀 능력치
  const { hp, mp, atk, def, spd } = HEROES[g.heroes[id].job], m = 1 + 0.05 * (g.heroes[id].lv - 1), up = v => Math.round(v * m), s = { hp: up(hp), mp, atk: up(atk), def: up(def), spd };
  if (!bare) for (const e of Object.values(g.heroes[id].eq)) if (e) for (const [k, v] of Object.entries(itemStats(e, g.inv[e]))) s[k] += v;
  return s;
}
const wearer = (g, item) => Object.keys(g.heroes).find(h => g.heroes[h].eq[ITEMS[item].slot] === item);
function equip(g, hero, item) {
  const s = ITEMS[item].slot, w = wearer(g, item);
  if (!g.inv[item] || (ITEMS[item].who && ITEMS[item].who !== HEROES[g.heroes[hero].job].w)) return;
  if (w) delete g.heroes[w].eq[s];
  if (w !== hero) g.heroes[hero].eq[s] = item;
}
const progress = (g, hero, slot) => { const c = skillOf(g.heroes[hero].job, slot).cond; return Math.min(c.n, c.key === 'stage' ? g.cleared : g.heroes[hero].cnt[c.key]); };
function checkUnlock(g) {
  const out = [];
  for (const h of mercs(g)) for (const s of ['A', 'B']) { const H = g.heroes[h], k = skillOf(H.job, s);
    if (!H.sk[s] && progress(g, h, s) >= k.cond.n) { H.sk[s] = 1; out.push({ hero: h, who: H.name, name: k.name }); } }
  return out;
}
const learned = (g, h) => g.battle?.run ? g.run.sk[h] : g.heroes[h].sk;   // 원정 중에는 그 원정에서 열린 스킬을 쓴다
const skillPower = (g, h, s) => 1 + 0.1 * Math.max(0, learned(g, h)[s] - 1);   // 스킬 레벨당 효과 +10%
const any = (a, rnd) => a[Math.floor(rnd() * a.length)];
function rollRare(rate, has, rnd) {   // 비어 있는 등급은 빼고 나머지 확률로 뽑는다
  const rs = [1, 2, 3].filter(has); let r = rnd() * rs.reduce((n, k) => n + rate[k], 0);
  return rs.find(k => (r -= rate[k]) < 0) || rs[rs.length - 1];
}
function pullHero(g, rnd = Math.random) {
  const G = GACHA.hero, all = Object.keys(HEROES), have = new Set(mercs(g).map(h => g.heroes[h].job)), fresh = all.filter(j => !have.has(j));
  if (g.gold < G.cost || mercs(g).length >= CAP) return null;
  g.gold -= G.cost;
  let job;
  if (fresh.length && ++g.pity.hero >= G.pity) job = any(fresh, rnd);
  else { const r = rollRare(G.rate, k => all.some(j => HEROES[j].rare === k), rnd); job = any(all.filter(j => HEROES[j].rare === r), rnd); }
  const isNew = !have.has(job), id = recruit(g, job, rnd);
  if (isNew) g.pity.hero = 0;
  checkUnlock(g);
  return { type: 'hero', id, job, name: g.heroes[id].name, rare: HEROES[job].rare, isNew };
}
// 보유한 용병 모두의 스킬 중 아직 최대 레벨이 아닌 것
const skillPool = g => mercs(g).flatMap(h => ['A', 'B'].filter(s => g.heroes[h].sk[s] < MAXLV).map(s => [h, s]));
function pullSkill(g, rnd = Math.random) {
  const G = GACHA.skill, pool = skillPool(g);
  if (g.gold < G.cost || !pool.length) return null;
  g.gold -= G.cost; g.pity.skill++;
  const sealed = pool.filter(([h, s]) => !g.heroes[h].sk[s]), open = pool.filter(([h, s]) => g.heroes[h].sk[s]);
  const L = sealed.length && (!open.length || g.pity.skill >= G.pity || rnd() * 100 < G.rate) ? sealed : open;
  const mine = L.filter(([h]) => g.party.includes(h)), rest = L.filter(([h]) => !g.party.includes(h));   // 출전 중인 용병 위주로. 한쪽이 비면 다른 쪽에서
  const [h, s] = any(mine.length && (!rest.length || rnd() * 100 < G.party) ? mine : rest, rnd), lv = ++g.heroes[h].sk[s];
  if (lv === 1) g.pity.skill = 0;
  return { type: 'skill', hero: h, job: g.heroes[h].job, who: g.heroes[h].name, slot: s, name: skillOf(g.heroes[h].job, s).name, rare: lv === 1 ? 3 : 2, isNew: lv === 1, lv };
}
function pullGear(g, rnd = Math.random) {
  const G = GACHA.gear; if (g.gold < G.cost) return null;
  g.gold -= G.cost;
  const rare = ++g.pity.gear >= G.pity ? 3 : rollRare(G.rate, () => true, rnd);
  if (rare === 3) g.pity.gear = 0;
  const id = any(Object.keys(ITEMS).filter(i => ITEMS[i].rare === rare), rnd), had = g.inv[id] || 0, out = { type: 'gear', id, name: ITEMS[id].name, rare, isNew: !had };
  if (had >= MAXLV) { g.gold += G.refund; out.refund = G.refund; } else g.inv[id] = had + 1;
  out.lv = g.inv[id];
  return out;
}

// ---- 전투 ----
const mod = (u, k) => u.buffs.filter(b => b.k === k).reduce((m, b) => m * b.m, 1);
const spd = u => u.spd * mod(u, 'spd') * mood(u).spd;
// ---- 숨 ---- 스킬의 비용이자 심리 상태 (내부 필드 이름은 mp). 용병에게만 있다
const BREATH = {
  calm: { name: '평온', spd: 1, shield: 1, hurt: 1, dmg: 1.15, desc: '집중: 주는 피해 +15%' },
  pant: { name: '가쁨', spd: 1.15, shield: 0.7, hurt: 1.1, dmg: 1, desc: '속도 +15%, 주는 방어막 -30%, 받는 피해 +10%' },
  panic: { name: '공황', spd: 1.3, shield: 0.5, hurt: 1.5, dmg: 0.7, desc: '속도 +30%, 주는 방어막 -50%, 주는 피해 -30%, 받는 피해 +50%, 공격 대상이 무작위' },
  choke: { name: '질식', spd: 1, shield: 0.5, hurt: 1.5, dmg: 1, desc: '받는 피해 +50%, 다음 차례에 질식 효과가 나오고 숨을 40% 회복' },
};
// 질식 효과. 숨이 0이 된 용병의 차례에 행동 대신 나온다. 1~3성은 이 공용 4종을 나눠 쓰고, 고유 효과는 { unique: true }를 붙여 추가한다
const CHOKE = {
  fury: { name: '격분', desc: '적과 아군을 가리지 않고 무작위 한 명을 150%로 공격', run: ({ b, u, hit, rnd }) => { const t = any(alive(b).filter(x => x !== u), rnd); return `${t.name}에게 ${hit(t, 1.5)} 피해`; } },
  hide: { name: '숨기', desc: '다음 차례까지 적이 노릴 수 없다. 전체 공격은 맞는다', run: ({ b, u, rnd }) => { u.hidden = true; alive(b, 'foe').forEach(f => { if (f.intent?.k === 'hit' && f.intent.target === u.id) f.intent.target = aim(b, f, rnd); }); return '어둠 속으로 사라졌다'; } },
  burst: { name: '폭주', desc: '자신을 뺀 적과 아군 모두에게 공격력 50% 피해', run: ({ b, u, hit }) => { alive(b).filter(x => x !== u).forEach(t => hit(t, 0.5)); return '모두가 휘말렸다'; } },
  pray: { name: '기도', desc: '자기 체력 15%를 바쳐 숨이 가장 적은 동료의 숨을 30% 회복', run: ({ b, u, ev }) => {
    const t = alive(b, 'hero').filter(x => x !== u).sort((x, y) => x.mp / x.maxmp - y.mp / y.maxmp)[0]; if (!t) return '들어줄 이가 없다';
    const n = Math.min(u.hp - 1, Math.round(u.max * 0.15)); u.hp -= n; if (n) ev.push({ id: u.id, t: 'dmg', n, block: 0 }); breathe(t, 0.3, ev); return `${t.name}의 숨이 돌아왔다`; } },
};
// 최대 숨의 비율만큼 늘리거나 줄인다
function breathe(u, p, ev) { const n = Math.max(-u.mp, Math.min(u.maxmp - u.mp, Math.round(u.maxmp * p))); u.mp += n; if (n) ev.push({ id: u.id, t: 'mp', n }); }
const breathOf = u => { if (u.side !== 'hero') return 'none'; const r = u.mp / u.maxmp; return r <= 0 ? 'choke' : r < 0.3 ? 'panic' : r < 0.6 ? 'pant' : 'calm'; };
const mood = u => BREATH[breathOf(u)] || { spd: 1, shield: 1, hurt: 1, dmg: 1 };
const cycle = u => 1000 / spd(u);          // 속도 100은 50의 절반만 기다린다 = 두 배 자주 행동
const bold = u => u.bold ? 1.2 : 1;        // 촛불이 꺼진 동안 적의 공격 +20%
const power = u => u.atk * mood(u).dmg * mod(u, 'atk') * rage(u) * bold(u);
const alive = (b, side) => b.units.filter(u => u.hp > 0 && (!side || u.side === side));
// 단일 공격이 닿는 대상: 전열이 살아 있으면 전열만, 전멸하면 후열까지
const reach = (b, side) => { const all = alive(b, side), front = all.filter(u => u.row !== 'back'); return front.length ? front : all; };
const setRows = b => b.units.forEach(u => { u.row ||= (u.side === 'hero' ? PARTY.indexOf(u.id) > 1 : STAGES[b.stage].back.includes(+u.id.slice(1))) ? 'back' : 'front'; });
const byId = (b, id) => b.units.find(u => u.id === id);
// 격노: 적은 7번째 행동부터 매번 공격력이 15%씩 오른다 (방어막만으로 버티는 무한 전투 방지)
const rage = u => u.side === 'foe' ? 1 + 0.15 * Math.max(0, (u.turns || 0) - 6) : 1;
const damage = (u, t, mult = 1, pierce) => u.atk * rage(u) * bold(u) * mood(u).dmg * mod(u, 'atk') * mult * (pierce ? 1 : 60 / (60 + t.def)) * mood(t).hurt;
// 방어막: 시전자의 방어력에 비례. 피해를 먼저 흡수하고, 누구든 행동할 때마다 1턴씩 줄어 SHIELD_TURNS턴 뒤 사라진다.
const calming = u => Math.round(u.maxmp * 0.35);   // 방어하면서 고르는 숨
const shieldPower = u => Math.round((10 + u.def * 0.7) * mood(u).shield);
const shieldLeft = u => Math.max(0, ...(u.shields || []).map(s => s.t));
const shieldOf = u => (u.shields || []).reduce((n, s) => n + s.n, 0);
const addShield = (u, t, m = 1) => { const n = Math.round(shieldPower(u) * m); (t.shields ||= []).push({ n, t: SHIELD_TURNS, fresh: true }); return n; };
function absorb(t, n) {
  let left = n;
  for (const s of t.shields || []) { const m = Math.min(s.n, left); s.n -= m; left -= m; }
  t.shields = (t.shields || []).filter(s => s.n > 0);
  return n - left;
}
// ---- 적 성향 ---- (도발은 모든 성향보다 우선한다)
const traitOf = u => FOES[u.kind].trait;
function targets(b, u) {             // 이 적의 단일 공격이 닿는 용병
  const all = alive(b, 'hero'), seen = all.filter(h => !h.hidden), hs = seen.length ? seen : all, t = hs.filter(h => h.taunt);   // 숨은 용병은 마지막에만 노린다
  if (t.length) return t;
  const row = hs.filter(h => (h.row === 'back') === (traitOf(u) === 'fly'));
  return row.length ? row : hs;
}
function aim(b, u, rnd) {
  const c = targets(b, u);
  if (traitOf(u) === 'hunt') return c.reduce((m, h) => h.hp < m.hp ? h : m).id;
  return c[Math.floor(rnd() * c.length)].id;
}
const ward = (b, u) => alive(b, 'foe').filter(f => f !== u).sort((x, y) => x.hp / x.max - y.hp / y.max)[0];
function chooseIntent(b, u, rnd) {
  if (!alive(b, 'hero').length) { u.intent = null; return; }
  const w = traitOf(u) === 'guard' && u.turns % 2 === 0 && ward(b, u);
  u.intent = u.boss && u.turns % 3 === 0 ? { k: 'all', mult: 0.85 } : w ? { k: 'guard', target: w.id } : { k: 'hit', mult: 1, target: aim(b, u, rnd) };
}
function pickIntent(b, u, rnd) { u.turns = (u.turns || 0) + 1; chooseIntent(b, u, rnd); }
// ---- 턴 이벤트 ---- 언제 오는지만 예고된다. 그 턴에 12면 주사위를 굴려 need 이상이면 긍정, 아니면 부정이고 그 안에서 하나를 고른다
const EVENTS = {
  air: { good: true, name: '맑은 공기', desc: '모든 용병의 숨 40% 회복' },
  warm: { good: true, name: '신의 기적', desc: '쓰러진 동료가 체력 30%로 일어난다. 없으면 가장 다친 용병이 50% 회복' },
  lucky: { good: true, name: '행운의 낙석', desc: '무작위 적에게 최대 체력 30% 피해 (보스는 12%)' },
  whisper: { name: '악마의 속삭임', desc: '방어막이 없는 용병은 숨 45% 감소' },
  candle: { name: '꺼지는 촛불', desc: '10턴 동안 적의 예고가 보이지 않고 적의 공격 +20%' },
  face: { name: '절망 폭풍', desc: '모든 용병의 숨 25% 감소, 쓰러진 동료가 있으면 40%' },
  rock: { name: '낙석', desc: '무작위 용병에게 최대 체력 35% 피해. 방어막으로 막을 수 있다' },
};
const EVERY = 10, FIRST = 6, NEED = 9;
const nextEvent = (b, after) => { b.event = { at: b.acts + after }; };
// 주사위 눈을 바꾸는 유닛. HEROES나 FOES에 luck: 1처럼 적으면 살아 있는 동안 적용된다 (음수면 부정이 늘어난다)
const luckOf = u => (u.side === 'hero' ? HEROES[u.job] : FOES[u.kind])?.luck || 0;
const luck = b => alive(b).reduce((n, u) => n + luckOf(u), 0);
const need = b => Math.max(2, Math.min(12, NEED - luck(b)));
function rollEvent(b, rnd) {
  const die = 1 + Math.floor(rnd() * 12), good = die >= need(b);
  return { die, need: need(b), k: any(Object.keys(EVENTS).filter(k => !!EVENTS[k].good === good && k !== b.lastEv), rnd) };
}
function fireEvent(b, ev, rnd) {
  const E = EVENTS[b.event.k], r = E ? { k: b.event.k, die: E.good ? 12 : 1, need: need(b) } : rollEvent(b, rnd), k = r.k, hs = alive(b, 'hero');
  const drop = (t, p, min) => { const n = Math.round(t.max * p), block = absorb(t, n), real = Math.min(n - block, t.hp - min); t.hp -= real; ev.push({ id: t.id, t: 'dmg', n: real, block }); };
  if (k === 'air') hs.forEach(u => breathe(u, 0.4, ev));
  if (k === 'warm') {
    const lost = b.units.filter(u => u.side === 'hero' && u.hp <= 0), t = lost.length ? any(lost, rnd) : hs.reduce((m, u) => u.hp / u.max < m.hp / m.max ? u : m);
    if (lost.length) { Object.assign(t, { hp: Math.round(t.max * 0.3), mp: Math.max(t.mp, Math.round(t.maxmp * 0.4)), buffs: [], shields: [], taunt: false, hidden: false }); t.wait = cycle(t); ev.push({ id: t.id, t: 'txt', s: '다시 일어선다' }); }
    else { const h = Math.min(t.max - t.hp, Math.round(t.max * 0.5)); t.hp += h; ev.push({ id: t.id, t: 'heal', n: h }); }
  }
  if (k === 'lucky') { const t = any(alive(b, 'foe'), rnd); drop(t, t.boss ? 0.12 : 0.3, 0); }
  if (k === 'whisper') hs.forEach(u => shieldOf(u) ? ev.push({ id: u.id, t: 'txt', s: '들리지 않는다' }) : breathe(u, -0.45, ev));
  if (k === 'candle') { b.dark = EVERY; alive(b, 'foe').forEach(u => { u.bold = true; }); }
  if (k === 'face') { const lost = b.units.some(u => u.side === 'hero' && u.hp <= 0); hs.forEach(u => breathe(u, lost ? -0.4 : -0.25, ev)); }
  if (k === 'rock') drop(any(hs, rnd), 0.35, 1);
  b.log.push(`[${EVENTS[k].name}] ${EVENTS[k].desc}`);
  b.lastEv = k; nextEvent(b, EVERY);
  return r;
}
function startBattle(g, n, rnd = Math.random) {
  spawn(g, STAGES[n], n, g.party, id => stats(g, id), rnd);
}
// S: { foes, back, pow }, stage: 배경 번호, party: 출전 순서, stat: 용병의 능력치
function spawn(g, S, stage, party, stat, rnd) {
  const b = { stage, units: [], cur: null, over: null, log: ['전투 시작!'], acts: 0 };
  for (const id of party) { const s = stat(id); b.units.push({ id, job: g.heroes[id].job, side: 'hero', row: party.indexOf(id) > 1 ? 'back' : 'front', name: g.heroes[id].name, ...s, max: s.hp, maxmp: s.mp, mp: s.mp, buffs: [] }); }
  S.foes.forEach((f, i) => {
    const F = FOES[f], hp = Math.round(F.hp * S.pow), dup = S.foes.filter(x => x === f).length > 1;
    b.units.push({ id: 'e' + i, kind: f, side: 'foe', row: S.back.includes(i) ? 'back' : 'front', name: F.name + (dup ? ' ' + 'ABC'[S.foes.slice(0, i).filter(x => x === f).length] : ''), hp, max: hp, atk: Math.round(F.atk * S.pow), def: F.def, spd: F.spd, boss: F.boss, buffs: [] });
  });
  setRows(b);
  b.units.forEach(u => { u.wait = cycle(u); });
  alive(b, 'foe').forEach(u => pickIntent(b, u, rnd));
  nextEvent(b, FIRST);
  return g.battle = b;
}
const order = (x, y) => x.wait - y.wait || y.s - x.s;
function next(g) {
  const b = g.battle, u = alive(b).map(u => ({ u, wait: u.wait, s: spd(u) })).sort(order)[0].u, w = u.wait;
  alive(b).forEach(x => { x.wait -= w; });
  b.cur = u.id; u.taunt = u.hidden = false;
  return u;
}
// 앞으로의 행동 순서 (현재 상태 기준 예측)
function preview(b, n) {
  const q = alive(b).map(u => ({ id: u.id, wait: u.wait, s: spd(u), c: cycle(u) })), out = [];
  if (b.cur) { out.push(b.cur); q.find(x => x.id === b.cur).wait += q.find(x => x.id === b.cur).c; }
  while (out.length < n && q.length) { q.sort(order); out.push(q[0].id); q[0].wait += q[0].c; }
  return out;
}
function act(g, cmd, rnd = Math.random) {
  const b = g.battle, u = byId(b, b.cur), ev = [], C = u.side === 'hero' ? g.heroes[u.id].cnt : null;
  const foes = alive(b, u.side === 'hero' ? 'foe' : 'hero');
  let msg = '', choke = null;
  const hit = (t, mult, pierce) => {
    const n = Math.max(1, Math.round(damage(u, t, mult, pierce) * (0.92 + rnd() * 0.16)));
    const block = absorb(t, n), real = Math.min(n - block, t.hp); t.hp -= real;
    ev.push({ id: t.id, t: 'dmg', n: n - block, block });
    if (C && t.side === 'foe') { C.dmg += real; if (!t.hp) C.kill++; }
    return n - block;
  };
  const buff = (t, k, m, turns) => { t.buffs = t.buffs.filter(x => x.k !== k); t.buffs.push({ k, m, t: turns, fresh: t === u }); };
  const gain = n => { const m = Math.min(n, u.maxmp - u.mp); u.mp += m; if (m) ev.push({ id: u.id, t: 'mp', n: m }); };
  if (u.side === 'hero' && u.mp <= 0) {
    choke = HEROES[u.job].choke; ev.push({ id: u.id, t: 'txt', s: CHOKE[choke].name });
    msg = `${u.name} 질식, ${CHOKE[choke].name}: ${CHOKE[choke].run({ b, u, hit, ev, rnd })}`; u.mp = Math.round(u.maxmp * 0.4);
  }
  else if (u.side === 'foe') {
    const i = u.intent;
    if (i.k === 'all') { foes.forEach(t => hit(t, i.mult)); msg = `${u.name}의 전체 공격!`; }
    else if (i.k === 'guard') { const t = byId(b, i.target), n = addShield(u, t); ev.push({ id: t.id, t: 'txt', s: `방어막 +${n}` }); msg = `${u.name} → ${t.name} 방어막 ${n}`; }
    else { const p = byId(b, i.target), t = p && p.hp > 0 ? p : byId(b, aim(b, u, rnd)); msg = `${u.name} → ${t.name} ${hit(t, i.mult)} 피해`; }
  } else {
    let sk = null, pw = 1;
    if (cmd.k === 'A' || cmd.k === 'B') {
      sk = skillOf(u.job, cmd.k); pw = skillPower(g, u.id, cmd.k);
      if (!learned(g, u.id)[cmd.k] || u.mp < sk.cost) return null;
      u.mp -= sk.cost;
    }
    const t = byId(b, cmd.target) , can = reach(b, 'foe'), wild = breathOf(u) === 'panic', foe = wild ? any(can, rnd) : can.includes(t) ? t : can[0];
    if (cmd.k === 'def') { const a = t && t.hp > 0 && t.side === 'hero' ? t : u, n = addShield(u, a); C.def++; ev.push({ id: a.id, t: 'txt', s: `방어막 +${n}` }); gain(calming(u)); msg = `${u.name} → ${a === u ? '자신' : a.name} 방어막 ${n}`; }
    else if (cmd.k === 'atk') { C.atk++; msg = `${u.name} → ${foe.name} ${hit(foe, 1)} 피해`; gain(4); }
    else {
      const id = sk.id; msg = `${u.name}의 ${sk.name}!`;
      if (sk.tgt === 'all') foes.forEach(f => hit(f, sk.mult * pw));
      if (sk.tgt === 'enemy') hit(foe, sk.mult * pw, sk.pierce);
      if (id === 'taunt') { u.taunt = true; addShield(u, u, pw); foes.forEach(f => { if (f.intent && f.intent.k === 'hit') f.intent.target = u.id; }); ev.push({ id: u.id, t: 'txt', s: '도발' }); }
      if (id === 'gale') buff(u, 'spd', 1.5, 3);
      if (id === 'ice' && foe.hp > 0) { foe.wait += cycle(foe) * 0.7; ev.push({ id: foe.id, t: 'txt', s: '빙결' }); }
      if (id === 'heal') { const a = t && t.hp > 0 && t.side === 'hero' ? t : u, n = Math.min(a.max - a.hp, Math.round(u.atk * mod(u, 'atk') * sk.mult * pw)); a.hp += n; a.mp = Math.min(a.maxmp, a.mp + 10); ev.push({ id: a.id, t: 'heal', n }); }
      if (id === 'bless') alive(b, 'hero').forEach(a => { buff(a, 'atk', 1 + 0.3 * pw, 2); ev.push({ id: a.id, t: 'txt', s: '공격↑' }); });
    }
  }
  u.buffs = u.buffs.filter(x => { if (x.fresh) { x.fresh = false; return true; } return --x.t > 0; });
  u.wait += cycle(u);
  b.units.forEach(x => { x.shields = (x.shields || []).filter(s => { if (s.fresh) { s.fresh = false; return true; } s.t = (s.t ?? SHIELD_TURNS) - 1; return s.t > 0; }); });
  b.cur = null; b.acts++; b.log.push(msg);
  if (b.dark && !--b.dark) b.units.forEach(x => { x.bold = false; });
  let event = null, dice = null, before = null; const evs = [];
  if (b.event && b.acts >= b.event.at && alive(b, 'foe').length && alive(b, 'hero').length) { before = JSON.parse(JSON.stringify(b)); dice = fireEvent(b, evs, rnd); event = dice.k; }
  const unlocked = b.run ? [] : checkUnlock(g);   // 원정 중에 채운 조건은 돌아온 뒤 해금된다
  if (!alive(b, 'foe').length || !alive(b, 'hero').length) unlocked.push(...finish(g));
  else if (u.side === 'foe') pickIntent(b, u, rnd);
  // 노리던 대상이 쓰러졌으면 예고를 바로 새 대상으로 바꾼다
  if (!b.over) alive(b, 'foe').forEach(f => { if (f.intent.target && byId(b, f.intent.target).hp <= 0) chooseIntent(b, f, rnd); });
  b.log = b.log.slice(-4);
  // evs: 이벤트가 일으킨 변화, before: 이벤트 직전 상태 (화면에서 주사위를 굴리는 동안 보여 준다)
  return { ev, evs, dice, before, unlocked, event, choke, actor: u.id };
}
const reward = (stage, first) => 160 + 60 * stage + (first ? 240 : 0);
function finish(g) {
  const b = g.battle, win = !alive(b, 'foe').length;
  if (b.run) return afterFight(g, win);
  const first = win && b.stage >= g.cleared;
  const gold = win ? reward(b.stage, first) : 80;
  g.gold += gold; if (first) g.cleared = b.stage + 1;
  b.over = { win, gold, first };
  return checkUnlock(g);
}
// by의 다음 차례 전에 h가 받을 것으로 예고된 피해 (방어막 제외 후)
function threat(b, h, by) {
  const n = alive(b, 'foe').filter(f => f.intent && f.wait < cycle(by) && (f.intent.k === 'all' || f.intent.target === h.id)).reduce((s, f) => s + damage(f, h, f.intent.mult), 0);
  return Math.max(0, Math.round(n - shieldOf(h)));
}
// 자동 전투 (밸런스 확인에도 사용)
function auto(g) {
  const b = g.battle, u = byId(b, b.cur), H = HEROES[u.job], foes = alive(b, 'foe'), hs = alive(b, 'hero');
  if (u.mp <= 0) return { k: 'def', target: u.id };
  const near = reach(b, 'foe'), weak = near.slice().sort((x, y) => x.hp - y.hp)[0], hurt = hs.slice().sort((x, y) => x.hp / x.max - y.hp / y.max)[0];
  const has = Object.fromEntries(['A', 'B'].filter(s => learned(g, u.id)[s] && u.mp > skillOf(u.job, s).cost).map(s => [H[s], s]));
  if (has.heal && hurt.hp / hurt.max < 0.6) return { k: has.heal, target: hurt.id };
  if (has.bless && u.mp / u.maxmp > 0.65 && !u.buffs.length) return { k: has.bless };
  if (has.gale && !u.buffs.some(x => x.k === 'spd')) return { k: has.gale, target: weak.id };
  if (has.stab) return { k: has.stab, target: weak.id };
  if (foes.length > 1 && (has.fire || has.spin)) return { k: has.fire || has.spin };
  if (has.ice) return { k: has.ice, target: near.find(f => f.boss)?.id || weak.id };
  if (has.taunt && hurt.hp / hurt.max < 0.45 && hurt !== u) return { k: has.taunt };
  if (breathOf(u) === 'panic') return { k: 'def', target: hurt.id };
  const risk = hs.map(h => ({ h, d: threat(b, h, u) })).filter(x => x.d > 0 && x.h.hp / x.h.max < 0.4).sort((x, y) => x.h.hp - y.h.hp)[0];
  if (risk) return { k: 'def', target: risk.h.id };
  return { k: 'atk', target: weak.id };
}
// ---- 원정 ---- 10칸을 이어서 간다. 체력과 숨이 다음 칸으로 이어지고, 전리품과 깨달음은 그 원정에서만 쓴다
// g.run = { n: 지금 칸(1부터), phase: path|fight|loot|camp|event|end, party, base: 출발할 때의 능력치, st: 남은 체력과 숨의 비율, sk: 쓸 수 있는 스킬, bag: 전리품 개수 }
const cell = (name, scene, kinds, pow, sets) => ({ name, scene, kinds, pow, sets });
const ROAD = [
  cell('숲 어귀', 0, ['fight'], 1.3, [['slime', 'slime', 'slime'], ['slime', 'bat', 'slime']]),
  cell('박쥐 굴', 1, ['fight'], 1.42, [['bat', 'slime', 'bat'], ['goblin', 'slime']]),
  cell('갈림길', 3, ['fight', 'event'], 1.5, [['goblin', 'bat', 'slime'], ['goblin', 'goblin']]),
  cell('고블린 야영지', 3, ['fight'], 1.52, [['goblin', 'goblin', 'bat'], ['skel', 'slime', 'bat']]),
  cell('골렘의 문', 2, ['boss'], 1.7, [['golem']]),
  cell('꺼져 가는 모닥불', 3, ['camp']),
  cell('잊힌 묘지', 4, ['fight'], 2.48, [['skel', 'goblin', 'bat'], ['skel', 'skel']]),
  cell('무너진 예배당', 4, ['elite', 'event'], 2.5, [['skel', 'goblin', 'skel']]),
  cell('마지막 모닥불', 3, ['camp']),
  cell('용의 둥지', 5, ['boss'], 1.64, [['bat', 'dragon', 'bat']]),
];
const RUN = { pow: 1.25, heal: 0.12, air: 0.3, up: 0.25, camp: 0.4, calm: 0.15, keep: 0.5 };   // pow: 원정 전체 적의 세기, up: 쓰러진 용병이 일어날 때 체력, keep: 전멸했을 때 남는 골드
const BOONS = {
  atk: { name: '핏빛 숫돌', ic: 'atk', desc: '공격 +12%' },
  hp: { name: '곰 가죽', ic: 'hp', desc: '최대 체력 +15%' },
  def: { name: '덧댄 철판', ic: 'def', desc: '방어 +5' },
  spd: { name: '가벼운 장화', ic: 'spd', desc: '속도 +8%' },
  heal: { name: '약초 주머니', ic: 'hp', desc: '승리할 때마다 체력 8% 더 회복' },
  air: { name: '맑은 향로', ic: 'mp', desc: '승리할 때마다 숨 20% 더 회복' },
  shield: { name: '뼈 부적', ic: 'def', desc: '방어막 12를 두르고 전투 시작' },
  slow: { name: '연막탄', ic: 'ev', desc: '적의 첫 행동이 40% 늦어진다' },
};
const clamp = v => Math.max(0, Math.min(1, v));
const each = (r, f) => r.party.forEach(h => f(r.st[h], h));
const runStats = (g, h) => { const r = g.run, s = r.base[h], n = k => r.bag[k] || 0;
  return { ...s, hp: Math.round(s.hp * 1.15 ** n('hp')), atk: Math.round(s.atk * 1.12 ** n('atk')), def: s.def + 5 * n('def'), spd: Math.round(s.spd * 1.08 ** n('spd')) }; };
// 깨달음: 잠긴 스킬 하나가 이 원정 동안 열린다. 모두 열려 있으면 숨을 고른다
function wake(g, rnd) {
  const r = g.run, L = r.party.flatMap(h => ['A', 'B'].filter(s => !r.sk[h][s]).map(s => [h, s]));
  if (!L.length) { each(r, s => { s.mp = clamp(s.mp + RUN.calm); }); r.news.push(`깨달음: 모두 숨을 고른다 (숨 +${Math.round(RUN.calm * 100)}%)`); return; }
  const [h, s] = any(L, rnd); r.sk[h][s] = 1; r.news.push(`깨달음: ${g.heroes[h].name}, 이번 원정 동안 ${skillOf(g.heroes[h].job, s).name} 사용 가능`);
}
function arrive(g, n, rnd) { const r = g.run, C = ROAD[n - 1]; r.n = n; r.phase = 'path'; r.foes = C.sets ? any(C.sets, rnd) : null; }
function startRun(g, rnd = Math.random) {
  if (g.run || g.battle) return null;
  const P = g.party.slice(), all = f => Object.fromEntries(P.map(h => [h, f(h)]));
  g.run = { party: P, base: all(h => stats(g, h)), st: all(() => ({ hp: 1, mp: 1 })), sk: all(h => ({ ...g.heroes[h].sk })), bag: {}, gold: 0, news: [], left: 0 };
  arrive(g, 1, rnd); wake(g, rnd);
  return g.run;
}
const runGold = (n, kind) => n === ROAD.length ? 1000 : (100 + 30 * n) * (kind === 'fight' ? 1 : 2);
function offer(r, n, rnd) { r.phase = 'loot'; r.left = n; r.offer = Object.keys(BOONS).map(k => [rnd(), k]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]); }
// 갈 곳을 고른다. kind는 그 칸의 kinds 중 하나
function enter(g, kind, rnd = Math.random) {
  const r = g.run, C = r && ROAD[r.n - 1]; if (!r || r.phase !== 'path' || !C.kinds.includes(kind)) return null;
  r.news = []; r.kind = kind;
  if (kind === 'camp' || kind === 'event') { r.phase = kind; return r; }
  const F = r.foes, back = F.map((f, i) => f === 'bat' ? i : -1).filter(i => i >= 0);
  const b = spawn(g, { foes: F, back, pow: C.pow * RUN.pow }, C.scene, r.party, h => runStats(g, h), rnd);
  Object.assign(b, { run: true, title: `${r.n}/${ROAD.length} ${C.name}` }); r.phase = 'fight';
  b.units.forEach(u => {
    if (u.side === 'foe') { u.wait *= 1 + 0.4 * (r.bag.slow || 0); return; }
    u.hp = Math.max(1, Math.round(u.max * r.st[u.id].hp)); u.mp = Math.round(u.maxmp * r.st[u.id].mp); u.wait = cycle(u);
    if (r.bag.shield) u.shields = [{ n: 12 * r.bag.shield, t: SHIELD_TURNS }];
  });
  return r;
}
function afterFight(g, win) {
  const b = g.battle, r = g.run, gold = win ? runGold(r.n, r.kind) : 0, rnd = Math.random;
  if (!win) { b.over = { win, gold }; return endRun(g, 'lost'); }
  r.gold += gold; b.over = { win, gold };
  b.units.filter(u => u.side === 'hero').forEach(u => { const s = r.st[u.id];
    if (u.hp <= 0) { s.hp = RUN.up; s.mp = 0.5; r.news.push(`${u.name}: 겨우 다시 일어섰다`); }
    else { s.hp = clamp(u.hp / u.max + RUN.heal + 0.08 * (r.bag.heal || 0)); s.mp = clamp(u.mp / u.maxmp + RUN.air + 0.2 * (r.bag.air || 0)); } });
  if (r.n === ROAD.length) return endRun(g, 'won');
  const n = r.kind === 'fight' ? 1 : 2; for (let i = 0; i < n; i++) wake(g, rnd);
  offer(r, n, rnd);
  return [];
}
function takeLoot(g, k, rnd = Math.random) {
  const r = g.run; if (r?.phase !== 'loot' || !r.offer.includes(k)) return null;
  r.bag[k] = (r.bag[k] || 0) + 1; r.news = [`${BOONS[k].name}: ${BOONS[k].desc}`];
  if (--r.left > 0) offer(r, r.left, rnd); else arrive(g, r.n + 1, rnd);
  return r;
}
// 야영지: 'rest'는 회복, 'loot'는 전리품. 어느 쪽이든 숨은 가득 찬다
function camp(g, k, rnd = Math.random) {
  const r = g.run; if (r?.phase !== 'camp' || !['rest', 'loot'].includes(k)) return null;
  each(r, s => { s.mp = 1; if (k === 'rest') s.hp = clamp(s.hp + RUN.camp); });
  if (k === 'loot') offer(r, 1, rnd); else { r.news = ['불가에서 상처를 돌봤다']; arrive(g, r.n + 1, rnd); }
  return r;
}
// 사건: 살펴보면 70%는 좋은 일, 30%는 나쁜 일
const FINDS = [
  { p: 0.4, text: '버려진 짐 속에서 쓸 만한 물건을 찾았다', loot: true },
  { p: 0.3, text: '맑은 샘이다. 모두 체력 25% 회복', hp: 0.25 },
  { p: 0.15, text: '덫이다! 모두 체력 15% 감소', hp: -0.15 },
  { p: 0.15, text: '어둠 속에서 흐느끼는 소리가 들린다. 모두 숨 40% 감소', mp: -0.4 },
];
function search(g, look, rnd = Math.random) {
  const r = g.run; if (r?.phase !== 'event') return null;
  if (!look) { r.news = ['못 본 척 지나쳤다']; arrive(g, r.n + 1, rnd); return r; }
  let x = rnd(); const F = FINDS.find(f => (x -= f.p) < 0) || FINDS[0];
  if (F.hp) each(r, s => { s.hp = Math.max(Math.min(s.hp, 0.1), clamp(s.hp + F.hp)); });
  if (F.mp) each(r, s => { s.mp = Math.max(Math.min(s.mp, 0.2), clamp(s.mp + F.mp)); });
  r.news = [F.text]; if (F.loot) offer(r, 1, rnd); else arrive(g, r.n + 1, rnd);
  return r;
}
// how: won, home(스스로 돌아옴), lost(전멸), fled(전투 중 후퇴)
function endRun(g, how) {
  const r = g.run; if (!r || r.phase === 'end') return [];
  const gold = Math.round(r.gold * (how === 'won' || how === 'home' ? 1 : RUN.keep)), S = g.runs ||= { n: 0, won: 0, best: 0 };
  const open = checkUnlock(g); g.gold += gold; S.n++; if (how === 'won') S.won++; S.best = Math.max(S.best, how === 'won' ? ROAD.length : r.n - 1);
  r.phase = 'end'; r.end = { how, gold, lost: r.gold - gold, at: r.n, open };
  return open;
}
root.Engine = { ROAD, RUN, BOONS, FINDS, learned, runStats, startRun, enter, takeLoot, camp, search, endRun, runGold, HEROES, SKILLS, COND, power, SLOTS, ITEMS, FOES, STAGES, TRAITS, traitOf, GACHA, MAXLV, skillPower, newGame, itemStats, stats, wearer, equip, progress, pullHero, pullSkill, pullGear, skillPool, spd, alive, reach, setRows, PARTY, LIMIT, skillOf, cleanHero, sync, place, mercs, recruit, retire, heirs, busyMerc, CAP, byId, damage, breathOf, BREATH, CHOKE, EVENTS, luckOf, luck, need, rollEvent, EVERY, calming, shieldPower, shieldOf, shieldLeft, SHIELD_TURNS, threat, rage, reward, startBattle, next, preview, act, auto };
})(typeof window === 'undefined' ? globalThis : window);
