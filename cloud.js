// 저장과 로그인. 로그인하지 않으면 이 브라우저에만, 로그인하면 Supabase에도 저장한다.
// 아래 주소와 키는 공개용이다. 데이터 보호는 supabase/migrations의 권한 규칙이 맡는다. secret 키는 절대 넣지 말 것.
const Cloud = (() => {
const HOST = 'https://beijitpvknwpbogyfzer.supabase.co', PUB = 'sb_publishable_doAdQrhCMlvWdVLBlu2xIQ_XwCalrzB';
const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js', SRI = 'sha384-8iyj9fdzaHyaEbnrpV+/XO7DfQDpyCLUCXjvf8ZUSCdo2V6Tl2aFEkgp+PKsaN+p';
const GUEST = 'merc-proto-1', UID = 'merc-uid', EVERY_MS = 3000, RETRY_MS = 15000;
const on = !window.claude && /^https?:$/.test(location.protocol);   // claude.ai 안이나 파일로 열면 로그인 없이 동작
const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }, del: k => { try { localStorage.removeItem(k); } catch {} } };
const parse = s => { try { return JSON.parse(s); } catch { return null; } };
const slot = id => id ? `${GUEST}:${id}` : GUEST, metaKey = id => `merc-meta:${id}`;
const me = Math.random().toString(36).slice(2, 12);                 // 이 탭의 이름표
let sb = null, uid = on ? ls.get(UID) : null, text = null, rev = 0, dirty = !!(uid && parse(ls.get(metaKey(uid)))?.dirty), live = false, google = false, status = 'wait', timer = 0, chain = Promise.resolve();
let hook = { load() {}, note() {}, draw() {}, auth() {} };

const remember = () => ls.set(metaKey(uid), JSON.stringify({ rev, dirty, w: me }));
const say = s => { if (status !== s) { status = s; hook.draw(); } };
const later = ms => { if (!timer) timer = setTimeout(() => { timer = 0; run(live ? push : enter); }, ms); };
const run = f => chain = chain.then(f).catch(() => { say('wait'); later(RETRY_MS); });   // 서버 작업은 한 번에 하나씩

