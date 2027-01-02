// 저장과 로그인. 로그인하지 않으면 이 브라우저에만, 로그인하면 Supabase에도 저장한다.
// 아래 주소와 키는 공개용이다. 데이터 보호는 supabase/migrations의 권한 규칙이 맡는다. secret 키는 절대 넣지 말 것.
const Cloud = (() => {
const HOST = 'https://beijitpvknwpbogyfzer.supabase.co', PUB = 'sb_publishable_doAdQrhCMlvWdVLBlu2xIQ_XwCalrzB';
const LIB = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.121.0/dist/umd/supabase.js', SRI = 'sha384-8iyj9fdzaHyaEbnrpV+/XO7DfQDpyCLUCXjvf8ZUSCdo2V6Tl2aFEkgp+PKsaN+p';
const GUEST = 'merc-proto-1', UID = 'merc-uid', NOASK = 'merc-noask', EVERY_MS = 3000, RETRY_MS = 15000;
const on = !window.claude && /^https?:$/.test(location.protocol);   // claude.ai 안이나 파일로 열면 로그인 없이 동작
const ls = { get: k => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }, del: k => { try { localStorage.removeItem(k); } catch {} } };
const parse = s => { try { return JSON.parse(s); } catch { return null; } };
const slot = id => id ? `${GUEST}:${id}` : GUEST, metaKey = id => `merc-meta:${id}`;
const me = Math.random().toString(36).slice(2, 12);                 // 이 탭의 이름표
let mail = '', sb = null, uid = on ? ls.get(UID) : null, text = null, rev = 0, dirty = !!(uid && parse(ls.get(metaKey(uid)))?.dirty), live = false, google = false, status = 'wait', timer = 0, chain = Promise.resolve();
let hook = { load() {}, note() {}, draw() {}, auth() {}, mail() {}, made() {} };

const remember = () => ls.set(metaKey(uid), JSON.stringify({ rev, dirty, w: me }));
const say = s => { if (status !== s) { status = s; hook.draw(); } };
const later = ms => { if (!timer) timer = setTimeout(() => { timer = 0; run(live ? push : enter); }, ms); };
const run = f => chain = chain.then(f).catch(() => { say('fail'); later(RETRY_MS); });   // 서버 작업은 한 번에 하나씩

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
  const { data, error } = await sb.rpc('put_save', { d: parse(s), r: rev, w: me });   // PATCH를 막는 네트워크가 있어 POST로 저장한다
  if (error) throw error;
  if (uid !== id) return;
  if (!data) { live = false; return enter(); }        // 다른 기기가 먼저 저장했거나, 저장됐는데 응답을 못 받은 경우
  rev = data; dirty = text !== s; remember(); say('ok');
  if (dirty) later(EVERY_MS);
}
// 서버 기록과 이 브라우저 기록 중 어느 쪽을 쓸지 정한다
async function enter() {
  if (!sb) return start();
  const { data: { session }, error: e0 } = await sb.auth.getSession(); if (e0) throw e0;
  if (!session) return leave();
  mail = session.user.email || '';
  if (live && uid === session.user.id) return hook.draw();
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
    hook.note('로그인했습니다. 지금까지의 진행을 계정에 저장했어요.'); hook.made();   // 새 계정
  } else if (parse(mine) && m?.dirty && (m.rev === row.rev || m.w === row.writer)) {   // 아직 못 올린 내 기록이 더 새것
    rev = row.rev; dirty = live = true; remember(); show(); later(0);
  } else if (parse(mine) && m?.rev === row.rev) {
    rev = row.rev; dirty = false; live = true; show();
  } else {
    rev = row.rev; dirty = false; live = true; remember();
    ls.set(slot(id), JSON.stringify(row.data)); hook.load(read()); hook.note('계정에 저장된 진행을 불러왔습니다.');
  }
  status = dirty ? 'wait' : 'ok'; hook.auth(); hook.draw(); run(mails);
}
// 운영자가 보낸 우편. 받은 번호(g.mail)가 저장에 함께 들어가므로 저장이 실패해도 잃거나 두 번 받지 않는다
async function mails() {
  if (!live || !uid) return;
  const id = uid, { data, error } = await sb.from('mails').select('id,gift,note,created_at').eq('user_id', id).gt('id', parse(text)?.mail?.upto || 0).order('id').limit(100);
  if (error) { if (error.code === 'PGRST205') return; throw error; }   // 우편 표가 아직 없는 서버
  if (live && uid === id) hook.mail(data);
}
function leave() {
  const id = uid; if (!id) return;
  if (!dirty) { ls.del(slot(id)); ls.del(metaKey(id)); }   // 공용 컴퓨터에 남기지 않는다. 못 올린 기록만 남겨 둔다
  clearTimeout(timer); timer = 0; uid = null; mail = ''; live = dirty = false; ls.del(UID); status = 'wait'; hook.mail([]);
  hook.load(read()); hook.auth(); hook.draw();
}
let lib = null, opening = null;
const script = () => lib ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = LIB; s.integrity = SRI; s.crossOrigin = 'anonymous'; s.onload = ok; s.onerror = () => { lib = null; s.remove(); no(new Error('lib')); }; document.head.append(s); });
const client = () => opening ||= (async () => {
  await script();
  sb = window.supabase.createClient(HOST, PUB, { auth: { flowType: 'pkce' } });
  sb.auth.onAuthStateChange((ev, s) => setTimeout(() => {     // 콜백 안에서 바로 서버를 부르면 멈출 수 있어 미룬다
    if (ev === 'PASSWORD_RECOVERY') ask('new');
    if (ev === 'SIGNED_OUT') run(leave); else if (s && s.user.id !== uid) run(enter);
  }));
  return sb;
})().catch(e => { opening = null; throw e; });
async function start() {
  await client();
  fetch(`${HOST}/auth/v1/settings`, { headers: { apikey: PUB } }).then(r => r.json()).then(s => { google = !!s.external?.google; hook.draw(); }, () => {});
  await enter();
  if (new URLSearchParams(location.search).get('code') && !uid) {   // 가입한 곳과 다른 브라우저에서 확인 메일을 연 경우
    history.replaceState(null, '', location.pathname); ask('in'); tell('이메일 확인이 끝났습니다. 로그인해 주세요.');
  }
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
  const q = new URLSearchParams(location.search), h1 = new URLSearchParams(location.hash.slice(1)), e = q.get('error') || h1.get('error');
  if (e) {
    hook.note((q.get('error_code') || h1.get('error_code')) === 'otp_expired' ? '메일의 링크가 만료됐거나 이미 사용됐습니다. 로그인하거나 다시 요청해 주세요.' : e === 'access_denied' ? '로그인을 취소했습니다.' : '로그인하지 못했습니다. 다시 시도해 주세요.');
    history.replaceState(null, '', location.pathname);
  }
  run(start);
  addEventListener('online', () => run(live ? push : enter));
  document.addEventListener('visibilitychange', () => { run(document.hidden ? push : check); if (!document.hidden) run(mails); });
  setInterval(() => { if (live && !document.hidden) run(mails); }, 60000);
}
const back = () => location.origin + location.pathname;
async function signIn() {
  const { error } = await sb.auth.signInWithOAuth({ provider: 'google', options: { redirectTo: back() } });
  if (error) tell('로그인하지 못했습니다. 다시 시도해 주세요.');
}

