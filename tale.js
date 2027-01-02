// 시작 이야기. 화면을 덮고 한 장면씩 저절로 넘어간다. 누르면 바로 다음 장면으로 간다. 글을 고치려면 TALE만 바꾸면 된다
// art: 장면 그림(HTML), t: 글. 줄마다 차례로 떠오른다
globalThis.Tale = (() => {
const bg = n => `<i class="bg" style="background-image:url(${Art.scene(n)})"></i>`, sp = (k, x, y, h, c = '') => `<img class="${c}" src="${Art.sprite(k)}" alt="" style="left:${x}%;bottom:${y}%;height:${h}%">`;
const pr = (k, x, y, h, c = '') => `<img class="${c}" src="${Art.prop(k)}" alt="" style="left:${x}%;bottom:${y}%;height:${h}%">`;
const gods = '<i class="god ael"></i><i class="god nem"><u></u><u></u></i>';
const die = n => `<span class="tdie ${n ? 'rolled' : ''}"><img src="${Art.prop('die')}" alt=""><b>${n || ''}</b></span>`;
const TALE = [
  { art: () => gods + die(), t: ['백 년에 한 번, 두 신이 만나 주사위를 굴린다.', '숨을 불어넣은 <b class="gold">아엘라</b>와 숨을 먹는 <b class="bad">네마르</b>. 내기에 걸린 것은 이 땅의 숨이다.'] },
  { art: () => gods + die(1), c: 'fallen', t: ['아흔아홉 해 전, 아엘라가 던진 주사위는 <b class="bad">1</b>에서 멈췄다.', '그날부터 대륙 칼데른의 숨이 옅어졌다.'] },
  { art: () => bg(4) + sp('golem', 66, 14, 44, 'dark') + sp('skel', 12, 12, 30, 'dark') + sp('goblin', 30, 8, 30, 'dark') + sp('skel', 49, 12, 30, 'dark') + sp('bat', 22, 62, 16, 'dark fly') + sp('bat', 78, 72, 14, 'dark fly'), t: ['숨으로 싸우던 제국의 군대가 가장 먼저 무너졌다. 숨이 필요 없는 몬스터와 도적 떼가 대륙을 갈가리 찢었다.', '지켜 줄 이가 없는 사람들은 돈을 모아 칼을 샀다. 용병의 시대였다.'] },
  { art: () => bg(3) + sp('ber', 20, 12, 30) + sp('lan', 60, 14, 30, 'flip') + sp('arc', 81, 8, 32, 'flip'), t: ['몬스터에게 마을을 잃은 당신을 거둔 사람은 용병단장 <b>하겐</b>이었다.', '칼은 못 써도 셈은 빨랐다. 당신은 용병단의 장부지기가 됐다.'] },
  { art: () => bg(0) + sp('dragon', 33, 36, 56, 'dark fly wyrm'), c: 'red', t: ['얼마 전부터 <b class="bad">붉은 용</b>을 봤다는 소문이 돌았다. 하룻밤 새 지워진 마을도 여럿이라고 했다.', '겁에 질린 촌장들이 돈을 모아 찾아왔다. “붉은 용을 잡아 주시오.”'] },
  { art: () => `<i class="bg brick" style="background-image:url(${Art.prop('wall')})"></i>` + pr('door', 24, 0, 117), c: 'dusk', t: ['하겐은 선금을 받고 서른두 명과 함께 떠났다.', '아무도 돌아오지 않았다.'] },
  { art: () => `<i class="bg brick" style="background-image:url(${Art.prop('wall')})"></i>` + sp('rog', 34, 42, 30) + sp('mag', 52, 42, 30, 'flip') + pr('table', 20, 6, 52) + sp('war', 8, 8, 34) + sp('cle', 72, 8, 34, 'flip'), c: 'warm', t: ['선금은 이미 장비값으로 다 썼다. 용을 잡지 못하면 담보로 잡힌 이 주점도, 이 골짜기도 끝이다.', '계약서에 남은 이름은 당신뿐. 곁에는 출정에서 빠졌던 신참 네 명이 있다.'] },
  { art: () => gods, c: 'dream', t: ['그날 밤, 꿈에서 두 목소리를 들었다.', '<b class="gold">“숨을 아껴 두렴. 이제 한 해 남았단다.”</b>', '<b class="bad">“이번에는 누가 굴리게 될까?”</b>'] },
];
const scene = s => s.art ? s : { ...s, art: () => bg(s.bg) + s.who.map(a => sp(...a)).join('') };   // season.js의 장면은 그림과 자리만 적혀 있다
let list = TALE, name = '', box = null, at = 0, end = null, timer = 0, due = 0, left = 0, held = false;   // due: 다음 장면으로 넘어갈 시각, left: 멈췄을 때 남은 시간, held: 사용자가 멈춤
const span = s => 2200 + s.t.join('').replace(/<[^>]*>/g, '').length * 65;          // 글이 길수록 오래 보여준다
function run() { clearTimeout(timer); box.classList.remove('held'); due = Date.now() + left; timer = setTimeout(() => step('next'), left); }
function halt() { clearTimeout(timer); left = Math.max(600, due - Date.now()); box.classList.add('held'); }
function draw() {
  const s = scene(list[at]);
  box.innerHTML = `<div class="art ${s.c || ''}">${s.art()}</div><div class="say" aria-live="polite">${s.t.map((x, i) => `<p style="animation-delay:${.15 + i * .9}s">${x}</p>`).join('')}</div>
  <div class="ctl"><button data-tale="skip">건너뛰기</button><span aria-label="${list.length}장면 중 ${at + 1}번째">${list.map((_, i) => `<i class="${i < at ? 'on' : i === at ? 'now' : ''}"></i>`).join('')}</span><button data-tale="hold" aria-pressed="${held}">${held ? '계속' : '멈춤'}</button></div>`;
  left = span(s); box.style.setProperty('--d', left + 'ms'); if (held) { due = Date.now() + left; halt(); } else run();
}
const rest = v => document.querySelectorAll('header, main, #tip').forEach(e => e.inert = v);   // 이야기가 떠 있는 동안 뒤쪽 단추를 잠근다
function open(done, L = TALE, title = '시작 이야기') { if (box) return; end = done; list = L; name = title; at = 0; box = document.createElement('div'); box.className = 'tale'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', name); document.body.append(box); rest(true); held = false; draw(); box.tabIndex = -1; box.focus({ preventScroll: true }); }
function close() { if (!box) return; clearTimeout(timer); box.remove(); box = null; rest(false); }
function step(k) { if (!box) return; if (k === 'hold') { held = !held; held ? halt() : run(); const b = box.querySelector('[data-tale=hold]'); b.textContent = held ? '계속' : '멈춤'; b.setAttribute('aria-pressed', held); return; } if (k === 'next' && at < list.length - 1) { at++; draw(); } else { close(); end(); } }
document.addEventListener('keydown', e => { if (!box) return; if (e.key === 'Escape') step('skip'); else if (e.target === box && ['Enter', ' ', 'ArrowRight'].includes(e.key)) { e.preventDefault(); step('next'); } });
document.addEventListener('visibilitychange', () => { if (box && !held) document.hidden ? halt() : run(); });   // 다른 창을 보는 동안은 넘어가지 않는다
return { open, close, step, get on() { return !!box; } };
})();
