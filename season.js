// 이번 달 원정과 대원정. 달마다 이 파일만 바꾼다 (방법은 README의 "매달 새 원정 만들기")
// id를 바꾸면 진행 중이던 지난달 원정은 모은 골드를 모두 주고 끝나고, 이야기도 처음부터 다시 열린다
(root => {
const fight = ['fight'], split = ['fight', 'event'], hard = ['elite', 'event'], boss = ['boss'], camp = ['camp'];
// t: 그 칸의 세기. 적의 종류와 수가 달라도 t가 같으면 비슷하게 어렵다. sets: 나올 수 있는 적 조합. scene: 배경 번호(0 숲, 1 굴, 2 문, 3 야영지, 4 묘지, 5 용암)
const cell = (name, scene, kinds, t, sets) => ({ name, scene, kinds, t, sets });
root.Season = {
  id: '2701', name: '리치 마법사의 준동',
  sub: '묘지가 비었다. 죽은 자들이 북쪽의 검은 탑으로 걸어간다.',
  road: [
    cell('파헤쳐진 묘지', 4, fight, 1.12, [['skel', 'rat', 'rat', 'skull'], ['skel', 'skel', 'rat']]),
    cell('까마귀 들판', 0, fight, 1.43, [['raven', 'raven', 'skull', 'skel'], ['ghoul', 'raven', 'raven', 'rat']]),
    cell('갈림길', 3, split, 1.5, [['ghoul', 'ghoul', 'skull', 'rat'], ['skel', 'skel', 'ghoul']]),
    cell('무너진 초소', 3, fight, 1.63, [['skel', 'skel', 'skel', 'ghost'], ['ghoul', 'skel', 'skel', 'skull', 'skull']]),
    cell('탑의 문지기', 2, boss, 1.36, [['irongol', 'skel', 'skel']]),
    cell('꺼져 가는 모닥불', 3, camp),
    cell('망령의 계단', 4, fight, 3, [['wraith', 'wraith', 'ghost', 'skel', 'skel'], ['mummy', 'mummy', 'ghost', 'wraith']]),
    cell('작은 관의 예배당', 4, hard, 3.5, [['wight', 'wight', 'necro', 'skel', 'skel']]),
    cell('마지막 모닥불', 3, camp),
    cell('모르데간의 등불', 5, boss, 3.8, [['lich', 'dknight', 'ghost', 'ghost']]),
  ],
  // 대원정. 구역 하나가 열 층이다. 다섯 번째 층은 elite, 열 번째 층은 boss가 나온다. 층의 세기는 engine.js의 LONG
  deep: { name: '백 층 무덤', sub: '검은 탑 아래, 모르데간이 아흔아홉 해 동안 모은 망자들이 잠든 곳', zones: [
    { name: '파헤쳐진 뜰', scene: 4, sets: [['skel', 'rat', 'rat', 'skull'], ['raven', 'raven', 'skel', 'rat'], ['skel', 'skel', 'skull']], elite: ['ghoul', 'ghoul', 'skel'], boss: ['golem', 'skel', 'skel'] },
    { name: '납골당', scene: 2, sets: [['skel', 'skel', 'skull', 'skull'], ['ghoul', 'skel', 'skel', 'bat'], ['ghoul', 'ghoul', 'skull']], elite: ['mummy', 'mummy', 'ghoul', 'skel'], boss: ['irongol', 'skel', 'skel'] },
    { name: '구울의 굴', scene: 1, sets: [['ghoul', 'ghoul', 'ghoul', 'rat'], ['ghoul', 'ghoul', 'bat', 'bat', 'bat'], ['spider', 'spider', 'ghoul', 'ghoul']], elite: ['necro', 'ghoul', 'ghoul', 'ghoul'], boss: ['lich', 'ghoul', 'ghoul', 'ghoul'] },
    { name: '얼어붙은 회랑', scene: 4, sets: [['ghost', 'ghost', 'skel', 'skel'], ['wraith', 'wraith', 'ghost'], ['mummy', 'ghost', 'ghost', 'skel']], elite: ['wight', 'wraith', 'wraith', 'ghost'], boss: ['giant', 'ghost', 'ghost', 'wraith'] },
    { name: '타다 만 기도실', scene: 5, sets: [['burner', 'burner', 'skel', 'skel'], ['burner', 'revenan', 'ghoul', 'ghoul'], ['revenan', 'revenan', 'burner']], elite: ['necro', 'burner', 'burner', 'revenan'], boss: ['bonedra', 'burner', 'burner'] },
    { name: '제국군 묘역', scene: 2, sets: [['wight', 'skel', 'skel', 'skel'], ['wight', 'wight', 'ghost'], ['mummy', 'mummy', 'wight', 'skel']], elite: ['dknight', 'wight', 'skel', 'skel'], boss: ['irongol', 'wight', 'wight', 'necro'] },
    { name: '속삭이는 우물', scene: 1, sets: [['wraith', 'wraith', 'wraith', 'ghost'], ['death', 'ghost', 'ghost', 'skull'], ['death', 'wraith', 'ghoul', 'ghoul']], elite: ['death', 'death', 'necro', 'ghost'], boss: ['demon', 'wraith', 'wraith', 'death'] },
    { name: '흡혈귀의 식탁', scene: 3, sets: [['vampire', 'bat', 'bat', 'bat'], ['vampire', 'ghoul', 'ghoul', 'bat'], ['vampire', 'vampire', 'ghost']], elite: ['vampire', 'vampire', 'necro', 'ghoul'], boss: ['shadra', 'vampire', 'vampire'] },
    { name: '리치의 서재', scene: 4, sets: [['necro', 'necro', 'skel', 'skel', 'skel'], ['necro', 'wight', 'wight', 'ghost'], ['gargoyl', 'gargoyl', 'necro']], elite: ['necro', 'necro', 'dknight', 'gargoyl'], boss: ['lich', 'necro', 'dknight', 'dknight'] },
    { name: '용의 무덤', scene: 5, sets: [['dknight', 'dknight', 'necro'], ['death', 'dknight', 'wight', 'revenan'], ['dknight', 'death', 'vampire', 'necro']], elite: ['dknight', 'dknight', 'necro', 'death'], boss: ['bonedra', 'dknight', 'dknight', 'necro'] },
  ] },
  // 이야기. 0은 첫 출발, 1~10은 그 칸이 끝났을 때, in과 out은 대원정의 첫 출발과 100층. 한 번만 저절로 나온다
  // bg: 배경 번호, who: [그림, 왼쪽 %, 바닥 %, 높이 %, 모양], c: 색 분위기, t: 글 두 줄
  tales: {
    0: [{ bg: 4, c: 'dusk', who: [['skel', 62, 14, 28, 'dark'], ['skel', 76, 18, 24, 'dark'], ['skel', 88, 21, 20, 'dark']], t: ['새해 첫 달, 골짜기의 묘지가 비었다. 관 뚜껑은 모두 안쪽에서 밀려 열려 있었다.', '촌장들이 다시 찾아왔다. “죽은 사람들이 북쪽으로 걸어가고 있소. 그중에 내 아내도 있었소.”'] }],
    1: [{ bg: 4, who: [['skel', 42, 10, 34]], t: ['쓰러진 해골의 손가락에 결혼반지가 남아 있었다. 묻힌 지 열흘도 안 된 것이었다.', '뼈마다 푸른 인장이 찍혀 있다. 누군가 이들에게 번호를 매기고 있다.'] }],
    2: [{ bg: 0, who: [['raven', 20, 58, 16, 'dark'], ['raven', 74, 66, 14, 'dark'], ['ghoul', 64, 12, 32, 'dark']], t: ['발자국은 모두 북쪽의 검은 탑으로 이어진다. 들판에 숨어 있던 아이 하나를 찾았다.', '“아빠가 저를 못 알아봤어요. 숨을 안 쉬고 있었어요.”'] }],
    3: [{ bg: 3, who: [['cle', 44, 10, 34]], t: ['인장을 알아보는 늙은 사제를 만났다. 제국의 궁정 마법사 <b class="bad">모르데간</b>의 것이라고 했다.', '“아흔아홉 해 전에 죽은 사람이오. 죽었어야 할 사람이지.”'] }],
    4: [{ bg: 3, c: 'dusk', who: [['skel', 24, 10, 32], ['skel', 46, 12, 32], ['skel', 68, 10, 32]], t: ['쓰러뜨린 망자의 갑옷에 낯익은 문장이 있었다. 우리 용병단의 문장이다.', '장부를 폈다. <b class="gold">하겐</b>과 함께 떠난 서른두 명 가운데 여섯 이름에 줄을 그었다.'] }],
    5: [{ bg: 2, who: [['irongol', 36, 8, 56, 'dark']], t: ['골렘이 무너지자 문이 열렸다. 문 위에 글이 새겨져 있다.', '<b class="bad">“숨 쉬는 자는 언젠가 멈춘다. 나는 먼저 멈추었다.”</b>'] }],
    6: [{ bg: 3, c: 'warm', who: [], t: ['불가에서 탑에서 주운 일기를 읽었다. 땅의 숨이 옅어지던 해, 모르데간의 어린 딸이 가장 먼저 숨을 거뒀다.', '“숨이 없어도 살 수 있다면, 신들의 내기에서 사람을 빼낼 수 있다.” 마지막 장의 글씨는 사람의 것이 아니었다.'] }],
    7: [{ bg: 4, c: 'dream', who: [['wraith', 16, 30, 30], ['ghost', 42, 40, 30], ['wraith', 70, 30, 30]], t: ['망령들은 싸우면서도 명단을 읽듯 이름을 불렀다. 남은 스물여섯 단원의 이름이었다.', '하겐의 이름만 없었다.'] }],
    8: [{ bg: 4, c: 'dusk', who: [['wight', 18, 10, 34, 'dark'], ['wight', 70, 10, 34, 'dark flip']], t: ['예배당 한가운데에 작은 관이 놓여 있었다. 아흔아홉 해 동안 먼지 하나 앉지 않은 관이다.', '안은 비어 있었다. 모두를 일으킨 마법도 딸만은 일으키지 못했다.'] }],
    9: [{ bg: 3, c: 'warm', who: [['dknight', 74, 14, 36, 'dark flip']], t: ['밤중에 불빛 바깥에서 누가 말을 걸었다. 아는 목소리였다. <b class="gold">“장부는 잘 쓰고 있나.”</b>', '“그자의 심장은 몸에 없다. 등불을 깨라.” 아침에 보니 발자국은 탑 꼭대기로 이어져 있었다.'] }],
    10: [
      { bg: 5, c: 'red', who: [['lich', 36, 10, 56]], t: ['등불이 깨지자 골짜기의 죽은 자들이 모두 걸음을 멈췄다.', '모르데간은 가루가 되어 가며 물었다. <b class="bad">“나는 그 용을 막으려 했다. 이제 누가 막지?”</b>'] },
      { bg: 4, c: 'warm', who: [['dknight', 42, 10, 40]], t: ['죽음의 기사의 투구를 벗기자 하겐이었다. 하겐은 꼭 한 번 숨을 쉬고, 웃었다.', '장부의 서른세 줄을 모두 닫았다. 골짜기 사람들은 가족을 다시 묻었다.'] },
      { bg: 0, c: 'red', who: [['dragon', 33, 40, 46, 'dark fly wyrm']], t: ['그날 밤, 북쪽 하늘에서 날갯짓 소리가 났다.', '붉은 용은 아직 살아 있다.'] },
    ],
    in: [{ bg: 2, c: 'dusk', who: [['skel', 20, 12, 28, 'dark'], ['wight', 44, 12, 32, 'dark'], ['skel', 72, 12, 28, 'dark']], t: ['검은 탑 아래에는 백 층짜리 무덤이 있다. 모르데간이 아흔아홉 해 동안 모은 망자들이 그곳에 잠들어 있다.', '깊이 내려갈수록 값진 것이 많다. 돌아올 힘이 남아 있을 때 돌아와라.'] }],
    out: [{ bg: 5, c: 'dream', who: [['bonedra', 30, 12, 62]], t: ['백 번째 층에 누워 있던 것은 용의 뼈였다. 모르데간은 붉은 용과 싸울 죽은 용을 깨우고 있었다.', '뼈 용의 눈에서 푸른 빛이 꺼졌다. 재 속에 <b class="gold">처음 보는 무늬의 표</b> 한 장이 남아 있었다.'] }],
  },
};
})(globalThis);
