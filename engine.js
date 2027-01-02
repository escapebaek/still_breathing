// 게임 규칙만 담은 파일. 화면(ui.js)과 분리되어 있어 밸런스 시뮬레이션에도 그대로 쓴다.
(function (root) {
const HRANK = { 1: 'N', 2: 'R', 3: 'SR', 4: 'SSR', 5: 'EX' };   // 용병 등급. HEROES의 rare
const HEROES = {      // w: 낄 수 있는 무기(WEAPONS). range: 사거리. 무기와 상관없이 캐릭터마다 정해져 있다. spd: 1초에 공격력 100%만큼 때리는 횟수. 실제로는 PACE번에 나누어 때린다. A: 하나뿐인 스킬. An을 적으면 그 이름으로 부른다
  war: { name: '전사', rare: 1, w: 'war', cl: 'war', choke: 'swing', hp: 130, mp: 40, atk: 22, def: 20, spd: 0.45, range: 1, A: 'taunt' },
  rog: { name: '도적', rare: 1, w: 'rog', cl: 'sin', choke: 'seen', hp: 85, mp: 40, atk: 21, def: 8, spd: 0.75, range: 1, A: 'stab' },
  mag: { name: '마법사', rare: 1, men: true, w: 'mag', cl: 'mage', choke: 'burst', hp: 72, mp: 60, atk: 32, def: 5, spd: 0.45, range: 3, A: 'fire' },
  cle: { name: '사제', rare: 1, w: 'cle', cl: 'heal', choke: 'ebb', luck: 1, hp: 92, mp: 60, atk: 17, def: 11, spd: 0.5, range: 3, A: 'heal' },
  // 아래부터는 캐릭터 가챠로 얻는다
  arc: { name: '궁수', rare: 2, w: 'bow', cl: 'arch', choke: 'astray', hp: 80, mp: 45, atk: 26, def: 6, spd: 0.65, range: 4, A: 'snipe' },
  lan: { name: '창병', rare: 2, w: 'pol', cl: 'tank', choke: 'open', hp: 115, mp: 40, atk: 24, def: 15, spd: 0.5, range: 2, A: 'guard' },
  hex: { name: '주술사', rare: 2, w: 'mag', cl: 'sup', choke: 'drain', luck: -1, hp: 78, mp: 70, atk: 27, def: 6, spd: 0.55, range: 3, A: 'plague' },
  ber: { name: '광전사', rare: 2, men: true, w: 'pol', cl: 'war', choke: 'swing', hp: 120, mp: 45, atk: 34, def: 8, spd: 0.6, range: 1, A: 'gale', An: '광란' },
  // 이름이 정해진 영웅. sp: 특수 클래스(SPECIAL, SSR부터), title: 별명, line: 대사, inn: 뽑자마자 갖고 있는 고유 능력(INNATE). 같은 영웅을 또 뽑으면 이름이 같다
  // R
  bar: { name: '바르토', title: '문짝 방패', rare: 2, w: 'etc', cl: 'tank', choke: 'open', hp: 150, mp: 40, atk: 18, def: 22, spd: 0.42, range: 1, A: 'hold', line: '방패 살 돈이 어딨어. 이거라도 안 들었으면 벌써 시체였지.' },
  cam: { name: '카밀라', title: '녹슨 식칼', rare: 2, w: 'rog', cl: 'war', choke: 'swing', hp: 108, mp: 42, atk: 27, def: 9, spd: 0.58, range: 1, A: 'gash', line: '사람이나 짐승이나 급소는 비슷해. 힘만 덜 들이면 그만이지.' },
  ric: { name: '리코', title: '불발탄', rare: 2, w: 'etc', cl: 'arch', choke: 'dud', hp: 78, mp: 50, atk: 27, def: 5, spd: 0.5, range: 3, A: 'fuse', line: '어, 심지가 생각보다 빨리 타네? 다들 머리 숙여!' },
  mar: { name: '마르타', title: '야매 약사', rare: 2, w: 'etc', cl: 'heal', choke: 'dose', hp: 92, mp: 60, atk: 18, def: 9, spd: 0.5, range: 3, A: 'tonic', line: '쓰라리다고? 다행이네. 아직 숨은 붙어 있다는 뜻이니까.' },
  tin: { name: '틴', title: '시체 까마귀', rare: 2, w: 'etc', cl: 'sup', choke: 'hide', hp: 86, mp: 46, atk: 21, def: 8, spd: 0.62, range: 3, A: 'hook', line: '싸움은 형님들이 하셔. 난 뒤에서 발목만 잡을 테니까.' },
  // SR
  kae: { name: '카엘', title: '찢어진 깃발', rare: 3, w: 'pol', cl: 'war', choke: 'fury', hp: 132, mp: 44, atk: 28, def: 16, spd: 0.5, range: 2, A: 'lance', inn: 'oath', line: '깃발은 찢어졌어도, 창끝은 아직 녹슬지 않았다.' },
  rol: { name: '로란드', title: '붉은 사자', rare: 3, w: 'war', cl: 'tank', choke: 'open', hp: 160, mp: 42, atk: 20, def: 26, spd: 0.42, range: 1, A: 'bulwark', inn: 'riposte', line: '문장이 벗겨질 때까지는 한 걸음도 물러서지 않는다.' },
  rin: { name: '린', title: '침묵의 추적자', rare: 3, w: 'bow', cl: 'sup', choke: 'astray', hp: 82, mp: 50, atk: 28, def: 7, spd: 0.58, range: 4, A: 'curse', inn: 'muzzle', line: '가장 시끄러운 놈부터 입을 다물게 해야지.' },
  eth: { name: '에단', title: '야전 연금술사', rare: 3, w: 'etc', cl: 'heal', choke: 'dose', hp: 96, mp: 62, atk: 20, def: 10, spd: 0.52, range: 3, A: 'stim', inn: 'censer', line: '부작용은 살아서 돌아간 뒤에 따져.' },
  jac: { name: '잭', title: '성벽 폭파공', rare: 3, w: 'etc', cl: 'mage', choke: 'dud', hp: 82, mp: 60, atk: 33, def: 6, spd: 0.45, range: 3, A: 'bomb', inn: 'spare', line: '불꽃이 보이면 일단 숙여. 아군도 예외 없어.' },
  bea: { name: '베아트리체', title: '몰락한 검술 교관', rare: 3, w: 'war', cl: 'tank', choke: 'seen', hp: 128, mp: 46, atk: 25, def: 12, spd: 0.62, range: 1, A: 'lunge', inn: 'parry', line: '방패로 막는 건 둔한 놈들이나 하는 짓이야.' },
  kir: { name: '키라', title: '항구의 해결사', rare: 3, w: 'rog', cl: 'sin', choke: 'fury', hp: 96, mp: 46, atk: 27, def: 8, spd: 0.74, range: 1, A: 'leap', inn: 'scent', line: '피 냄새가 나기 시작하면, 내 차례지.' },
  ast: { name: '아스트리드', title: '북부의 장궁', rare: 3, w: 'bow', cl: 'arch', choke: 'astray', hp: 88, mp: 46, atk: 31, def: 7, spd: 0.55, range: 4, A: 'piercer', inn: 'aim', line: '바람 계산은 끝났어. 다음 화살은 안 빗나가.' },
  iso: { name: '이솔데', title: '추방된 마도사', rare: 3, w: 'mag', cl: 'mage', choke: 'chill', hp: 80, mp: 66, atk: 32, def: 6, spd: 0.48, range: 3, A: 'rimefield', inn: 'rime', line: '숨이 얼어붙을 때까지, 얌전히 서 있어.' },
  cla: { name: '클라라', title: '종군 사제', rare: 3, w: 'cle', cl: 'heal', choke: 'pray', hp: 118, mp: 58, atk: 21, def: 18, spd: 0.5, range: 2, A: 'aegis', inn: 'hymn', line: '기도는 전투가 끝난 뒤에 해. 지금은 방패막이가 더 필요하니까.' },
  // SSR
  val: { name: '발레리우스', title: '마지막 근위 사령관', rare: 4, w: 'war', cl: 'tank', sp: 'light', choke: 'fall', hp: 185, mp: 46, atk: 23, def: 30, spd: 0.45, range: 1, A: 'sunwall', inn: 'martyr', line: '내가 무릎 꿇는 순간이, 이 전열이 무너지는 순간이다.' },
  dam: { name: '다미안', title: '저주받은 대검', rare: 4, w: 'war', cl: 'war', sp: 'abyss', choke: 'fury', hp: 140, mp: 46, atk: 33, def: 14, spd: 0.56, range: 1, A: 'reave', inn: 'boil', line: '피가 끓어오를수록, 숨은 더 또렷해지지.' },
  sel: { name: '셀레네', title: '폭풍의 궁수', rare: 4, w: 'bow', cl: 'arch', sp: 'volt', choke: 'surge', hp: 92, mp: 52, atk: 31, def: 8, spd: 0.6, range: 4, A: 'storm', inn: 'chain', line: '도망쳐 봤자야. 번개는 언제나 가장 먼저 닿으니까.' },
  mal: { name: '말라카이', title: '영혼 사신', rare: 4, w: 'mag', cl: 'mage', sp: 'abyss', choke: 'reap', hp: 92, mp: 72, atk: 34, def: 8, spd: 0.48, range: 3, A: 'erode', inn: 'harvest', line: '죽은 자들도 아직 써먹을 데는 많아.' },
  oph: { name: '오필리아', title: '숨결의 성녀', rare: 4, w: 'cle', cl: 'heal', sp: 'light', choke: 'hush', luck: 1, hp: 106, mp: 72, atk: 22, def: 12, spd: 0.5, range: 3, A: 'grace', inn: 'revive', line: '아직 끝이 아니야. 눈을 떠, 아직 숨 쉬고 있잖아.' },
  rox: { name: '록산나', title: '불도끼', rare: 4, w: 'pol', cl: 'war', sp: 'flame', choke: 'burst', hp: 148, mp: 46, atk: 30, def: 12, spd: 0.6, range: 1, A: 'inferno', inn: 'heat', line: '갑옷 따윈 무거워서 벗어 던졌어. 맞기 전에 찍어 누르면 그만이야.' },
  fre: { name: '프레야', title: '서리 창', rare: 4, w: 'pol', cl: 'tank', sp: 'wild', choke: 'chill', hp: 160, mp: 48, atk: 27, def: 22, spd: 0.52, range: 1, A: 'frostwall', inn: 'charge', line: '차가운 바람을 견딜 수 있는 자만 내 뒤에 서라.' },
  nis: { name: '니샤', title: '맹독 처형인', rare: 4, w: 'rog', cl: 'sin', sp: 'wild', choke: 'venom', hp: 104, mp: 50, atk: 30, def: 9, spd: 0.75, range: 1, A: 'fang', inn: 'toxin', line: '독이 퍼지는 건 순식간이야. 비명 지를 틈도 없을걸?' },
  ves: { name: '베스페라', title: '심연의 마녀', rare: 4, w: 'mag', cl: 'mage', sp: 'abyss', choke: 'reap', luck: -1, hp: 96, mp: 70, atk: 33, def: 8, spd: 0.5, range: 3, A: 'siphon', inn: 'brand', line: '생명력이 넘치는 걸 보니 반갑네. 조금 나눠 받도록 하지.' },
  kal: { name: '칼리아', title: '황금 무희', rare: 4, w: 'etc', cl: 'sup', sp: 'blink', choke: 'spell', hp: 106, mp: 64, atk: 26, def: 11, spd: 0.6, range: 2, A: 'dance', inn: 'rhythm', line: '내 춤이 끝날 때까지, 넌 손끝 하나 못 움직일 거야.' },
  aur: { name: '아우렐리아', title: '이단 성기사', rare: 4, w: 'pol', cl: 'tank', sp: 'volt', choke: 'quake', hp: 165, mp: 46, atk: 28, def: 24, spd: 0.45, range: 1, A: 'smash', inn: 'anvil', line: '방패는 필요 없어. 이 갑주와 망치만으로도 충분하니까.' },
  say: { name: '사야', title: '멸문한 검희', rare: 4, w: 'war', cl: 'sin', sp: 'blink', choke: 'swing', hp: 115, mp: 48, atk: 33, def: 11, spd: 0.6, range: 1, A: 'iai', inn: 'keen', line: '베기 거추장스러운 옷은 다 벗어 던졌어. 한 합에 끝내지.' },
  rav: { name: '레이븐', title: '뇌전 격투가', rare: 4, w: 'etc', cl: 'war', sp: 'volt', choke: 'surge', hp: 122, mp: 46, atk: 23, def: 12, spd: 0.95, range: 1, A: 'rip', inn: 'static', line: '갑옷 틈새를 노릴 필요도 없어. 그냥 통째로 찢어버리면 되니까.' },
  zar: { name: '자라', title: '밀림의 전사장', rare: 4, w: 'pol', cl: 'arch', sp: 'wild', choke: 'astray', hp: 108, mp: 48, atk: 32, def: 10, spd: 0.56, range: 3, A: 'javelin', inn: 'hunt', line: '문명인들은 쓸데없이 껴입는 걸 좋아하더군. 사냥감보다 느려터질 텐데.' },
  lil: { name: '릴리아나', title: '홍염의 철선', rare: 4, w: 'etc', cl: 'mage', sp: 'flame', choke: 'beguile', hp: 95, mp: 68, atk: 32, def: 7, spd: 0.5, range: 3, A: 'fandance', inn: 'lure', line: '눈을 떼지 못하는 걸 보니, 이미 내 손아귀 안이네.' },
  // EX. 그림은 137x96 (날개와 광배까지)
  cas: { name: '카시우스', title: '태양을 삼킨 황제', rare: 5, w: 'war', cl: 'tank', sp: 'light', choke: 'eclipse', hp: 215, mp: 50, atk: 28, def: 36, spd: 0.46, range: 1, A: 'solaris', inn: 'sun', line: '태양이 꺼지지 않는 한, 내 뒤의 병사들은 누구도 쓰러지지 않는다.' },
  vor: { name: '보르티건', title: '종말의 흑룡 패왕', rare: 5, w: 'war', cl: 'war', sp: 'flame', choke: 'rampage', hp: 168, mp: 50, atk: 37, def: 18, spd: 0.56, range: 1, A: 'ragnarok', inn: 'doom', line: '숨이 붙어 있는 놈은 전부 내 검의 제물일 뿐이다.' },
  ala: { name: '알레스터', title: '성좌의 대현자', rare: 5, w: 'mag', cl: 'mage', sp: 'blink', choke: 'rewind', hp: 112, mp: 80, atk: 38, def: 10, spd: 0.5, range: 4, A: 'meteor', inn: 'orbit', line: '네가 칼을 뽑기도 전에, 이미 결말은 기록되어 있었다.' },
  ely: { name: '엘리시아', title: '천공의 여황제', rare: 5, w: 'pol', cl: 'arch', sp: 'volt', choke: 'blind', hp: 132, mp: 54, atk: 36, def: 14, spd: 0.62, range: 2, A: 'judgment', inn: 'heaven', line: '눈부시다고 고개를 숙여도 소용없어. 심판은 하늘에서 떨어지니까.' },
  mor: { name: '모리건', title: '심연의 윤회 여제', rare: 5, w: 'mag', cl: 'sup', sp: 'abyss', choke: 'toll', hp: 120, mp: 80, atk: 32, def: 12, spd: 0.5, range: 4, A: 'soulreap', inn: 'samsara', line: '죽음조차 내 허락 없이는 너희를 데려가지 못해.' },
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
  // 이름이 정해진 영웅들의 스킬. heal: 피해가 아니라 치유에 쓰는 mult
  hold: { name: '악착같은 버팀', cost: 14, shield: [40, 2.5], desc: '방어막을 얻고, 4초 동안 2칸 안의 적이 나만 노리며 받는 피해가 35% 줄어든다. 체력이 30% 이하면 65% 줄어든다' },
  gash: { name: '지저분한 상처', cost: 12, mult: 1.6, desc: '160% 피해를 주고 5초 동안 출혈(1초마다 공격의 35%). 이미 피를 흘리던 적이면 방어를 무시하는 100% 피해를 더 준다' },
  fuse: { name: '싸구려 화염병', cost: 17, mult: 1.1, desc: '가장 뭉친 적들에게 던진다. 세 번을 주기로 결과가 다르다. 첫 번째는 110% 피해와 3초 화상, 두 번째는 불발이라 4초 동안 느려지게만 하고, 세 번째는 대폭발이라 220% 피해와 1초 기절' },
  tonic: { name: '독한 소독약', cost: 16, mult: 4.2, heal: true, desc: '가장 다친 아군의 체력을 공격력 420%만큼 회복한다. 대신 그 아군은 3초 동안 공격 속도 -20%' },
  hook: { name: '발목 걸기', cost: 13, mult: 1.2, desc: '가장 멀리 있는 적에게 120% 피해를 주고 앞으로 끌어와 1.5초 기절시킨다 (보스는 끌려오지 않고 기절도 절반)' },
  lance: { name: '깃창 꿰뚫기', cost: 14, mult: 1.8, desc: '앞으로 3칸을 곧게 찔러 닿는 모든 적에게 180% 피해' },
  bulwark: { name: '사자의 방패', cost: 15, shield: [30, 2], desc: '방어막을 얻고 2칸 안의 적이 3초 동안 나만 노린다. 나와 옆 칸 아군은 4초 동안 받는 피해 -25%' },
  curse: { name: '저주 볼트', cost: 14, mult: 2, desc: '거리와 상관없이 공격이 가장 높은 적에게 200% 피해를 주고 5초 동안 공격을 40% 약하게 한다' },
  stim: { name: '각성 처방', cost: 17, mult: 2.5, heal: true, desc: '가장 다친 아군의 체력을 공격력 250%만큼 회복하고 4초 동안 공격 속도 +60%' },
  bomb: { name: '흑색화약 폭탄', cost: 20, mult: 1.4, desc: '가장 뭉친 적들에게 140% 피해와 4초 화상(1초마다 공격의 25%)' },
  lunge: { name: '찌르기 연무', cost: 12, pierce: true, mult: 1.6, desc: '방어를 무시하고 160% 피해를 주고, 2초 동안 모든 일반 공격을 피한다' },
  leap: { name: '피 냄새', cost: 13, mult: 2.1, desc: '체력 비율이 가장 낮은 적에게 뛰어들어 70%씩 세 번 베고, 벨 때마다 출혈을 한 겹 쌓는다(최대 5겹, 한 겹에 1초마다 공격의 12%)' },
  piercer: { name: '관통 강사', cost: 14, pierce: true, mult: 2, desc: '곧은 줄에 있는 모든 적에게 방어를 무시하고 200% 피해' },
  rimefield: { name: '서리 지대', cost: 19, mult: 1.2, desc: '대상과 그 옆 칸의 적에게 120% 피해를 주고 1.5초 동안 얼린다 (보스는 절반)' },
  aegis: { name: '철퇴의 기도', cost: 16, shield: [40, 2.2], desc: '가장 앞에 선 아군 둘에게 방어막을 주고 5초 동안 방어 +15' },
  sunwall: { name: '성화의 방벽', cost: 16, shield: [55, 3], mult: 0.9, desc: '방어막을 얻고, 2칸 안의 적에게 90% 피해를 주며 3초 동안 나만 노리게 한다' },
  reave: { name: '피의 회전', cost: 15, mult: 1.5, desc: '2칸 안의 모든 적에게 150% 피해를 주고, 준 피해의 20%만큼 회복한다' },
  storm: { name: '벼락 화살', cost: 17, mult: 2, desc: '대상에게 200% 피해를 주고, 가까운 적 둘에게 번개가 튀어 80% 피해. 맞은 적 모두에게 감전 표식을 남긴다' },
  erode: { name: '영혼 침식', cost: 21, mult: 1.6, desc: '모든 적의 영혼을 6초 동안 갉아 방어를 무시하고 모두 160% 피해. 그동안 적의 공격도 15% 약해진다' },
  grace: { name: '숨결의 축복', cost: 18, mult: 4, heal: true, desc: '5초에 걸쳐 모든 아군의 체력을 공격력 400%만큼 회복한다. 그동안 아군은 질식하지 않고, 걸려 있던 나쁜 효과도 사라진다' },
  inferno: { name: '불도끼 내려찍기', cost: 15, mult: 1.4, desc: '대상과 그 옆 칸의 적에게 140% 피해와 4초 화상(1초마다 공격의 25%)' },
  frostwall: { name: '서리 보호막', cost: 15, shield: [50, 2.5], desc: '방어막을 얻는다. 5초 동안 2칸 안의 적은 공격 속도 -35%, 나를 때린 적은 공격의 40% 피해를 되받는다' },
  fang: { name: '그림자 독니', cost: 15, mult: 1.2, desc: '가장 뒤에 있는 적의 등 뒤로 순간이동해, 그 적과 옆 칸의 적에게 120% 피해를 주고 독을 두 겹 묻힌다' },
  siphon: { name: '생명 흡수', cost: 20, mult: 1.2, desc: '가까운 적 네 명에게 120% 피해를 주고, 준 피해의 35%씩 나와 가장 다친 아군이 회복한다' },
  dance: { name: '황금의 춤', cost: 20, desc: '5초 동안 아군 모두의 공격 +30%. 공격이 가장 높은 적은 2.5초 동안 매혹되어 꼼짝 못하고 방어가 절반이 된다 (보스는 절반)' },
  smash: { name: '대지 파쇄', cost: 16, shield: [20, 2], mult: 1.4, desc: '방어막을 얻고, 2칸 안의 모든 적에게 140% 피해를 주며 1.5초 기절시킨다 (보스는 절반)' },
  iai: { name: '발도', cost: 15, mult: 2.1, desc: '곧은 줄에 있는 모든 적에게 210% 피해. 반드시 치명타라 맞은 적의 방어도 영구히 깎는다' },
  rip: { name: '뇌전 난타', cost: 13, mult: 2.4, desc: '대상을 60%씩 네 번 때린다' },
  javelin: { name: '질풍 투창', cost: 14, mult: 2.3, desc: '곧은 줄에 있는 모든 적에게 230% 피해' },
  fandance: { name: '홍염의 부채', cost: 21, mult: 0.9, desc: '대상과 그 옆 칸의 적에게 90% 피해와 4초 화상(1초마다 공격의 25%). 모든 적의 방어를 5초 동안 35% 깎고, 대상은 2.5초 동안 홀려서 자기편을 공격한다 (보스는 절반)' },
  solaris: { name: '불멸의 태양', cost: 17, shield: [30, 1.6], mult: 1.2, desc: '아군 모두에게 방어막을 준다. 2칸 안의 적에게 120% 피해를 주고 3초 동안 나만 노리게 한다' },
  ragnarok: { name: '흑룡의 종말', cost: 18, mult: 1.5, desc: '모든 적에게 150% 피해와 4초 화상(1초마다 공격의 25%)' },
  meteor: { name: '성좌 유성우', cost: 22, mult: 1.6, desc: '모든 적에게 160% 피해를 주고, 다른 아군 모두가 스킬을 곧바로 다시 쓸 수 있게 한다' },
  judgment: { name: '천공의 심판', cost: 16, mult: 2.4, pierce: true, desc: '체력이 가장 많은 적에게 방어와 방어막을 모두 무시하고 240% 피해, 가까운 적 셋에게 120% 피해' },
  soulreap: { name: '영혼 수확', cost: 22, mult: 0.9, desc: '모든 적에게 90% 피해와 최대 체력 5% 피해를 준다 (보스는 2.5%). 빼앗은 생명력의 40%를 아군 모두가 나눠 회복한다' },
};
// 고유 능력. SR과 SSR 영웅은 스킬을 얻기 전부터 하나씩 갖고 있다. 효과는 arena.js의 INNATE에 있다
const INNATE = {
  oath: { name: '꺾이지 않는 창끝', desc: '체력이 절반 이하면 공격 속도 +35%, 적의 방어를 절반 무시한다' },
  riposte: { name: '방패 반격', desc: '싸움이 시작되면 4초 동안 나와 옆 칸 아군이 받는 피해 -25%. 여덟 번 맞을 때마다 때린 적에게 140% 피해를 주고 한 칸 밀쳐낸다' },
  muzzle: { name: '재갈', desc: '공격이 약해진 적에게 주는 피해 +30%' },
  censer: { name: '놋쇠 향로', desc: '4초마다 모든 아군의 숨을 3 채우고 나쁜 효과를 지운다' },
  spare: { name: '대형 폭탄', desc: '세 번째 스킬마다 위력이 두 배' },
  parry: { name: '흘려내기', desc: '날아오는 일반 공격을 세 번에 한 번 피한다. 피할 때마다 80%로 되찌르고 1초 동안 공격 속도 +60%' },
  scent: { name: '핏자국', desc: '피를 흘리던 적을 쓰러뜨리면 숨을 10 채우고 2초 동안 몸을 숨긴다' },
  aim: { name: '조준', desc: '네 번째 일반 공격마다 250% 피해를 주고 방어를 절반 무시한다' },
  rime: { name: '서릿발', desc: '일반 공격에 맞은 적은 2초 동안 공격과 이동 속도 -25%' },
  hymn: { name: '철퇴의 찬송', desc: '방어막을 두른 아군이 있으면, 일반 공격을 할 때마다 모든 아군의 체력을 공격력 12%만큼 회복한다' },
  martyr: { name: '전열의 맹세', desc: '2칸 안의 아군이 받는 피해의 25%를 대신 받는다. 대신 받은 피해가 최대 체력의 20%만큼 쌓일 때마다 성화가 터져, 2칸 안의 적에게 100% 피해를 주고 나만 노리게 하며 체력 8%를 회복한다' },
  boil: { name: '끓는 피', desc: '잃은 체력만큼 공격이 오르고(최대 +70%) 일반 공격 피해의 12%를 회복한다. 적을 쓰러뜨리면 숨을 10 채우고 스킬을 곧바로 다시 쓸 수 있다' },
  chain: { name: '연쇄 번개', desc: '일반 공격이 가까운 적 둘에게 30%로 튄다. 맞을 때마다 감전 표식이 쌓여 하나에 방어가 8%씩 깎이고, 세 겹이 되면 벼락이 떨어져 100% 피해를 준다' },
  harvest: { name: '영혼 폭발', desc: '침식된 적이 쓰러지면 영혼이 터져 2칸 안의 적에게 100% 피해' },
  revive: { name: '아직 숨 쉬고 있잖아', desc: '전투마다 한 번, 쓰러지는 아군을 체력 40%로 다시 일으키고 1.5초 동안 피해를 받지 않게 한다' },
  heat: { name: '열광', desc: '때리거나 맞을 때마다 공격 속도 +2% (최대 +50%). 25번 쌓일 때마다 불길이 일어 2칸 안의 적에게 90% 피해' },
  charge: { name: '서리 돌격', desc: '싸움이 시작되면 가장 가까운 적에게 돌진해 120% 피해를 주고 밀쳐내며, 최대 체력 12%의 방어막을 얻는다' },
  toxin: { name: '맹독', desc: '일반 공격마다 독을 한 겹 묻힌다(최대 8겹, 4초, 한 겹에 1초마다 공격의 6%). 독 한 겹마다 주는 피해 +5%' },
  brand: { name: '심연의 낙인', desc: '세 번째 스킬마다 모든 적의 방어를 6초 동안 40% 깎는다' },
  rhythm: { name: '박자', desc: '이 용병이 서 있는 동안 모든 아군의 숨 회복 +25%' },
  anvil: { name: '모루', desc: '여덟 번 맞을 때마다 망치를 내려찍어 옆 칸의 적에게 80% 피해와 1초 기절을 주고, 방어의 두 배만큼 방어막을 얻는다' },
  keen: { name: '한 합', desc: '세 번째 일반 공격마다 치명타로 220% 피해. 치명타에 맞은 적은 방어가 영구히 3씩 깎인다' },
  static: { name: '쌓이는 전류', desc: '같은 적을 잇달아 때릴 때마다 일반 공격 피해 +5% (최대 +60%)' },
  hunt: { name: '야수의 표식', desc: '체력이 40% 이하인 적에게 표식을 찍는다. 표식이 찍힌 적은 모든 아군에게서 피해를 20% 더 받는다' },
  lure: { name: '홀리는 불꽃', desc: '화상을 입은 적이 아군에게 주는 피해 -20%' },
  sun: { name: '꺼지지 않는 성화', desc: '서 있는 동안 모든 아군의 방어 +12, 1초마다 최대 체력 0.6% 회복. 전투마다 한 번, 쓰러질 피해를 받으면 불꽃 날개를 펼쳐 체력 40%로 일어서고 모든 아군이 2초 동안 피해를 받지 않는다' },
  doom: { name: '흑검의 비', desc: '일반 공격마다 흑검이 쏟아져 다른 모든 적에게 25% 피해. 적과 아군이 잃은 체력만큼 피해(최대 +80%)와 공격 속도(최대 +50%)가 오른다' },
  orbit: { name: '천체 의궤', desc: '6초마다 모든 적의 시간을 1초 멈추고 (보스는 절반), 모든 아군의 숨을 5 채운다' },
  heaven: { name: '천공의 축복', desc: '서 있는 동안 모든 아군의 공격 속도 +15%, 네 번째 일반 공격마다 치명타로 180% 피해. 내 일반 공격에는 빛의 창이 함께 떨어져 방어와 방어막을 무시하는 35% 피해를 더 준다' },
  samsara: { name: '윤회의 계약', desc: '아군마다 전투에 한 번, 쓰러질 피해를 받아도 체력 1로 버틴다. 1.5초 동안 피해를 받지 않고, 4초 동안 공격 속도 +60%에 준 피해의 30%를 회복한다' },
};
const skillOf = (h, s) => { const id = HEROES[h][s]; return { ...SKILLS[id], id, name: HEROES[h][s + 'n'] || SKILLS[id].name }; };
// 운영자가 추가한 캐릭터 데이터 검사. 형식이 틀리면 null
const LIMIT = { hp: [40, 250], mp: [20, 120], atk: [8, 60], def: [0, 50], spd: [0.2, 1.5] };
const r3 = v => Math.round(v * 1000) / 1000, oldSpd = v => 0.55 * (v / 80) ** 0.7;   // 예전 속도(30~200)를 공격 속도로 바꾼다
const text = (v, n) => String(v ?? '').replace(/[<>&"'`]/g, '').trim().slice(0, n);
const png = (v, n) => typeof v === 'string' && v.length <= n && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(v);
const picOk = v => typeof v === 'string' && v.length <= 30000 && /^(sprite:[a-z]{3,8}|data:image\/png;base64,[A-Za-z0-9+/=]+)$/.test(v);
function cleanHero(r) {
  const cl = r?.cl, o = ORIGIN[baseOf(r?.id)]; if (o) r = { ...o, ...r };   // 기본 캐릭터는 바꾼 값만 온다
  if (!r || foeOf(r.id) || !/^c[a-z0-9]{5,20}$/.test(r.id) || !text(r.name, 10)) return null;
  const base = baseOf(r.id);
  if (base && !r.img) r = { ...r, img: '' }; else if (!picOk(r.img)) return null;
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  if (!own(SKILLS, r.A) || !own(WEAPONS, r.w)) return null;
  const h = { name: text(r.name, 10), rare: HRANK[+r.rare] ? +r.rare : 2, w: r.w, cl: own(CLASS, r.cl) ? r.cl : OLDCL[r.w], A: r.A, An: text(r.An, 12), img: r.img };
  h.sp = h.rare >= 4 && own(SPECIAL, r.sp) ? r.sp : '';   // 특수 클래스는 SSR부터
  h.choke = own(CLASS, cl) && own(CHOKE, r.choke) ? r.choke : CLASS[h.cl].choke;   // 클래스 없이 저장된 질식 효과는 예전 것이라 쓰지 않는다
  // 모션 시트와 스킬 효과 (없어도 된다). rows: 대기, 공격, 스킬, 맞음, 쓰러짐 줄에 그림이 있는지
  if (png(r.sheet, 200000) && /^1[01]{4}$/.test(r.rows)) { h.sheet = r.sheet; h.rows = r.rows; }
  if (png(r.fxA, 80000)) h.fxA = r.fxA;
  h.range = [1, 2, 3, 4].includes(+r.range) ? +r.range : { mag: 3, cle: 3 }[r.w] || 1;   // 사거리를 적지 않던 예전 캐릭터는 그때 무기로 정하던 값을 쓴다
  const spd = +r.spd >= 10 ? oldSpd(+r.spd) : +r.spd;
  for (const k in LIMIT) { const v = Math.min(LIMIT[k][1], Math.max(LIMIT[k][0], (k === 'spd' ? spd : +r[k]) || 0)); h[k] = k === 'spd' ? Math.round(v * 100) / 100 : Math.round(v); }
  return h;
}
const SLOTS = { w: '무기', a: '갑옷', t: '장신구' };
const it = (name, slot, rare, st, who) => ({ name, slot, rare, st, who });
const IRANK = { 1: '일반', 2: '고급', 3: '희귀', 4: '유물', 5: '전설' };   // 장비 등급. ITEMS의 rare
// 무기 종류. 어디에도 들지 않는 무기는 기타(etc)로 둔다
const WEAPONS = { war: '검', pol: '창과 도끼', rog: '단검', bow: '활', mag: '지팡이', cle: '철퇴와 홀', etc: '기타' }, WHAT = { etc: '권갑, 표창, 폭탄, 약병, 부채' };
// 아이디는 영문 세 글자와 숫자 하나(1~9). 서버의 우편 검사가 이 모양만 받는다. rng를 적으면 낀 용병의 사거리가 그만큼 늘어난다
const ITEMS = {
  war1: it('낡은 장검', 'w', 1, { atk: 3 }, 'war'),
  war4: it('수습 기사의 검', 'w', 2, { atk: 3, def: 2 }, 'war'),
  war2: it('기사의 대검', 'w', 3, { atk: 4, def: 2 }, 'war'),
  war5: it('서리 대검', 'w', 4, { atk: 5, def: 2, hp: 4 }, 'war'),
  war6: it('채찍 장검', 'w', 4, { atk: 4, rng: 1 }, 'war'),
  war3: it('용살검', 'w', 5, { atk: 6, hp: 10 }, 'war'),
  war7: it('여명의 성검', 'w', 5, { atk: 5, def: 4, hp: 8 }, 'war'),
  pol1: it('나무 창', 'w', 1, { atk: 3 }, 'pol'),
  pol2: it('벌목 도끼', 'w', 2, { atk: 4 }, 'pol'),
  pol3: it('용병의 미늘창', 'w', 3, { atk: 4, hp: 6 }, 'pol'),
  pol4: it('기병창', 'w', 4, { atk: 4, hp: 4, rng: 1 }, 'pol'),
  pol5: it('처형인의 도끼', 'w', 4, { atk: 6, hp: 2 }, 'pol'),
  pol6: it('산을 쪼갠 도끼', 'w', 5, { atk: 7, hp: 8 }, 'pol'),
  pol7: it('천둥 망치', 'w', 5, { atk: 6, def: 5 }, 'pol'),
  rog1: it('녹슨 단검', 'w', 1, { atk: 2, spd: 0.02 }, 'rog'),
  rog4: it('사냥꾼의 칼', 'w', 2, { atk: 3, spd: 0.02 }, 'rog'),
  rog2: it('쌍둥이 칼날', 'w', 3, { atk: 3, spd: 0.03 }, 'rog'),
  rog5: it('독사의 단검', 'w', 4, { atk: 4, spd: 0.04 }, 'rog'),
  rog6: it('줄 달린 비수', 'w', 4, { atk: 3, spd: 0.03, rng: 1 }, 'rog'),
  rog3: it('그림자 송곳니', 'w', 5, { atk: 5, spd: 0.05 }, 'rog'),
  rog7: it('피 마시는 칼', 'w', 5, { atk: 6, hp: 8, spd: 0.03 }, 'rog'),
  bow1: it('사냥 활', 'w', 1, { atk: 2, spd: 0.02 }, 'bow'),
  bow2: it('물푸레 장궁', 'w', 2, { atk: 3, spd: 0.02 }, 'bow'),
  bow3: it('뿔 활', 'w', 3, { atk: 4, spd: 0.02 }, 'bow'),
  bow4: it('매깃 장궁', 'w', 4, { atk: 4, rng: 1 }, 'bow'),
  bow5: it('서리 활', 'w', 4, { atk: 4, spd: 0.04 }, 'bow'),
  bow6: it('폭풍의 활', 'w', 5, { atk: 5, spd: 0.05 }, 'bow'),
  bow7: it('용뼈 대궁', 'w', 5, { atk: 6, rng: 1 }, 'bow'),
  mag1: it('참나무 지팡이', 'w', 1, { atk: 3 }, 'mag'),
  mag4: it('도제의 마도서', 'w', 2, { atk: 3, mp: 4 }, 'mag'),
  mag2: it('수정 지팡이', 'w', 3, { atk: 4, mp: 4 }, 'mag'),
  mag5: it('뼈 지팡이', 'w', 4, { atk: 5, mp: 6 }, 'mag'),
  mag6: it('봉인된 금서', 'w', 4, { atk: 6 }, 'mag'),
  mag3: it('별의 지팡이', 'w', 5, { atk: 6, mp: 10 }, 'mag'),
  mag7: it('천리안 지팡이', 'w', 5, { atk: 5, mp: 6, rng: 1 }, 'mag'),
  cle1: it('나무 철퇴', 'w', 1, { atk: 2, hp: 6 }, 'cle'),
  cle4: it('순례자의 철퇴', 'w', 2, { atk: 3, hp: 6 }, 'cle'),
  cle2: it('은빛 홀', 'w', 3, { atk: 3, mp: 5, hp: 4 }, 'cle'),
  cle5: it('푸른 보석 홀', 'w', 4, { atk: 4, mp: 7 }, 'cle'),
  cle6: it('낡은 기도서', 'w', 4, { atk: 3, mp: 6, hp: 10 }, 'cle'),
  cle3: it('새벽의 성배', 'w', 5, { atk: 4, mp: 10, spd: 0.03 }, 'cle'),
  cle7: it('해무리 홀', 'w', 5, { atk: 5, mp: 6, hp: 12 }, 'cle'),
  etc1: it('낡은 권갑', 'w', 1, { atk: 2, hp: 6 }, 'etc'),
  etc2: it('불붙는 약병', 'w', 2, { atk: 4 }, 'etc'),
  etc3: it('무쇠 표창', 'w', 3, { atk: 4, spd: 0.02 }, 'etc'),
  etc4: it('가시 권갑', 'w', 4, { atk: 5, def: 3 }, 'etc'),
  etc5: it('휴대 대포', 'w', 4, { atk: 4, hp: 4, rng: 1 }, 'etc'),
  etc6: it('현자의 영약', 'w', 5, { atk: 5, mp: 10, spd: 0.02 }, 'etc'),
  etc7: it('불새 깃 부채', 'w', 5, { atk: 6, spd: 0.03 }, 'etc'),
  arm1: it('가죽 갑옷', 'a', 1, { def: 3, hp: 6 }),
  arm4: it('누빈 겉옷', 'a', 2, { def: 3, hp: 8 }),
  arm2: it('사슬 갑옷', 'a', 3, { def: 4, hp: 8 }),
  arm5: it('거인 뼈 갑주', 'a', 4, { def: 4, hp: 14 }),
  arm6: it('강철 판금', 'a', 4, { def: 6, hp: 8 }),
  arm3: it('수호자의 판금', 'a', 5, { def: 6, hp: 16 }),
  arm7: it('화룡 비늘 갑옷', 'a', 5, { def: 5, hp: 14, atk: 2 }),
  tri1: it('여행자의 반지', 't', 1, { spd: 0.03 }),
  tri4: it('토끼발', 't', 2, { spd: 0.03, hp: 4 }),
  tri2: it('고요의 목걸이', 't', 3, { mp: 6, spd: 0.03 }),
  tri5: it('날개 목걸이', 't', 4, { spd: 0.04, hp: 8 }),
  tri6: it('사파이어 훈장', 't', 4, { mp: 8, def: 4, hp: 4 }),
  tri3: it('질주의 부적', 't', 5, { spd: 0.05, atk: 2 }),
  tri7: it('왕가의 훈장', 't', 5, { atk: 3, def: 3, hp: 10 }),
};
const FOES = {
  slime: { name: '슬라임', hp: 62, atk: 15, def: 3, spd: 0.4, trait: 'wild' },
  bat: { name: '동굴박쥐', hp: 44, atk: 13, def: 0, spd: 0.7, trait: 'fly' },
  goblin: { name: '고블린', hp: 82, atk: 20, def: 8, spd: 0.52, trait: 'hunt' },
  skel: { name: '해골병사', hp: 100, atk: 25, def: 18, spd: 0.48, trait: 'guard', luck: -1 },
  golem: { name: '바위골렘', hp: 330, atk: 33, def: 30, spd: 0.4, boss: 1, trait: 'boss' },
  dragon: { name: '붉은 용', hp: 620, atk: 40, def: 24, spd: 0.6, boss: 1, trait: 'boss', luck: -2 },
};
// 몬스터의 이름, 그림, 능력치, 성향은 운영 화면에서 바꿀 수 있다. 서버에는 'cfoe' + 몬스터 아이디로 바뀐 값만 저장한다. 아래 값은 원래 값이고, 이 값은 세기 1일 때다
// 아직 나오지 않는 몬스터. 그림, 이름, 성향만 정해 두고 능력치는 등급별 기본값을 쓴다 (1~3 일반, 4 보스). 스테이지를 만들 때 위로 옮기며 따로 정한다
const RANK = { 1: { hp: 60, atk: 15, def: 3, spd: 0.5 }, 2: { hp: 85, atk: 20, def: 8, spd: 0.5 }, 3: { hp: 120, atk: 27, def: 14, spd: 0.48 }, 4: { hp: 420, atk: 36, def: 26, spd: 0.5, boss: 1 } };
`rat 굶주린_쥐 1 wild|raven 까마귀 1 fly|wasp 붉은_말벌 1 fly|snake 살무사 1 hunt|spider 독거미 1 hunt|toad 늪두꺼비 1 wild|worm 피거머리 1 wild|jelly 푸른젤리 1 wild|kobold 코볼트 1 hunt|shroom 독버섯 1 wild|imp 그림자_임프 1 hunt|eye 떠도는_눈 1 fly|skull 떠도는_해골 1 fly
wolf 잿빛_늑대 2 hunt|scorp 왕전갈 2 wild|bear 회색_곰 2 wild|hobgob 홉고블린 2 hunt|gnoll 놀 2 hunt|orc 오크 2 wild|orcwiz 오크_주술사 2 hunt|ghoul 구울 2 hunt|mummy 미라 2 wild|wraith 원혼 2 fly|drake 늪_비룡 2 wild|fireel 불의_정령 2 wild|waterel 물의_정령 2 wild|ghost 장막_유령 2 fly|hound 지옥개 2 hunt|hgato 밤고양이 2 hunt|burner 불타는_망자 2 wild|revenan 붉은_망자 2 guard|fskull 불타는_해골 2 fly
orcwar 오크_전사 3 guard|ogre 오우거 3 wild|troll 트롤 3 wild|wight 망령_기사 3 guard|vampire 흡혈귀 3 hunt|necro 강령술사 3 hunt|dknight 죽음의_기사 3 guard|reddev 붉은_악마 3 hunt|icedev 얼음_악마 3 guard|hellkni 지옥_기사 3 guard|gargoyl 가고일 3 guard|treant 고목_괴물 3 guard|horror 이름_없는_것 3 wild|death 침묵의_망령 3 fly|hbeast 뿔_악마 3 wild|nmare 악몽마 3 hunt|heretic 타락한_사제 3 hunt
minotau 미노타우로스 4 boss|cyclops 외눈_거인 4 boss|giant 서리_거인 4 boss|lich 리치 4 boss|fiend 지옥_군주 4 boss|irongol 강철_골렘 4 boss|beast 붉은_야수 4 boss|hydra 히드라 4 boss|bonedra 뼈_용 4 boss|icedra 서리_용 4 boss|shadra 그림자_용 4 boss|demon 사슬_악마 4 boss`.split(/[|\n]/).forEach(t => { const [k, name, rank, trait] = t.split(' '); FOES[k] = { name: name.replaceAll('_', ' '), ...RANK[rank], trait, wait: 1 }; });
const FOENAME = Object.fromEntries(Object.entries(FOES).map(([k, f]) => [k, f.name])), foeOf = id => { const k = /^cfoe([a-z]{3,8})$/.exec(id)?.[1]; return Object.prototype.hasOwnProperty.call(FOENAME, k || '') ? k : null; };
const FOEBASE = Object.fromEntries(Object.entries(FOES).map(([k, { hp, atk, def, spd, trait }]) => [k, { hp, atk, def, spd, trait }])), FOELIMIT = { hp: [20, 1500], atk: [5, 120], def: [0, 90], spd: [0.2, 1.5] };
function cleanFoe(r) {
  const k = foeOf(r?.id); if (!k) return null;
  const f = { name: text(r.name, 10) || FOENAME[k], ...FOEBASE[k] };
  for (const s in FOELIMIT) { const v = r[s], [a, b] = FOELIMIT[s]; if (typeof v === 'number' && isFinite(v)) f[s] = Math.min(b, Math.max(a, s === 'spd' ? Math.round(v * 1000) / 1000 : Math.round(v))); }
  if (!FOES[k].boss && ['wild', 'fly', 'hunt', 'guard'].includes(r.trait)) f.trait = r.trait;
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
  hero: { cost: 200, rate: { 1: 50, 2: 33, 3: 12, 4: 4, 5: 1 } },
  skill: { cost: 150, rate: 60, pity: 3, party: 70 },
  gear: { cost: 100, rate: { 1: 45, 2: 28, 3: 16, 4: 8, 5: 3 }, pity: 40, soft: 10, refund: 40 },
};

// ---- 용병 ---- g.heroes[아이디] = 한 사람. job은 직업(HEROES의 키). 아이디는 계정 안에서 고유하고 떠나도 다시 쓰지 않는다 (기본 4명은 직업 이름이 아이디)
const CAP = 50;
const FIELD = 4, WIDE = 6, SIZE = 10, TEAMS = 3;   // 한 전투에 서는 사람(원정 WIDE번째 칸부터는 한 명 더), 한 파티에 넣는 사람, 파티 수
const MEN = ['찰스', '톰', '네드', '잭', '윌', '로빈', '휴', '월터', '랠프', '사이먼', '피터', '에드', '길버트', '헨리', '조지', '배질', '덩컨', '앨런', '루크', '바트', '샘', '핀', '해럴드', '오언'];
const NAMES = [...MEN, '마사', '베스', '앨리스', '에마', '메그', '넬', '조앤', '아그네스', '이디스', '로즈', '모드', '애니', '시빌', '틸다', '키티', '헬렌'];
const rookie = job => ({ job, lv: 1, eq: {}, sk: { A: 0 }, xp: 0 });
// ---- 경험치와 레벨 ---- 이기면 싸운 용병은 모두, 대기석은 절반을 얻는다. 레벨마다 체력, 공격, 방어 +1% (동료에게 물려받는 강화 lv와는 다르다)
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
  drill: { name: '실전 훈련', hour: 4, xp: 200, cost: 150, desc: '은퇴한 노병과 날 선 무기로 겨룬다' },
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
function pickName(g, job, rnd) { if (HEROES[job].title) return HEROES[job].name; const all = HEROES[job].men ? MEN : NAMES, used = Object.values(g.heroes).map(H => H.name), free = all.filter(n => !used.includes(n)); return any(free.length ? free : all, rnd); }
function recruit(g, job, rnd = Math.random) {
  if (!HEROES[job] || mercs(g).length >= CAP || taken(g, job)) return null;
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
  const L = m.gift, room = CAP - mercs(g).length, refund = { gold: 0, twin: 0 }, one = x => has(HEROES, x.id) && HEROES[x.id].rare >= 2, want = L.reduce((n, x, i) => n + (x.t !== 'hero' ? 0 : !one(x) ? x.n : +!(taken(g, x.id) || L.findIndex(y => y.t === 'hero' && y.id === x.id) < i)), 0);
  if (L.some(x => x.t === 'hero' && !has(HEROES, x.id) || x.t === 'gear' && !has(ITEMS, x.id))) return { why: 'gone' };
  if (want > room) return { why: 'full', short: want - room };
  for (const x of L) {
    if (x.t === 'gold') g.gold += x.n;
    if (x.t === 'hero') for (let i = 0; i < x.n; i++) {
      // 이미 있는 R등급 이상 영웅이면 더 높은 레벨과 스킬만 물려받고 이적료를 받는다
      if (taken(g, x.id)) { const H = Object.values(g.heroes).find(H => H.job === x.id); H.xp = Math.max(H.xp || 0, xpOf(x.lv)); if (+x.sk) H.sk.A = 1; g.gold += FEE[HEROES[x.id].rare]; refund.twin += FEE[HEROES[x.id].rare]; continue; }
      const H = g.heroes[recruit(g, x.id, rnd)]; H.xp = xpOf(x.lv); H.sk.A = +x.sk ? 1 : 0;
    }
    if (x.t === 'gear') for (let i = 0; i < x.n; i++) if ((g.inv[x.id] || 0) >= MAXLV) { g.gold += GACHA.gear.refund; refund.gold += GACHA.gear.refund; } else g.inv[x.id] = (g.inv[x.id] || 0) + 1;
  }
  g.mail.got.push(id); const left = unread(g, rows).map(r => r.id);
  g.mail.upto = Math.max(g.mail.upto, left.length ? Math.min(...left) - 1 : Math.max(...rows.map(r => r.id))); g.mail.got = g.mail.got.filter(i => i > g.mail.upto);
  return { ok: true, refund: refund.gold, twin: refund.twin };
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
  for (const h in g.heroes) { const H = g.heroes[h]; delete H.save; if (HEROES[H.job]) H.name ||= pickName(g, H.job, Math.random); else H.eq = {};
    for (const k in H.eq) if (!hasOwn(ITEMS, H.eq[k]) || !g.inv[H.eq[k]] || !fits(g, h, H.eq[k])) delete H.eq[k]; }   // 무기 종류가 바뀐 용병은 안 맞는 무기를 내려놓는다. 장비는 그대로 갖고 있다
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
  if (r && r.phase !== 'end' && r.s !== SEASON.id) { endRun(g, 'home'); r.end.moved = 1; if (g.battle?.run) g.battle = null; }   // 달이 바뀌었다. 모은 골드는 모두 준다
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
// ---- 이적 ---- 용병을 내보낸다. 등급에 따라 이적료(FEE)를 받는다. N등급은 이적료 대신 같은 직업의 동료에게 강화를 물려줄 수도 있다
// 싸우는 중이거나 자리를 비운 용병은 못 보내고, 네 명은 남아야 한다
const FEE = { 1: 20, 2: 40, 3: 80, 4: 200, 5: 500 };
const running = g => !!(g.run && g.run.phase !== 'end') || !!(g.battle && !g.battle.over);
const busyMerc = (g, id) => !!away(g, id) || fighting(g, id);
const heirs = (g, id) => mercs(g).filter(h => h !== id && g.heroes[h].job === g.heroes[id].job && g.heroes[h].lv < MAXLV);
// 명단과 파티, 탁자, 훈련소, 의뢰에서 지운다. 장비는 가방에 남는다
function gone(g, ids) {
  const keep = h => !ids.includes(h);
  g.teams = g.teams.map((L, i) => (i === g.cur ? g.party : L).filter(keep)); g.party = g.teams[g.cur];
  g.seat = g.seat.map(h => keep(h) ? h : null); g.train = g.train.filter(x => keep(x.id)); g.jobs = g.jobs.map(x => ({ ...x, ids: x.ids.filter(keep) })).filter(x => x.ids.length);
  for (const id of ids) delete g.heroes[id];
}
function retire(g, id, to) {
  if (!mercs(g).includes(id) || busyMerc(g, id) || mercs(g).length <= FIELD || to && !heirs(g, id).includes(to)) return null;
  const H = g.heroes[id], gold = to ? 0 : FEE[HEROES[H.job].rare];
  if (to) g.heroes[to].lv = Math.min(MAXLV, g.heroes[to].lv + H.lv); else g.gold += gold;
  gone(g, [id]); return { name: H.name, to, gold };
}
// ---- 같은 영웅은 한 명 ---- R등급부터는 같은 영웅을 둘 수 없다. 죽거나 이적하면 다시 만날 수 있다
const taken = (g, job) => HEROES[job].rare >= 2 && mercs(g).some(h => g.heroes[h].job === job);
// 여러 명이던 예전 저장을 한 명으로 줄인다. 가장 많이 키운 한 명이 남고, 떠난 사람의 강화와 배운 스킬을 물려받는다. 운영자가 바꾼 등급을 받은 뒤에만 부른다
function unify(g) {
  if (running(g)) return [];
  const by = {}, out = [], P = Object.values(g.teams).flat().concat(g.party); for (const h of mercs(g)) if (HEROES[g.heroes[h].job].rare >= 2) (by[g.heroes[h].job] ||= []).push(h);
  for (const L of Object.values(by)) if (L.length > 1) {
    const H = h => g.heroes[h], [k, ...rest] = L.sort((a, b) => (H(b).xp || 0) - (H(a).xp || 0) || H(b).lv - H(a).lv || H(b).sk.A - H(a).sk.A || P.includes(b) - P.includes(a));
    for (const h of rest) { H(k).lv = Math.min(MAXLV, H(k).lv + H(h).lv); H(k).sk.A ||= H(h).sk.A; const x = g.train.find(q => q.id === h); if (x) g.gold += SCHOOL[x.k].cost; }
    for (const T of new Set([g.party, ...g.teams])) { const i = T.findIndex(h => rest.includes(h)); if (i >= 0 && !T.includes(k)) T[i] = k; }
    out.push({ name: H(k).name, n: L.length, lv: H(k).lv }); gone(g, rest);
  }
  if (out.length) sync(g); return out;
}
// ---- 월급 ---- 싸움에 나간 횟수(H.wk)가 PAYDAY번 찰 때마다 등급에 맞는 월급(PAY)을 준다. 원정 중에는 밀렸다가 돌아와서 한꺼번에 준다
// H.auto가 false면 직접 준다. 주지 않으면 이적료 없이 떠난다. H.late: 미룬 월급을 다시 묻는 횟수
const PAY = { 1: 4, 2: 8, 3: 15, 4: 25, 5: 40 }, PAYDAY = 10, LATE = 5;
const payOf = (g, id) => PAY[HEROES[g.heroes[id].job].rare], owed = (g, id) => Math.floor((g.heroes[id].wk || 0) / PAYDAY) * payOf(g, id);
function pay(g, id) { const H = g.heroes[id], n = H ? owed(g, id) : 0; if (!n || g.gold < n) return 0; g.gold -= n; H.wk %= PAYDAY; delete H.late; return n; }
// 자동인 용병에게 주고, 물어봐야 하는 용병(직접 주거나 골드가 모자란 사람)을 돌려준다
function payday(g) {
  const r = { n: 0, gold: 0, ask: [] }; if (running(g)) return r;
  for (const h of mercs(g).filter(h => owed(g, h)).sort((a, b) => payOf(g, b) - payOf(g, a))) {
    const H = g.heroes[h], n = H.auto === false ? 0 : pay(g, h);
    if (n) { r.n++; r.gold += n; } else if (!(H.late > H.wk)) r.ask.push(h);
  }
  return r;
}
const canWait = (g, id) => !g.heroes[id].late;   // 골드가 모자랄 때 한 번만 미룰 수 있다
// how: { 아이디: 'pay' | 'wait' | 'bye' }. 골드가 모자라거나 답이 빠지면 아무것도 바뀌지 않는다
function settlePay(g, how) {
  const L = Object.keys(how).filter(h => mercs(g).includes(h) && owed(g, h)), of = k => L.filter(h => how[h] === k), sum = of('pay').reduce((n, h) => n + owed(g, h), 0);
  if (running(g) || sum > g.gold || of('wait').some(h => !canWait(g, h))) return null;
  of('pay').forEach(h => pay(g, h)); of('wait').forEach(h => { g.heroes[h].late = g.heroes[h].wk + LATE; });
  const bye = of('bye'), names = bye.map(h => g.heroes[h].name); gone(g, bye); if (bye.length) sync(g);   // 네 명이 안 되면 신병이 채운다
  return { gold: sum, paid: of('pay').length, names };
}
const newGame = () => sync({
  v: 1, lvv: 2, gold: 500, cleared: 0, inv: {}, battle: null, seq: 0, mail: { upto: 0, got: [] },
  heroes: Object.fromEntries(PARTY.map(h => [h, rookie(h)])), party: null,
});
const itemStats = (id, lv) => Object.fromEntries(Object.entries(ITEMS[id].st).map(([k, v]) => [k, (k === 'spd' ? r3 : Math.round)(v * (k === 'hp' ? LIFE : 1) * (1 + 0.1 * (lv - 1)))]));
function stats(g, id, bare) {          // bare: 장비를 뺀 능력치
  const { hp, mp, atk, def, spd, range: rng } = HEROES[g.heroes[id].job], m = (1 + 0.05 * (g.heroes[id].lv - 1)) * (1 + GROW * (level(g.heroes[id]).L - 1)), up = v => Math.round(v * m), s = { hp: up(hp) * LIFE, mp, atk: up(atk), def: up(def), spd, rng };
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
// 장비 추천 점수. 공격력 × 공격 속도와 버티는 힘(체력, 방어)이 몇 배가 되는지로 잰다. 사거리 한 칸은 0.08로 친다. 앞에서 싸우는 전사와 탱커는 버티는 힘을 더 친다
function worth(g, id, item) {
  const s = stats(g, id, true), a = itemStats(item, g.inv[item]), n = k => s[k] + (a[k] || 0), ln = (x, y) => Math.log(x / y);
  return ln(n('atk') * n('spd'), s.atk * s.spd) + (['war', 'tank'].includes(HEROES[g.heroes[id].job].cl) ? 1.2 : 0.5) * ln(n('hp') * (60 + n('def')), s.hp * (60 + s.def)) + 0.5 * ln(n('mp'), s.mp) + 0.08 * (a.rng || 0);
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
// 지금 실제로 나오는 확률(%). 만날 용병이 없는 등급(R부터는 이미 다 데리고 있는 등급도)은 빠지고 그만큼 나머지가 올라간다
const hirable = g => Object.keys(HEROES).filter(j => !taken(g, j));
function heroOdds(g) { const R = GACHA.hero.rate, all = g ? hirable(g) : Object.keys(HEROES), on = Object.keys(R).filter(k => all.some(j => HEROES[j].rare === +k)), n = on.reduce((a, k) => a + R[k], 0); return Object.fromEntries(on.map(k => [k, 100 * R[k] / n])); }
function pullHero(g, rnd = Math.random) {
  const G = GACHA.hero, all = hirable(g), have = new Set(mercs(g).map(h => g.heroes[h].job));
  if (g.gold < G.cost || mercs(g).length >= CAP || !all.length) return null;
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
// 무기는 지금 데리고 있는 용병이 낄 수 있는 것만 나온다
const gearPool = g => { const W = new Set(mercs(g).map(h => HEROES[g.heroes[h].job].w)); return Object.keys(ITEMS).filter(i => !ITEMS[i].who || W.has(ITEMS[i].who)); };
function pullGear(g, rnd = Math.random) {
  const G = GACHA.gear; if (g.gold < G.cost) return null;
  g.gold -= G.cost;
  g.pity.gear++; g.pity.soft = (g.pity.soft || 0) + 1;      // gear: 전설이 안 나온 횟수, soft: 유물 이상이 안 나온 횟수
  const rare = g.pity.gear >= G.pity ? 5 : rollRare(G.rate, k => g.pity.soft < G.soft || k >= 4, rnd);
  if (rare === 5) g.pity.gear = 0; if (rare >= 4) g.pity.soft = 0;
  const id = any(gearPool(g).filter(i => ITEMS[i].rare === rare), rnd), had = g.inv[id] || 0, out = { type: 'gear', id, name: ITEMS[id].name, rare, isNew: !had };
  if (had >= MAXLV) { g.gold += G.refund; out.refund = G.refund; } else g.inv[id] = had + 1;
  out.lv = g.inv[id];
  return out;
}

// ---- 전투 ---- 자리를 정하고 시작을 누르면 스스로 싸운다. 여기서는 전투를 차리고 결과를 정산한다. 싸움 자체는 arena.js
// g.battle = { v: 4, stage, heroes, foes, event, hold, go: 시작했나, over: 결과 }. 싸움에는 무작위가 없어서 이것만 저장하면 같은 결과가 다시 나온다
const COLS = 7, ROWS = 8, MINE = 4;        // 위 4줄(0~3)이 적, 아래 4줄(4~7)이 아군
const rangeOf = job => HEROES[job].range;   // 장비를 뺀 사거리. 장비까지 더한 값은 stats().rng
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
  // 이름이 정해진 영웅들의 질식 효과
  dud: { name: '손에서 터진 폭탄', desc: '체력 15%를 잃고, 옆 칸의 적과 아군 모두에게 160% 피해. 3초 동안 움직이지 못한다' },
  dose: { name: '잘못 섞은 약', desc: '4초 동안 다른 아군 모두의 공격 속도 -40%. 3초 동안 움직이지 못한다' },
  chill: { name: '얼어붙은 숨', desc: '옆 칸의 아군까지 2초 동안 얼어붙는다. 3초 동안 움직이지 못한다' },
  fall: { name: '무릎 꿇은 전열', desc: '3초 동안 다른 아군 모두의 방어가 절반이 된다. 그동안 움직이지 못한다' },
  surge: { name: '역류한 번개', desc: '가장 가까운 아군 둘에게 번개가 튀어 150% 피해. 3초 동안 움직이지 못한다' },
  reap: { name: '거둬 간 생명', desc: '다른 아군 모두에게서 최대 체력의 8%씩 빼앗고(쓰러뜨리지는 않는다) 그 절반을 회복한다. 3초 동안 움직이지 못한다' },
  hush: { name: '끊긴 기도', desc: '4초 동안 아군 누구도 체력을 회복하지 못한다. 3초 동안 움직이지 못한다' },
  venom: { name: '새어 나온 독', desc: '2칸 안의 아군이 4초 동안 중독되어 1초마다 공격의 35% 피해(쓰러뜨리지는 않는다). 3초 동안 움직이지 못한다' },
  spell: { name: '뒤집힌 춤', desc: '4초 동안 모든 적의 공격 +30%. 3초 동안 움직이지 못한다' },
  quake: { name: '놓친 망치', desc: '2칸 안의 아군이 1.5초 동안 기절한다. 3초 동안 움직이지 못한다' },
  beguile: { name: '홀린 동료', desc: '공격이 가장 높은 아군이 3초 동안 홀려서 가장 가까운 아군을 공격한다. 그동안 움직이지 못한다' },
  eclipse: { name: '꺼진 태양', desc: '성화가 꺼진다. 모든 아군의 방어막이 사라지고 최대 체력의 10%만큼 불탄다 (쓰러지지는 않음). 3초 동안 움직이지 못한다' },
  rampage: { name: '폭주하는 용심장', desc: '흑검이 적과 아군을 가리지 않고 쏟아져 모두에게 120% 피해. 3초 동안 움직이지 못한다' },
  rewind: { name: '되감긴 시간', desc: '모든 아군이 5초 동안 스킬을 쓰지 못하고, 모든 적의 공격 속도가 4초 동안 +60%. 3초 동안 움직이지 못한다' },
  blind: { name: '눈먼 섬광', desc: '빛에 눈이 멀어 모든 아군의 공격이 5초 동안 40% 약해진다. 3초 동안 움직이지 못한다' },
  toll: { name: '윤회의 대가', desc: '모든 아군이 최대 체력의 12%를 빼앗기고 (쓰러지지는 않음), 그만큼 가장 다친 적이 회복한다. 3초 동안 움직이지 못한다' },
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
const OLDCL = { war: 'war', rog: 'sin', mag: 'mage', cle: 'heal', pol: 'war', bow: 'arch', etc: 'sup' };   // 클래스를 정하기 전에 저장한 캐릭터는 무기로 짐작한다
const classOf = job => CLASS[HEROES[job].cl];
// 특수 클래스. SSR부터 하나씩 더 갖는다. 2명부터 효과가 있고, 일반 클래스와 달리 4명, 5명에도 좋은 효과가 더 커진다. 효과는 arena.js가 건다
// bolt: 벼락의 단계, ember: 불씨 피해, barrier: 방어막, leech: 흡혈, rage: 적이 쓰러질 때마다 오르는 공격, cost: 스킬에 드는 숨의 배수, halt: 적이 멈추는 시간
const BOLT = [0, 0, { n: 1, mult: 1.2 }, { n: 2, mult: 1.3 }, { n: 3, mult: 1.4, stun: 0.5 }, { n: 9, mult: 1.5, stun: 1 }];
const SPECIAL = {
  volt: { name: '번개', fx: { 2: [{ bolt: 2 }, '4초마다 벼락이 적 1명에게 떨어져 120% 피해'], 3: [{ bolt: 3 }, '4초마다 벼락이 적 2명에게 떨어져 130% 피해'], 4: [{ bolt: 4 }, '4초마다 벼락이 적 3명에게 떨어져 140% 피해와 0.5초 기절'], 5: [{ bolt: 5 }, '4초마다 벼락이 모든 적에게 떨어져 150% 피해와 1초 기절'] } },
  flame: { name: '불꽃', fx: { 2: [{ ember: 0.06 }, '모두의 일반 공격이 3초 동안 불씨를 남긴다. 1초마다 공격의 6% 피해'], 3: [{ ember: 0.1 }, '불씨 피해가 1초마다 공격의 10%'], 4: [{ ember: 0.15 }, '불씨 피해가 1초마다 공격의 15%'], 5: [{ ember: 0.22 }, '불씨 피해가 1초마다 공격의 22%'] } },
  light: { name: '성광', fx: { 2: [{ barrier: 0.06 }, '싸움 시작과 10초마다 모두에게 최대 체력 6%의 방어막'], 3: [{ barrier: 0.1 }, '싸움 시작과 10초마다 모두에게 최대 체력 10%의 방어막'], 4: [{ barrier: 0.15 }, '싸움 시작과 10초마다 모두에게 최대 체력 15%의 방어막'], 5: [{ barrier: 0.22 }, '싸움 시작과 10초마다 모두에게 최대 체력 22%의 방어막'] } },
  abyss: { name: '심연', fx: { 2: [{ leech: 0.05 }, '모두가 준 피해의 5%를 회복한다'], 3: [{ leech: 0.08 }, '모두가 준 피해의 8%를 회복한다'], 4: [{ leech: 0.12 }, '모두가 준 피해의 12%를 회복한다'], 5: [{ leech: 0.18 }, '모두가 준 피해의 18%를 회복한다'] } },
  wild: { name: '야성', fx: { 2: [{ rage: 0.04 }, '적이 쓰러질 때마다 모두의 공격 +4% (다섯 번까지)'], 3: [{ rage: 0.07 }, '적이 쓰러질 때마다 모두의 공격 +7% (다섯 번까지)'], 4: [{ rage: 0.1 }, '적이 쓰러질 때마다 모두의 공격 +10% (다섯 번까지)'], 5: [{ rage: 0.15 }, '적이 쓰러질 때마다 모두의 공격 +15% (다섯 번까지)'] } },
  blink: { name: '찰나', fx: { 2: [{ cost: 0.9 }, '스킬에 드는 숨 -10%'], 3: [{ cost: 0.8 }, '스킬에 드는 숨 -20%'], 4: [{ cost: 0.75, halt: 1 }, '스킬에 드는 숨 -25%, 10초마다 모든 적이 1초 멈춘다 (보스는 절반)'], 5: [{ cost: 0.65, halt: 1.5 }, '스킬에 드는 숨 -35%, 10초마다 모든 적이 1.5초 멈춘다 (보스는 절반)'] } },
};
const specialOf = job => HEROES[job].rare >= 4 && SPECIAL[HEROES[job].sp] || null;
// 판에 선 직업들의 클래스별 인원과 걸린 효과. on이 없으면 아직 효과가 없다. sp: 특수 클래스. [{ k, n, name, on, good, next, sp }]
const bonds = jobs => [...Object.entries(CLASS), ...Object.entries(SPECIAL)].map(([k, C]) => { const sp = C === SPECIAL[k], n = jobs.filter(j => sp ? specialOf(j) === C : HEROES[j].cl === k).length, lv = Math.min(n, 5); return { k, n, sp, name: C.name, on: C.fx[lv]?.[1], good: sp || lv < 4, mod: C.fx[lv]?.[0], next: C.fx[lv + 1]?.[1] }; }).filter(x => x.n);
// 걸린 효과를 하나로 합친다. ADD는 더하고 나머지는 곱한다
const ADD = new Set(['def', 'regen', 'bolt', 'ember', 'barrier', 'leech', 'rage', 'halt']);
const mods = jobs => { const m = { atk: 1, rate: 1, air: 1, pw: 1, leak: 1, taken: 1, start: 1, low: 1, cost: 1, def: 0, regen: 0, bolt: 0, ember: 0, barrier: 0, leech: 0, rage: 0, halt: 0 }; for (const b of bonds(jobs)) for (const k in b.mod || {}) if (ADD.has(k)) m[k] += b.mod[k]; else m[k] *= b.mod[k]; return m; };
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
  for (const h of party) if (!out[h]) { const far = stats(g, h).rng > 2, c = [3, 4, 2, 5, 1].find(c => free(c, far ? 6 : 4)); out[h] = [c, far ? 6 : 4]; }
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
const slots = g => { const r = g.run; return r && r.phase !== 'end' && isLong(r) ? LONG.party : r && r.phase !== 'end' && r.n + (r.phase === 'loot') >= WIDE ? FIELD + 1 : FIELD; };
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
  for (const u of b.heroes) if (g.heroes[u.id]) g.heroes[u.id].wk = (g.heroes[u.id].wk || 0) + 1;   // 월급날까지
  if (b.run) return afterFight(g, win);
  const first = win && b.stage >= g.cleared, gold = win ? reward(b.stage, first) : 0;
  g.gold += gold; if (first) g.cleared = b.stage + 1;
  b.over = { win, gold, first, ...(win ? train(g, stageXp(b.stage), stageRec(b.stage)) : {}) };
}
// 진 전투를 같은 조건으로 다시 차린다
function again(g) { const b = g.battle; if (!b?.over || b.over.win || b.run && g.run.phase === 'end') return false; b.over = b.event = b.rep = null; b.go = false; return true; }
// ---- 원정 ---- 10칸을 이어서 간다. 체력과 숨이 다음 칸으로 이어지고, 전리품은 그 원정에서만 쓴다
// g.run = { n: 지금 칸(1부터), phase: path|fight|loot|camp|event|end, party, base: 출발할 때의 능력치, st: 남은 체력과 숨의 비율, sk: 쓸 수 있는 스킬, bag: 전리품 개수 }
const SEASON = root.Season, ROAD = SEASON.road;
for (const C of [...ROAD, ...SEASON.deep.zones]) for (const k of [...(C.sets || []).flat(), ...(C.elite || []), ...(C.boss || [])]) delete FOES[k].wait;   // 이번 달에 나오는 몬스터
// 대원정: 100층. 다섯 명이 가고, 언제 물러나도 그때까지의 보상을 모두 받는다. 마지막 기회에서 전멸하면 절반만 받고 싸운 다섯 명이 영구 사망한다
// pow, grow: n층의 세기 = pow * grow^(n-1). loot: 몇 층마다 전리품을 고르는가, gold: 100층을 깼을 때 더 주는 골드
const LONG = { floors: 100, party: 5, pow: 1, grow: 1.0245, elite: 1.08, boss: 1.12, loot: 5, prize: 10000, keep: 0.5 };
// 대원정의 두 번째 구역부터 열 층마다 하나씩 걸리는 저주. 같은 것이 잇달아 나오지는 않는다
const CURSES = {
  bone: { name: '단단한 뼈', desc: '적의 체력 +30%', hp: 1.3 },
  hunger: { name: '굶주림', desc: '적의 공격 +25%', atk: 1.25 },
  haste: { name: '서두르는 발소리', desc: '적의 공격 속도 +20%', spd: 1.2 },
  shroud: { name: '두꺼운 수의', desc: '적의 방어 +15', def: 15 },
  foul: { name: '썩은 공기', desc: '이긴 뒤 체력과 숨을 절반만 회복한다', rest: 0.5 },
  hush: { name: '고요', desc: '아무 일도 일어나지 않는다' },
};
const isLong = r => r?.mode === 'long', lenOf = r => isLong(r) ? LONG.floors : ROAD.length;
function floor(n) {
  const Z = SEASON.deep.zones[Math.floor((n - 1) / 10)], k = n % 10 === 0 ? 'boss' : n % 10 === 5 ? 'elite' : 'fight';
  return { name: Z.name, scene: Z.scene, kinds: [k], sets: k === 'fight' ? Z.sets : [Z[k]], t: LONG.pow * LONG.grow ** (n - 1) * (LONG[k] || 1) };
}
const cellOf = (r, n = r.n) => isLong(r) ? floor(n) : ROAD[n - 1];
// 적 조합의 무게. 원래 능력치로 잰다. 그래서 운영 화면에서 몬스터를 강하게 고치면 그만큼 실제로 어려워진다. 체력과 방어를 합친 버티는 힘과 초당 피해를 곱한 값이라, 칸의 세기를 이것으로 나누면 어떤 조합이든 비슷하게 어렵다
const mass = L => Math.sqrt(L.reduce((n, k) => n + FOEBASE[k].hp * (FOES[k].boss ? 0.8 : 1) * (1 + FOEBASE[k].def / 60), 0) * L.reduce((n, k) => n + FOEBASE[k].atk * FOEBASE[k].spd, 0)) / 100;
// 몬스터가 나오는 곳과 그곳의 세기 [가장 약할 때, 가장 강할 때]. 원정은 네 명이 떠났을 때의 값
const sights = k => {
  const L = [], add = (kind, at, P) => P.length && L.push({ kind, at, pow: [Math.min(...P), Math.max(...P)] }), has = S => S.filter(x => x.includes(k));
  STAGES.forEach((S, i) => S.foes.includes(k) && add('prac', `연습 ${i + 1}. ${S.name}`, [S.pow]));
  ROAD.forEach((C, i) => add('run', `원정 ${i + 1}번째 칸, ${C.name}`, has(C.sets || []).map(x => C.t / mass(x) * RUN.pow)));
  SEASON.deep.zones.forEach((Z, z) => { const P = [], N = []; for (let n = z * 10 + 1; n <= z * 10 + 10; n++) { const C = floor(n); has(C.sets).forEach(x => { P.push(C.t / mass(x)); N.push(n); }); } add('long', `대원정 ${N[0]}${N.at(-1) > N[0] ? `~${N.at(-1)}` : ''}층, ${Z.name}`, P); });
  return L;
};
// 이야기. open: 열린 것, seen: 본 것. 달이 바뀌면 처음부터
const story = g => g.story?.s === SEASON.id ? g.story : (g.story = { s: SEASON.id, open: [], seen: [] });
const reveal = (g, k) => { const S = story(g); k = String(k); if (SEASON.tales[k] && !S.open.includes(k)) S.open.push(k); };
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
function arrive(g, n, rnd) { const r = g.run, C = cellOf(r, n); if (!isLong(r)) reveal(g, n - 1); r.n = n; if (isLong(r) && n > 1 && n % 10 === 1) r.curse = any(Object.keys(CURSES).filter(k => k !== r.curse), rnd); r.phase = 'path'; r.foes = C.sets ? any(C.sets, rnd) : null; }
// mode: 'long'이면 대원정. 파티의 앞에서부터 다섯 명이 간다
function startRun(g, rnd = Math.random, mode = '') {
  const P = mode === 'long' ? ready(g).slice(0, LONG.party) : ready(g); if (g.run || g.battle || !P.length) return null;
  const all = f => Object.fromEntries(P.map(h => [h, f(h)]));
  g.run = { party: P, base: all(h => stats(g, h)), st: all(() => ({ hp: 1, mp: 1 })), sk: all(h => ({ ...g.heroes[h].sk })), bag: {}, gold: 0, news: [], left: 0, lives: RUN.lives, s: SEASON.id, ...(mode === 'long' ? { mode } : {}) };
  if (mode === 'long') reveal(g, 'in');
  arrive(g, 1, rnd);
  return g.run;
}
const runGold = (n, kind) => n === ROAD.length ? 1300 : (150 + 35 * n) * (kind === 'fight' ? 1 : 2);
const floorGold = n => (30 + 4 * n) * (n % 10 === 0 ? 5 : n % 10 === 5 ? 2 : 1) + (n === LONG.floors ? LONG.prize : 0);   // 대원정의 층마다 받는 골드
const floorXp = n => 10 + Math.floor(n / 4), floorRec = n => 10 + Math.floor(n * 0.3);
function offer(r, n, rnd) { r.phase = 'loot'; r.left = n; r.offer = Object.keys(BOONS).map(k => [rnd(), k]).sort((a, b) => a[0] - b[0]).slice(0, 3).map(x => x[1]); }
// 갈 곳을 고른다. kind는 그 칸의 kinds 중 하나
function enter(g, kind, rnd = Math.random) {
  const r = g.run, C = r && cellOf(r); if (!r || r.phase !== 'path' || !C.kinds.includes(kind)) return null;
  r.news = []; r.kind = kind;
  if (kind === 'camp' || kind === 'event') { r.phase = kind; return r; }
  r.phase = 'fight';
  const b = spawn(g, { foes: r.foes, pow: C.t / mass(r.foes) * (isLong(r) ? 1 : RUN.pow * crowd(r.party.length, r.n)) }, C.scene, r.party, true, rnd);
  const K = CURSES[r.curse]; if (K) for (const f of b.foes) { f.hp = f.max = Math.round(f.max * (K.hp || 1)); f.atk *= K.atk || 1; f.spd *= K.spd || 1; f.def += K.def || 0; }
  Object.assign(b, { run: true, title: `${r.n}/${lenOf(r)} ${C.name}`, hold: 1.5 * (r.bag.slow || 0) });
  return r;
}
// 지면 기회를 하나 잃고 같은 전투를 다시 차릴 수 있다. 마지막 기회에서 지면 원정이 끝나고 그 전투에서 싸운 용병이 영구 사망한다. 대기석의 용병은 살아서 돌아온다
function afterFight(g, win) {
  const b = g.battle, r = g.run, long = isLong(r), gold = win ? long ? floorGold(r.n) : runGold(r.n, r.kind) : 0, rnd = Math.random;
  if (!win) { r.lives--; b.over = { win, gold, left: r.lives }; if (r.lives <= 0) endRun(g, 'lost'); return; }
  r.gold += gold; b.over = { win, gold, ...(long ? train(g, floorXp(r.n), floorRec(r.n)) : train(g, roadXp(r.n, r.kind), ROADREC)) };
  const Q = CURSES[r.curse]?.rest || 1;
  b.rep.forEach(u => { const s = r.st[u.id];
    if (u.hp <= 0) { s.hp = 0; s.mp = 0.5; r.news.push(`${g.heroes[u.id].name}: 체력 1로 겨우 돌아왔다`); }   // 0이면 다음 전투를 체력 1로 시작한다
    else { s.hp = clamp(u.hp + Q * (RUN.heal + 0.08 * (r.bag.heal || 0))); s.mp = clamp(u.br + Q * (RUN.air + 0.2 * (r.bag.air || 0))); } });
  b.bench.forEach(h => { const s = r.st[h]; s.hp = clamp(s.hp + RUN.heal); s.mp = clamp(s.mp + RUN.air); });
  if (r.n === lenOf(r)) return endRun(g, 'won');
  if (long) {
    if (r.kind === 'boss') { each(r, s => { s.hp = clamp(s.hp + RUN.camp); s.mp = 1; }); r.news.push('보스를 쓰러뜨리고 한숨 돌렸다. 모두 체력 40%와 숨 전부 회복'); }
    return r.n % LONG.loot === 0 ? offer(r, 1, rnd) : arrive(g, r.n + 1, rnd);
  }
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
function bury(g, ids, at, deep) {
  g.dead ||= [];
  for (const id of ids) { const { job, name, lv, sk, xp } = g.heroes[id]; g.dead.push({ id, job, name, lv, sk, xp: xp || 0, at, ...(deep ? { deep: 1 } : {}) }); delete g.heroes[id]; }
  g.dead = g.dead.slice(-60);
  const b = g.battle; sync(g); g.battle = b;   // 끝난 전투의 결과 화면은 남겨 둔다
}
// how: won, home(스스로 돌아옴), lost(전멸), fled(전투 중 후퇴). 대원정은 싸우다 후퇴해도 모두 받는다
function endRun(g, how) {
  const r = g.run; if (!r || r.phase === 'end') return;
  const long = isLong(r), all = how === 'won' || how === 'home' || long && how === 'fled', gold = Math.round(r.gold * (all ? 1 : long ? LONG.keep : RUN.keep)), S = g[long ? 'longs' : 'runs'] ||= { n: 0, won: 0, best: 0 };
  g.gold += gold; S.n++; if (how === 'won') S.won++; S.best = Math.max(S.best, how === 'won' ? lenOf(r) : r.n - 1);
  r.phase = 'end'; r.end = { how, gold, lost: r.gold - gold, at: r.n };
  if (how === 'won') { reveal(g, long ? 'out' : ROAD.length); if (long) { (g.goods ||= {}).skin = (g.goods.skin || 0) + 1; r.end.skin = 1; } }
  if (how === 'lost') { const L = g.battle.heroes.map(u => u.id); r.end.dead = L.map(h => ({ name: g.heroes[h].name, job: g.heroes[h].job })); bury(g, L, r.n, long); }
}
root.Engine = { FEE, PAY, PAYDAY, payOf, owed, pay, payday, canWait, settlePay, running, taken, unify, SPECIAL, specialOf, BOLT, IRANK, WEAPONS, WHAT, gearPool, SEASON, LONG, CURSES, isLong, lenOf, cellOf, mass, story, reveal, floorGold, floorXp, INNATE, unread, claim, AIR, fits, worth, autoEquip, strip, DESKS, SCHOOL, JOBS, HOUR, away, ready, idle, leftOf, enroll, graduate, wage, dispatch, recall, finished, seated, sit, AXES, PERKS, TIERS, GAP, GOODS, buy, forget, perksOf, perkDue, setPerk, fighting, xpRate, stageRec, HRANK, heroOdds, ORIGIN, baseOf, FOENAME, foeOf, cleanFoe, FOEBASE, FOELIMIT, sights, PACE, LIFE, COLS, ROWS, MINE, CLASS, classOf, bonds, mods, rangeOf, EVENT_AT, odds, begin, stand, settle, again, layout, ROAD, RUN, BOONS, FINDS, learned, runStats, startRun, enter, takeLoot, camp, search, endRun, runGold, crowd, HEROES, SKILLS, TOP, GROW, CALM, level, stageXp, roadXp, SLOTS, ITEMS, FOES, STAGES, TRAITS, GACHA, MAXLV, newGame, itemStats, stats, wearer, equip, pullHero, pullSkill, pullGear, skillPool, PARTY, LIMIT, skillOf, cleanHero, sync, place, leave, team, teamsOf, swap, unit, lineup, relay, slots, WIDE, SCROLL, FIELD, SIZE, TEAMS, mercs, recruit, retire, heirs, busyMerc, CAP, CHOKE, EVENTS, luck, rollEvent, reward, startBattle };
})(typeof window === 'undefined' ? globalThis : window);