// ---- 로그인 창 ---- in: 로그인, up: 가입, lost: 비밀번호 찾기, new: 새 비밀번호
const FORM = { in: ['로그인', '로그인'], up: ['계정 만들기', '가입하기'], lost: ['비밀번호 찾기', '재설정 메일 받기'], new: ['새 비밀번호 정하기', '비밀번호 바꾸기'] };
const WHY = {
  invalid_credentials: '이메일이나 비밀번호가 맞지 않습니다.', email_not_confirmed: '아직 이메일 확인이 안 됐습니다. 받은 메일의 링크를 눌러 주세요.',
  email_address_not_authorized: '아직 이 이메일로는 가입 메일을 보낼 수 없습니다. 시험 운영 중이라 등록된 이메일만 됩니다.', email_address_invalid: '사용할 수 없는 이메일 주소입니다.',
  over_email_send_rate_limit: '메일을 너무 많이 보냈습니다. 한 시간쯤 뒤에 다시 시도해 주세요.', over_request_rate_limit: '시도가 너무 많습니다. 잠시 뒤 다시 시도해 주세요.',
  weak_password: '비밀번호가 너무 쉽습니다. 더 길고 복잡하게 정해 주세요.', same_password: '지금 쓰는 비밀번호와 다르게 정해 주세요.', user_already_exists: '이미 가입된 이메일입니다. 로그인해 주세요.', signup_disabled: '지금은 가입을 받지 않습니다.',
};
let box = null, mode = 'in';
const tell = t => { const e = box?.querySelector('[role=status]'); if (e) e.textContent = t; };
function ask(m) {
  const mail = box?.querySelector('[name=email]')?.value || '';
  if (!box) { box = document.createElement('dialog'); box.className = 'login'; box.setAttribute('aria-labelledby', 'lgt'); document.body.append(box); box.addEventListener('submit', submit); }
  mode = m;
  box.innerHTML = `<form><h2 id="lgt">${FORM[m][0]}</h2>${m === 'up' ? '<p><small>지금 이 브라우저의 진행이 새 계정에 저장됩니다.</small></p>' : ''}
  ${m !== 'new' ? '<label>이메일<input name="email" type="email" autocomplete="username" required maxlength="200"></label>' : ''}
  ${m !== 'lost' ? `<label>비밀번호${m === 'in' ? '' : ' (8자 이상)'}<input name="pw" type="password" autocomplete="${m === 'in' ? 'current' : 'new'}-password" required ${m === 'in' ? '' : 'minlength="8"'} maxlength="72"></label>` : ''}
  <p class="err" role="status"></p><button class="go wide">${FORM[m][1]}</button>
  ${google && m !== 'new' && m !== 'lost' ? '<button type="button" class="wide" data-cloud="google">Google로 계속하기</button>' : ''}
  <div class="alt">${{ in: '<button type="button" data-cloud="up">계정 만들기</button><button type="button" data-cloud="lost">비밀번호 찾기</button>', up: '<button type="button" data-cloud="in">이미 계정이 있어요</button>', lost: '<button type="button" data-cloud="in">로그인으로 돌아가기</button>', new: '' }[m]}<button type="button" data-cloud="close">닫기</button></div></form>`;
  if (!box.open) box.showModal();
  const f = box.querySelector('[name=email]') || box.querySelector('[name=pw]'); if (mail && f.name === 'email') f.value = mail; f.focus();
}
async function submit(e) {
  e.preventDefault();
  const f = new FormData(e.target), email = f.get('email')?.trim(), password = f.get('pw'), m = mode, go = e.target.querySelector('.go');
  go.disabled = true; tell('확인하는 중...');
  try {
    await client();
    const { data, error } = m === 'in' ? await sb.auth.signInWithPassword({ email, password }) : m === 'up' ? await sb.auth.signUp({ email, password, options: { emailRedirectTo: back() } })
      : m === 'lost' ? await sb.auth.resetPasswordForEmail(email, { redirectTo: back() }) : await sb.auth.updateUser({ password });
    if (error) throw error;
    if (m === 'in' || (m === 'up' && data.session)) box.close();
    else if (m === 'new') { box.close(); hook.note('비밀번호를 바꿨습니다.'); }
    else { tell(m === 'up' ? '확인 메일을 보냈습니다. 메일의 링크를 누르면 가입이 끝나요. 메일이 오지 않으면 이미 가입된 이메일일 수 있습니다.' : '가입된 이메일이라면 재설정 메일이 도착합니다. 이 브라우저에서 링크를 열어 주세요.'); return; }
  } catch (x) { tell(WHY[x.code] || '서버에 연결하지 못했습니다. 잠시 뒤 다시 시도해 주세요.'); }
  go.disabled = false;
}
const signOut = () => run(async () => { try { await push(); } catch {} await sb?.auth.signOut({ scope: 'local' }); leave(); });
const html = () => !on ? '<p style="margin-top:16px"><small>진행 상황은 이 브라우저에만 저장됩니다.</small></p>'
  : uid || ls.get(NOASK) ? ''
  : `<div class="acct"><span><b>진행 상황을 계정에 저장하세요</b><br><small>지금은 이 브라우저에만 저장됩니다. 처음 로그인하면 지금 진행이 그대로 계정에 저장됩니다.</small></span><button class="go" data-cloud="in">로그인</button><button data-cloud="hide">닫기</button></div>`;