function read() { text = ls.get(slot(uid)); return parse(text); }
function write(g) {
  const s = JSON.stringify(g); if (s === text) return;
  text = s; ls.set(slot(uid), s);
  if (!uid) return;
  if (!live) { const m = parse(ls.get(metaKey(uid))); if (m) ls.set(metaKey(uid), JSON.stringify({ ...m, dirty: true })); dirty = true; return; }
  dirty = true; remember(); later(EVERY_MS);
}
async function push() {
  if (!live || !dirty || !uid) return;
  const id = uid, s = text;
  const { data, error } = await sb.from('saves').update({ data: parse(s), writer: me }).eq('user_id', id).eq('rev', rev).select('rev').maybeSingle();
  if (error) throw error;
  if (uid !== id) return;
  if (!data) { live = false; return enter(); }        // 다른 기기가 먼저 저장했거나, 저장됐는데 응답을 못 받은 경우
  rev = data.rev; dirty = text !== s; remember(); say('ok');
  if (dirty) later(EVERY_MS);
}
// 서버 기록과 이 브라우저 기록 중 어느 쪽을 쓸지 정한다
async function enter() {
  if (!sb) return start();
  const { data: { session }, error: e0 } = await sb.auth.getSession(); if (e0) throw e0;
  if (!session) return leave();
  if (live && uid === session.user.id) return;
  await Admin.loaded();                               // 추가 캐릭터를 모른 채 불러오면 편성에서 빠지므로 먼저 받는다
  const id = session.user.id, { data: row, error } = await sb.from('saves').select('data,rev,writer').eq('user_id', id).maybeSingle();
  if (error) throw error;
  if (uid !== id) { uid = id; ls.set(UID, id); if (!row && !ls.get(slot(id))) ls.set(slot(id), ls.get(GUEST) || JSON.stringify(Engine.newGame())); }
  const m = parse(ls.get(metaKey(id))), mine = ls.get(slot(id));
  const show = () => { if (text !== mine) hook.load(read()); };
  if (!row) {
    const s = parse(mine) || Engine.newGame(), { error } = await sb.from('saves').insert({ user_id: id, data: s, writer: me });
    if (error) throw error;
    rev = 1; live = true; dirty = ls.get(slot(id)) !== mine; remember(); if (dirty) later(EVERY_MS); else show();   // 올리는 사이에 더 진행했으면 다시 올린다
    hook.note('로그인했습니다. 지금까지의 진행을 계정에 저장했어요.');
  } else if (parse(mine) && m?.dirty && (m.rev === row.rev || m.w === row.writer)) {   // 아직 못 올린 내 기록이 더 새것
    rev = row.rev; dirty = live = true; remember(); show(); later(0);
  } else if (parse(mine) && m?.rev === row.rev) {
    rev = row.rev; dirty = false; live = true; show();
  } else {
    rev = row.rev; dirty = false; live = true; remember();
    ls.set(slot(id), JSON.stringify(row.data)); hook.load(read()); hook.note('계정에 저장된 진행을 불러왔습니다.');
  }
  status = dirty ? 'wait' : 'ok'; hook.auth(); hook.draw();
}
function leave() {
  const id = uid; if (!id) return;
  if (!dirty) { ls.del(slot(id)); ls.del(metaKey(id)); }   // 공용 컴퓨터에 남기지 않는다. 못 올린 기록만 남겨 둔다
  clearTimeout(timer); timer = 0; uid = null; live = dirty = false; ls.del(UID); status = 'wait';
  hook.load(read()); hook.auth(); hook.draw();
}
let lib = null, opening = null;
const script = () => lib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = LIB; s.integrity = SRI; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => { lib = null; s.remove(); no(new Error('lib')); }; document.head.append(s); });
const client = () => opening ||= (async () => {
  await script();
  sb = window.supabase.createClient(HOST, PUB, { auth: { flowType: 'pkce' } });
  sb.auth.onAuthStateChange((ev, s) => setTimeout(() => {     // 콜백 안에서 바로 서버를 부르면 멈출 수 있어 미룬다
    if (ev === 'SIGNED_OUT') run(leave); else if (s && s.user.id !== uid) run(enter);
  }));
  return sb;
})().catch(e => { opening = null; throw e; });
async function start() {
  await client();
  fetch(`${HOST}/auth/v1/settings`, { headers: { apikey: PUB } }).then(r => r.json()).then(s => { google = !!s.external?.google; hook.draw(); }, () => {});
  return enter();
}
// 다른 기기에서 놀다 돌아왔을 때 새 기록이 있는지 본다
async function check() {
  if (!uid || dirty) return;
  if (!live) return enter();
  const { data, error } = await sb.from('saves').select('rev').eq('user_id', uid).maybeSingle(); if (error) throw error;
  if (data && data.rev !== rev && !dirty) { live = false; return enter(); }
}
function boot(h) {
  hook = h; if (!on) return;
  const q = new URLSearchParams(location.search);
  if (q.get('error')) { hook.note(q.get('error') === 'access_denied' ? '로그인을 취소했습니다.' : '로그인하지 못했습니다. 다시 시도해 주세요.'); history.replaceState(null, '', location.pathname); }
  run(start);
  addEventListener('online', () => run(live ? push : enter));
  document.addEventListener('visibilitychange', () => run(document.hidden ? push : check));
}
async function signIn() {
  try { await client(); } catch { return hook.note('서버에 연결하지 못했습니다. 인터넷 연결을 확인해 주세요.'); }
  const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: location.origin + location.pathname } });
  if (error) hook.note('로그인하지 못했습니다. 다시 시도해 주세요.');
}
const signOut = () => run(async () => { try { await push(); } catch {} await sb?.auth.signOut({ scope: 'local' }); leave(); });
const LINE = { ok: '계정에 저장됩니다. 다른 기기에서도 이어서 할 수 있어요.', wait: '서버에 저장을 기다리는 중입니다. 이 브라우저에는 저장되어 있고, 연결되면 자동으로 올립니다.' };
const html = () => !on ? '<p style="margin-top:16px"><small>진행 상황은 이 브라우저에만 저장됩니다.</small></p>'
  : uid ? `<div class="acct"><span><b>로그인됨</b><br><small>${LINE[status]}</small></span><button data-cloud="out">로그아웃</button></div>`
  : `<div class="acct"><span><b>진행 상황을 계정에 저장하세요</b><br><small>지금은 이 브라우저에만 저장됩니다. ${google ? '처음 로그인하면 지금 진행이 그대로 계정에 저장됩니다.' : '로그인은 준비 중입니다.'}</small></span><button class="go" data-cloud="in" ${google ? '' : 'disabled'}>Google로 로그인</button></div>`;
document.addEventListener('click', e => { const t = e.target.closest('[data-cloud]'); if (!t) return; if (t.dataset.cloud === 'in') signIn(); else { t.disabled = true; signOut(); } });

// ---- 운영자가 추가한 캐릭터 ----
const chars = {
  async list() { await client(); const { data, error } = await sb.from('chars').select('id,data').order('updated_at'); if (error) throw error; return data.map(r => ({ ...r.data, id: r.id })); },
  async set(id, h) { const { error } = await sb.from('chars').upsert({ id, data: h, updated_at: new Date().toISOString() }); if (error) throw error; },
  async del(id) { const { data, error } = await sb.from('chars').delete().eq('id', id).select('id'); if (error || !data.length) throw error || new Error('denied'); },
};
const isAdmin = async () => { if (!uid || !sb) return false; const { data } = await sb.from('admins').select('user_id').maybeSingle(); return !!data; };
return { on, boot, read, write, html, chars, isAdmin };
})();
