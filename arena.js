// 자동 전투. engine.js가 차린 전투(g.battle)를 받아 0.1초씩 진행한다. 무작위가 없어서 같은 배치는 늘 같은 결과가 나온다.
(function (root) {
const E = root.Engine, W = E.COLS, H = E.ROWS, DT = 0.1;
const AIR = E.AIR, STEP = 0.4, LIMIT = 60;   // 한 칸 걷는 시간, 제한 시간
const cube = (c, r) => [c - (r - (r & 1)) / 2, r];
function dist(a, b) { const [q, r] = cube(a.c, a.r), [s, t] = cube(b.c, b.r), x = q - s, y = r - t; return (Math.abs(x) + Math.abs(y) + Math.abs(x + y)) / 2; }
const near = (c, r) => (r & 1 ? [[1, 0], [-1, 0], [0, -1], [1, -1], [0, 1], [1, 1]] : [[1, 0], [-1, 0], [-1, -1], [0, -1], [-1, 1], [0, 1]]).map(([x, y]) => [c + x, r + y]).filter(([x, y]) => x >= 0 && x < W && y >= 0 && y < H);
function start(b) {
  const s = { t: 0, units: [], ev: [], over: null, event: b.event?.k || null }, m = E.mods(b.heroes.map(h => h.job));
  s.regen = m.regen; s.kin = { bolt: m.bolt, ember: m.ember, barrier: m.barrier, leech: m.leech, rage: m.rage, halt: m.halt }; s.fury = 0;   // 특수 클래스 효과
  const add = o => s.units.push({ cd: 0.4, sk: 1, step: 0, stun: 0, sh: 0, buffs: {}, hits: 0, struck: 0, kills: 0, dealt: 0, healed: 0, chokes: 0, oops: 0, i: s.units.length, ...o });
  for (const h of b.heroes) add({ id: h.id, side: 'hero', kind: h.job, name: h.name, c: h.c, r: h.r, hp: Math.max(1, Math.round(h.hp * m.start)), max: h.max, atk: h.atk * m.atk, def: h.def + m.def, rate: h.spd * E.PACE * m.rate * (h.pk?.includes('quick') ? 1.18 : 1), range: h.rng ?? E.rangeOf(h.job), br: h.br, maxbr: h.mp, air: AIR.back * m.air, leak: m.leak, taken: m.taken, low: m.low, cpw: m.pw, sh: (h.sh || 0) + (h.pk?.includes('hide') ? Math.round(h.max * 0.18) : 0), pk: h.pk || [], choke: E.HEROES[h.job].choke, inn: E.HEROES[h.job].inn,
    skills: ['A'].filter(k => h.sk[k]).map(k => { const S = E.skillOf(h.job, k); return { slot: k, id: S.id, name: S.name, cost: Math.round(S.cost * m.cost * (h.pk?.includes('thrift') ? 9 : 10)) / 10, mult: S.mult || 1, shield: S.shield, pw: m.pw * (h.pk?.includes('keen') ? 1.12 : 1) }; }) });
  for (const f of b.foes) add({ ...f, side: 'foe', rate: f.spd * E.PACE, range: f.kind === 'dragon' ? 3 : 1, sk: 5, buffs: b.hold ? { frozen: b.hold } : {} });
  return s;
}
const alive = (s, side) => s.units.filter(u => u.hp > 0 && (!side || u.side === side));
const foesOf = (s, u) => { const L = alive(s, u.side === 'hero' ? 'foe' : 'hero'), seen = L.filter(x => !x.hidden && !has(s, x, 'veil')); return seen; };
const has = (s, u, k) => (u.buffs[k] || 0) > s.t;
const best = (L, f) => L.reduce((m, x) => { const v = f(x); return !m || v < m.v || v === m.v && x.i < m.x.i ? { x, v } : m; }, null)?.x;
const perk = (u, k) => !!u.pk?.includes(k);
// 특성이 주는 피해 배수
const fervor = (s, u, t) => (perk(u, 'exec') && t.side !== u.side && t.hp <= t.max * 0.4 ? 1.3 : 1) * (perk(u, 'edge') && winded(s, u) ? 1.35 : 1) * (perk(u, 'venge') ? 1 + 0.25 * s.units.filter(x => x.side === 'hero' && x.hp <= 0).length : 1);
// 가쁜 숨: 숨이 얼마 남지 않아 느려진 상태
const winded = (s, u) => u.side === 'hero' && !mad(s, u) && u.br < u.maxbr * AIR.low;
// 지금 공격 속도에 곱하는 값
const haste = (s, u) => (winded(s, u) && !perk(u, 'edge') ? AIR.slow : 1) * (has(s, u, 'fast') ? 1.6 : 1) * pace(s, u) * (inn(s, u).rate?.(s, u) || 1) * (u.side === 'hero' && aura(s, 'sky') ? 1.15 : 1) * (perk(u, 'flurry') ? 1 + Math.min(0.3, 0.02 * u.hits) : 1) * (perk(u, 'frenzy') ? 1 + 0.2 * s.units.filter(x => x.side === 'foe' && x.hp <= 0).length : 1);
const soak = def => 60 / (60 + def);   // 방어로 줄고 남는 피해의 비율. 방어 20이면 75%, 60이면 50%
const pace = (s, u) => has(s, u, 'slow') ? 1 - u.buffs.slowPw : 1;   // 느려진 정도
// 지금 방어. 영구히 깎인 방어(torn), 잠깐 오른 방어(bulk), 잠깐 깎인 방어(sunder), 감전 표식까지 더한 값
const armor = (s, t) => mad(s, t) && t.choke === 'open' ? 0 : Math.max(0, t.def - (t.torn || 0) + (t.side === 'hero' && aura(s, 'sun') ? 12 : 0) + (has(s, t, 'bulk') ? t.buffs.bulkPw : 0)) * (has(s, t, 'sunder') ? 1 - t.buffs.sunderPw : 1) * (has(s, t, 'charm') ? 0.5 : 1) * (1 - 0.08 * (t.zap || 0));
const stuck = (s, u) => has(s, u, 'frozen') || has(s, u, 'stun') || has(s, u, 'charm');
const inn = (s, u) => u.side === 'hero' && !mad(s, u) && INNATE[u.inn] || {};   // 질식한 동안은 고유 능력도 멈춘다
const aura = (s, k) => alive(s, 'hero').some(x => inn(s, x)[k]);   // 서 있는 동안 모두에게 걸리는 고유 능력
const mad = (s, u) => u.side === 'hero' && u.stun > s.t;
const calm = (s, u) => u.side === 'hero' && !mad(s, u) && u.br >= u.maxbr * E.CALM.at;
// 피해 = 공격 × 배수 × 60 ÷ (60 + 상대 방어). pierce면 방어를 무시한다. 방어막이 먼저 깎이고 남은 만큼 체력이 준다
function hurt(s, u, t, mult, pierce, air = 1) {
  if (t.hp <= 0) return 0;
  const I = inn(s, u), own = u.side === t.side, keep = pierce === true ? 1 : 1 - Math.min(1, (pierce || 0) + (I.pierce?.(s, u) || 0));   // keep: 방어를 얼마나 남기고 계산하나
  let n = Math.max(1, Math.round(u.atk * mult * fervor(s, u, t) * (has(s, u, 'bless') ? 1 + 0.3 * u.buffs.blessPw : 1) * (has(s, u, 'weak') ? 0.6 : 1) * (has(s, u, 'sap') ? 0.85 : 1) * (u.side === 'foe' && s.dark > s.t ? 1.2 : 1) * (pierce === true ? 1 : soak(armor(s, t) * keep)) * (I.amp?.(s, u, t) || 1) * (u.side === 'hero' && s.fury ? 1 + s.fury * s.kin.rage : 1) * (own ? 1 : shield(s, u, t)) * (t.taken || 1) * (u.low && t.side !== u.side && t.hp <= t.max / 2 ? u.low : 1) * (calm(s, u) ? 1 + E.CALM.hit : 1) * (calm(s, t) ? 1 - E.CALM.guard : 1)));
  if (!own && t.side === 'hero') n = share(s, u, t, n);
  const d = drop(s, t, n, u.id, own);
  if (own) u.oops += d; else { u.dealt += d; if (t.hp <= 0) u.kills++; const sip = u.side !== 'hero' ? 0 : (perk(u, 'blood') ? 0.15 : 0) + s.kin.leech + (has(s, u, 'feast') ? 0.3 : 0); if (sip && u.hp > 0) u.hp = Math.min(u.max, u.hp + Math.round(d * sip)); }
  if (t.hp > 0 && !own) { t.struck++; if (t.side === 'hero') { inn(s, t).struck?.(s, t, u); if (has(s, t, 'thorn') && u.hp > 0) bite(s, t, u, t.atk * 0.4); } }
  if (t.hp > 0 && t.side === 'hero' && !mad(s, t)) gasp(s, t, air * AIR.leak * t.leak);     // 맞으면 숨이 샌다
  return d;
}
// 잠깐 줄거나 는 받는 피해: 보호, 사냥 표식, 홀린 불꽃
function shield(s, u, t) {
  return (has(s, t, 'ward') ? 1 - t.buffs.wardPw : 1) * (t.side === 'foe' && t.hp <= t.max * 0.4 && alive(s, 'hero').some(x => inn(s, x).mark) ? 1.2 : 1) * (u.side === 'foe' && dot(s, u, 'burn') && alive(s, 'hero').some(x => inn(s, x).lure) ? 0.8 : 1);
}
// 전열의 맹세: 가까운 아군이 받을 피해의 일부를 대신 받는다
function share(s, u, t, n) {
  const V = alive(s, 'hero').find(x => x !== t && inn(s, x).share && dist(x, t) <= 2); if (!V) return n;
  const part = Math.round(n * 0.25); if (!part) return n;
  V.stored = (V.stored || 0) + part; u.dealt += drop(s, V, part, u.id, false);
  if (V.hp > 0 && V.stored >= V.max * 0.2) { V.stored = 0; say(s, V, '성화 폭발', 'sunwall', () => { const L = inside(s, V, 2); L.forEach(x => hurt(s, V, x, 1)); taunt(s, V, L, 3); mend(s, V, Math.round(V.max * 0.08), V); }); }
  return n - part;
}
// 방어와 상관없는 피해: 출혈, 독, 화상, 반사
function bite(s, u, t, n, own = u.side === t.side) { if (t.hp <= 0) return; const d = drop(s, t, Math.max(1, Math.round(n * (own ? 1 : shield(s, u, t)))), u.id, own, own ? 1 : 0); if (own) u.oops += d; else { u.dealt += d; if (t.hp <= 0) u.kills++; } }
function drop(s, t, n, by, own, min = 0) {
  if (t.hp <= 0 || has(s, t, 'safe')) return 0;
  const block = Math.min(t.sh, n), d = Math.min(t.hp - min, n - block); t.sh -= block; t.hp -= d;
  s.ev.push({ k: 'dmg', id: t.id, by, n: d, block, own });
  if (t.hp <= 0 && perk(t, 'last') && !t.held) { t.held = true; mend(s, t, Math.round(t.max * 0.2)); }
  if (t.hp <= 0 && inn(s, t).sun && !t.rose) { t.rose = true; say(s, t, '불꽃 날개', 'solaris', () => { mend(s, t, Math.round(t.max * 0.4), t, true); alive(s, 'hero').forEach(x => { x.buffs.safe = s.t + 2; }); }); }
  if (t.hp <= 0 && t.side === 'hero' && !t.owed) { const o = s.units.find(x => x.side === 'hero' && (x === t || x.hp > 0) && inn(s, x).samsara); if (o) { t.owed = true; t.hp = 1; say(s, o, E.INNATE.samsara.name, 'soulreap', () => { t.buffs.safe = s.t + 1.5; t.buffs.fast = t.buffs.feast = s.t + 4; }, t); } }
  if (t.hp <= 0 && t.side === 'hero') { const o = alive(s, 'hero').find(x => inn(s, x).revive && !x.spent); if (o) { o.spent = true; say(s, o, E.INNATE.revive.name, 'grace', () => { t.buffs.safe = s.t + 1.5; mend(s, t, Math.round(t.max * 0.4), o, true); }, t); } }
  if (t.hp <= 0) { s.ev.push({ k: 'down', id: t.id }); if (t.side === 'foe') { if (s.kin.rage) s.fury = Math.min(5, s.fury + 1); for (const x of alive(s, 'hero')) inn(s, x).fell?.(s, x, t); const u = s.units.find(x => x.id === by); if (u?.hp > 0) inn(s, u).kill?.(s, u, t); } }
  return d;
}
function gasp(s, u, n) { if (has(s, u, 'grace')) n = Math.max(0, Math.min(n, u.br - 1)); u.br = Math.max(0, u.br - n); if (!u.br && !mad(s, u)) choke(s, u); }
function choke(s, u) {
  const C = E.CHOKE[u.choke], mates = alive(s, 'hero').filter(x => x !== u); u.stun = s.t + (C.sec || AIR.sec) * (perk(u, 'wake') ? 0.5 : 1); u.chokes++; u.goal = null; s.ev.push({ k: 'choke', id: u.id, s: C.name });
  if (u.choke === 'swing') mates.filter(x => dist(x, u) <= 1).forEach(x => hurt(s, u, x, 1.8));
  if (u.choke === 'open') { u.sh = 0; alive(s, 'foe').forEach(x => { if (x.tauntBy === u.id) x.buffs.taunted = 0; }); }
  if (u.choke === 'ebb') { const t = best(mates, x => x.hp / x.max); if (t) u.oops += drop(s, t, Math.round(u.atk * 2), u.id, true, 1); }
  if (u.choke === 'seen') alive(s, 'foe').forEach(x => { x.tauntBy = u.id; x.buffs.taunted = u.stun; });
  if (u.choke === 'drain') mates.forEach(x => { if (!mad(s, x)) x.br = Math.max(Math.min(x.br, 1), x.br - x.maxbr * 0.2); });
  if (u.choke === 'hide') u.hidden = true;
  if (u.choke === 'burst') alive(s).filter(x => x !== u && dist(x, u) <= 2).forEach(x => hurt(s, u, x, 2.4));
  if (u.choke === 'dud') { u.oops += drop(s, u, Math.round(u.max * 0.15), u.id, true, 1); alive(s).filter(x => x !== u && dist(x, u) <= 1).forEach(x => hurt(s, u, x, 1.6)); }
  if (u.choke === 'dose') mates.forEach(x => slow(s, x, 4, 0.4));
  if (u.choke === 'chill') mates.filter(x => dist(x, u) <= 1).forEach(x => hold(s, x, 'frozen', 2));
  if (u.choke === 'fall') mates.forEach(x => sunder(s, x, u.stun - s.t, 0.5));
  if (u.choke === 'surge') closest(mates, u, 2).forEach(x => hurt(s, u, x, 1.5));
  if (u.choke === 'reap') { const got = mates.reduce((a, x) => a + drop(s, x, Math.round(x.max * 0.08), u.id, true, 1), 0); u.oops += got; mend(s, u, Math.round(got / 2)); }
  if (u.choke === 'eclipse') alive(s, 'hero').forEach(x => { x.sh = 0; u.oops += drop(s, x, Math.round(x.max * 0.1), u.id, true, 1); });
  if (u.choke === 'rampage') alive(s).filter(x => x !== u).forEach(x => hurt(s, u, x, 1.2));
  if (u.choke === 'rewind') { mates.forEach(x => { x.sk = Math.max(x.sk, 5); }); alive(s, 'foe').forEach(x => { x.buffs.fast = s.t + 4; }); }
  if (u.choke === 'blind') mates.forEach(x => { x.buffs.weak = s.t + 5; });
  if (u.choke === 'toll') { const got = mates.reduce((a, x) => a + drop(s, x, Math.round(x.max * 0.12), u.id, true, 1), 0), t = best(alive(s, 'foe'), x => x.hp / x.max); u.oops += got; if (t) mend(s, t, got); }
  if (u.choke === 'hush') s.hush = s.t + 4;
  if (u.choke === 'venom') mates.filter(x => dist(x, u) <= 2).forEach(x => afflict(s, u, x, 'poison', 0.35, 4));
  if (u.choke === 'spell') alive(s, 'foe').forEach(x => { x.buffs.bless = s.t + 4; x.buffs.blessPw = 1; });
  if (u.choke === 'quake') mates.filter(x => dist(x, u) <= 2).forEach(x => hold(s, x, 'stun', 1.5));
  if (u.choke === 'beguile') { const t = best(mates.filter(x => !mad(s, x)), x => -x.atk); if (t) { t.buffs.confuse = u.stun; t.goal = null; } }
  if (u.choke === 'pray') { u.hp = Math.max(1, u.hp - Math.round(u.max * 0.2)); const t = best(mates.filter(x => !mad(s, x)), x => x.br / x.maxbr); if (t) t.br = Math.min(t.maxbr, t.br + t.maxbr * 0.3); }
}
// 상태 효과. 보스에게는 기절, 빙결, 매혹, 혼란이 절반만 이어진다
const inside = (s, u, n, side = 'foe') => alive(s, side).filter(x => !x.hidden && dist(x, u) <= n);
const closest = (L, u, n) => [...L].sort((a, b) => dist(a, u) - dist(b, u) || a.i - b.i).slice(0, n);
const hold = (s, t, k, sec) => { if (t.hp > 0) t.buffs[k] = Math.max(t.buffs[k] || 0, s.t + (t.boss ? sec / 2 : sec)); };
const timed = (k, pw) => (s, t, sec, v) => { if (t.hp <= 0) return; t.buffs[pw] = has(s, t, k) ? Math.max(t.buffs[pw], v) : v; t.buffs[k] = Math.max(t.buffs[k] || 0, s.t + sec); };
const slow = timed('slow', 'slowPw'), sunder = timed('sunder', 'sunderPw'), ward = timed('ward', 'wardPw');
const taunt = (s, u, L, sec) => L.forEach(x => { x.buffs.taunted = s.t + sec; x.tauntBy = u.id; });
// 1초마다 아픈 상태. kind: bleed 출혈, poison 독, burn 화상, soul 침식. 다시 걸면 시간이 늘고 max까지 겹친다
function afflict(s, u, t, kind, rate, sec, max = 1, n = 1) { if (t.hp <= 0) return; t.dots ||= []; let d = t.dots.find(x => x.kind === kind && x.by === u.id); if (!d || d.until < s.t) { t.dots = t.dots.filter(x => x !== d); t.dots.push(d = { kind, by: u.id, st: 0 }); } d.st = Math.min(max, d.st + n); d.n = u.atk * rate; d.until = s.t + sec; }
const dot = (s, t, kind) => (t.dots || []).reduce((n, d) => n + (d.kind === kind && d.until >= s.t ? d.st : 0), 0);
const clean = t => { t.dots = []; for (const k of ['slow', 'sunder', 'stun', 'confuse', 'frozen']) delete t.buffs[k]; };
const free = (s, u) => { const busy = new Set(alive(s).filter(x => x !== u).map(x => x.c + ',' + x.r)); return ([c, r]) => !busy.has(c + ',' + r); };
// t 옆의 빈칸 가운데 f가 가장 작은 칸으로 u를 옮긴다
function shift(s, u, t, f) { if (dist(u, t) <= 1 && u !== t && !f) return; const L = near(t.c, t.r).filter(free(s, u)).map(([c, r], i) => ({ c, r, i })), p = best(L, f || (x => dist(x, u))); if (p) { u.c = p.c; u.r = p.r; u.step = 0.3; } }
const push = (s, u, t) => { if (t.hp > 0 && !t.boss) { const L = near(t.c, t.r).filter(free(s, t)).map(([c, r], i) => ({ c, r, i })).filter(x => dist(x, u) > dist(t, u)), p = best(L, x => x.r); if (p) { t.c = p.c; t.r = p.r; t.step = 0.3; } } };
// u에서 t로 그은 곧은 줄에 걸리는 적
function line(u, t, L, reach) {
  const P = x => [x.c + (x.r & 1) / 2, x.r * 0.866], [a, b] = P(u), [c, d] = P(t), n = Math.hypot(c - a, d - b) || 1, x = (c - a) / n, y = (d - b) / n;
  return L.filter(f => { const [p, q] = P(f), on = (p - a) * x + (q - b) * y, off = Math.abs((p - a) * y - (q - b) * x); return f === t || on > 0 && on <= reach + 0.1 && off <= 0.55; });
}
// 고유 능력이 터질 때 화면에 스킬처럼 보여 준다
function say(s, u, name, fx, run, t = u) { const e = { k: 'cast', id: u.id, to: t.id, s: name, fx, slot: 'P', hit: [] }, at = s.ev.push(e); run(); e.hit = [...new Set(s.ev.slice(at).filter(x => x.k === 'dmg' || x.k === 'heal').map(x => x.id))]; }
const crit = (s, u, t, mult, air) => { hurt(s, u, t, mult, false, air); if (t.hp > 0) t.torn = Math.min(t.def, (t.torn || 0) + 3); };
function zap(s, u, t) { if (t.hp <= 0) return; t.zap = (t.zap || 0) + 1; if (t.zap >= 3) { t.zap = 0; say(s, u, '벼락', 'storm', () => hurt(s, u, t, 1), t); } }
// 고유 능력. start 싸움 시작, rate 공격 속도 배수, amp 피해 배수, pierce 무시하는 방어의 비율, blow 일반 공격 한 번의 배수, hit 일반 공격 뒤, struck 맞은 뒤, kill 쓰러뜨린 뒤, fell 적이 쓰러졌을 때, sec 1초마다
const INNATE = {
  oath: { rate: (s, u) => u.hp <= u.max / 2 ? 1.35 : 1, pierce: (s, u) => u.hp <= u.max / 2 ? 0.5 : 0 },
  riposte: { start: (s, u) => inside(s, u, 1, 'hero').forEach(x => ward(s, x, 4, 0.25)), struck: (s, u, t) => { if (u.struck % 8 === 0 && dist(u, t) <= 2) say(s, u, '방패 반격', 'bulwark', () => { hurt(s, u, t, 1.4); push(s, u, t); }); } },
  muzzle: { amp: (s, u, t) => has(s, t, 'weak') ? 1.3 : 1 },
  censer: { sec: (s, u, n) => { if (n % 4 === 0) alive(s, 'hero').forEach(x => { clean(x); if (!mad(s, x)) x.br = Math.min(x.maxbr, x.br + 3); }); } },
  spare: { big: u => u.casts % 3 === 0 ? 2 : 1 },
  parry: { dodge: (s, u, t) => { u.slips = (u.slips || 0) + 1; if (u.slips % 3 && !has(s, u, 'evade')) return false; u.buffs.fast = Math.max(u.buffs.fast || 0, s.t + 1); if (dist(u, t) <= 2) hurt(s, u, t, 0.8); return true; } },
  scent: { kill: (s, u, t) => { if (dot(s, t, 'bleed')) { u.br = Math.min(u.maxbr, u.br + 10); u.buffs.veil = s.t + 2; } } },
  aim: { blow: (s, u) => u.hits % 4 === 0 ? 2.5 : 1, through: u => u.hits % 4 === 0 ? 0.5 : 0 },
  rime: { hit: (s, u, t) => slow(s, t, 2, 0.25) },
  hymn: { after: (s, u) => { const L = alive(s, 'hero'); if (L.some(x => x.sh > 0)) L.forEach(x => { if (x.hp < x.max) mend(s, x, Math.round(u.atk * 0.12), u); }); } },
  martyr: { share: true },
  boil: { amp: (s, u) => 1 + 0.7 * (1 - u.hp / u.max), hit: (s, u, t, d) => { if (d) mend(s, u, Math.round(d * 0.12), u); }, kill: (s, u) => { u.br = Math.min(u.maxbr, u.br + 10); u.sk = 0; } },
  chain: { hit: (s, u, t) => { closest(alive(s, 'foe').filter(x => x !== t && dist(x, t) <= 2), t, 2).forEach(x => hurt(s, u, x, 0.3 / E.PACE)); zap(s, u, t); } },
  harvest: { fell: (s, u, t) => { if (dot(s, t, 'soul')) { const L = inside(s, t, 2).filter(x => x !== t); if (L.length) say(s, u, '영혼 폭발', 'erode', () => L.forEach(x => hurt(s, u, x, 1)), t); } } },
  revive: { revive: true },
  heat: { rate: (s, u) => 1 + Math.min(0.5, 0.02 * (u.heat || 0)), hit: (s, u) => blaze(s, u), struck: (s, u) => blaze(s, u) },
  charge: { start: (s, u) => { const t = best(alive(s, 'foe'), x => dist(u, x)); if (!t) return; say(s, u, '서리 돌격', 'frostwall', () => { shift(s, u, t); u.sh += Math.round(u.max * 0.12); u.goal = t.id; hurt(s, u, t, 1.2); push(s, u, t); }); } },
  toxin: { amp: (s, u, t) => 1 + 0.05 * dot(s, t, 'poison'), hit: (s, u, t) => afflict(s, u, t, 'poison', 0.06, 4, 8) },
  brand: { cast: (s, u) => { if (u.casts % 3 === 0) alive(s, 'foe').forEach(x => sunder(s, x, 6, 0.4)); } },
  rhythm: { air: 1.25 },
  anvil: { struck: (s, u) => { if (u.struck % 8 === 0) say(s, u, '모루', 'smash', () => { u.sh += Math.round(u.def * 2); inside(s, u, 1).forEach(x => { hurt(s, u, x, 0.8); hold(s, x, 'stun', 1); }); }); } },
  keen: { blow: (s, u) => u.hits % 3 === 0 ? 2.2 : 1, hit: (s, u, t) => { if (u.hits % 3 === 0 && t.hp > 0) t.torn = Math.min(t.def, (t.torn || 0) + 3); } },
  static: { blow: (s, u, t) => { u.volt = u.last === t.id ? Math.min(12, (u.volt || 0) + 1) : 0; u.last = t.id; return 1 + 0.05 * u.volt; } },
  hunt: { mark: true },
  lure: { lure: true },
  sun: { sun: true, sec: s => alive(s, 'hero').forEach(x => { if (x.hp < x.max) mend(s, x, Math.round(x.max * 0.006)); }) },
  doom: { amp: (s, u) => 1 + 0.8 * woe(s), rate: (s, u) => 1 + 0.5 * woe(s), hit: (s, u, t) => alive(s, 'foe').filter(x => x !== t).forEach(x => hurt(s, u, x, 0.25 / E.PACE)) },
  orbit: { sec: (s, u, n) => { if (n % 6 === 0) { say(s, u, E.INNATE.orbit.name, 'meteor', () => {}); alive(s, 'foe').forEach(x => hold(s, x, 'frozen', 1)); alive(s, 'hero').forEach(x => { if (!mad(s, x)) x.br = Math.min(x.maxbr, x.br + 5); }); } } },
  heaven: { sky: true, hit: (s, u, t) => lunar(s, u, t, 0.35 / E.PACE) },
  samsara: { samsara: true },
};
const woe = s => s.units.length ? s.units.reduce((n, x) => n + 1 - x.hp / x.max, 0) / s.units.length : 0;   // 모두가 잃은 체력의 비율. 쓰러진 사람까지 센다
// 방어와 방어막을 모두 무시하는 피해
function lunar(s, u, t, mult) { const sh = t.sh; t.sh = 0; const d = hurt(s, u, t, mult, true); t.sh = sh; return d; }
function blaze(s, u) { u.heat = (u.heat || 0) + 1; if (u.heat % 25 === 0) say(s, u, '열광', 'inferno', () => inside(s, u, 2).forEach(x => hurt(s, u, x, 0.9))); }
// 일반 공격을 피하나
const dodge = (s, t, u) => t.side === 'hero' && !mad(s, t) && u.side !== t.side && !!(INNATE[t.inn]?.dodge ? INNATE[t.inn].dodge(s, t, u) : has(s, t, 'evade'));
// 누구를 노릴까. 도발 > 성향 > 가장 가까운 상대. 한번 정하면 쓰러지거나 닿지 않을 때까지 유지한다
function pick(s, u) {
  if (mad(s, u) && u.choke === 'fury') return best(alive(s).filter(x => x !== u && !x.hidden), x => dist(u, x) * 10 + (x.side === u.side ? 0 : 1));
  if (mad(s, u) && u.choke === 'astray') return best(alive(s, 'hero').filter(x => x !== u && dist(u, x) <= u.range), x => x.hp / x.max);
  if (has(s, u, 'confuse')) { const m = best(alive(s, u.side).filter(x => x !== u && !x.hidden), x => dist(u, x)); if (m) return m; }   // 홀리면 자기편을 때린다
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
const reach = (s, u, t) => dist(u, t) <= u.range, crowd = (s, u, L) => best(L.filter(x => dist(u, x) <= u.range), x => -round(L, x).length), hurtest = s => best(alive(s, 'hero'), x => x.hp / x.max), sore = s => alive(s, 'hero').some(x => x.hp / x.max < 0.8);
// 이름이 정해진 영웅들의 스킬
Object.assign(CAST, {
  hold: { ok: (s, u, t, L) => L.some(x => dist(u, x) <= 2), run: (s, u, t, L, K) => { u.sh += wall(u, K); taunt(s, u, L.filter(x => dist(u, x) <= 2), 4); ward(s, u, 4, u.hp <= u.max * 0.3 ? 0.65 : 0.35); } },
  gash: { run: (s, u, t, L, K) => { const open = dot(s, t, 'bleed'); hurt(s, u, t, K.mult * K.pw); if (open) hurt(s, u, t, K.pw, true); afflict(s, u, t, 'bleed', 0.35 * K.pw, 5); } },
  fuse: { run: (s, u, t, L, K) => { const c = crowd(s, u, L), R = round(L, c), n = u.casts % 3; if (n === 2) R.forEach(x => slow(s, x, 4, 0.4)); else R.forEach(x => { hurt(s, u, x, K.mult * K.pw * (n ? 1 : 2)); if (n) afflict(s, u, x, 'burn', 0.25 * K.pw, 3); else hold(s, x, 'stun', 1); }); K.hit = R; K.say = ['대폭발', null, '불발'][n]; } },
  tonic: { ok: sore, run: (s, u, t, L, K) => { const a = hurtest(s); mend(s, a, Math.round(u.atk * K.mult * K.pw), u); slow(s, a, 3, 0.2); } },
  hook: { ok: (s, u, t, L) => L.length > 0, run: (s, u, t, L, K) => { const x = best(L, f => -dist(u, f)); hurt(s, u, x, K.mult * K.pw); if (x.hp > 0) { if (!x.boss) { shift(s, x, u); x.goal = null; } hold(s, x, 'stun', 1.5); } } },
  lance: { run: (s, u, t, L, K) => line(u, t, L, 3).forEach(x => hurt(s, u, x, K.mult * K.pw)) },
  bulwark: { ok: (s, u, t, L) => L.some(x => dist(u, x) <= 2), run: (s, u, t, L, K) => { u.sh += wall(u, K); taunt(s, u, L.filter(x => dist(u, x) <= 2), 3); inside(s, u, 1, 'hero').forEach(x => ward(s, x, 4, 0.25)); } },
  curse: { ok: (s, u, t, L) => reach(s, u, t), run: (s, u, t, L, K) => { const x = best(L, f => -f.atk); hurt(s, u, x, K.mult * K.pw); x.buffs.weak = s.t + 5; } },
  stim: { ok: sore, run: (s, u, t, L, K) => { const a = hurtest(s); mend(s, a, Math.round(u.atk * K.mult * K.pw), u); a.buffs.fast = s.t + 4; } },
  bomb: { run: (s, u, t, L, K) => round(L, crowd(s, u, L)).forEach(x => { hurt(s, u, x, K.mult * K.pw); afflict(s, u, x, 'burn', 0.25 * K.pw, 4); }) },
  lunge: { run: (s, u, t, L, K) => { hurt(s, u, t, K.mult * K.pw, true); u.buffs.evade = s.t + 2; } },
  leap: { ok: (s, u, t, L) => L.length > 0, run: (s, u, t, L, K) => { const x = best(L, f => f.hp / f.max); shift(s, u, x); u.goal = x.id; for (let i = 0; i < 3; i++) { afflict(s, u, x, 'bleed', 0.12 * K.pw, 5, 5); hurt(s, u, x, K.mult / 3 * K.pw); } } },
  piercer: { run: (s, u, t, L, K) => line(u, t, L, 9).forEach(x => hurt(s, u, x, K.mult * K.pw, true)) },
  rimefield: { run: (s, u, t, L, K) => round(L, t).forEach(x => { hurt(s, u, x, K.mult * K.pw); hold(s, x, 'frozen', 1.5); }) },
  aegis: { ok: (s, u, t, L) => alive(s, 'hero').some(x => !x.sh && L.some(f => dist(x, f) <= 2)), run: (s, u, t, L, K) => { K.hit = alive(s, 'hero').sort((a, b) => a.r - b.r || a.i - b.i).slice(0, 2); K.hit.forEach(x => { x.sh += wall(u, K); x.buffs.bulk = s.t + 5; x.buffs.bulkPw = 15; }); } },
  sunwall: { ok: (s, u, t, L) => L.some(x => dist(u, x) <= 2), run: (s, u, t, L, K) => { u.sh += wall(u, K); const R = L.filter(x => dist(u, x) <= 2); R.forEach(x => hurt(s, u, x, K.mult * K.pw)); taunt(s, u, R, 3); } },
  reave: { ok: (s, u, t, L) => L.some(x => dist(u, x) <= 2), run: (s, u, t, L, K) => { const d = L.filter(x => dist(u, x) <= 2).reduce((n, x) => n + hurt(s, u, x, K.mult * K.pw), 0); mend(s, u, Math.round(d * 0.2), u); } },
  storm: { run: (s, u, t, L, K) => { hurt(s, u, t, K.mult * K.pw); const R = closest(L.filter(x => x !== t && dist(x, t) <= 3), t, 2); R.forEach(x => hurt(s, u, x, 0.8 * K.pw)); [t, ...R].forEach(x => zap(s, u, x)); } },
  erode: { ok: (s, u, t, L) => reach(s, u, t) && !dot(s, t, 'soul'), run: (s, u, t, L, K) => { L.forEach(x => { afflict(s, u, x, 'soul', K.mult / 6 * K.pw, 6); x.buffs.sap = s.t + 6; }); K.hit = L; } },
  grace: { ok: s => alive(s, 'hero').some(x => x.hp / x.max < 0.8 || !mad(s, x) && x.br < x.maxbr * 0.25), run: (s, u, t, L, K) => { K.hit = alive(s, 'hero'); K.hit.forEach(x => { clean(x); x.buffs.grace = s.t + 5; x.buffs.gracePw = u.atk * K.mult * K.pw / 5; x.buffs.graceBy = u.id; }); } },
  inferno: { run: (s, u, t, L, K) => round(L, t).forEach(x => { hurt(s, u, x, K.mult * K.pw); afflict(s, u, x, 'burn', 0.25 * K.pw, 4); }) },
  frostwall: { ok: (s, u, t, L) => !has(s, u, 'thorn') && L.some(x => dist(u, x) <= 2), run: (s, u, t, L, K) => { u.sh += wall(u, K); u.buffs.thorn = s.t + 5; L.filter(x => dist(u, x) <= 2).forEach(x => slow(s, x, 5, 0.35)); } },
  fang: { ok: (s, u, t, L) => L.length > 0, run: (s, u, t, L, K) => { const x = best(L, f => f.r * 10 + f.c); shift(s, u, x, p => p.r); u.goal = x.id; round(L, x).forEach(f => { hurt(s, u, f, K.mult * K.pw); afflict(s, u, f, 'poison', 0.06, 4, 8, 2); }); } },
  siphon: { run: (s, u, t, L, K) => { const d = closest(L, u, 4).reduce((n, x) => n + hurt(s, u, x, K.mult * K.pw), 0), a = best(alive(s, 'hero').filter(x => x !== u), x => x.hp / x.max); mend(s, u, Math.round(d * 0.35), u); if (a) mend(s, a, Math.round(d * 0.35), u); } },
  dance: { ok: (s, u, t) => reach(s, u, t), run: (s, u, t, L, K) => { K.hit = alive(s, 'hero'); K.hit.forEach(a => { a.buffs.bless = s.t + 5; a.buffs.blessPw = K.pw; }); const x = best(L, f => -f.atk); hold(s, x, 'charm', 2.5); K.hit = [...K.hit, x]; } },
  smash: { ok: (s, u, t, L) => L.some(x => dist(u, x) <= 2), run: (s, u, t, L, K) => { u.sh += wall(u, K); L.filter(x => dist(u, x) <= 2).forEach(x => { hurt(s, u, x, K.mult * K.pw); hold(s, x, 'stun', 1.5); }); } },
  iai: { run: (s, u, t, L, K) => line(u, t, L, 9).forEach(x => crit(s, u, x, K.mult * K.pw)) },
  rip: { run: (s, u, t, L, K) => { for (let i = 0; i < 4; i++) hurt(s, u, t, K.mult / 4 * K.pw); } },
  javelin: { run: (s, u, t, L, K) => line(u, t, L, 9).forEach(x => hurt(s, u, x, K.mult * K.pw)) },
  fandance: { run: (s, u, t, L, K) => { round(L, t).forEach(x => { hurt(s, u, x, K.mult * K.pw); afflict(s, u, x, 'burn', 0.25 * K.pw, 4); }); L.forEach(x => sunder(s, x, 5, 0.35)); if (t.hp > 0 && L.length > 1) { hold(s, t, 'confuse', 2.5); t.goal = null; } } },
  solaris: { ok: (s, u, t, L) => L.some(x => dist(u, x) <= 2), run: (s, u, t, L, K) => { K.hit = alive(s, 'hero'); K.hit.forEach(x => { x.sh += wall(u, K); }); const R = L.filter(x => dist(u, x) <= 2); R.forEach(x => hurt(s, u, x, K.mult * K.pw)); taunt(s, u, R, 3); } },
  ragnarok: { run: (s, u, t, L, K) => L.forEach(x => { hurt(s, u, x, K.mult * K.pw); afflict(s, u, x, 'burn', 0.25 * K.pw, 4); }) },
  meteor: { run: (s, u, t, L, K) => { L.forEach(x => hurt(s, u, x, K.mult * K.pw)); alive(s, 'hero').forEach(x => { if (x !== u) x.sk = Math.min(x.sk, 0); }); } },
  judgment: { run: (s, u, t, L, K) => { const x = best(L, f => -f.hp); lunar(s, u, x, K.mult * K.pw); closest(L.filter(f => f !== x), x, 3).forEach(f => hurt(s, u, f, K.mult / 2 * K.pw)); } },
  soulreap: { run: (s, u, t, L, K) => { let d = 0; L.forEach(x => { d += hurt(s, u, x, K.mult * K.pw); const n = drop(s, x, Math.round(x.max * (x.boss ? 0.025 : 0.05) * K.pw), u.id, false); u.dealt += n; d += n; if (n && x.hp <= 0) u.kills++; }); K.hit = [...L]; const A = alive(s, 'hero'); A.forEach(x => mend(s, x, Math.round(d * 0.4 / A.length), u)); } },
});
function mend(s, a, n, by, rise) { if (s.hush > s.t && a.side === 'hero' && !rise) return; n = Math.min(a.max - a.hp, n); a.hp += n; if (by) by.healed += n; s.ev.push({ k: 'heal', id: a.id, n }); }
function cast(s, u, t, K) {
  const L = foesOf(s, u), e = { k: 'cast', id: u.id, to: t.id, s: K.name, fx: K.id, slot: K.slot }, at = s.ev.push(e);
  u.sk = 3; u.cd = Math.max(u.cd, 0.3 / E.PACE);
  u.casts = (u.casts || 0) + 1; const pw = K.pw; if (perk(u, 'echo') && u.casts % 3 === 0) K.pw *= 1.5; K.pw *= INNATE[u.inn]?.big?.(u) || 1;
  CAST[K.id].run(s, u, t, L, K); inn(s, u).cast?.(s, u); K.pw = pw; if (K.say) e.s = K.say; delete K.say; if (perk(u, 'after')) u.after = true;
  e.hit = [...new Set([...s.ev.slice(at).filter(x => x.k !== 'cast').map(x => x.id), ...(K.hit || []).map(x => x.id)])]; if (!e.hit.length) e.hit = K.id === 'bless' ? alive(s, 'hero').map(x => x.id) : [u.id]; delete K.hit;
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
  if (!s.began) { s.began = true; for (const u of alive(s, 'hero')) INNATE[u.inn]?.start?.(s, u); }
  if (s.kin.barrier && Math.round(s.t * 10) % 100 === 1) alive(s, 'hero').forEach(x => { x.sh += Math.round(x.max * s.kin.barrier); });
  if (Math.round(s.t * 10) % 10 === 5) every(s, Math.floor(s.t) + 1);
  const beat = alive(s, 'hero').reduce((n, x) => Math.max(n, inn(s, x).air || 1), 1);
  for (const u of s.units) {
    if (u.hp <= 0) continue;
    const m = mad(s, u);
    if (u.side === 'hero' && !m) {
      if (u.stun) { u.stun = 0; u.hidden = false; u.goal = null; u.br = u.maxbr * AIR.wake; s.ev.push({ k: 'calm', id: u.id }); }
      u.br = Math.min(u.maxbr, u.br + u.air * beat * DT);
    }
    if (stuck(s, u)) continue;
    u.cd -= DT; u.sk -= DT; u.step -= DT;
    if (u.step > 0 || m && !E.CHOKE[u.choke].act) continue;
    const t = pick(s, u); if (!t) continue; u.goal = t.id;
    const lost = has(s, u, 'confuse'); if (u.side === 'hero' && !m && !lost && u.sk <= 0 && u.br > 0) { const K = choose(s, u, t); if (K) { cast(s, u, t, K); continue; } }
    if (dist(u, t) > u.range) { const p = path(s, u, t); if (p) { [u.c, u.r] = p; u.step = (u.kind === 'bat' ? 0.7 : STEP) / pace(s, u); } continue; }
    if (u.boss && !lost && u.sk <= 0) {
      u.sk = 6; u.cd = E.PACE / u.rate; const L = alive(s, 'hero').filter(x => dist(x, t) <= 1); s.ev.push({ k: 'cast', id: u.id, to: t.id, s: u.kind === 'dragon' ? '불길' : '내려치기', fx: 'fire', hit: L.map(x => x.id) }); L.forEach(x => hurt(s, u, x, 1.8)); continue;
    }
    // 40초부터는 모두 점점 빨라져 싸움이 늘어지지 않는다
    if (u.cd <= 0) { u.cd = Math.max(u.cd, -DT) + 1 / (u.rate * haste(s, u) * (s.t > 40 ? 1 + (s.t - 40) / 10 : 1)); u.hits++; s.ev.push({ k: 'hit', id: u.id, to: t.id });
      if (dodge(s, t, u)) { s.ev.push({ k: 'miss', id: t.id }); u.after = false; continue; }
      const I = inn(s, u), d = hurt(s, u, t, (m ? E.CHOKE[u.choke].mult || 1 : 1) * (u.hits === 1 && perk(u, 'first') ? 5 : 1) * (u.after ? 2 : 1) * (I.blow?.(s, u, t) || 1) * (u.side === 'hero' && u.hits % 4 === 0 && aura(s, 'sky') ? 1.8 : 1) / E.PACE, I.through?.(u) || false, 1 / E.PACE); u.after = false; if (t.side === 'foe') { if (s.kin.ember && u.side === 'hero') afflict(s, u, t, 'ember', s.kin.ember, 3); I.hit?.(s, u, t, d); } I.after?.(s, u); }
  }
  const h = alive(s, 'hero').length, f = alive(s, 'foe').length;
  if (!h || !f || s.t >= LIMIT) s.over = { win: !f && h > 0 };
  return s;
}
// 1초마다: 지속 피해, 숨결의 축복, 고유 능력
function every(s, n) {
  const B = E.BOLT[s.kin.bolt], o = B && n % 4 === 0 && best(alive(s, 'hero').filter(x => E.specialOf(x.kind) === E.SPECIAL.volt), x => -x.atk);   // 번개: 가장 센 번개 용병의 공격으로 친다
  if (o) say(s, o, '번개', 'storm', () => alive(s, 'foe').sort((a, b) => b.hp - a.hp || a.i - b.i).slice(0, B.n).forEach(x => { hurt(s, o, x, B.mult); if (B.stun) hold(s, x, 'stun', B.stun); }));
  if (s.kin.halt && n % 10 === 0) alive(s, 'foe').forEach(x => hold(s, x, 'frozen', s.kin.halt));
  for (const t of alive(s)) for (const d of [...(t.dots || [])]) { const u = s.units.find(x => x.id === d.by); if (d.until >= s.t) bite(s, u, t, d.n * d.st); }
  for (const t of alive(s, 'hero')) { if (has(s, t, 'grace') && t.hp < t.max) mend(s, t, Math.round(t.buffs.gracePw), s.units.find(x => x.id === t.buffs.graceBy)); if (t.hp > 0) inn(s, t).sec?.(s, t, n); }
}
// 머리 위에 띄울 상태 이름
const SIGNS = { frozen: '빙결', stun: '기절', charm: '매혹', confuse: '혼란', slow: '둔화', evade: '회피', veil: '은신', safe: '무적' }, DOTS = { bleed: '출혈', poison: '독', burn: '화상', ember: '불씨', soul: '침식' };
function signs(s, u) { return [...Object.keys(SIGNS).filter(k => has(s, u, k)).map(k => [k, SIGNS[k]]), ...Object.keys(DOTS).map(k => [k, dot(s, u, k)]).filter(x => x[1]).map(([k, n]) => [k, DOTS[k] + (n > 1 ? n : '')]), ...(u.zap ? [['zap', '감전' + u.zap]] : [])]; }
function run(b) { const s = start(b); while (!s.over) tick(s); return s; }
root.Arena = { INNATE, signs, armor, line, DT, LIMIT, CAST, soak, haste, calm, winded, dist, start, tick, run, alive };
})(typeof window === 'undefined' ? globalThis : window);
