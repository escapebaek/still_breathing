// 효과음과 배경음악. 브라우저는 사용자가 한 번 누르기 전에는 소리를 막으므로 첫 입력 뒤에 시작한다
const Snd = (() => {
const KEY = 'merc-sound', VOL = { fx: .45, music: .3 }, GAP = { blade: 90, shot: 110, down: 140, hurt: 200 };   // GAP: 같은 소리가 겹치지 않게 두는 간격(ms)
let on = true, ready = false, ctx = null, want = '', now = '', el = null; const buf = {}, last = {};
try { on = localStorage.getItem(KEY) !== 'off'; } catch {}
const load = n => buf[n] ||= fetch(`snd/${n}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => ctx.decodeAudioData(b)).catch(() => null);
async function play(n) {
  if (!on || !ready || !ctx || document.hidden) return;
  const t = performance.now(); if (t - (last[n] || -1e9) < (GAP[n] || 60)) return; last[n] = t;
  const b = await load(n === 'blade' ? 'blade' + (1 + Math.floor(Math.random() * 2)) : n); if (!b || performance.now() - t > 400) return;   // 늦게 받은 소리는 건너뛴다
  const s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = b; s.playbackRate.value = .94 + Math.random() * .12; v.gain.value = VOL.fx; s.connect(v).connect(ctx.destination); s.start();
}
function sync() {
  const go = on && ready && !document.hidden;
  if (!el) { if (!go || !want) return; el = new Audio(); el.loop = true; el.volume = VOL.music; }
  if (go && want && now !== want) { now = want; el.src = `snd/${want}.mp3`; }
  if (go && want) el.play().catch(() => {}); else el.pause();
}
const music = n => { if (n !== want) { want = n; sync(); } };
function wake() {
  if (!ready) { ready = true; try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch {} if (on && ctx) ['click', 'blade1', 'blade2', 'shot', 'down'].forEach(load); sync(); }
  if (ctx?.state === 'suspended') ctx.resume().catch(() => {});
}
const mark = () => document.querySelectorAll('[data-snd]').forEach(b => { b.setAttribute('aria-pressed', on); b.textContent = on ? '소리 켬' : '소리 끔'; });
function toggle() { on = !on; try { localStorage.setItem(KEY, on ? 'on' : 'off'); } catch {} sync(); mark(); }
for (const k of ['pointerdown', 'keydown']) document.addEventListener(k, wake, true);
document.addEventListener('visibilitychange', sync);
return { play, music, toggle, mark, get on() { return on; }, get now() { return now; } };
})();
