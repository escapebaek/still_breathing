// 운영자 화면: 캐릭터 추가/수정/삭제. 실제 쓰기 권한은 서버 규칙이 막는다 (Supabase는 admins 명단, claude.ai는 소유자).
const Admin = (() => {
const E = Engine, BASE = Object.keys(E.HEROES), CK = 'merc-roster-1', $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const F = { hp: ['체력', 130], mp: ['숨', 60], atk: ['공격', 30], def: ['방어', 20], spd: ['속도', 100] };
const FAM = { war: '검 (전사 무기)', rog: '단검 (도적 무기)', mag: '지팡이 (마법사 무기)', cle: '철퇴와 홀 (사제 무기)' };
let db = null, owner = false, ready = false, onChange = () => {}, src = null, opt = { cell: 0, x: 0, y: 0, bg: false, flip: false }, del = null, msg = '';
const blank = () => ({ id: null, name: '', ...Object.fromEntries(Object.keys(F).map(k => [k, E.HEROES.war[k]])), rare: 2, w: 'war', choke: 'fury', A: 'stab', B: 'heal', An: '', Bn: '', img: '' });
let d = blank();

function apply(list) {           // list: [{id, ...}] 서버나 캐시에서 온 값. 반드시 검사 후 사용
  for (const id in E.HEROES) if (!BASE.includes(id)) { delete E.HEROES[id]; delete Art.custom[id]; }
  for (const r of list) { const h = E.cleanHero(r); if (h) { E.HEROES[r.id] = h; Art.custom[r.id] = h.img; } }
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
  try { localStorage.setItem(CK, JSON.stringify(raw())); } catch {}
  onChange('roster'); if ($('#clist')) $('#clist').innerHTML = list(); if ($('#asave')) $('#asave').disabled = false; msg = ''; status();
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
const face = img => img ? `<img src="${img.startsWith('sprite:') ? Art.sprite(img.slice(7)) : esc(img)}" alt="">` : '<small>그림 없음</small>';
const list = () => raw().map(h => `<div class="crow"><span class="cface">${face(h.img)}</span><span><b>${esc(h.name)}</b><br><small>${Object.keys(F).map(k => `${F[k][0]} ${h[k]}`).join(', ')}</small></span><button data-ad="give" data-id="${h.id}">받기</button><button data-ad="edit" data-id="${h.id}">수정</button><button data-ad="del" data-id="${h.id}">${del === h.id ? '정말 삭제' : '삭제'}</button></div>`).join('') || '<p><small>아직 추가한 캐릭터가 없습니다.</small></p>';
const sel = (id, o, v) => `<select id="${id}">${Object.entries(o).map(([k, n]) => `<option value="${k}" ${k === v ? 'selected' : ''}>${n}</option>`).join('')}</select>`;
const effects = Object.fromEntries(Object.entries(E.SKILLS).map(([k, s]) => [k, `${s.name}: ${s.desc}`]));
const html = () => `<div class="two"><section class="box"><h2>${d.id ? '캐릭터 수정' : '캐릭터 추가'}</h2>
<label for="aname">이름</label><input id="aname" maxlength="10" value="${esc(d.name)}" placeholder="예: 궁수">
<h3>그림</h3><div class="pick1"><span class="cface big1" id="aface">${face(d.img)}</span><div><label for="afile">내 도트 그림 올리기 (PNG, GIF, WebP)</label><input id="afile" type="file" accept="image/png,image/gif,image/webp"><small>16×16~64×64 권장. 오른쪽을 보는 그림, 투명 배경이면 가장 좋아요.</small></div></div>
<div id="atool" ${src ? '' : 'hidden'}>${tool()}</div>
<details><summary>내장 그림에서 고르기</summary><div class="gal">${Art.builtin.map(i => `<button data-ad="spr" data-id="${i}" aria-label="내장 그림 ${i}">${face('sprite:' + i)}</button>`).join('')}</div></details>
<h3>능력치</h3><div class="pre"><small>기준 불러오기</small>${BASE.map(b => `<button data-ad="base" data-id="${b}">${E.HEROES[b].name}</button>`).join('')}</div>
${Object.keys(F).map(k => `<div class="rng"><label for="a${k}">${F[k][0]}</label><input id="a${k}" type="range" min="${E.LIMIT[k][0]}" max="${E.LIMIT[k][1]}" value="${d[k]}"><output id="o${k}">${d[k]}</output></div>`).join('')}
</section><section class="box"><h2>스킬과 무기</h2>
${['A', 'B'].map(s => `<h3>스킬 ${s}</h3><label for="a${s}">효과</label>${sel('a' + s, effects, d[s])}<label for="a${s}n">스킬 이름 (비우면 기본 이름)</label><input id="a${s}n" maxlength="12" value="${esc(d[s + 'n'])}">`).join('')}
<h3>등급</h3><label for="arare">용병 구하기에서 나올 확률</label>${sel('arare', Object.fromEntries([[1, '1성'], [2, '2성'], [3, '3성']].map(([k, n]) => [k, `${n} (등급 전체 ${E.GACHA.hero.rate[k]}%)`])), String(d.rare))}
<h3>질식 효과</h3><label for="achoke">숨이 0이 된 차례에 나오는 효과</label>${sel('achoke', Object.fromEntries(Object.entries(E.CHOKE).filter(([, c]) => !c.unique).map(([k, c]) => [k, `${c.name}: ${c.desc}`])), d.choke)}
<h3>무기 종류</h3><label for="aw">가챠에서 나오고 장착할 수 있는 무기</label>${sel('aw', FAM, d.w)}
<div class="end"><p id="aerr" class="err" role="alert"></p><div><button class="go" id="asave" data-ad="save" ${ready ? '' : 'disabled'}>${d.id ? '수정 저장' : '캐릭터 추가'}</button><button data-ad="new">${d.id ? '새로 만들기' : '비우기'}</button></div></div>
<h2>추가한 캐릭터</h2><p id="amsg" role="status"><small>${ready ? '' : '저장소에 연결하는 중입니다.'}</small></p><div id="clist">${list()}</div></section></div>`;

// ---- 그림 처리 ----
const tool = () => src ? `<div class="pre"><label for="acell">시트에서 한 칸 고르기</label><select id="acell">${[0, 8, 16, 24, 32, 48, 64].map(n => `<option value="${n}" ${n === opt.cell ? 'selected' : ''}>${n ? `${n}×${n} 칸` : '그림 전체 사용'}</option>`).join('')}</select>
<label><input type="checkbox" id="abg" ${opt.bg ? 'checked' : ''}> 단색 배경 지우기</label><label><input type="checkbox" id="aflip" ${opt.flip ? 'checked' : ''}> 좌우 뒤집기</label></div>${opt.cell ? '<small>아래 그림에서 쓸 칸을 누르세요.</small>' : ''}<div class="scroll"><canvas id="asheet"></canvas></div>` : '';
const cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
function drawSheet() {
  const c = $('#asheet'); if (!c || !src) return;
  const z = Math.max(1, Math.min(8, Math.floor(320 / src.width))); c.width = src.width * z; c.height = src.height * z;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(src, 0, 0, c.width, c.height);
  if (opt.cell) { const s = opt.cell * z; x.strokeStyle = '#5fe0cf55'; for (let a = 0; a <= c.width; a += s) x.strokeRect(a, 0, 0, c.height); for (let b = 0; b <= c.height; b += s) x.strokeRect(0, b, c.width, 0); x.strokeStyle = '#ffd166'; x.lineWidth = 3; x.strokeRect(opt.x * s, opt.y * s, s, s); }
  c.dataset.z = z;
}
function make() {               // 자르기 → 배경 제거 → 여백 정리 → 정사각형, 최대 64px
  const s = opt.cell, w = s || src.width, h = s || src.height, c = cv(w, h), x = c.getContext('2d', { willReadFrequently: true });
  x.drawImage(src, -opt.x * s, -opt.y * s);
  const im = x.getImageData(0, 0, w, h), p = im.data;
  if (opt.bg) {
    const k = [p[0], p[1], p[2]], same = i => p[i + 3] && Math.abs(p[i] - k[0]) + Math.abs(p[i + 1] - k[1]) + Math.abs(p[i + 2] - k[2]) < 12, q = [];
    for (let i = 0; i < w; i++) q.push(i, (h - 1) * w + i); for (let j = 0; j < h; j++) q.push(j * w, j * w + w - 1);
    while (q.length) { const n = q.pop(), i = n * 4; if (!same(i)) continue; p[i + 3] = 0; const a = n % w; if (a) q.push(n - 1); if (a < w - 1) q.push(n + 1); if (n >= w) q.push(n - w); if (n < w * (h - 1)) q.push(n + w); }
    x.putImageData(im, 0, 0);
  }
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
    src = cv(i.width, i.height); src.getContext('2d').drawImage(i, 0, 0); URL.revokeObjectURL(u);
    opt = { cell: 0, x: 0, y: 0, bg: false, flip: false }; refresh();
  } catch { err('그림을 읽지 못했습니다. PNG 파일인지 확인해 주세요.'); }
}
async function save() {
  d.name = d.name.trim();
  if (!d.name) return err('이름을 입력해 주세요.');
  if (!d.img) return err('그림을 올리거나 내장 그림을 골라 주세요.');
  if (d.A === d.B) return err('스킬 A와 B는 서로 다른 효과로 골라 주세요.');
  if (!d.id && raw().length >= 40) return err('캐릭터는 40명까지 추가할 수 있습니다.');
  const id = d.id || 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36), h = E.cleanHero({ ...d, id });
  if (!h) return err('이름이나 그림을 다시 확인해 주세요.');
  const b = $('#asave'); b.disabled = true; err('저장하는 중...');
  try { await db.set(id, h); const n = h.name; d = blank(); src = null; onChange('saved'); err(`${n} 저장 완료. 용병 구하기에 등장합니다. 바로 써 보려면 목록에서 '받기'를 누르세요.`); }
  catch (e) { b.disabled = false; err(['invalid_argument', '42501'].includes(e.code) ? '저장이 거부됐습니다. 운영자 계정인지 확인해 주세요.' : '저장하지 못했습니다. 잠시 뒤 다시 시도해 주세요.'); }
}
document.addEventListener('input', e => {
  const m = /^a(name|hp|mp|atk|def|spd|w|choke|A|B|An|Bn|rare)$/.exec(e.target.id); if (!m) return;
  const k = m[1]; d[k] = F[k] ? +e.target.value : e.target.value; if (F[k]) $('#o' + k).textContent = d[k];
});
document.addEventListener('change', e => {
  const i = e.target.id;
  if (i === 'afile') load(e.target.files[0]);
  if (i === 'acell') { opt.cell = +e.target.value; opt.x = opt.y = 0; refresh(); }
  if (i === 'abg') { opt.bg = e.target.checked; refresh(); }
  if (i === 'aflip') { opt.flip = e.target.checked; refresh(); }
});
document.addEventListener('click', e => {
  if (e.target.id === 'asheet' && opt.cell) { const c = e.target, r = c.getBoundingClientRect(), s = opt.cell * c.dataset.z; opt.x = Math.floor((e.clientX - r.left) * c.width / r.width / s); opt.y = Math.floor((e.clientY - r.top) * c.height / r.height / s); refresh(); return; }
  const t = e.target.closest('[data-ad]'); if (!t) return; const a = t.dataset.ad, id = t.dataset.id;
  if (a === 'spr') { d.img = 'sprite:' + id; src = null; $('#atool').hidden = true; $('#aface').innerHTML = face(d.img); }
  if (a === 'base') { for (const k in F) { d[k] = E.HEROES[id][k]; $('#a' + k).value = d[k]; $('#o' + k).textContent = d[k]; } }
  if (a === 'save') save();
  if (a === 'new') { d = blank(); src = null; onChange('saved'); }
  if (a === 'give') onChange('give', id);
  if (a === 'edit') { d = { ...blank(), ...E.HEROES[id], id }; src = null; onChange('saved'); scrollTo(0, 0); }
  if (a === 'del') {
    if (del !== id) { del = id; $('#clist').innerHTML = list(); return; }
    del = null; db.del(id).then(() => { if (d.id === id) { d = blank(); onChange('saved'); } }, () => { msg = '삭제하지 못했습니다.'; status(); });
  }
});
return { boot, loaded, recheck, html, mounted: drawSheet, state: () => ({ roster: raw(), draft: d }), get owner() { return owner; } };
})();
