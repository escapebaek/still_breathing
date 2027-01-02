// 게임 규칙만 담은 파일. 화면(ui.js)과 분리되어 있어 밸런스 시뮬레이션에도 그대로 쓴다.
(function (root) {
const HRANK = { 1: 'N', 2: 'R', 3: 'SR', 4: 'SSR', 5: 'EX' };   // 용병 등급. HEROES의 rare
const HEROES = {      // spd: 1초에 공격력 100%만큼 때리는 횟수. 실제로는 PACE번에 나누어 때린다. A: 하나뿐인 스킬. An을 적으면 그 이름으로 부른다
  war: { name: '전사', rare: 1, w: 'war', cl: 'war', choke: 'swing', hp: 130, mp: 40, atk: 22, def: 20, spd: 0.45, A: 'taunt' },
  rog: { name: '도적', rare: 1, w: 'rog', cl: 'sin', choke: 'seen', hp: 85, mp: 40, atk: 21, def: 8, spd: 0.75, A: 'stab' },
  mag: { name: '마법사', rare: 1, men: true, w: 'mag', cl: 'mage', choke: 'burst', hp: 72, mp: 60, atk: 32, def: 5, spd: 0.45, A: 'fire' },
  cle: { name: '사제', rare: 1, w: 'cle', cl: 'heal', choke: 'ebb', luck: 1, hp: 92, mp: 60, atk: 17, def: 11, spd: 0.5, A: 'heal' },
  // 아래부터는 캐릭터 가챠로 얻는다
  arc: { name: '궁수', rare: 2, w: 'rog', cl: 'arch', choke: 'astray', hp: 80, mp: 45, atk: 26, def: 6, spd: 0.65, range: 4, A: 'snipe' },
  lan: { name: '창병', rare: 2, w: 'war', cl: 'tank', choke: 'open', hp: 115, mp: 40, atk: 24, def: 15, spd: 0.5, range: 2, A: 'guard' },
  hex: { name: '주술사', rare: 2, w: 'mag', cl: 'sup', choke: 'drain', luck: -1, hp: 78, mp: 70, atk: 27, def: 6, spd: 0.55, A: 'plague' },
  ber: { name: '광전사', rare: 2, men: true, w: 'war', cl: 'war', choke: 'swing', hp: 120, mp: 45, atk: 34, def: 8, spd: 0.6, A: 'gale', An: '광란' },
};
// 고치기 전의 기본 캐릭터. 운영 화면에서 고친 값은 이 위에 덮어쓴다. 서버에는 'cbase' + 직업 아이디로 바뀐 값만 저장한다
const ORIGIN = JSON.parse(JSON.stringify(HEROES)), baseOf = id => { const k = /^cbase([a-z]{3})$/.exec(id)?.[1]; return Object.prototype.hasOwnProperty.call(ORIGIN, k || '') ? k : null; };
// 일반 공격은 PACE배 자주 때리고 한 번의 피해는 PACE로 나눈다. 1초에 주는 피해는 같다. 화면에는 spd × PACE를 보여준다
const PACE = 2;
// 체력은 표에 적힌 값의 4배로 쓴다. 자동 전투가 너무 빨리 끝나지 않게 하는 값이다 (용병, 장비, 적 모두)
const LIFE = 4;
// 스킬은 가챠로만 얻는다. 피해와 치유는 공격 × mult, 방어막은 shield[0] + 방어 × shield[1]. 효과는 arena.js의 CAST에 있다
const SKILLS = {
  taunt: { name: '방패 세우기', cost: 13, shield: [40, 3], desc: '큰 방어막을 얻고, 2칸 안의 적이 3초 동안 나만 노린다' },
  guard: { name: '방벽', cost: 15, shield: [35, 2], desc: '나와 옆 칸 아군 모두에게 방어막을 준다' },
  snipe: { name: '저격', cost: 13, pierce: true, mult: 2.4, desc: '사거리 안에서 체력이 가장 적은 적에게 방어를 무시하고 240% 피해' },
  plague: { name: '역병', cost: 21, mult: 1.3, desc: '대상과 그 옆 칸의 적에게 130% 피해를 주고 4초 동안 공격을 40% 약하게 한다' },
  // 아래는 운영자가 추가하는 캐릭터에게도 줄 수 있다
  spin: { name: '회전베기', cost: 14, mult: 1.1, desc: '2칸 안의 모든 적에게 110% 피해' },
  stab: { name: '급소 찌르기', cost: 11, pierce: true, mult: 2.2, desc: '방어를 무시하고 220% 피해' },
  gale: { name: '질풍', cost: 14, mult: 1.2, desc: '120% 피해를 주고 4초 동안 공격 속도 +60%' },
  fire: { name: '화염구', cost: 19, mult: 1.5, desc: '대상과 그 옆 칸의 적에게 150% 피해' },
  ice: { name: '빙결', cost: 15, mult: 1.3, desc: '130% 피해를 주고 2초 동안 얼린다 (보스는 1초)' },
  heal: { name: '치유', cost: 17, mult: 3, desc: '가장 다친 아군의 체력을 공격력 300%만큼 회복하고 숨도 8 회복' },
  bless: { name: '축복', cost: 19, desc: '4초 동안 아군 모두의 공격 +30%' },
};
const skillOf = (h, s) => { const id = HEROES[h][s]; return { ...SKILLS[id], id, name: HEROES[h][s + 'n'] || SKILLS[id].name }; };
// 운영자가 추가한 캐릭터 데이터 검사. 형식이 틀리면 null
const LIMIT = { hp: [40, 250], mp: [20, 120], atk: [8, 60], def: [0, 50], spd: [0.2, 1.5] };
const r3 = v => Math.round(v * 1000) / 1000, oldSpd = v => 0.55 * (v / 80) ** 0.7;   // 예전 속도(30~200)를 공격 속도로 바꾼다
const text = (v, n) => String(v ?? '').replace(/[<>&"'`]/g, '').trim().slice(0, n);
const png = (v, n) => typeof v === 'string' && v.length <= n && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(v);
const picOk = v => typeof v === 'string' && v.length <= 30000 && /^(sprite:[a-z]{3,8}|data:image\/png;base64,[A-Za-z0-9+/=]+)$/.test(v);
function cleanHero(r) {
  const cl = r?.cl, o = ORIGIN[baseOf(r?.id)]; if (o) r = { ...o, ...r, w: o.w };   // 기본 캐릭터는 바꾼 값만 온다. 무기 종류는 장비가 걸려 있어 바꾸지 않는다
  if (!r || foeOf(r.id) || !/^c[a-z0-9]{5,20}$/.test(r.id) || !text(r.name, 10)) return null;
  const base = baseOf(r.id);
  if (base && !r.img) r = { ...r, img: '' }; else if (!picOk(r.img)) return null;
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  if (!own(SKILLS, r.A) || !['war', 'rog', 'mag', 'cle'].includes(r.w)) return null;
  const h = { name: text(r.name, 10), rare: HRANK[+r.rare] ? +r.rare : 2, w: r.w, cl: own(CLASS, r.cl) ? r.cl : OLDCL[r.w], A: r.A, An: text(r.An, 12), img: r.img };
  h.choke = own(CLASS, cl) && own(CHOKE, r.choke) ? r.choke : CLASS[h.cl].choke;   // 클래스 없이 저장된 질식 효과는 예전 것이라 쓰지 않는다
  // 모션 시트와 스킬 효과 (없어도 된다). rows: 대기, 공격, 스킬, 맞음, 쓰러짐 줄에 그림이 있는지
  if (png(r.sheet, 200000) && /^1[01]{4}$/.test(r.rows)) { h.sheet = r.sheet; h.rows = r.rows; }
  if (png(r.fxA, 80000)) h.fxA = r.fxA;
  if ([1, 2, 3, 4].includes(+r.range)) h.range = +r.range;   // 없으면 무기로 정한다
  const spd = +r.spd >= 10 ? oldSpd(+r.spd) : +r.spd;
  for (const k in LIMIT) { const v = Math.min(LIMIT[k][1], Math.max(LIMIT[k][0], (k === 'spd' ? spd : +r[k]) || 0)); h[k] = k === 'spd' ? Math.round(v * 100) / 100 : Math.round(v); }
  return h;
}
const SLOTS = { w: '무기', a: '갑옷', t: '장신구' };
const it = (name, slot, rare, st, who) => ({ name, slot, rare, st, who });
const ITEMS = {
  war1: it('낡은 장검', 'w', 1, { atk: 3 }, 'war'), war2: it('기사의 대검', 'w', 2, { atk: 4, def: 2 }, 'war'), war3: it('용살검', 'w', 3, { atk: 6, hp: 10 }, 'war'),
  rog1: it('녹슨 단검', 'w', 1, { atk: 2, spd: 0.02 }, 'rog'), rog2: it('쌍둥이 칼날', 'w', 2, { atk: 3, spd: 0.03 }, 'rog'), rog3: it('그림자 송곳니', 'w', 3, { atk: 5, spd: 0.05 }, 'rog'),
  mag1: it('참나무 지팡이', 'w', 1, { atk: 3 }, 'mag'), mag2: it('수정 지팡이', 'w', 2, { atk: 4, mp: 4 }, 'mag'), mag3: it('별의 지팡이', 'w', 3, { atk: 6, mp: 10 }, 'mag'),
  cle1: it('나무 철퇴', 'w', 1, { atk: 2, hp: 6 }, 'cle'), cle2: it('은빛 홀', 'w', 2, { atk: 3, mp: 5 }, 'cle'), cle3: it('새벽의 성배', 'w', 3, { atk: 4, mp: 10, spd: 0.03 }, 'cle'),
  arm1: it('가죽 갑옷', 'a', 1, { def: 3, hp: 6 }), arm2: it('사슬 갑옷', 'a', 2, { def: 4, hp: 8 }), arm3: it('수호자의 판금', 'a', 3, { def: 6, hp: 16 }),
  tri1: it('여행자의 반지', 't', 1, { spd: 0.03 }), tri2: it('고요의 목걸이', 't', 2, { mp: 6, spd: 0.03 }), tri3: it('질주의 부적', 't', 3, { spd: 0.05, atk: 2 }),
};
const FOES = {
  slime: { name: '슬라임', hp: 62, atk: 15, def: 3, spd: 0.4, trait: 'wild' },
  bat: { name: '동굴박쥐', hp: 44, atk: 13, def: 0, spd: 0.7, trait: 'fly' },
  goblin: { name: '고블린', hp: 82, atk: 20, def: 8, spd: 0.52, trait: 'hunt' },
  skel: { name: '해골병사', hp: 100, atk: 25, def: 18, spd: 0.48, trait: 'guard', luck: -1 },
  golem: { name: '바위골렘', hp: 330, atk: 33, def: 30, spd: 0.4, boss: 1, trait: 'boss' },
  dragon: { name: '붉은 용', hp: 620, atk: 40, def: 24, spd: 0.6, boss: 1, trait: 'boss', luck: -2 },
};
// 몬스터의 이름과 그림은 운영 화면에서 바꿀 수 있다. 서버에는 'cfoe' + 몬스터 아이디로 바뀐 값만 저장한다. 능력치는 바꾸지 않는다
// 아직 나오지 않는 몬스터. 그림, 이름, 성향만 정해 두고 능력치는 등급별 기본값을 쓴다 (1~3 일반, 4 보스). 스테이지를 만들 때 위로 옮기며 따로 정한다
const RANK = { 1: { hp: 60, atk: 15, def: 3, spd: 0.5 }, 2: { hp: 85, atk: 20, def: 8, spd: 0.5 }, 3: { hp: 120, atk: 27, def: 14, spd: 0.48 }, 4: { hp: 420, atk: 36, def: 26, spd: 0.5, boss: 1 } };
`rat 굶주린_쥐 1 wild|raven 까마귀 1 fly|wasp 붉은_말벌 1 fly|snake 살무사 1 hunt|spider 독거미 1 hunt|toad 늪두꺼비 1 wild|worm 피거머리 1 wild|jelly 푸른젤리 1 wild|kobold 코볼트 1 hunt|shroom 독버섯 1 wild|imp 그림자_임프 1 hunt|eye 떠도는_눈 1 fly|skull 떠도는_해골 1 fly
wolf 잿빛_늑대 2 hunt|scorp 왕전갈 2 wild|bear 회색_곰 2 wild|hobgob 홉고블린 2 hunt|gnoll 놀 2 hunt|orc 오크 2 wild|orcwiz 오크_주술사 2 hunt|ghoul 구울 2 hunt|mummy 미라 2 wild|wraith 원혼 2 fly|drake 늪_비룡 2 wild|fireel 불의_정령 2 wild|waterel 물의_정령 2 wild|ghost 장막_유령 2 fly|hound 지옥개 2 hunt|hgato 밤고양이 2 hunt|burner 불타는_망자 2 wild|revenan 붉은_망자 2 guard|fskull 불타는_해골 2 fly
orcwar 오크_전사 3 guard|ogre 오우거 3 wild|troll 트롤 3 wild|wight 망령_기사 3 guard|vampire 흡혈귀 3 hunt|necro 강령술사 3 hunt|dknight 죽음의_기사 3 guard|reddev 붉은_악마 3 hunt|icedev 얼음_악마 3 guard|hellkni 지옥_기사 3 guard|gargoyl 가고일 3 guard|treant 고목_괴물 3 guard|horror 이름_없는_것 3 wild|death 침묵의_망령 3 fly|hbeast 뿔_악마 3 wild|nmare 악몽마 3 hunt|heretic 타락한_사제 3 hunt
minotau 미노타우로스 4 boss|cyclops 외눈_거인 4 boss|giant 서리_거인 4 boss|lich 리치 4 boss|fiend 지옥_군주 4 boss|irongol 강철_골렘 4 boss|beast 붉은_야수 4 boss|hydra 히드라 4 boss|bonedra 뼈_용 4 boss|icedra 서리_용 4 boss|shadra 그림자_용 4 boss|demon 사슬_악마 4 boss`.split(/[|\n]/).forEach(t => { const [k, name, rank, trait] = t.split(' '); FOES[k] = { name: name.replaceAll('_', ' '), ...RANK[rank], trait, wait: 1 }; });
const FOENAME = Object.fromEntries(Object.entries(FOES).map(([k, f]) => [k, f.name])), foeOf = id => { const k = /^cfoe([a-z]{3,8})$/.exec(id)?.[1]; return Object.prototype.hasOwnProperty.call(FOENAME, k || '') ? k : null; };
function cleanFoe(r) {
  const k = foeOf(r?.id); if (!k) return null;
  const f = { name: text(r.name, 10) || FOENAME[k] };
  if (r.img) { if (!picOk(r.img)) return null; f.img = r.img; }
  if (png(r.sheet, 200000) && /^1[01]{4}$/.test(r.rows)) { f.sheet = r.sheet; f.rows = r.rows; }
  return f;
}
const TRAITS = {
  wild: { name: '제멋대로', desc: '가장 가까운 용병을 공격' },
  fly: { name: '비행', desc: '유닛을 넘어 날아가 가장 뒤의 용병을 공격' },
  hunt: { name: '사냥꾼', desc: '체력이 가장 적은 용병을 쫓아가 공격' },
  guard: { name: '호위병', desc: '방어가 높다. 방어를 무시하는 스킬이 잘 듣는다' },
  boss: { name: '보스', desc: '6초마다 대상과 그 옆 칸을 함께 공격' },
};
const PARTY = ['war', 'rog', 'mag', 'cle']; // 기본 편성
const STAGES = [
  { name: '숲 어귀', foes: ['slime', 'slime', 'slime', 'slime'], pow: 1.2 },
  { name: '박쥐 굴', foes: ['slime', 'slime', 'bat', 'bat', 'bat'], pow: 1.4 },
  { name: '골렘의 문', foes: ['golem', 'slime', 'slime'], pow: 1.3 },
  { name: '고블린 야영지', foes: ['goblin', 'goblin', 'goblin', 'goblin', 'bat'], pow: 1.4 },
  { name: '잊힌 묘지', foes: ['skel', 'skel', 'skel', 'goblin', 'goblin'], pow: 1.5 },
  { name: '용의 둥지', foes: ['dragon', 'bat', 'bat'], pow: 1.3 },
];
const MAXLV = 5;
// 가챠 3종. 캐릭터와 장비의 rate는 등급별 확률(%), 스킬의 rate는 봉인된 스킬이 나올 확률(%), party는 출전 중인 용병의 스킬일 확률(%)
const GACHA = {
  hero: { cost: 200, rate: { 1: 50, 2: 33, 3: 12, 4: 4, 5: 1 }, refund: 80 },
  skill: { cost: 150, rate: 60, pity: 3, party: 70 },
  gear: { cost: 100, rate: { 1: 55, 2: 32, 3: 13 }, pity: 10, refund: 40 },
};

// ---- 용병 ---- g.heroes[아이디] = 한 사람. job은 직업(HEROES의 키). 아이디는 계정 안에서 고유하고 은퇴해도 다시 쓰지 않는다 (기본 4명은 직업 이름이 아이디)
const CAP = 20;
const FIELD = 4, WIDE = 6, SIZE = 10, TEAMS = 3;   // 한 전투에 서는 사람(원정 WIDE번째 칸부터는 한 명 더), 한 파티에 넣는 사람, 파티 수
const MEN = ['찰스', '톰', '네드', '잭', '윌', '로빈', '휴', '월터', '랠프', '사이먼', '피터', '에드', '길버트', '헨리', '조지', '배질', '덩컨', '앨런', '루크', '바트', '샘', '핀', '해럴드', '오언'];
const NAMES = [...MEN, '마사', '베스', '앨리스', '에마', '메그', '넬', '조앤', '아그네스', '이디스', '로즈', '모드', '애니', '시빌', '틸다', '키티', '헬렌'];
const rookie = job => ({ job, lv: 1, eq: {}, sk: { A: 0 }, xp: 0 });
// ---- 경험치와 레벨 ---- 이기면 싸운 용병은 모두, 대기석은 절반을 얻는다. 레벨마다 체력, 공격, 방어 +1% (은퇴로 얻는 강화 lv와는 다르다)
const TOP = 30, GROW = 0.01, need = L => L < 10 ? 60 : L < 20 ? 150 : 400;     // need: 레벨 L에서 다음 레벨까지 필요한 경험치
function level(H) { let L = 1, x = H.xp || 0; while (L < TOP && x >= need(L)) x -= need(L++); return { L, x: L < TOP ? x : 0, need: L < TOP ? need(L) : 0 }; }
// 특성: 10, 20, 30레벨에 다섯 갈래(AXES) 중 하나씩 고른다. 한 번 고르면 망각의 물약 없이는 바꿀 수 없다. H.pk = { 10: 'wake', ... }. 효과는 arena.js
const AXES = { atk: '공격', def: '방어', spd: '공격 속도', air: '숨', skl: '스킬' };
const PERKS = {
  first: { lv: 10, ax: 'atk', name: '첫 일격', desc: '전투에서 처음 때리는 일반 공격의 피해가 5배' },
  hide: { lv: 10, ax: 'def', name: '두꺼운 가죽', desc: '최대 체력의 18%만큼 방어막을 두르고 싸움을 시작한다' },
  quick: { lv: 10, ax: 'spd', name: '빠른 손', desc: '공격 속도 +18%' },
  wake: { lv: 10, ax: 'air', name: '질긴 숨통', desc: '질식이 절반만 이어진다 (3초면 1.5초)' },
  keen: { lv: 10, ax: 'skl', name: '갈고닦은 기술', desc: '스킬의 피해, 치유, 방어막 +12%' },
  exec: { lv: 20, ax: 'atk', name: '마무리', desc: '체력이 40% 이하인 적에게 주는 피해 +30%' },
  last: { lv: 20, ax: 'def', name: '버티기', desc: '전투마다 한 번, 쓰러질 공격을 버티고 체력 20%로 일어선다' },
  flurry: { lv: 20, ax: 'spd', name: '몰아치기', desc: '일반 공격을 할 때마다 공격 속도 +2%, 최대 +30%' },
  thrift: { lv: 20, ax: 'air', name: '아낀 숨', desc: '스킬에 쓰는 숨 -10%' },
  after: { lv: 20, ax: 'skl', name: '이어 치기', desc: '스킬을 쓴 다음 첫 일반 공격의 피해가 2배' },
  venge: { lv: 30, ax: 'atk', name: '복수', desc: '쓰러진 동료 한 명마다 주는 피해 +25%' },
  blood: { lv: 30, ax: 'def', name: '피의 맛', desc: '적에게 준 피해의 15%만큼 체력을 회복한다' },
  frenzy: { lv: 30, ax: 'spd', name: '피 냄새', desc: '쓰러진 적 하나마다 공격 속도 +20%' },
  edge: { lv: 30, ax: 'air', name: '마지막 숨', desc: '숨이 30% 미만이어도 느려지지 않고, 그동안 주는 피해 +35%' },
  echo: { lv: 30, ax: 'skl', name: '메아리', desc: '세 번째 스킬마다 피해, 치유, 방어막이 1.5배' },
};
const TIERS = [10, 20, 30], perksOf = H => TIERS.map(t => H.pk?.[t]).filter(k => PERKS[k]);
const perkDue = (g, id) => TIERS.filter(t => level(g.heroes[id]).L >= t && !PERKS[g.heroes[id].pk?.[t]]);   // 아직 고르지 않은 단계
const fighting = (g, id) => !!(g.run && g.run.phase !== 'end' && g.run.party.includes(id)) || !!(g.battle && !g.battle.over && (g.battle.heroes.some(u => u.id === id) || g.battle.bench?.includes(id)));
function setPerk(g, id, k) {
  const H = g.heroes[id], P = Object.prototype.hasOwnProperty.call(PERKS, k) && PERKS[k]; if (!H || !P || level(H).L < P.lv || PERKS[H.pk?.[P.lv]]) return false;
  (H.pk ||= {})[P.lv] = k; return true;
}
// ---- 상점 ---- 산 물건은 g.goods에 개수로 남는다
const GOODS = { forget: { name: '망각의 물약', cost: 300, desc: '용병 한 명의 특성 하나를 지우고 다시 고르게 한다' } };
function buy(g, k) { const G = GOODS[k]; if (!G || g.gold < G.cost) return false; g.gold -= G.cost; (g.goods ||= {})[k] = (g.goods[k] || 0) + 1; return true; }
// 원정이나 전투 중에는 쓸 수 없다
function forget(g, id, t) { const H = g.heroes[id]; if (!H?.pk?.[t] || !(g.goods?.forget > 0) || fighting(g, id)) return false; g.goods.forget--; delete H.pk[t]; return true; }
// ---- 훈련소와 의뢰 ---- 실제 시간이 흐르는 동안 자리를 비우고, 돌아오면 받는다. 그동안은 싸울 수 없다. hour: 걸리는 시간
// 훈련소: 아무 용병이나 DESKS명까지. 수업료를 내고 정해진 경험치를 얻는다. g.train = [{ id, k, at, end }]
const DESKS = 3, SCHOOL = {
  basic: { name: '기초 훈련', hour: 1, xp: 60, cost: 50, desc: '허수아비를 상대로 자세부터 고친다' },
  drill: { name: '실전 훈련', hour: 4, xp: 200, cost: 150, desc: '은퇴한 용병과 날 선 무기로 겨룬다' },
  hell: { name: '지옥 훈련', hour: 8, xp: 360, cost: 250, desc: '숨이 막힐 때까지 밤새 뛴다' },
};
// 의뢰: 파티를 보내면 떠난 용병들의 레벨 합 × pay 만큼 골드를 벌어 온다. 금액은 떠날 때 정한다. g.jobs = [{ ids, team, k, at, end, gold }]
const JOBS = {
  watch: { name: '묘지 야경', hour: 1, pay: 2, desc: '죽은 자가 일어나지 않는지 지켜본다' },
  guard: { name: '상단 호위', hour: 4, pay: 7, desc: '숲길을 지나는 마차를 지킨다' },
  mine: { name: '폐광 수색', hour: 8, pay: 12, desc: '돌아오지 않은 광부들을 찾는다' },
};
const HOUR = 3600e3, hasOwn = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const away = (g, id) => (g.train || []).some(x => x.id === id) ? 'train' : (g.jobs || []).some(x => x.ids.includes(id)) ? 'job' : '';   // 자리를 비운 까닭
const ready = (g, L = g.party) => L.filter(h => !away(g, h));          // 지금 싸우러 갈 수 있는 사람
const idle = (g, L) => ready(g, L).filter(h => !fighting(g, h));       // 지금 맡기거나 보낼 수 있는 사람
const leftOf = (x, now = Date.now()) => Math.max(0, Math.min(x.end - x.at, x.end - now));   // 남은 시간. 기기 시계를 뒤로 돌려도 처음보다 길어지지 않는다
function enroll(g, id, k, now = Date.now()) {
  const S = hasOwn(SCHOOL, k) && SCHOOL[k]; if (!S || !mercs(g).includes(id) || !idle(g, [id]).length || g.train.length >= DESKS || g.gold < S.cost || level(g.heroes[id]).L >= TOP) return false;
  g.gold -= S.cost; g.train.push({ id, k, at: now, end: now + S.hour * HOUR }); return true;
}
// 끝났으면 경험치를 받고, 아직이면 수업료를 돌려받고 나온다
function graduate(g, id, now = Date.now()) {
  const i = g.train.findIndex(x => x.id === id); if (i < 0) return null;
  const x = g.train[i], S = SCHOOL[x.k], H = g.heroes[id], from = level(H).L, done = !leftOf(x, now); g.train.splice(i, 1);
  if (done) H.xp = (H.xp || 0) + S.xp; else g.gold += S.cost;
  return { name: H.name, done, xp: done ? S.xp : 0, gold: done ? 0 : S.cost, from, to: level(H).L };
}
const wage = (g, ids, k) => JOBS[k].pay * ids.reduce((n, h) => n + level(g.heroes[h]).L, 0);
function dispatch(g, team, k, now = Date.now()) {
  const L = team === g.cur ? g.party : g.teams[team], ids = L && hasOwn(JOBS, k) ? idle(g, L) : []; if (!ids.length || g.jobs.some(x => x.team === team)) return false;
  g.jobs.push({ ids, team, k, at: now, end: now + JOBS[k].hour * HOUR, gold: wage(g, ids, k) }); return true;
}
// 끝났으면 골드를 받고, 아직이면 빈손으로 불러들인다
function recall(g, team, now = Date.now()) {
  const i = g.jobs.findIndex(x => x.team === team); if (i < 0) return null;
  const [x] = g.jobs.splice(i, 1), done = !leftOf(x, now); if (done) g.gold += x.gold; return { done, gold: done ? x.gold : 0, n: x.ids.length };
}
const finished = (g, now = Date.now()) => [...g.train, ...g.jobs].filter(x => !leftOf(x, now)).length;
// ---- 주점 탁자 ---- g.seat = 대표 용병 네 자리. 고르지 않은 자리는 파티에서, 모자라면 나머지에서 채운다
function seated(g) {
  const all = mercs(g), pick = [0, 1, 2, 3].map(i => all.includes(g.seat[i]) ? g.seat[i] : null), rest = [...new Set([...g.party, ...all])].filter(h => !pick.includes(h) && !away(g, h));
  return pick.map(h => h || rest.shift() || null);
}
function sit(g, i, id) { if (!(i >= 0 && i < 4) || id && !mercs(g).includes(id)) return false; const S = Array.from({ length: 4 }, (_, k) => g.seat[k] || null), old = id ? S.indexOf(id) : -1; if (old >= 0) S[old] = S[i]; S[i] = id || null; g.seat = S; return true; }
const mercs = g => Object.keys(g.heroes).filter(h => HEROES[g.heroes[h].job]);   // 직업이 삭제된 용병은 기록만 남기고 뺀다
// 안 쓰는 이름부터 고른다. 다 쓰면 겹칠 수 있다
function pickName(g, job, rnd) { const all = HEROES[job].men ? MEN : NAMES, used = Object.values(g.heroes).map(H => H.name), free = all.filter(n => !used.includes(n)); return any(free.length ? free : all, rnd); }
function recruit(g, job, rnd = Math.random) {
  if (!HEROES[job] || mercs(g).length >= CAP) return null;
  const id = 'm' + (g.seq = (g.seq || 0) + 1), H = rookie(job); H.name = pickName(g, job, rnd); g.heroes[id] = H;
  return id;
}
// ---- 우편 ---- 운영자가 보낸 선물. rows: [{id, gift: [{t: 'gold'|'hero'|'gear', id, n, lv, sk}]}]. g.mail = {upto: 여기까지 모두 받음, got: 그 뒤로 받은 번호}
const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
const unread = (g, rows) => rows.filter(r => r.id > g.mail.upto && !g.mail.got.includes(r.id));
const xpOf = L => { let x = 0; for (let i = 1; i < Math.min(L, TOP); i++) x += need(i); return x; };   // 레벨 L이 되는 데 드는 경험치
// 우편 하나를 받는다. 못 받으면 아무것도 바뀌지 않고 why에 까닭이 담긴다 (full: 자리 부족, gone: 없어진 캐릭터)
function claim(g, rows, id, rnd = Math.random) {
  const m = unread(g, rows).find(r => r.id === id); if (!m) return { why: 'none' };
  const L = m.gift, room = CAP - mercs(g).length, want = L.reduce((n, x) => n + (x.t === 'hero' ? x.n : 0), 0), refund = { gold: 0 };
  if (L.some(x => x.t === 'hero' && !has(HEROES, x.id) || x.t === 'gear' && !has(ITEMS, x.id))) return { why: 'gone' };
  if (want > room) return { why: 'full', short: want - room };
  for (const x of L) {
    if (x.t === 'gold') g.gold += x.n;
    if (x.t === 'hero') for (let i = 0; i < x.n; i++) { const H = g.heroes[recruit(g, x.id, rnd)]; H.xp = xpOf(x.lv); H.sk.A = +x.sk ? 1 : 0; }
    if (x.t === 'gear') for (let i = 0; i < x.n; i++) if ((g.inv[x.id] || 0) >= MAXLV) { g.gold += GACHA.gear.refund; refund.gold += GACHA.gear.refund; } else g.inv[x.id] = (g.inv[x.id] || 0) + 1;
  }
  g.mail.got.push(id); const left = unread(g, rows).map(r => r.id);
  g.mail.upto = Math.max(g.mail.upto, left.length ? Math.min(...left) - 1 : Math.max(...rows.map(r => r.id))); g.mail.got = g.mail.got.filter(i => i > g.mail.upto);
  return { ok: true, refund: refund.gold };
}
// 저장 데이터를 현재 캐릭터 목록에 맞춘다
function sync(g) {
  // 직업마다 한 명이던 예전 저장: 보유한 직업을 한 사람으로 옮긴다. own도 없던 더 예전 저장은 쓰던 흔적으로 판단한다
  for (const h in g.heroes) { const H = g.heroes[h]; if (H.job) continue;
    const lv = g.own ? g.own[h] : PARTY.includes(h) || g.party?.includes(h) || H.sk.A || H.sk.B || Object.keys(H.eq).length || H.cnt?.atk || H.cnt?.def ? 1 : 0;
    if (lv) Object.assign(H, { job: h, lv }); else delete g.heroes[h]; }
  delete g.own;
  if (!(g.mail?.upto >= 0 && Array.isArray(g.mail.got))) g.mail = { upto: 0, got: [] };
  // 스킬이 둘이던 예전 저장: 레벨을 합쳐 하나로 만든다
  const one = (k, H) => { if (!k) return; if ('B' in k) { k.A = Math.min(MAXLV, k.A + k.B); delete k.B; } if (k.A > 1) { if (H) H.xp = (H.xp || 0) + SCROLL * (k.A - 1); k.A = 1; } };   // 스킬 레벨이 따로 있던 저장: 배운 것만 남기고 오른 레벨은 경험치로 돌려준다
  for (const h in g.heroes) one(g.heroes[h].sk, g.heroes[h]); for (const H of g.dead || []) one(H.sk, H); for (const h in g.run?.sk || {}) one(g.run.sk[h]);
  // 레벨 체계를 30까지로 바꾸면서 모든 용병을 한 번 레벨 1로 되돌린다
  const relv = !(g.lvv >= 2); if (relv) { if (Object.values(g.heroes).some(H => H.xp > 0)) g.lvmsg = 1; for (const H of Object.values(g.heroes)) { H.xp = 0; delete H.pk; } g.lvv = 2; if (g.battle && !g.battle.over) g.battle = null; }
  for (const h in g.heroes) { const H = g.heroes[h]; delete H.save; if (HEROES[H.job]) H.name ||= pickName(g, H.job, Math.random); else H.eq = {}; }
  for (const job of PARTY) if (mercs(g).length < 4) recruit(g, job);
  g.train = (g.train || []).filter(x => mercs(g).includes(x.id) && hasOwn(SCHOOL, x.k)); g.seat = (g.seat || []).map(h => g.heroes[h] ? h : null);
  g.jobs = (g.jobs || []).map(x => ({ ...x, ids: x.ids.filter(h => mercs(g).includes(h)) })).filter(x => x.ids.length && hasOwn(JOBS, x.k));
  g.pity ||= { gear: 0 }; g.pity.skill ??= 0;
  // 파티 3개. g.party는 지금 고른 파티고, teams의 그 칸은 파티를 바꿀 때 채운다. 잃은 용병의 자리는 네 명까지만 다른 용병이 채운다
  const all = mercs(g), real = L => L.filter((h, i) => all.includes(h) && L.indexOf(h) === i).slice(0, SIZE), old = g.party || PARTY, p = real(old);
  let lack = Math.min(FIELD, old.length) - p.length;
  g.party = old.map((h, i) => p.includes(h) && old.indexOf(h) === i ? h : lack-- > 0 && all.find(x => !p.includes(x) && p.push(x))).filter(Boolean).slice(0, SIZE);
  g.cur = [0, 1, 2].includes(g.cur) ? g.cur : 0; g.teams = Array.from({ length: TEAMS }, (_, i) => i === g.cur ? g.party : real(g.teams?.[i] || []));
  if (g.run && g.run.phase !== 'end' && g.run.party.some(h => !all.includes(h))) g.run = null;
  // 턴제였던 예전 저장: 하던 전투는 없던 일로 하고, 원정은 그 칸 앞에서 다시 시작한다
  const r = g.run; if (r && !r.lives && r.phase !== 'end') { r.lives = RUN.lives; r.base = Object.fromEntries(r.party.map(h => [h, stats(g, h)])); }
  if (r && r.phase !== 'end' && r.base[r.party[0]].spd >= 10) for (const h of r.party) r.base[h] = stats(g, h);   // 속도를 공격 속도로 바꾸기 전의 원정
  if (relv && r && r.phase !== 'end') for (const h of r.party) r.base[h] = stats(g, h);
  const b = g.battle; if (b && (b.v !== 4 || b.run && !r || b.heroes.some(u => !all.includes(u.id)) || b.foes.some(f => !FOES[f.kind]))) g.battle = null;
  if (g.battle) g.battle.bench = (g.battle.bench || []).filter(h => all.includes(h));
  if (r?.phase === 'fight' && !g.battle) r.phase = 'path';
  return g;
}
// slot 자리에 넣는다. 그 자리에 있던 용병은 빠지고, 이미 파티에 있던 용병이면 자리를 서로 바꾼다. 맨 끝 다음 자리면 새로 들어간다
function place(g, id, slot = g.party.length) {
  const P = g.party, old = P.indexOf(id); if (!mercs(g).includes(id) || slot < 0 || slot >= SIZE || slot > P.length || old >= 0 && slot === P.length) return false;
  if (old >= 0) P[old] = P[slot]; P[slot] = id; return true;
}
function leave(g, id) { const i = g.party.indexOf(id); if (i < 0) return false; g.party.splice(i, 1); return true; }
function team(g, i) { if (!g.teams[i]) return; g.teams[g.cur] = g.party; g.cur = i; g.party = g.teams[i]; }
const teamsOf = (g, id) => g.teams.map((L, i) => (i === g.cur ? g.party : L).includes(id) ? i : -1).filter(i => i >= 0);   // 이 용병이 들어 있는 파티 번호들
// 은퇴: 같은 직업의 다른 용병에게 강화를 물려준다. 물려줄 사람이 없으면 골드를 받는다
const busyMerc = (g, id) => !!teamsOf(g, id).length || !!away(g, id) || !!(g.run && g.run.phase !== 'end' && g.run.party.includes(id)) || !!(g.battle && !g.battle.over && (g.battle.heroes.some(u => u.id === id) || g.battle.bench.includes(id)));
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
  v: 1, lvv: 2, gold: 500, cleared: 0, inv: {}, battle: null, seq: 0, mail: { upto: 0, got: [] },
  heroes: Object.fromEntries(PARTY.map(h => [h, rookie(h)])), party: null,
});
const itemStats = (id, lv) => Object.fromEntries(Object.entries(ITEMS[id].st).map(([k, v]) => [k, (k === 'spd' ? r3 : Math.round)(v * (k === 'hp' ? LIFE : 1) * (1 + 0.1 * (lv - 1)))]));
function stats(g, id, bare) {          // bare: 장비를 뺀 능력치
  const { hp, mp, atk, def, spd } = HEROES[g.heroes[id].job], m = (1 + 0.05 * (g.heroes[id].lv - 1)) * (1 + GROW * (level(g.heroes[id]).L - 1)), up = v => Math.round(v * m), s = { hp: up(hp) * LIFE, mp, atk: up(atk), def: up(def), spd };
  if (!bare) for (const e of Object.values(g.heroes[id].eq)) if (e) for (const [k, v] of Object.entries(itemStats(e, g.inv[e]))) s[k] = r3(s[k] + v);
  return s;
}
const wearer = (g, item) => Object.keys(g.heroes).find(h => g.heroes[h].eq[ITEMS[item].slot] === item);
function equip(g, hero, item) {
  const s = ITEMS[item].slot, w = wearer(g, item);
  if (!g.inv[item] || (ITEMS[item].who && ITEMS[item].who !== HEROES[g.heroes[hero].job].w)) return;
  if (w) delete g.heroes[w].eq[s];
  if (w === hero) return;
  const old = g.heroes[hero].eq[s]; g.heroes[hero].eq[s] = item;
  if (w && old && fits(g, w, old)) g.heroes[w].eq[s] = old;            // 다른 용병이 끼던 것이면 서로 바꾼다
}
const fits = (g, id, item) => !ITEMS[item].who || ITEMS[item].who === HEROES[g.heroes[id].job].w;
// 장비 추천 점수. 공격력 × 공격 속도와 버티는 힘(체력, 방어)이 몇 배가 되는지로 잰다. 앞에서 싸우는 전사 계열은 버티는 힘을 더 친다
function worth(g, id, item) {
  const s = stats(g, id, true), a = itemStats(item, g.inv[item]), n = k => s[k] + (a[k] || 0), ln = (x, y) => Math.log(x / y);
  return ln(n('atk') * n('spd'), s.atk * s.spd) + (HEROES[g.heroes[id].job].w === 'war' ? 1.2 : 0.5) * ln(n('hp') * (60 + n('def')), s.hp * (60 + s.def)) + 0.5 * ln(n('mp'), s.mp);
}
// ids의 용병에게 장비를 가장 어울리게 나눈다. 다른 파티에 있는 용병의 장비는 건드리지 않는다. 바뀐 칸 수를 돌려준다
function autoEquip(g, ids) {
  const was = ids.map(h => ({ ...g.heroes[h].eq })), pool = Object.keys(g.inv).filter(i => { const w = wearer(g, i); return !w || ids.includes(w) || !teamsOf(g, w).length; });
  strip(g, ids);
  const P = ids.flatMap(h => pool.filter(i => fits(g, h, i)).map(i => ({ h, i, s: ITEMS[i].slot, v: worth(g, h, i) }))).sort((a, b) => b.v - a.v), used = new Set();
  for (const { h, i, s } of P) if (!used.has(i) && !g.heroes[h].eq[s]) { const w = wearer(g, i); if (w) delete g.heroes[w].eq[s]; g.heroes[h].eq[s] = i; used.add(i); }
  return ids.reduce((n, h, k) => n + Object.keys(SLOTS).filter(s => was[k][s] !== g.heroes[h].eq[s]).length, 0);
}
function strip(g, ids) { for (const h of ids) g.heroes[h].eq = {}; }
const learned = (g, h) => g.run?.phase === 'fight' ? g.run.sk[h] : g.heroes[h].sk;   // 원정 중에는 출발할 때의 스킬을 쓴다
const SCROLL = 60;   // 이미 배운 스킬의 두루마리가 주는 경험치
const any = (a, rnd) => a[Math.floor(rnd() * a.length)];
function rollRare(rate, has, rnd) {   // 비어 있는 등급은 빼고 나머지 확률로 뽑는다
  const rs = Object.keys(rate).map(Number).filter(has); let r = rnd() * rs.reduce((n, k) => n + rate[k], 0);
  return rs.find(k => (r -= rate[k]) < 0) || rs[rs.length - 1];
}
// 지금 실제로 나오는 확률(%). 용병이 없는 등급은 빠지고 그만큼 나머지가 올라간다
function heroOdds() { const R = GACHA.hero.rate, on = Object.keys(R).filter(k => Object.values(HEROES).some(H => H.rare === +k)), n = on.reduce((a, k) => a + R[k], 0); return Object.fromEntries(on.map(k => [k, 100 * R[k] / n])); }
function pullHero(g, rnd = Math.random) {
  const G = GACHA.hero, all = Object.keys(HEROES), have = new Set(mercs(g).map(h => g.heroes[h].job));
  if (g.gold < G.cost || mercs(g).length >= CAP) return null;
  g.gold -= G.cost;
  const r = rollRare(G.rate, k => all.some(j => HEROES[j].rare === k), rnd), job = any(all.filter(j => HEROES[j].rare === r), rnd);
  const isNew = !have.has(job), id = recruit(g, job, rnd);
  return { type: 'hero', id, job, name: g.heroes[id].name, rare: HEROES[job].rare, isNew };
}
// 두루마리가 나올 수 있는 용병. 스킬을 이미 배웠으면 대신 경험치를 얻으므로 최대 레벨은 뺀다
const skillPool = g => mercs(g).flatMap(h => ['A'].filter(s => !g.heroes[h].sk[s] || level(g.heroes[h]).L < TOP).map(s => [h, s]));
function pullSkill(g, rnd = Math.random) {
  const G = GACHA.skill, pool = skillPool(g);
  if (g.gold < G.cost || !pool.length) return null;
  g.gold -= G.cost; g.pity.skill++;
  const sealed = pool.filter(([h, s]) => !g.heroes[h].sk[s]), open = pool.filter(([h, s]) => g.heroes[h].sk[s]);
  const L = sealed.length && (!open.length || g.pity.skill >= G.pity || rnd() * 100 < G.rate) ? sealed : open;
  const mine = L.filter(([h]) => g.party.includes(h)), rest = L.filter(([h]) => !g.party.includes(h));   // 출전 중인 용병 위주로. 한쪽이 비면 다른 쪽에서
  const [h, s] = any(mine.length && (!rest.length || rnd() * 100 < G.party) ? mine : rest, rnd), H = g.heroes[h], isNew = !H.sk[s];
  if (isNew) { H.sk[s] = 1; g.pity.skill = 0; } else H.xp = (H.xp || 0) + SCROLL;
  return { type: 'skill', hero: h, job: g.heroes[h].job, who: g.heroes[h].name, slot: s, name: skillOf(g.heroes[h].job, s).name, rare: isNew ? 3 : 2, isNew, xp: isNew ? 0 : SCROLL, lv: level(H).L };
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

// ---- 전투 ---- 자리를 정하고 시작을 누르면 스스로 싸운다. 여기서는 전투를 차리고 결과를 정산한다. 싸움 자체는 arena.js
// g.battle = { v: 4, stage, heroes, foes, event, hold, go: 시작했나, over: 결과 }. 싸움에는 무작위가 없어서 이것만 저장하면 같은 결과가 다시 나온다
const COLS = 7, ROWS = 8, MINE = 4;        // 위 4줄(0~3)이 적, 아래 4줄(4~7)이 아군
const rangeOf = job => HEROES[job].range || { war: 1, rog: 1, mag: 3, cle: 3 }[HEROES[job].w];
// 고른 숨: 숨이 at 이상 남아 있는 용병은 주는 피해가 늘고 받는 피해가 준다. 스킬이 없거나 숨을 아끼는 용병이 버티는 힘이다
const CALM = { at: 0.8, hit: 0.5, guard: 0.5 };
// 숨의 흐름. back: 초당 회복, leak: 일반 공격 두 번에 맞아 새는 숨(스킬은 한 번에), low 미만이면 가쁜 숨이라 공격 속도에 slow를 곱한다, sec: 질식 시간, wake: 깨어날 때의 숨
const AIR = { back: 2.1, leak: 2.5, low: 0.3, slow: 0.8, sec: 3, wake: 0.6 };
// 숨이 0이 되면 나오는 질식 효과. 클래스마다 기본값이 있고(CLASS의 choke) 운영 화면에서 바꿀 수 있다. 질식한 동안은 스킬을 쓰지 못하고 숨도 차지 않는다
// sec: 이어지는 시간(없으면 AIR.sec), act: 그동안에도 움직이고 공격하나(없으면 꼼짝 못한다), mult: 그동안 일반 공격의 배수. 효과는 arena.js
const CHOKE = {
  swing: { name: '헛손질', desc: '옆 칸의 아군을 모두 한 번씩 180%로 벤다. 3초 동안 움직이지 못한다' },
  open: { name: '무너진 방패', sec: 2, act: true, desc: '2초 동안 방어가 0이 된다. 두르고 있던 방어막과 도발도 사라진다' },
  burst: { name: '폭주', desc: '2칸 안의 적과 아군 모두에게 240% 피해. 3초 동안 움직이지 못한다' },
  ebb: { name: '거꾸로 흐른 기도', desc: '가장 다친 동료의 체력을 공격의 200%만큼 깎는다(쓰러뜨리지는 않는다). 3초 동안 움직이지 못한다' },
  seen: { name: '들킨 그림자', desc: '3초 동안 움직이지 못하고, 모든 적이 이 용병을 노린다' },
  astray: { name: '눈먼 화살', act: true, desc: '3초 동안 사거리 안에서 가장 다친 아군을 공격한다' },
  drain: { name: '숨 도둑', desc: '다른 아군 모두의 숨을 20%씩 빼앗는다(질식시키지는 않는다). 3초 동안 움직이지 못한다' },
  // 아래는 어느 클래스의 기본값도 아니지만 운영 화면에서 고를 수 있다
  fury: { name: '격분', act: true, mult: 1.8, desc: '3초 동안 적과 아군을 가리지 않고 가장 가까운 상대를 180%로 공격한다' },
  hide: { name: '숨기', desc: '3초 동안 공격을 멈추고 숨는다. 적은 다른 아군을 노린다' },
  pray: { name: '희생', desc: '자기 체력 20%를 바쳐 숨이 가장 적은 동료의 숨을 30% 회복한다. 3초 동안 움직이지 못한다' },
};
// 클래스. 판에 같은 클래스가 2명, 3명이면 아군 모두에게 좋은 효과, 4명, 5명이면 심각한 나쁜 효과가 붙는다(좋은 효과는 사라진다)
// 효과: atk 공격, rate 공격 속도, air 숨 회복, pw 스킬 위력, leak 맞을 때 새는 숨, taken 받는 피해, start 시작 체력에 곱한다. def는 방어에 더한다
// regen: 1초마다 차는(음수면 닳는) 최대 체력의 비율, low: 체력이 절반 이하인 적에게 주는 피해의 배수
const CLASS = {
  war: { name: '전사', choke: 'swing', fx: { 2: [{ atk: 1.1 }, '공격 +10%'], 3: [{ atk: 1.25 }, '공격 +25%'], 4: [{ taken: 1.5 }, '서로 앞다투다 빈틈이 생긴다. 받는 피해 +50%'], 5: [{ taken: 2 }, '서로 앞다투다 빈틈이 생긴다. 받는 피해 2배'] } },
  tank: { name: '탱커', choke: 'open', fx: { 2: [{ def: 10 }, '방어 +10'], 3: [{ def: 25 }, '방어 +25'], 4: [{ atk: 0.6 }, '아무도 나서지 않는다. 공격 -40%'], 5: [{ atk: 0.35 }, '아무도 나서지 않는다. 공격 -65%'] } },
  mage: { name: '마법사', choke: 'burst', fx: { 2: [{ pw: 1.2 }, '스킬의 피해, 치유, 방어막 +20%'], 3: [{ pw: 1.45 }, '스킬의 피해, 치유, 방어막 +45%'], 4: [{ leak: 3 }, '마력이 공기를 태운다. 맞을 때 새는 숨 3배'], 5: [{ leak: 5 }, '마력이 공기를 태운다. 맞을 때 새는 숨 5배'] } },
  heal: { name: '힐러', choke: 'ebb', fx: { 2: [{ regen: 0.005 }, '1초마다 최대 체력의 0.5% 회복'], 3: [{ regen: 0.012 }, '1초마다 최대 체력의 1.2% 회복'], 4: [{ regen: -0.015 }, '기도가 서로 엉킨다. 1초마다 최대 체력의 1.5%를 잃는다'], 5: [{ regen: -0.03 }, '기도가 서로 엉킨다. 1초마다 최대 체력의 3%를 잃는다'] } },
  sin: { name: '암살자', choke: 'seen', fx: { 2: [{ low: 1.2 }, '체력이 절반 이하인 적에게 주는 피해 +20%'], 3: [{ low: 1.45 }, '체력이 절반 이하인 적에게 주는 피해 +45%'], 4: [{ start: 0.6 }, '서로를 믿지 못한다. 체력 40%를 잃고 싸움을 시작한다'], 5: [{ start: 0.35 }, '서로를 믿지 못한다. 체력 65%를 잃고 싸움을 시작한다'] } },
  sup: { name: '서포터', choke: 'drain', fx: { 2: [{ air: 1.3 }, '숨 회복 +30%'], 3: [{ air: 1.7 }, '숨 회복 +70%'], 4: [{ air: 0.3 }, '저마다 다른 박자로 숨을 쉰다. 숨 회복 -70%'], 5: [{ air: 0 }, '저마다 다른 박자로 숨을 쉰다. 숨이 회복되지 않는다'] } },
  arch: { name: '궁수', choke: 'astray', fx: { 2: [{ rate: 1.12 }, '공격 속도 +12%'], 3: [{ rate: 1.25 }, '공격 속도 +25%'], 4: [{ rate: 0.6 }, '사선이 겹친다. 공격 속도 -40%'], 5: [{ rate: 0.4 }, '사선이 겹친다. 공격 속도 -60%'] } },
};
const OLDCL = { war: 'war', rog: 'sin', mag: 'mage', cle: 'heal' };   // 클래스를 정하기 전에 저장한 캐릭터는 무기로 짐작한다
const classOf = job => CLASS[HEROES[job].cl];
// 판에 선 직업들의 클래스별 인원과 걸린 효과. on이 없으면 아직 효과가 없다. [{ k, n, name, on, good, next }]
const bonds = jobs => Object.entries(CLASS).map(([k, C]) => { const n = jobs.filter(j => HEROES[j].cl === k).length, lv = Math.min(n, 5); return { k, n, name: C.name, on: C.fx[lv]?.[1], good: lv < 4, mod: C.fx[lv]?.[0], next: C.fx[lv + 1]?.[1] }; }).filter(x => x.n);
// 걸린 효과를 하나로 합친다
const mods = jobs => { const m = { atk: 1, rate: 1, air: 1, pw: 1, leak: 1, taken: 1, start: 1, low: 1, def: 0, regen: 0 }; for (const b of bonds(jobs)) for (const k in b.mod || {}) if (k === 'def' || k === 'regen') m[k] += b.mod[k]; else m[k] *= b.mod[k]; return m; };
// ---- 운명의 주사위 ---- 전투 시작 10초에 굴린다. 시작 전에는 긍정이 나올 눈만 알 수 있다. 결과는 시작을 누를 때 정해 저장하므로 새로고침해도 바뀌지 않는다
const EVENTS = {
  air: { good: true, name: '맑은 공기', desc: '모든 용병의 숨 40% 회복' },
  warm: { good: true, name: '신의 기적', desc: '쓰러진 동료가 체력 30%로 일어난다. 없으면 가장 다친 용병이 50% 회복' },
  lucky: { good: true, name: '행운의 낙석', desc: '가장 튼튼한 적에게 최대 체력 30% 피해 (보스는 12%)' },
  whisper: { name: '악마의 속삭임', desc: '방어막이 없는 용병은 숨 45% 감소' },
  candle: { name: '꺼지는 촛불', desc: '10초 동안 적의 공격 +20%' },
  face: { name: '절망 폭풍', desc: '모든 용병의 숨 25% 감소, 쓰러진 동료가 있으면 40%' },
  rock: { name: '낙석', desc: '가장 앞에 선 용병과 그 옆 칸에 최대 체력 25% 피해. 붙어 서지 않으면 한 명만 맞는다' },
};
const EVENT_AT = 10, NEED = 9;
// 주사위 눈을 바꾸는 유닛. HEROES나 FOES에 luck: 1처럼 적는다 (음수면 부정이 늘어난다)
const luck = (jobs, foes) => jobs.reduce((n, j) => n + (HEROES[j].luck || 0), 0) + foes.reduce((n, f) => n + (FOES[f].luck || 0), 0);
const needOf = l => Math.max(2, Math.min(12, NEED - l)), odds = b => needOf(luck(b.heroes.map(h => h.job), b.foes.map(f => f.kind)));   // 이 눈 이상이면 긍정
function rollEvent(l, rnd) {
  const need = needOf(l), die = 1 + Math.floor(rnd() * 12), good = die >= need;
  return { die, need, k: any(Object.keys(EVENTS).filter(k => !!EVENTS[k].good === good), rnd) };
}
// 적이 설 자리. 보스는 가운데, 박쥐는 뒤쪽, 나머지는 앞의 두 줄
function layout(foes, rnd) {
  const used = new Set();
  return foes.map(f => {
    if (FOES[f].boss) { used.add('3,2'); return [f, 3, 2]; }
    let c, r, n = 0; do { c = Math.floor(rnd() * COLS); r = f === 'bat' ? 1 : rnd() < 0.7 || n > 20 ? 3 : 2; if (n++ > 40) r = Math.floor(rnd() * 4); } while (used.has(c + ',' + r) || r === 2 && c === 3);
    used.add(c + ',' + r); return [f, c, r];
  });
}
// 용병이 설 자리. 지난번에 선 자리를 기억하고, 처음이면 사거리에 맞춰 세운다
function seats(g, party) {
  const out = {}, free = (c, r) => !Object.values(out).some(p => p[0] === c && p[1] === r), ok = p => Array.isArray(p) && Number.isInteger(p[0]) && Number.isInteger(p[1]) && p[0] >= 0 && p[0] < COLS && p[1] >= MINE && p[1] < ROWS;
  for (const h of party) { const p = g.heroes[h].at; if (ok(p) && free(p[0], p[1])) out[h] = p.slice(); }
  for (const h of party) if (!out[h]) { const far = rangeOf(g.heroes[h].job) > 2, c = [3, 4, 2, 5, 1].find(c => free(c, far ? 6 : 4)); out[h] = [c, far ? 6 : 4]; }
  return out;
}
const startBattle = (g, n, rnd = Math.random) => spawn(g, STAGES[n], n, ready(g), false, rnd);
// 전투에 서는 용병 하나. 원정이면 남은 체력과 숨, 전리품을 반영한다
function unit(g, id, run) {
  const H = g.heroes[id], s = run ? runStats(g, id) : stats(g, id), u = { id, job: H.job, name: H.name, ...s, max: s.hp, br: s.mp, sh: 0, sk: { A: learned(g, id).A ? 1 : 0 }, pk: perksOf(H) };
  if (run) { const r = g.run; u.hp = Math.max(1, Math.round(u.max * r.st[id].hp)); u.br = u.mp * r.st[id].mp; u.sh = 60 * (r.bag.shield || 0); }
  return u;
}
// 이번(전리품을 고르는 중이면 다음) 전투에 설 수 있는 사람 수
const slots = g => { const r = g.run; return r && r.phase !== 'end' && r.n + (r.phase === 'loot') >= WIDE ? FIELD + 1 : FIELD; };
// 다음 전투에 설 용병들. 지난번에 싸웠거나 골라 둔 용병부터
const lineup = (g, party) => { const last = g.line || []; return [...party.filter(h => last.includes(h)), ...party.filter(h => !last.includes(h))].slice(0, slots(g)); };
// 원정 길 위에서 다음 전투에 설 용병을 바꾼다
function relay(g, out, inn) { const r = g.run; if (!r || r.phase === 'fight' || r.phase === 'end') return false; const L = lineup(g, r.party), i = L.indexOf(out); if (i < 0 || !r.party.includes(inn) || L.includes(inn)) return false; L[i] = inn; g.line = L; return true; }
// S: { foes, pow }, stage: 배경 번호, run: 원정인가. 파티에서 네다섯 명만 판에 서고 나머지는 대기석에 앉는다. 지난번에 싸운 용병부터 세운다
function spawn(g, S, stage, party, run, rnd) {
  if (!party.length) return null;
  const line = lineup(g, party), at = seats(g, line);
  return g.battle = {
    v: 4, stage, go: false, over: null, hold: 0,
    event: null,
    heroes: party.filter(h => line.includes(h)).map(id => ({ ...unit(g, id, run), c: at[id][0], r: at[id][1] })),
    bench: party.filter(h => !line.includes(h)),
    foes: layout(S.foes, rnd).map(([kind, c, r], i) => { const F = FOES[kind], hp = Math.round(F.hp * LIFE * S.pow * (F.boss ? 0.8 : 1)); return { id: 'e' + i, kind, name: F.name, boss: F.boss, hp, max: hp, atk: F.atk * S.pow, def: F.def, spd: F.spd, c, r }; }),
  };
}
// 싸움을 시작한다. 다시 도전할 때도 주사위는 새로 굴린다
function begin(g, rnd = Math.random) { const b = g.battle; if (!b || b.go || !b.heroes.length) return false; b.go = true; g.line = b.heroes.map(h => h.id); b.event = rollEvent(luck(b.heroes.map(h => h.job), b.foes.map(f => f.kind)), rnd); return true; }
// 시작 전에 자리를 옮긴다. 다른 용병이 있으면 서로 바꾼다
function stand(g, id, c, r) {
  const b = g.battle, u = b?.heroes.find(x => x.id === id); if (!u || b.go || c < 0 || c >= COLS || r < MINE || r >= ROWS) return false;
  const o = b.heroes.find(x => x !== u && x.c === c && x.r === r); if (o) [o.c, o.r] = [u.c, u.r];
  [u.c, u.r] = [c, r]; b.heroes.forEach(x => { g.heroes[x.id].at = [x.c, x.r]; });
  return true;
}
// 시작 전에 대기석의 용병(inn)을 판의 용병(out)과 바꾼다. out이 없으면 빈 칸 c, r에 세우고, inn이 없으면 out을 대기석으로 내린다
function swap(g, inn, out, c, r) {
  const b = g.battle; if (!b || b.go) return false;
  const i = b.bench.indexOf(inn), o = b.heroes.findIndex(x => x.id === out); if (inn && i < 0 || out && o < 0 || !inn && !out) return false;
  if (!inn) { if (b.heroes.length < 2) return false; b.bench.push(out); b.heroes.splice(o, 1); }
  else {
    const old = b.heroes[o], to = old ? [old.c, old.r] : [c, r];
    if (!old && (b.heroes.length >= slots(g) || !(c >= 0 && c < COLS && r >= MINE && r < ROWS) || b.heroes.some(x => x.c === c && x.r === r))) return false;
    const u = { ...unit(g, inn, b.run), c: to[0], r: to[1] }; g.heroes[inn].at = to;
    if (old) { b.heroes[o] = u; b.bench[i] = out; } else { b.heroes.push(u); b.bench.splice(i, 1); }
  }
  g.line = b.heroes.map(h => h.id); return true;
}
// 연습 전투는 죽지 않으므로 다시 깰 때는 적게 준다. 많이 벌려면 원정을 가야 한다
const reward = (stage, first) => first ? 400 + 60 * stage : 40 + 20 * stage;
// 싸움이 끝난 상태(arena.js의 결과)를 받아 보상과 기록을 정산한다
// 경험치를 주고 오른 레벨을 알려 준다. 원정 중에 오른 만큼은 그 원정에도 바로 더한다
// 싸운 용병은 모두, 대기석에 있던 용병은 절반을 얻는다
// rec: 그 싸움의 권장 레벨. 그보다 GAP 이상 높으면 절반만 얻고, 가장 높은 동료보다 GAP 이상 낮으면 두 배로 얻는다
const GAP = 10, stageRec = n => 1 + 2 * n, ROADREC = 20;
const xpRate = (L, rec, best) => (L >= rec + GAP ? 0.5 : 1) * (L <= best - GAP ? 2 : 1);
function train(g, xp, rec) {
  const best = Math.max(...mercs(g).map(h => level(g.heroes[h]).L));
  const up = [], b = g.battle, got = [...b.heroes.map(u => [u.id, xp]), ...b.bench.map(id => [id, xp / 2])].map(([id, n]) => [id, Math.ceil(n * xpRate(level(g.heroes[id]).L, rec, best))]);
  for (const [id, n] of got) { const H = g.heroes[id], a = level(H).L, was = stats(g, id, true); H.xp = (H.xp || 0) + n; const L = level(H).L; if (L === a) continue;
    up.push({ name: H.name, L }); const now = stats(g, id, true), B = g.battle.run && g.run.base[id]; if (B) for (const k of ['hp', 'atk', 'def']) B[k] += now[k] - was[k]; }
  return { xp, up, got };
}
const stageXp = n => 10 + 4 * n, roadXp = (n, kind) => (15 + 3 * n) * (kind === 'fight' ? 1 : 1.5) | 0;
function settle(g, s) {
  const b = g.battle; if (!b || b.over || !b.go || !s.over) return;
  const win = s.over.win; b.sec = Math.round(s.t);
  b.rep = s.units.filter(u => u.side === 'hero').map(u => ({ id: u.id, hp: u.hp / u.max, br: u.br / u.maxbr, dealt: u.dealt, healed: u.healed, chokes: u.chokes, oops: u.oops }));
  if (b.run) return afterFight(g, win);
  const first = win && b.stage >= g.cleared, gold = win ? reward(b.stage, first) : 0;
  g.gold += gold; if (first) g.cleared = b.stage + 1;
  b.over = { win, gold, first, ...(win ? train(g, stageXp(b.stage), stageRec(b.stage)) : {}) };
}
// 진 전투를 같은 조건으로 다시 차린다
function again(g) { const b = g.battle; if (!b?.over || b.over.win || b.run && g.run.phase === 'end') return false; b.over = b.event = b.rep = null; b.go = false; return true; }
// ---- 원정 ---- 10칸을 이어서 간다. 체력과 숨이 다음 칸으로 이어지고, 전리품은 그 원정에서만 쓴다
// g.run = { n: 지금 칸(1부터), phase: path|fight|loot|camp|event|end, party, base: 출발할 때의 능력치, st: 남은 체력과 숨의 비율, sk: 쓸 수 있는 스킬, bag: 전리품 개수 }
const cell = (name, scene, kinds, pow, sets) => ({ name, scene, kinds, pow, sets });
const ROAD = [
  cell('숲 어귀', 0, ['fight'], 1.4, [['slime', 'slime', 'slime', 'slime'], ['slime', 'slime', 'slime', 'bat']]),
  cell('박쥐 굴', 1, ['fight'], 1.48, [['bat', 'bat', 'bat', 'slime', 'slime'], ['goblin', 'slime', 'slime', 'bat']]),
  cell('갈림길', 3, ['fight', 'event'], 1.53, [['goblin', 'goblin', 'slime', 'bat'], ['goblin', 'goblin', 'goblin']]),
  cell('고블린 야영지', 3, ['fight'], 1.29, [['goblin', 'goblin', 'goblin', 'bat', 'bat'], ['skel', 'skel', 'slime', 'slime']]),
  cell('골렘의 문', 2, ['boss'], 1.18, [['golem', 'slime', 'slime']]),
  cell('꺼져 가는 모닥불', 3, ['camp']),
  cell('잊힌 묘지', 4, ['fight'], 2.0, [['skel', 'skel', 'goblin', 'goblin', 'bat'], ['skel', 'skel', 'skel', 'bat']]),
  cell('무너진 예배당', 4, ['elite', 'event'], 2.25, [['skel', 'skel', 'skel', 'goblin', 'goblin']]),
  cell('마지막 모닥불', 3, ['camp']),
  cell('용의 둥지', 5, ['boss'], 1.84, [['dragon', 'bat', 'bat', 'bat']]),
];
const RUN = { pow: 0.96, lives: 3, heal: 0.12, air: 0.1, camp: 0.4, keep: 0.5, crowd: 0.028, wide: 1.17 };   // pow: 원정 전체 적의 세기, lives: 전멸해도 되는 횟수, keep: 전멸했을 때 남는 골드
const BOONS = {
  atk: { name: '핏빛 숫돌', ic: 'atk', desc: '공격 +12%' },
  hp: { name: '곰 가죽', ic: 'hp', desc: '최대 체력 +15%' },
  def: { name: '덧댄 철판', ic: 'def', desc: '방어 +5' },
  spd: { name: '가벼운 장화', ic: 'spd', desc: '공격 속도 +8%' },
  heal: { name: '약초 주머니', ic: 'hp', desc: '승리할 때마다 체력 8% 더 회복' },
  air: { name: '맑은 향로', ic: 'mp', desc: '승리할 때마다 숨 20% 더 회복' },
  shield: { name: '뼈 부적', ic: 'def', desc: '방어막 60을 두르고 전투 시작' },
  slow: { name: '연막탄', ic: 'ev', desc: '적이 처음 1.5초 동안 움직이지 못한다' },
};
// 파티가 크면 지친 용병을 바꿔 가며 싸울 수 있으므로 적도 강해진다
const crowd = (n, at = 1) => { const c = 1 + RUN.crowd * Math.max(0, n - FIELD); return at >= WIDE && n > FIELD ? c * c * RUN.wide : c; };   // 다섯 명이 서는 WIDE번째 칸부터는 적도 그만큼 강해진다
const clamp = v => Math.max(0, Math.min(1, v));
const each = (r, f) => r.party.forEach(h => f(r.st[h], h));
const runStats = (g, h) => { const r = g.run, s = r.base[h], n = k => r.bag[k] || 0;
  return { ...s, hp: Math.round(s.hp * 1.15 ** n('hp')), atk: Math.round(s.atk * 1.12 ** n('atk')), def: s.def + 5 * n('def'), spd: r3(s.spd * 1.08 ** n('spd')) }; };
function arrive(g, n, rnd) { const r = g.run, C = ROAD[n - 1]; r.n = n; r.phase = 'path'; r.foes = C.sets ? any(C.sets, rnd) : null; }
function startRun(g, rnd = Math.random) {
  const P = ready(g); if (g.run || g.battle || !P.length) return null;
  const all = f => Object.fromEntries(P.map(h => [h, f(h)]));
  g.run = { party: P, base: all(h => stats(g, h)), st: all(() => ({ hp: 1, mp: 1 })), sk: all(h => ({ ...g.heroes[h].sk })), bag: {}, gold: 0, news: [], left: 0, lives: RUN.lives };
  arrive(g, 1, rnd);
  return g.run;
}
const runGold = (n, kind) => n === ROAD.length ? 1300 : (150 + 35 * n) * (kind === 'fight' ? 1 : 2);
function offer(r, n, rnd) { r.phase = 'loot'; r.left = n; r.offer = Object.keys(BOONS).map(k => [rnd(), k]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]); }
// 갈 곳을 고른다. kind는 그 칸의 kinds 중 하나
function enter(g, kind, rnd = Math.random) {
  const r = g.run, C = r && ROAD[r.n - 1]; if (!r || r.phase !== 'path' || !C.kinds.includes(kind)) return null;
  r.news = []; r.kind = kind;
  if (kind === 'camp' || kind === 'event') { r.phase = kind; return r; }
  r.phase = 'fight';
  const b = spawn(g, { foes: r.foes, pow: C.pow * RUN.pow * crowd(r.party.length, r.n) }, C.scene, r.party, true, rnd);
  Object.assign(b, { run: true, title: `${r.n}/${ROAD.length} ${C.name}`, hold: 1.5 * (r.bag.slow || 0) });
  return r;
}
// 지면 기회를 하나 잃고 같은 전투를 다시 차릴 수 있다. 마지막 기회에서 지면 원정이 끝나고 그 전투에서 싸운 용병이 영구 사망한다. 대기석의 용병은 살아서 돌아온다
function afterFight(g, win) {
  const b = g.battle, r = g.run, gold = win ? runGold(r.n, r.kind) : 0, rnd = Math.random;
  if (!win) { r.lives--; b.over = { win, gold, left: r.lives }; if (r.lives <= 0) endRun(g, 'lost'); return; }
  r.gold += gold; b.over = { win, gold, ...train(g, roadXp(r.n, r.kind), ROADREC) };
  b.rep.forEach(u => { const s = r.st[u.id];
    if (u.hp <= 0) { s.hp = 0; s.mp = 0.5; r.news.push(`${g.heroes[u.id].name}: 체력 1로 겨우 돌아왔다`); }   // 0이면 다음 전투를 체력 1로 시작한다
    else { s.hp = clamp(u.hp + RUN.heal + 0.08 * (r.bag.heal || 0)); s.mp = clamp(u.br + RUN.air + 0.2 * (r.bag.air || 0)); } });
  b.bench.forEach(h => { const s = r.st[h]; s.hp = clamp(s.hp + RUN.heal); s.mp = clamp(s.mp + RUN.air); });
  if (r.n === ROAD.length) return endRun(g, 'won');
  offer(r, r.kind === 'fight' ? 1 : 2, rnd);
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
// 영구 사망. 이름, 강화, 스킬, 경험치는 g.dead에 남겨 둔다 (나중에 부활 티켓으로 되살릴 때 쓴다). 장비는 돌려받는다. 남은 용병이 모자라면 신병이 채운다
function bury(g, ids, at) {
  g.dead ||= [];
  for (const id of ids) { const { job, name, lv, sk, xp } = g.heroes[id]; g.dead.push({ id, job, name, lv, sk, xp: xp || 0, at }); delete g.heroes[id]; }
  g.dead = g.dead.slice(-60);
  const b = g.battle; sync(g); g.battle = b;   // 끝난 전투의 결과 화면은 남겨 둔다
}
// how: won, home(스스로 돌아옴), lost(전멸), fled(전투 중 후퇴)
function endRun(g, how) {
  const r = g.run; if (!r || r.phase === 'end') return;
  const gold = Math.round(r.gold * (how === 'won' || how === 'home' ? 1 : RUN.keep)), S = g.runs ||= { n: 0, won: 0, best: 0 };
  g.gold += gold; S.n++; if (how === 'won') S.won++; S.best = Math.max(S.best, how === 'won' ? ROAD.length : r.n - 1);
  r.phase = 'end'; r.end = { how, gold, lost: r.gold - gold, at: r.n };
  if (how === 'lost') { const L = g.battle.heroes.map(u => u.id); r.end.dead = L.map(h => ({ name: g.heroes[h].name, job: g.heroes[h].job })); bury(g, L, r.n); }
}
root.Engine = { unread, claim, AIR, fits, worth, autoEquip, strip, DESKS, SCHOOL, JOBS, HOUR, away, ready, idle, leftOf, enroll, graduate, wage, dispatch, recall, finished, seated, sit, AXES, PERKS, TIERS, GAP, GOODS, buy, forget, perksOf, perkDue, setPerk, fighting, xpRate, stageRec, HRANK, heroOdds, ORIGIN, baseOf, FOENAME, foeOf, cleanFoe, PACE, LIFE, COLS, ROWS, MINE, CLASS, classOf, bonds, mods, rangeOf, EVENT_AT, odds, begin, stand, settle, again, layout, ROAD, RUN, BOONS, FINDS, learned, runStats, startRun, enter, takeLoot, camp, search, endRun, runGold, crowd, HEROES, SKILLS, TOP, GROW, CALM, level, stageXp, roadXp, SLOTS, ITEMS, FOES, STAGES, TRAITS, GACHA, MAXLV, newGame, itemStats, stats, wearer, equip, pullHero, pullSkill, pullGear, skillPool, PARTY, LIMIT, skillOf, cleanHero, sync, place, leave, team, teamsOf, swap, unit, lineup, relay, slots, WIDE, SCROLL, FIELD, SIZE, TEAMS, mercs, recruit, retire, heirs, busyMerc, CAP, CHOKE, EVENTS, luck, rollEvent, reward, startBattle };
})(typeof window === 'undefined' ? globalThis : window);