document.addEventListener('click', e => { const t = e.target.closest('[data-cloud]'); if (!t) return; const a = t.dataset.cloud; if (a === 'google') signIn(); else if (a === 'hide') { ls.set(NOASK, '1'); t.closest('.acct').remove(); } else if (a === 'close') box.close(); else if (a === 'out') { t.disabled = true; signOut(); } else ask(a); });

// ---- 운영자가 추가한 캐릭터 ----
const chars = {
  async list() { await client(); const { data, error } = await sb.from('chars').select('id,data').order('updated_at'); if (error) throw error; return data.map(r => ({ ...r.data, id: r.id })); },
  async set(id, h) { const { error } = await sb.from('chars').upsert({ id, data: h, updated_at: new Date().toISOString() }); if (error) throw error; },
  async del(id) { const { data, error } = await sb.rpc('del_char', { c: id }); if (error || !data) throw error || new Error('denied'); },
};
// who가 없으면 자기 계정에 넣는다. key가 같으면 다시 보내도 한 번만 들어간다
async function send(items, memo, key, who) { const { data, error } = await sb.rpc('send_mail', { items, memo, k: key, ...(who ? { who } : {}) }); if (error) throw error; run(mails); return data; }
const isAdmin = async () => { if (!uid || !sb) return false; const { data } = await sb.from('admins').select('user_id').maybeSingle(); return !!data; };
return { on, boot, read, write, html, ask, chars, send, isAdmin, get failing() { return !!uid && status === 'fail'; }, get user() { return uid; }, get email() { return mail; } };
})();
