// 자동 전투. engine.js가 차린 전투(g.battle)를 받아 0.1초씩 진행한다. 무작위가 없어서 같은 배치는 늘 같은 결과가 나온다.
(function (root) {
const E = root.Engine, W = E.COLS, H = E.ROWS, DT = 0.1;
const AIR = E.AIR, STEP = 0.4, LIMIT = 60;   // 한 칸 걷는 시간, 제한 시간
const cube = (c, r) => [c - (r - (r & 1)) / 2, r];
function dist(a, b) { const [q, r] = cube(a.c, a.r), [s, t] = cube(b.c, b.r), x = q - s, y = r - t; return (Math.abs(x) + Math.abs(y) + Math.abs(x + y)) / 2; }
const near = (c, r) => (r & 1 ? [[1, 0], [-1, 0], [0, -1], [1, -1], [0, 1], [1, 1]] : [[1, 0], [-1, 0], [-1, -1], [0, -1], [-1, 1], [0, 1]]).map(([x, y]) => [c + x, r + y]).filter(([x, y]) => x >= 0 && x < W && y >= 0 && y < H);
function start(b) {
  const s = { t: 0, units: [], ev: [], over: null, event: b.event?.k || null }, m = E.mods(b.heroes.map(h => h.job));
  s.regen = m.regen;
  const add = o => s.units.push({ cd: 0.4, sk: 1, step: 0, stun: 0, sh: 0, buffs: {}, hits: 0, struck: 0, kills: 0, dealt: 0, healed: 0, chokes: 0, oops: 0, i: s.units.length, ...o });
  for (const h of b.heroes) add({ id: h.id, side: 'hero', kind: h.job, name: h.name, c: h.c, r: h.r, hp: Math.max(1, Math.round(h.hp * m.start)), max: h.max, atk: h.atk * m.atk, def: h.def + m.def, rate: h.spd * E.PACE * m.rate * (h.pk?.includes('quick') ? 1.18 : 1), range: E.rangeOf(h.job), br: h.br, maxbr: h.mp, air: AIR.back * m.air, leak: m.leak, taken: m.taken, low: m.low, cpw: m.pw, sh: (h.sh || 0) + (h.pk?.includes('hide') ? Math.round(h.max * 0.18) : 0), pk: h.pk || [], choke: E.HEROES[h.job].choke,
    skills: ['A'].filter(k => h.sk[k]).map(k => { const S = E.skillOf(h.job, k); return { slot: k, id: S.id, name: S.name, cost: h.pk?.includes('thrift') ? Math.round(S.cost * 9) / 10 : S.cost, mult: S.mult || 1, shield: S.shield, pw: m.pw * (h.pk?.includes('keen') ? 1.12 : 1) }; }) });
  for (const f of b.foes) add({ ...f, side: 'foe', rate: f.spd * E.PACE, range: f.kind === 'dragon' ? 3 : 1, sk: 5, buffs: b.hold ? { frozen: b.hold } : {} });
  return s;
}
const alive = (s, side) => s.units.filter(u => u.hp > 0 && (!side || u.side === side));
const foesOf = (s, u) => { const L = alive(s, u.side === 'hero' ? 'foe' : 'hero'), seen = L.filter(x => !x.hidden); return seen; };
const has = (s, u, k) => (u.buffs[k] || 0) > s.t;
const best = (L, f) => L.reduce((m, x) => { const v = f(x); return !m || v < m.v || v === m.v && x.i < m.x.i ? { x, v } : m; }, null)?.x;
const perk = (u, k) => !!u.pk?.includes(k);
// 특성이 주는 피해 배수
const fervor = (s, u, t) => (perk(u, 'exec') && t.side !== u.side && t.hp <= t.max * 0.4 ? 1.3 : 1) * (perk(u, 'edge') && winded(s, u) ? 1.35 : 1) * (perk(u, 'venge') ? 1 + 0.25 * s.units.filter(x => x.side === 'hero' && x.hp <= 0).length : 1);
// 가쁜 숨: 숨이 얼마 남지 않아 느려진 상태
const winded = (s, u) => u.side === 'hero' && !mad(s, u) && u.br < u.maxbr * AIR.low;
// 지금 공격 속도에 곱하는 값
const haste = (s, u) => (winded(s, u) && !perk(u, 'edge') ? AIR.slow : 1) * (has(s, u, 'fast') ? 1.6 : 1) * (perk(u, 'flurry') ? 1 + Math.min(0.3, 0.02 * u.hits) : 1) * (perk(u, 'frenzy') ? 1 + 0.2 * s.units.filter(x => x.side === 'foe' && x.hp <= 0).length : 1);
const soak = def => 60 / (60 + def);   // 방어로 줄고 남는 피해의 비율. 방어 20이면 75%, 60이면 50%
const mad = (s, u) => u.side === 'hero' && u.stun > s.t;
const calm = (s, u) => u.side === 'hero' && !mad(s, u) && u.br >= u.maxbr * E.CALM.at;
// 피해 = 공격 × 배수 × 60 ÷ (60 + 상대 방어). pierce면 방어를 무시한다. 방어막이 먼저 깎이고 남은 만큼 체력이 준다
function hurt(s, u, t, mult, pierce, air = 1) {
  if (t.hp <= 0) return;
  const n = Math.max(1, Math.round(u.atk * mult * fervor(s, u, t) * (has(s, u, 'bless') ? 1 + 0.3 * u.buffs.blessPw : 1) * (has(s, u, 'weak') ? 0.6 : 1) * (u.side === 'foe' && s.dark > s.t ? 1.2 : 1) * (pierce ? 1 : soak(mad(s, t) && t.choke === 'open' ? 0 : t.def)) * (t.taken || 1) * (u.low && t.side !== u.side && t.hp <= t.max / 2 ? u.low : 1) * (calm(s, u) ? 1 + E.CALM.hit : 1) * (calm(s, t) ? 1 - E.CALM.guard : 1)));
  const own = u.side === t.side, d = drop(s, t, n, u.id, own);
  if (own) u.oops += d; else { u.dealt += d; if (t.hp <= 0) u.kills++; if (perk(u, 'blood') && u.hp > 0) u.hp = Math.min(u.max, u.hp + Math.round(d * 0.15)); }
  if (t.hp > 0 && !own) t.struck++;
  if (t.hp > 0 && t.side === 'hero' && !mad(s, t)) gasp(s, t, air * AIR.leak * t.leak);     // 맞으면 숨이 샌다
}
function drop(s, t, n, by, own, min = 0) {
  const block = Math.min(t.sh, n), d = Math.min(t.hp - min, n - block); t.sh -= block; t.hp -= d;
  s.ev.push({ k: 'dmg', id: t.id, by, n: d, block, own });
  if (t.hp <= 0 && perk(t, 'last') && !t.held) { t.held = true; mend(s, t, Math.round(t.max * 0.2)); }
  if (t.hp <= 0) s.ev.push({ k: 'down', id: t.id });
  return d;
}
function gasp(s, u, n) { u.br = Math.max(0, u.br - n); if (!u.br && !mad(s, u)) choke(s, u); }
function choke(s, u) {
  const C = E.CHOKE[u.choke], mates = alive(s, 'hero').filter(x => x !== u); u.stun = s.t + (C.sec || AIR.sec) * (perk(u, 'wake') ? 0.5 : 1); u.chokes++; u.goal = null; s.ev.push({ k: 'choke', id: u.id, s: C.name });
  if (u.choke === 'swing') mates.filter(x => dist(x, u) <= 1).forEach(x => hurt(s, u, x, 1.8));
  if (u.choke === 'open') { u.sh = 0; alive(s, 'foe').forEach(x => { if (x.tauntBy === u.id) x.buffs.taunted = 0; }); }
  if (u.choke === 'ebb') { const t = best(mates, x => x.hp / x.max); if (t) u.oops += drop(s, t, Math.round(u.atk * 2), u.id, true, 1); }
  if (u.choke === 'seen') alive(s, 'foe').forEach(x => { x.tauntBy = u.id; x.buffs.taunted = u.stun; });
  if (u.choke === 'drain') mates.forEach(x => { if (!mad(s, x)) x.br = Math.max(Math.min(x.br, 1), x.br - x.maxbr * 0.2); });
  if (u.choke === 'hide') u.hidden = true;
  if (u.choke === 'burst') alive(s).filter(x => x !== u && dist(x, u) <= 2).forEach(x => hurt(s, u, x, 2.4));
  if (u.choke === 'pray') { u.hp = Math.max(1, u.hp - Math.round(u.max * 0.2)); const t = best(mates.filter(x => !mad(s, x)), x => x.br / x.maxbr); if (t) t.br = Math.min(t.maxbr, t.br + t.maxbr * 0.3); }
}
// 누구를 노릴까. 도발 > 성향 > 가장 가까운 상대. 한번 정하면 쓰러지거나 닿지 않을 때까지 유지한다
function pick(s, u) {
  if (mad(s, u) && u.choke === 'fury') return best(alive(s).filter(x => x !== u && !x.hidden), x => dist(u, x) * 10 + (x.side === u.side ? 0 : 1));
  if (mad(s, u) && u.choke === 'astray') return best(alive(s, 'hero').filter(x => x !== u && dist(u, x) <= u.range), x => x.hp / x.max);
  const L = foesOf(s, u); if (!L.length) return null;
  const T = u.side === 'foe' && L.find(x => x.id === u.tauntBy && has(s, u, 'taunted')); if (T) return T;
  const cur = L.find(x => x.id === u.goal), trait = u.side === 'foe' && E.FOES[u.kind].trait;
  if (cur && (dist(u, cur) <= u.range || trait === 'fly')) return cur;
  if (trait === 'fly') return best(L, x => -x.r * 10 + dist(u, x));
  if (trait === 'hunt') return best(L, x => x.hp);
  return best(L, x => dist(u, x));
}
// 대상에게 닿는 가장 가까운 칸으로 한 칸 나아간다. 박쥐는 유닛을 넘어 날아간다
function path(s, u, t) {
  const fly = u.kind === 'bat', busy = new Set(alive(s).filter(x => x !== u).map(x => x.c + ',' + x.r)), me = u.c + ',' + u.r, seen = new Map([[me, null]]), q = [[u.c, u.r]];
  let close = null;
  for (let i = 0; i < q.length; i++) {
    const [c, r] = q[i], k = c + ',' + r, d = dist({ c, r }, t), free = !busy.has(k);
    if (free && (!close || d < close.d)) close = { k, d };
    if (free && d <= u.range) { close = { k, d }; break; }
    if (!free && !fly) continue;
    for (const [x, y] of near(c, r)) { const m = x + ',' + y; if (!seen.has(m) && (fly || !busy.has(m))) { seen.set(m, k); q.push([x, y]); } }
  }
  let k = close?.k; if (!k || k === me) return null;
  if (!fly) while (seen.get(k) !== me) k = seen.get(k);
  return k.split(',').map(Number);
}
// 스킬마다: ok는 지금 쓸 만한지, run은 효과. L은 닿을 수 있는 적, t는 노리는 적
const wall = (u, K) => Math.round((K.shield[0] + u.def * K.shield[1]) * K.pw);
const round = (L, t) => L.filter(x => dist(x, t) <= 1);
const CAST = {
  taunt: { ok: (s, u, t, L) => L.some(x => dist(u, x) <= 2), run: (s, u, t, L, K) => { u.sh += wall(u, K); L.filter(x => dist(u, x) <= 2).forEach(x => { x.buffs.taunted = s.t + 3; x.tauntBy = u.id; }); } },
  guard: { ok: (s, u, t, L) => !u.sh && L.some(x => dist(u, x) <= 3), run: (s, u, t, L, K) => { K.hit = alive(s, 'hero').filter(x => dist(x, u) <= 1); K.hit.forEach(x => { x.sh += wall(u, K); }); } },
  snipe: { run: (s, u, t, L, K) => hurt(s, u, best(L.filter(x => dist(u, x) <= u.range), x => x.hp), K.mult * K.pw, true) },
  plague: { run: (s, u, t, L, K) => round(L, t).forEach(x => { x.buffs.weak = s.t + 4; hurt(s, u, x, K.mult * K.pw); }) },
  spin: { ok: (s, u, t, L) => L.some(x => dist(u, x) <= 2), run: (s, u, t, L, K) => L.filter(x => dist(u, x) <= 2).forEach(x => hurt(s, u, x, K.mult * K.pw)) },
  stab: { run: (s, u, t, L, K) => hurt(s, u, t, K.mult * K.pw, true) },
  gale: { ok: (s, u, t) => dist(u, t) <= u.range && !has(s, u, 'fast'), run: (s, u, t, L, K) => { hurt(s, u, t, K.mult * K.pw); u.buffs.fast = s.t + 4; } },
  fire: { run: (s, u, t, L, K) => round(L, t).forEach(x => hurt(s, u, x, K.mult * K.pw)) },
  ice: { run: (s, u, t, L, K) => { hurt(s, u, t, K.mult * K.pw); t.buffs.frozen = s.t + (t.boss ? 1 : 2); } },
  heal: { ok: s => alive(s, 'hero').some(x => x.hp / x.max < 0.8), run: (s, u, t, L, K) => { const a = best(alive(s, 'hero'), x => x.hp / x.max); mend(s, a, Math.round(u.atk * K.mult * K.pw), u); if (a !== u && !mad(s, a)) a.br = Math.min(a.maxbr, a.br + 8); } },
  bless: { ok: (s, u, t) => dist(u, t) <= u.range && !has(s, u, 'bless'), run: (s, u, t, L, K) => alive(s, 'hero').forEach(a => { a.buffs.bless = s.t + 4; a.buffs.blessPw = K.pw; }) },
};
function mend(s, a, n, by) { n = Math.min(a.max - a.hp, n); a.hp += n; if (by) by.healed += n; s.ev.push({ k: 'heal', id: a.id, n }); }
function cast(s, u, t, K) {
  const L = foesOf(s, u), e = { k: 'cast', id: u.id, to: t.id, s: K.name, fx: K.id, slot: K.slot }, at = s.ev.push(e);
  u.sk = 3; u.cd = Math.max(u.cd, 0.3 / E.PACE);
  u.casts = (u.casts || 0) + 1; const pw = K.pw; if (perk(u, 'echo') && u.casts % 3 === 0) K.pw *= 1.5;
  CAST[K.id].run(s, u, t, L, K); K.pw = pw; if (perk(u, 'after')) u.after = true;
  e.hit = [...new Set(s.ev.slice(at).map(x => x.id))]; if (!e.hit.length) e.hit = K.id === 'bless' ? alive(s, 'hero').map(x => x.id) : K.id === 'guard' ? K.hit.map(x => x.id) : [u.id]; delete K.hit;
  gasp(s, u, K.cost);
}
// 배운 스킬을 지금 쓸 만한지. 숨이 비용만큼 남아 있어야 쓴다
function choose(s, u, t) {
  const L = foesOf(s, u); return u.skills.find(K => (CAST[K.id].ok ? CAST[K.id].ok(s, u, t, L) : dist(u, t) <= u.range) && u.br >= Math.min(K.cost, u.maxbr));
}
// 운명의 주사위가 정한 일
function fate(s, k) {
  const hs = alive(s, 'hero'), down = s.units.filter(u => u.side === 'hero' && u.hp <= 0), sigh = (u, p) => { if (!mad(s, u)) gasp(s, u, u.maxbr * p); }, e = { k: 'event', e: k }, at = s.ev.push(e);
  if (k === 'air') hs.forEach(u => { if (!mad(s, u)) u.br = Math.min(u.maxbr, u.br + u.maxbr * 0.4); });
  if (k === 'warm') {
    const t = down[0], busy = new Set(alive(s).map(x => x.c + ',' + x.r));
    if (t) { const q = [[t.c, t.r]], seen = new Set([t.c + ',' + t.r]); for (let i = 0; i < q.length; i++) { const [c, r] = q[i]; if (!busy.has(c + ',' + r)) { [t.c, t.r] = [c, r]; break; } for (const [x, y] of near(c, r)) if (!seen.has(x + ',' + y)) { seen.add(x + ',' + y); q.push([x, y]); } }
      Object.assign(t, { hp: 0, stun: 0, hidden: false, goal: null, buffs: {}, br: Math.max(t.br, t.maxbr * 0.4) }); mend(s, t, Math.round(t.max * 0.3)); }
    else { const u = best(hs, x => x.hp / x.max); mend(s, u, Math.round(u.max * 0.5)); }
  }
  if (k === 'lucky') { const t = best(alive(s, 'foe'), x => -x.hp); drop(s, t, Math.round(t.max * (t.boss ? 0.12 : 0.3))); }
  if (k === 'whisper') hs.forEach(u => { if (!u.sh) sigh(u, 0.45); });
  if (k === 'candle') s.dark = s.t + 10;
  if (k === 'face') hs.forEach(u => sigh(u, down.length ? 0.4 : 0.25));
  if (k === 'rock') { const t = best(hs, x => x.r); hs.filter(x => dist(x, t) <= 1).forEach(x => drop(s, x, Math.round(x.max * 0.25), null, false, 1)); }
  e.id = s.ev[at]?.id;
}
function tick(s) {
  if (s.over) return s;
  s.ev = []; s.t = +(s.t + DT).toFixed(2);
  if (s.event && s.t >= E.EVENT_AT) { const k = s.event; s.event = null; fate(s, k); }
  // 힐러 클래스 효과: 1초마다 모두의 체력이 차거나 닳는다. 닳아서 쓰러지지는 않는다
  if (s.regen && Math.round(s.t * 10) % 10 === 0) for (const u of alive(s, 'hero')) { const n = Math.round(u.max * Math.abs(s.regen)); if (s.regen > 0) { if (u.hp < u.max) mend(s, u, n); } else { const d = Math.min(u.hp - 1, n); if (d > 0) { u.hp -= d; s.ev.push({ k: 'dmg', id: u.id, by: null, n: d, block: 0, own: false }); } } }
  for (const u of s.units) {
    if (u.hp <= 0) continue;
    const m = mad(s, u);
    if (u.side === 'hero' && !m) {
      if (u.stun) { u.stun = 0; u.hidden = false; u.goal = null; u.br = u.maxbr * AIR.wake; s.ev.push({ k: 'calm', id: u.id }); }
      u.br = Math.min(u.maxbr, u.br + u.air * DT);
    }
    if (has(s, u, 'frozen')) continue;
    u.cd -= DT; u.sk -= DT; u.step -= DT;
    if (u.step > 0 || m && !E.CHOKE[u.choke].act) continue;
    const t = pick(s, u); if (!t) continue; u.goal = t.id;
    if (u.side === 'hero' && !m && u.sk <= 0 && u.br > 0) { const K = choose(s, u, t); if (K) { cast(s, u, t, K); continue; } }
    if (dist(u, t) > u.range) { const p = path(s, u, t); if (p) { [u.c, u.r] = p; u.step = u.kind === 'bat' ? 0.7 : STEP; } continue; }
    if (u.boss && u.sk <= 0) {
      u.sk = 6; u.cd = E.PACE / u.rate; const L = alive(s, 'hero').filter(x => dist(x, t) <= 1); s.ev.push({ k: 'cast', id: u.id, to: t.id, s: u.kind === 'dragon' ? '불길' : '내려치기', fx: 'fire', hit: L.map(x => x.id) }); L.forEach(x => hurt(s, u, x, 1.8)); continue;
    }
    // 40초부터는 모두 점점 빨라져 싸움이 늘어지지 않는다
    if (u.cd <= 0) { u.cd = Math.max(u.cd, -DT) + 1 / (u.rate * haste(s, u) * (s.t > 40 ? 1 + (s.t - 40) / 10 : 1)); u.hits++; s.ev.push({ k: 'hit', id: u.id, to: t.id }); hurt(s, u, t, (m ? E.CHOKE[u.choke].mult || 1 : 1) * (u.hits === 1 && perk(u, 'first') ? 5 : 1) * (u.after ? 2 : 1) / E.PACE, false, 1 / E.PACE); u.after = false; }
  }
  const h = alive(s, 'hero').length, f = alive(s, 'foe').length;
  if (!h || !f || s.t >= LIMIT) s.over = { win: !f && h > 0 };
  return s;
}
function run(b) { const s = start(b); while (!s.over) tick(s); return s; }
root.Arena = { DT, LIMIT, CAST, soak, haste, calm, winded, dist, start, tick, run, alive };
})(typeof window === 'undefined' ? globalThis : window);
