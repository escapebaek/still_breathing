// 자동 전투 시험판의 규칙. 육각 판에 세워 두면 스스로 싸운다. 무작위가 없어서 같은 배치는 늘 같은 결과가 나온다.
// 화면(arena.html)과 분리되어 있고, 캐릭터 능력치는 본 게임의 engine.js를 그대로 쓴다.
(function (root) {
const E = root.Engine, W = 7, H = 8, DT = 0.1, SLOTS = 4;   // 위 4줄이 적, 아래 4줄이 아군
// 용병마다 스킬 하나. cost: 쓰는 숨, range: 닿는 칸 수
const KIT = {
  war: { kin: 'war', range: 1, k: 'taunt', name: '도발', cost: 14, desc: '2칸 안의 적이 3초 동안 나만 노린다. 방어막을 얻는다' },
  rog: { kin: 'rog', range: 1, k: 'stab', name: '급소 찌르기', cost: 12, desc: '방어를 무시하고 220% 피해' },
  mag: { kin: 'mag', range: 3, k: 'fire', name: '화염구', cost: 20, desc: '대상과 그 옆 칸의 적에게 160% 피해' },
  cle: { kin: 'mag', range: 3, k: 'heal', name: '치유', cost: 18, desc: '가장 다친 아군의 체력을 300%만큼 회복하고 숨도 8 회복' },
  arc: { kin: 'rog', range: 4, k: 'snipe', name: '저격', cost: 16, desc: '가장 먼 적에게 방어를 무시하고 220% 피해' },
  lan: { kin: 'war', range: 2, k: 'spin', name: '휩쓸기', cost: 15, desc: '2칸 안의 모든 적에게 110% 피해' },
  hex: { kin: 'mag', range: 3, k: 'plague', name: '역병', cost: 22, desc: '대상과 그 옆 칸의 적에게 120% 피해를 주고 4초 동안 공격을 40% 약하게 한다' },
  ber: { kin: 'war', range: 1, k: 'frenzy', name: '광란', cost: 15, desc: '4초 동안 공격 속도 +80%' },
};
const CHOKE = {
  fury: { name: '격분', desc: '4초 동안 적과 아군을 가리지 않고 가장 가까운 상대를 180%로 공격한다' },
  hide: { name: '숨기', desc: '4초 동안 공격을 멈추고 숨는다. 적은 다른 아군을 노린다' },
  burst: { name: '폭주', desc: '2칸 안의 적과 아군 모두에게 240% 피해. 4초 동안 움직이지 못한다' },
  pray: { name: '기도', desc: '자기 체력 20%를 바쳐 숨이 가장 적은 아군의 숨을 30% 회복한다. 4초 동안 움직이지 못한다' },
};
const KIN = {
  war: { name: '전사단', who: '전사, 창병, 광전사', desc: '2명: 모두 방어 +10', on: u => { u.def += 10; } },
  rog: { name: '사냥꾼', who: '도적, 궁수', desc: '2명: 모두 공격 속도 +15%', on: u => { u.rate *= 1.15; } },
  mag: { name: '술사회', who: '마법사, 사제, 주술사', desc: '2명: 모두 숨 회복 +40%', on: u => { u.air *= 1.4; } },
};
const FOE = { slime: 1, bat: 1, goblin: 1, skel: 1, golem: 1, dragon: 3 };
// at: [종류, 가로, 세로]. 세로 3이 가운데 선에 가장 가깝다
const ROUNDS = [
  { name: '숲 어귀', scene: 0, pow: 2.6, foes: [['slime', 2, 3], ['slime', 3, 3], ['slime', 4, 3]], tip: '앞줄에 튼튼한 용병을 세우세요.' },
  { name: '박쥐 굴', scene: 1, pow: 2.7, foes: [['bat', 0, 2], ['slime', 3, 3], ['bat', 6, 2], ['slime', 2, 3]], tip: '박쥐는 가장 뒤에 있는 용병에게 날아듭니다.' },
  { name: '고블린 야영지', scene: 3, pow: 2.05, foes: [['goblin', 1, 3], ['goblin', 3, 3], ['goblin', 5, 3], ['bat', 3, 0]], tip: '고블린은 체력이 가장 적은 용병을 쫓습니다.' },
  { name: '잊힌 묘지', scene: 4, pow: 1.85, foes: [['skel', 2, 3], ['skel', 4, 3], ['goblin', 0, 2], ['goblin', 6, 2]], tip: '해골은 단단합니다. 방어를 무시하는 스킬이 좋습니다.' },
  { name: '용의 둥지', scene: 5, pow: 1.22, foes: [['dragon', 3, 1], ['bat', 0, 2], ['bat', 6, 2]], tip: '용은 6초마다 넓게 불을 뿜습니다. 뭉쳐 있으면 함께 맞습니다.' },
];
const CHOKE_T = 4, REST = 0.4, AIR = 1.6, STEP = 0.4, LIMIT = 60;
const cube = (c, r) => { const q = c - (r - (r & 1)) / 2; return [q, r]; };
function dist(a, b) { const [q, r] = cube(a.c, a.r), [s, t] = cube(b.c, b.r), x = q - s, y = r - t; return (Math.abs(x) + Math.abs(y) + Math.abs(x + y)) / 2; }
const near = (c, r) => (r & 1 ? [[1, 0], [-1, 0], [0, -1], [1, -1], [0, 1], [1, 1]] : [[1, 0], [-1, 0], [-1, -1], [0, -1], [-1, 1], [0, 1]]).map(([x, y]) => [c + x, r + y]).filter(([x, y]) => x >= 0 && x < W && y >= 0 && y < H);
const kins = jobs => Object.keys(KIN).filter(k => jobs.filter(j => KIT[j].kin === k).length >= 2);
// team: [{ job, c, r, save }]. save면 숨이 바닥날 스킬은 참는다
function start(n, team) {
  const R = ROUNDS[n], s = { n, t: 0, units: [], ev: [], over: null };
  const add = o => s.units.push({ cd: 0.4, sk: 1, step: 0, stun: 0, sh: 0, buffs: {}, dealt: 0, taken: 0, healed: 0, chokes: 0, oops: 0, i: s.units.length, ...o });
  for (const m of team) { const j = E.HEROES[m.job], K = KIT[m.job]; add({ id: 'h' + s.units.length, side: 'hero', kind: m.job, name: j.name, c: m.c, r: m.r, save: !!m.save, hp: j.hp * 4, max: j.hp * 4, atk: j.atk, def: j.def, rate: 0.55 * (j.spd / 80) ** 0.7, range: K.range, br: j.mp, maxbr: j.mp, air: AIR, choke: j.choke }); }
  for (const k of kins(team.map(m => m.job))) s.units.forEach(u => KIN[k].on(u));
  for (const [k, c, r] of R.foes) { const f = E.FOES[k], hp = Math.round(f.hp * (f.boss ? 3.2 : 4) * R.pow); add({ id: 'e' + s.units.length, side: 'foe', kind: k, name: f.name, boss: f.boss, c, r, hp, max: hp, atk: f.atk * R.pow, def: f.def, rate: 0.55 * (f.spd / 80) ** 0.7, range: FOE[k], sk: 5 }); }
  return s;
}
const alive = (s, side) => s.units.filter(u => u.hp > 0 && (!side || u.side === side));
const foesOf = (s, u) => alive(s, u.side === 'hero' ? 'foe' : 'hero').filter(x => !x.hidden);
const has = (s, u, k) => (u.buffs[k] || 0) > s.t;
const best = (L, f) => L.reduce((m, x) => { const v = f(x); return !m || v < m.v || v === m.v && x.i < m.x.i ? { x, v } : m; }, null)?.x;
function hurt(s, u, t, mult, pierce) {
  const n = Math.max(1, Math.round(u.atk * mult * (has(s, u, 'weak') ? 0.6 : 1) * (pierce ? 1 : 60 / (60 + t.def)) * (t.side === 'hero' && t.stun > s.t ? 1.5 : 1)));
  const b = Math.min(t.sh, n), d = Math.min(t.hp, n - b); t.sh -= b; t.hp -= d; t.taken += d;
  if (u.side === t.side) u.oops += d; else u.dealt += d;
  s.ev.push({ k: 'dmg', id: t.id, by: u.id, n: n - b, block: b, own: u.side === t.side });
  if (t.hp <= 0) s.ev.push({ k: 'down', id: t.id });
  else if (t.side === 'hero' && t.stun <= s.t) gasp(s, t, 1);         // 맞으면 숨이 샌다
}
function gasp(s, u, n) { u.br = Math.max(0, u.br - n); if (!u.br && u.stun <= s.t) choke(s, u); }
function choke(s, u) {
  u.stun = s.t + CHOKE_T; u.chokes++; u.goal = null; s.ev.push({ k: 'choke', id: u.id, s: CHOKE[u.choke].name });
  if (u.choke === 'hide') u.hidden = true;
  if (u.choke === 'burst') alive(s).filter(x => x !== u && dist(x, u) <= 2).forEach(x => hurt(s, u, x, 2.4));
  if (u.choke === 'pray') { u.hp = Math.max(1, u.hp - Math.round(u.max * 0.2)); const t = best(alive(s, 'hero').filter(x => x !== u && x.stun <= s.t), x => x.br / x.maxbr); if (t) t.br = Math.min(t.maxbr, t.br + t.maxbr * 0.3); }
}
// 누구를 노릴까. 도발 > 성향 > 가장 가까운 상대. 한번 정하면 쓰러지거나 닿지 않을 때까지 유지한다
function pick(s, u) {
  if (u.side === 'hero' && u.stun > s.t && u.choke === 'fury') return best(alive(s).filter(x => x !== u && !x.hidden), x => dist(u, x) * 10 + (x.side === u.side ? 0 : 1));
  const L = foesOf(s, u); if (!L.length) return null;
  const T = u.side === 'foe' && L.find(x => x.id === u.tauntBy && has(s, u, 'taunted')); if (T) return T;
  const cur = L.find(x => x.id === u.goal), trait = u.side === 'foe' && E.FOES[u.kind].trait;
  if (cur && (dist(u, cur) <= u.range || trait === 'fly')) return cur;
  if (trait === 'fly') return best(L, x => -x.r * 10 + dist(u, x));
  if (trait === 'hunt') return best(L, x => x.hp);
  return best(L, x => dist(u, x));
}
// 대상에게 닿는 가장 가까운 칸으로 한 칸 나아간다. 날아다니는 적은 유닛을 넘어간다
function path(s, u, t) {
  const fly = u.kind === 'bat', busy = new Set(alive(s).filter(x => x !== u).map(x => x.c + ',' + x.r)), seen = new Map([[u.c + ',' + u.r, null]]), q = [[u.c, u.r]];
  let close = null;
  for (let i = 0; i < q.length; i++) {
    const [c, r] = q[i], k = c + ',' + r, d = dist({ c, r }, t), free = !busy.has(k);
    if (free && (!close || d < close.d)) close = { k, d };
    if (free && d <= u.range) { close = { k, d }; break; }
    if (!free && !fly) continue;
    for (const [x, y] of near(c, r)) { const m = x + ',' + y; if (!seen.has(m) && (fly || !busy.has(m))) { seen.set(m, k); q.push([x, y]); } }
  }
  let k = close?.k; if (!k || k === u.c + ',' + u.r) return null;
  if (fly) return k.split(',').map(Number);
  while (seen.get(k) !== u.c + ',' + u.r) k = seen.get(k);
  return k.split(',').map(Number);
}
function cast(s, u, t) {
  const K = KIT[u.kind], E1 = foesOf(s, u), round = x => E1.filter(y => dist(x, y) <= 1);
  s.ev.push({ k: 'cast', id: u.id, to: t?.id, s: K.name, fx: K.k });
  if (K.k === 'taunt') { u.sh += 40 + u.def * 3; E1.filter(x => dist(u, x) <= 2).forEach(x => { x.buffs.taunted = s.t + 3; x.tauntBy = u.id; }); }
  if (K.k === 'stab') hurt(s, u, t, 2.2, true);
  if (K.k === 'snipe') hurt(s, u, best(E1, x => -dist(u, x)), 2.2, true);
  if (K.k === 'fire') round(t).forEach(x => hurt(s, u, x, 1.6));
  if (K.k === 'plague') round(t).forEach(x => { x.buffs.weak = s.t + 4; hurt(s, u, x, 1.2); });
  if (K.k === 'spin') E1.filter(x => dist(u, x) <= 2).forEach(x => hurt(s, u, x, 1.1));
  if (K.k === 'frenzy') u.buffs.fast = s.t + 4;
  if (K.k === 'heal') { const a = best(alive(s, 'hero'), x => x.hp / x.max), n = Math.min(a.max - a.hp, Math.round(u.atk * 3)); a.hp += n; u.healed += n; if (a !== u && a.stun <= s.t) a.br = Math.min(a.maxbr, a.br + 8); s.ev.push({ k: 'heal', id: a.id, n }); }
  gasp(s, u, K.cost);
}
// 지금 스킬을 쓸 만한가. 쓸모없을 때는 숨을 아낀다
function useful(s, u, t) {
  const k = KIT[u.kind].k;
  if (k === 'heal') return alive(s, 'hero').some(x => x.hp / x.max < 0.8);
  if (k === 'taunt') return foesOf(s, u).some(x => dist(u, x) <= 2);
  return dist(u, t) <= u.range;
}
function tick(s) {
  if (s.over) return s;
  s.ev = []; s.t = +(s.t + DT).toFixed(2);
  for (const u of s.units) {
    if (u.hp <= 0) continue;
    const mad = u.stun > s.t;
    if (u.side === 'hero' && !mad) {
      if (u.stun) { u.stun = 0; u.hidden = false; u.goal = null; u.br = u.maxbr * REST; s.ev.push({ k: 'calm', id: u.id }); }
      u.br = Math.min(u.maxbr, u.br + u.air * DT);
    }
    u.cd -= DT; u.sk -= DT; u.step -= DT;
    if (u.step > 0 || mad && u.choke !== 'fury') continue;
    const t = pick(s, u); if (!t) continue; u.goal = t.id;
    if (u.side === 'hero' && !mad && u.sk <= 0 && u.br > 0 && useful(s, u, t)) {
      const c = KIT[u.kind].cost; if (!u.save || u.br - c >= u.maxbr * 0.1) { u.sk = 3; u.cd = Math.max(u.cd, 0.3); cast(s, u, t); continue; }
    }
    if (dist(u, t) > u.range) { const p = path(s, u, t); if (p) { [u.c, u.r] = p; u.step = u.kind === 'bat' ? 0.7 : STEP; s.ev.push({ k: 'move', id: u.id }); } continue; }
    if (u.boss && u.sk <= 0) {      // 보스: 6초마다 대상과 그 옆 칸을 함께 공격
      u.sk = 6; u.cd = 1 / u.rate; const L = alive(s, 'hero').filter(x => dist(x, t) <= 1); s.ev.push({ k: 'cast', id: u.id, to: t.id, s: u.kind === 'dragon' ? '불길' : '내려치기', fx: 'fire' }); L.forEach(x => hurt(s, u, x, 1.8)); continue;
    }
    if (u.cd <= 0) { u.cd = 1 / (u.rate * (has(s, u, 'fast') ? 1.8 : 1) * (s.t > 40 ? 1 + (s.t - 40) / 10 : 1)); s.ev.push({ k: 'hit', id: u.id, to: t.id }); hurt(s, u, t, mad ? 1.8 : 1); }
  }
  const h = alive(s, 'hero').length, f = alive(s, 'foe').length;
  if (!h || !f || s.t >= LIMIT) s.over = { win: !f && h > 0 };
  return s;
}
function run(n, team) { const s = start(n, team); while (!s.over) tick(s); return s; }
root.Arena = { W, H, DT, SLOTS, KIT, CHOKE, KIN, ROUNDS, dist, kins, start, tick, run, alive };
})(typeof window === 'undefined' ? globalThis : window);
