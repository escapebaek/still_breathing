// 임시 도트 그림. 왼쪽 절반만 적고 좌우로 뒤집어 16x16을 만든다.
const Art = (() => {
const P = { k:'#1d0f18', s:'#f2b98c', w:'#fff0dc', y:'#ffd166', g:'#a9b7c4', G:'#6f7f92', e:'#24101c', r:'#e2503f' };
const S = {
 war:[{m:'#c8423b',d:'#8b2733'},'........|.....kkr|....kggg|...kgwgg|...kgggg|...kGGGG|...ksess|...kssss|....kkss|..kkmmmm|.kggkmmm|.kggkmmy|..kkkddd|...kGGkk|...kGGk.|...kkkk.'],
 rog:[{m:'#2f8f83',d:'#1c5a5a'},'........|......kk|....kkmm|...kmmmm|...kmddd|...kdsss|...kdess|...kdddd|....kddd|...kkmmm|..kmkmdd|..kskyyy|...kkmmm|...kddkk|...kddk.|...kkkk.'],
 mag:[{m:'#4a63c9',d:'#2f3f8f',h:'#f3e3c8'},'.......k|......km|.....kmm|....kmmm|...kmmmm|.kkyyyyy|kmmmmmmm|.kkhssss|..khsess|..khssss|...kkhhh|..kmmhhh|.kmkmmhh|.kskmmmy|...kmddd|...kkkkk'],
 cle:[{m:'#fff0dc',d:'#d9b99c',h:'#d9823f'},'........|.....kkk|....kmmm|...kmmmy|...kmhhh|..kmhsss|..kmhess|..kmhsss|...kkkss|..kmmmmy|.kmkmmyy|.kskmmmy|..kkmmmy|...kmmmm|...kdddd|...kkkkk'],
 arc:[{m:'#6f8a3c',d:'#465a2a',b:'#8a5230'},'........|......kk|....kkmm|...kmmmm|..kmmmdd|..kmdsss|...kdess|...kdsss|....kkss|...kkmmm|..kmkmmb|..kskmbm|...kkbmm|...kmmkk|...kbbk.|...kkkk.'],
 lan:[{m:'#5b7fa3',d:'#39526f',b:'#6b3a2a'},'........|......kk|....kkgg|...kgggg|..kgggGG|..kkkkkk|...ksess|...kssss|....kkss|..kkmmmm|.kmmkmmg|.kggkmmg|..kkkddd|...kddkk|...kGGk.|...kkkk.'],
 hex:[{m:'#4b3a52',d:'#2c2133',l:'#efe2cc',b:'#8fd06a'},'...k....|..klk...|..klkkkk|...kllll|...kllll|...klkkl|...klkbl|...kllll|....klkl|...kkkkk|..kmmmml|.kmkmmlm|.kskmmmm|..kkmmmm|..kmmddd|..kkkkkk'],
 ber:[{m:'#a5482f',d:'#6b2a22',h:'#d9662f'},'........|...k.khh|..khkhhh|..khhhhh|..khhsss|..khsess|..khssss|..khhkhh|...khhhh|.kkkshhh|.ksskssh|.ksskrss|..kskmmm|...kmmmm|...kddk.|...kkkk.'],
 slime:[{m:'#6cc46a',d:'#3d8b57',l:'#c5f0a4'},'........|........|........|........|......kk|....kkmm|...kmlmm|..kmllmm|..kmmmmm|.kmmeemm|.kmmeemm|.kmmmmmm|.kmmmmee|.kdmmmmm|..kddddd|...kkkkk'],
 bat:[{m:'#8a5a83',d:'#5a3860'},'........|........|k.......|kk...k..|kmk..kk.|kmmk.kmk|kmmmkmmm|kmdmmmmm|kdkdmrmm|kk.kdmmm|k...kmmw|.....kmm|......kk|........|........|........'],
 goblin:[{m:'#8fae4a',d:'#5f7a33',b:'#8a5230'},'........|........|.....kkk|kk..kmmm|kmkkmmmm|.kmmmmmm|..kmyemm|...kmmmm|...kmwee|....kkmm|...kkbbb|..kmkbbb|..kmkkyy|...kkbbb|...kmkk.|...kkk..'],
 skel:[{m:'#efe2cc',d:'#b39c8d'},'........|.....kkk|....kmmm|...kmmmm|...kmeem|...kmrem|...kmmme|....kmmm|.....kme|....kkkm|..kmkmmm|..kmkkkm|..kdkmmm|...k.kkm|....kmk.|....kkk.'],
 golem:[{m:'#a08074',d:'#6b5150',l:'#cfae98'},'.....kkk|....klmm|....kmmm|....kyym|..kkkmmm|.klmkkkk|klmmmlmm|kmmkmmmm|kmdkmmyy|kmdkmmyy|kmmkdmmm|klmkkddd|kmdk.kkk|kkkklmmk|...kmddk|...kkkkk'],
 dragon:[{m:'#d8483a',d:'#8d2434',l:'#ffb06b'},'....k...|k...kyk.|kk...kmk|kdk..kmm|kddkkmmm|kdddkmyr|kddddkmm|kdkddkml|kk.kdkkl|k..kkmll|...kmmll|...kmmll|..kmmkll|..kmmkkl|..kdddk.|..kkkkk.'],
};
// 그림 파일로 만든 기본 캐릭터 (52x52)
const DRAWN = { arc: 'data:image/png;base64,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' };
const custom = {}, builtin = Object.keys(S), cache = {}, cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
function sprite(id, plain) {   // plain: 운영자가 바꾸기 전의 내장 그림
  if (custom[id] && !plain) return custom[id].startsWith('sprite:') ? sprite(custom[id].slice(7), true) : custom[id];
  if (DRAWN[id]) return DRAWN[id];
  if (!S[id]) id = 'slime';
  if (cache[id]) return cache[id];
  const [pal, str] = S[id], hero = 'war rog mag cle arc lan hex ber'.split(' ').includes(id), c = cv(hero ? 21 : 16, 16), x = c.getContext('2d'), C = { ...P, ...pal };
  str.split('|').forEach((r, j) => [...r].forEach((q, i) => { if (C[q]) { x.fillStyle = C[q]; x.fillRect(i, j, 1, 1); x.fillRect(15 - i, j, 1, 1); } }));
  const R = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, b, w, h); };
  if (id === 'war') { R(P.k,15,1,4,11); R(P.g,16,2,2,9); R(P.w,16,2,1,9); R(P.y,14,11,6,1); R('#6b3a2a',16,12,2,3); }
  if (id === 'rog') { R(P.k,14,6,4,6); R(P.w,15,7,2,4); R(P.y,14,11,4,1); R('#6b3a2a',15,12,2,2); }
  if (id === 'mag') { R('#8a5230',16,5,2,11); R(P.k,14,0,6,6); R('#5fe0cf',15,1,4,4); R(P.w,15,1,2,1); }
  if (id === 'cle') { R(P.y,16,6,2,10); R(P.y,14,3,6,2); R(P.y,16,1,2,6); R(P.r,16,3,2,2); }
  if (id === 'arc') { R('#a0623a',16,3,1,2); R('#a0623a',17,4,1,2); R('#a0623a',18,6,1,5); R('#a0623a',17,11,1,2); R('#a0623a',16,13,1,1); R(P.w,15,4,1,10); R(P.y,14,8,6,1); }
  if (id === 'lan') { R('#8a5230',17,4,1,12); R(P.k,16,0,3,5); R(P.w,17,0,1,4); R(P.g,16,2,1,2); }
  if (id === 'hex') { R('#6b4a3a',17,6,1,10); R(P.k,15,0,5,6); R('#8fd06a',16,1,3,4); R('#dff5b0',16,1,1,2); }
  if (id === 'ber') { R('#8a5230',17,3,1,12); R(P.k,14,2,7,6); R(P.g,15,3,5,4); R(P.w,19,3,1,4); R('#8a5230',17,3,1,4); }
  return cache[id] = c.toDataURL();
}
// 전투 배경 256x160. 스테이지 순서: 숲, 굴, 석문, 야영지, 묘지, 둥지. 땅은 y=104부터이고 캐릭터는 그 위에 선다
function scene(n) {
  n = Math.min(n, 5); const key = 'bg' + n; if (cache[key]) return cache[key];
  const c = cv(256, 160), x = c.getContext('2d'), R = (f, a, b, w, h) => { x.fillStyle = f; x.fillRect(Math.round(a), Math.round(b), Math.ceil(w), Math.ceil(h)); };
  let sd = 7 + n * 31; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, K = '#0b0810';
  const sky = (...f) => f.forEach((q, i) => { const y = i * 104 / f.length; R(q, 0, y, 256, 60); if (i) for (let a = 0; a < 256; a += 4) { R(q, a, y - 2, 2, 1); R(q, a + 2, y - 1, 2, 1); } });
  const disc = (f, u, v, r) => { for (let j = -r; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); R(f, u - w, v + j, w * 2, 1); } };
  const glow = (f, u, v, w, h) => { for (let i = 4; i; i--) for (let j = -h * i / 4; j < h * i / 4; j++) { const q = Math.sqrt(1 - (j / (h * i / 4)) ** 2) * w * i / 4; R(f, u - q, v + j, q * 2, 1); } };
  const stars = k => { for (let i = 0; i < k; i++) R(rnd() > .7 ? '#dfe8f5' : '#7f8fb5', rnd() * 256, rnd() * 62, 1, 1); };
  const ridge = (f, y, h, p) => { for (let a = 0; a < 256; a++) R(f, a, y + Math.sin(a / p + n) * h + Math.sin(a / 6) * 1.5, 1, 110 - y + h); };
  const ground = (f, d, l, slab) => { R(f, 0, 104, 256, 56); R(l, 0, 104, 256, 1); if (slab) for (let j = 108, q = 4; j < 160; j += q, q += 2) { R(d, 0, j, 256, 1); for (let a = (j * 13) % 30; a < 256; a += 22 + q * 2) R(d, a, j, 1, q); } for (let i = 0; i < 90; i++) R(rnd() > .5 ? l : d, rnd() * 256, 107 + rnd() * 52, 2 + rnd() * 4, 1); };
  const spike = (f, a, b, w, h) => { for (let j = 0; j < Math.abs(h); j++) { const q = w * (1 - j / Math.abs(h)); R(f, a - q / 2, b + (h > 0 ? j : -j), q, 1); } };
  const torch = (a, b) => { glow('#ff9a3c14', a + 1, b, 26, 24); R('#4a2a20', a, b, 3, 12); R('#e2503f', a - 1, b - 6, 5, 6); R('#ff9a3c', a, b - 7, 3, 6); R('#ffe08a', a + 1, b - 4, 1, 3); };
  if (n === 0) {   // 달빛 숲
    sky('#0f1530', '#17203f', '#20304f', '#2b4258'); stars(40); glow('#a9c4e014', 128, 66, 46, 40); disc('#dfe8f5', 128, 66, 12); R('#b9c8dd', 122, 61, 5, 4); R('#b9c8dd', 131, 68, 5, 4); R('#b9c8dd', 128, 57, 3, 2);
    const tree = (f, a, h, w) => { R(f, a - 1, 104 - h * .3, 3, h * .3 + 2); for (let k = 0; k < 4; k++) spike(f, a, 104 - h * .2 - k * h * .18, w * (1 - k * .17), -h * .32); };
    for (let a = 2; a < 256; a += 13) tree('#1c3346', a + rnd() * 6, (Math.abs(a - 125) < 24 ? 18 : 46) + rnd() * 16, 18); for (const a of [6, 34, 60, 88, 170, 196, 226, 250]) tree('#10202c', a, 62 + rnd() * 22, 28);
    ground('#26403c', '#1a2f30', '#3d5f50'); for (let i = 0; i < 70; i++) { const a = rnd() * 256, y = 107 + rnd() * 50; R('#4d7358', a, y, 1, 3); R('#35564a', a + 1, y + 1, 1, 2); }
    for (let i = 0; i < 9; i++) { const a = rnd() * 256, y = 78 + rnd() * 24; glow('#dff5b018', a, y, 4, 4); R('#dff5b0', a, y, 1, 1); }
  }
  if (n === 1) {   // 버섯이 빛나는 굴
    sky('#15131f', '#1d1a2b', '#262338'); glow('#5fe0cf12', 128, 92, 90, 40); ridge('#2c2a42', 74, 8, 21); ridge('#383650', 90, 4, 13);
    for (let a = 0; a < 256; a += 9) spike(a % 2 ? '#0e0c15' : '#14121e', a + rnd() * 5, 0, 13, 34 + rnd() * 36); R('#0e0c15', 0, 0, 256, 8);
    for (const a of [12, 52, 206, 246]) spike('#14121e', a, 105, 20, -34 - rnd() * 16);
    ground('#35334b', '#252338', '#514e6d');
    for (const [a, y, q] of [[30, 104, 2], [38, 105, 1], [84, 103, 1], [118, 104, 2], [127, 105, 1], [168, 104, 1], [222, 104, 2], [231, 105, 1]]) { glow('#5fe0cf1c', a, y - 6 * q, 9 * q, 8 * q); R('#cfe8dc', a - 1, y - 4 * q, 2, 4 * q); R('#5fe0cf', a - 3 * q, y - 6 * q, 6 * q, 2 * q); R('#b8fff2', a - 2 * q, y - 7 * q, 3 * q, q); }
    for (const [a, y] of [[70, 62], [186, 58], [148, 72]]) { R(K, a - 4, y, 9, 2); R(K, a - 1, y, 3, 5); R('#ff5a5a', a - 1, y + 2, 1, 1); R('#ff5a5a', a + 1, y + 2, 1, 1); }
  }
  if (n === 2) {   // 횃불 켜진 석문
    sky('#1b1721', '#241e2b', '#2e2734'); for (let j = 0; j < 104; j += 13) { R('#1a1620', 0, j, 256, 1); R('#3d3543', 0, j + 1, 256, 1); for (let a = (j % 2) * 14; a < 256; a += 28) R('#1a1620', a, j, 1, 13); }
    R(K, 84, 22, 88, 83); R('#5a5162', 86, 24, 84, 80); R('#6f6577', 86, 24, 84, 2); R(K, 96, 36, 64, 69); R('#3a3342', 98, 38, 60, 66); R(K, 127, 38, 2, 66); for (const y of [50, 70, 90]) { R('#5f5148', 98, y, 60, 3); for (let a = 101; a < 156; a += 8) R('#8a7a68', a, y + 1, 1, 1); }
    disc('#5f5148', 128, 64, 9); disc('#241e2b', 128, 64, 7); R('#5fe0cf', 124, 61, 3, 3); R('#5fe0cf', 130, 61, 3, 3); R('#5fe0cf', 126, 67, 5, 1); glow('#5fe0cf10', 128, 64, 22, 18);
    for (const a of [24, 212]) { R(K, a - 1, 14, 22, 91); R('#4a4252', a, 16, 20, 88); R('#625869', a, 16, 3, 88); R('#5a5162', a - 3, 12, 26, 6); R('#5a5162', a - 3, 98, 26, 6); }
    torch(66, 68); torch(187, 68); ground('#443c49', '#322b38', '#625869', 1);
  }
  if (n === 3) {   // 모닥불 야영지
    sky('#120f22', '#1c1730', '#2b2139', '#3d2a3c'); stars(46); ridge('#251c30', 76, 9, 25); ridge('#1b1524', 90, 5, 15);
    for (let a = 4; a < 256; a += 11) { R('#2f2024', a, 84, 7, 22); spike('#2f2024', a + 3.5, 84, 7, -8); R('#442e2c', a, 84, 1, 22); }
    for (const [a, w, h] of [[46, 58, 44], [206, 62, 48]]) { spike(K, a, 105, w + 4, -h - 3); spike('#5b3a35', a, 104, w, -h); for (let j = 0; j < h; j += 9) R('#74493d', a - w * (1 - j / h) / 2 + 2, 104 - j, Math.max(0, w * (1 - j / h) - 4), 1); spike('#1a1016', a, 104, w * .34, -h * .62); R('#8a5230', a - 1, 100 - h, 2, 8); }
    ground('#3f2e33', '#2d2027', '#5d4240'); glow('#ff9a3c14', 128, 98, 74, 40); glow('#ff9a3c12', 128, 128, 90, 26); R('#6b3f2a', 115, 102, 26, 4); R('#4a2a20', 119, 99, 18, 4); spike('#e2503f', 128, 101, 18, -24); spike('#ff9a3c', 127, 101, 12, -17); spike('#ffe08a', 128, 101, 6, -10); for (const [a, y] of [[122, 70], [134, 62], [130, 50], [120, 56]]) R('#ff9a3c', a, y, 1, 1);
  }
  if (n === 4) {   // 안개 낀 묘지
    sky('#10151f', '#19212c', '#24303a', '#33424a'); stars(20); glow('#c9d8c812', 128, 62, 40, 34); disc('#cdd8cf', 128, 62, 10); disc('#2a3641', 133, 59, 9); ridge('#1f2a33', 82, 6, 23);
    const limb = (a, y, u, v, w) => { for (let i = 0; i <= 20; i++) R('#0d1016', a + (u - a) * i / 20, y + (v - y) * i / 20, w, 2); }; R('#0d1016', 32, 52, 7, 54); limb(35, 60, 12, 34, 3); limb(35, 54, 56, 26, 3); limb(46, 40, 66, 42, 2); limb(22, 46, 6, 50, 2); limb(35, 54, 32, 24, 3);
    for (let a = 0; a < 256; a += 7) { R('#0d1016', a, 88, 1, 17); R('#0d1016', a - 1, 87, 3, 1); } R('#0d1016', 0, 92, 256, 1); R('#0d1016', 0, 101, 256, 1);
    ground('#34423f', '#263231', '#4b5d54'); for (const [a, h, t] of [[78, 22, 0], [104, 16, 1], [134, 24, 0], [176, 18, 1], [204, 26, 0], [234, 17, 1]]) { R(K, a - 1, 104 - h, 16, h + 2); R('#6a7578', a, 105 - h, 14, h); R('#87939a', a, 105 - h, 2, h); if (t) { R('#4a5559', a + 6, 108 - h, 2, 8); R('#4a5559', a + 4, 110 - h, 6, 2); } else { R(K, a - 1, 104 - h, 2, 2); R(K, a + 13, 104 - h, 2, 2); R('#4a5559', a + 4, 111 - h, 7, 1); R('#4a5559', a + 4, 114 - h, 5, 1); } }
    for (let i = 0; i < 16; i++) R('#b9cdc714', rnd() * 256 - 40, 92 + rnd() * 26, 60 + rnd() * 60, 3);
  }
  if (n === 5) {   // 용암이 흐르는 둥지
    sky('#160a10', '#260e14', '#3f1518', '#5e2018'); glow('#ff6a2a10', 128, 104, 150, 56); ridge('#2b1016', 66, 13, 19); for (const a of [20, 60, 100, 160, 204, 240]) spike('#1a0a10', a, 106, 34, -46 - rnd() * 34);
    for (const [a, y] of [[80, 66], [181, 58]]) { R('#ff6a2a', a, y, 4, 40); R('#ffd166', a + 1, y, 1, 40); glow('#ff6a2a14', a + 2, 100, 18, 14); }
    R('#e2503f', 0, 98, 256, 6); R('#ff9a3c', 0, 99, 256, 3); for (let i = 0; i < 26; i++) R('#ffe08a', rnd() * 256, 99 + rnd() * 3, 5, 1);
    ground('#3a1f24', '#261319', '#5a3030'); for (let i = 0; i < 7; i++) { let a = rnd() * 256, y = 112 + rnd() * 20; for (let k = 0; k < 9; k++) { R('#c2452c', a, y, 4, 1); a += rnd() * 6 - 1; y += rnd() * 4; } }
    for (const a of [14, 236]) { for (let k = 0; k < 4; k++) { R(K, a + k * 6 - 11, 86 + (k % 2) * 4, 4, 22); R('#d8c7a8', a + k * 6 - 10, 87 + (k % 2) * 4, 2, 20); } } for (let i = 0; i < 26; i++) R(rnd() > .5 ? '#ff9a3c' : '#ff6a2a', rnd() * 256, rnd() * 94, 1, 1);
  }
  return cache[key] = c.toDataURL();
}
// 전투 바닥 231x170. 위에서 내려다본 땅이라 하늘도 지평선도 없다. 순서는 scene과 같다. 유닛이 잘 보이게 어둡고 고르게 칠한다
const FLOOR = [['#24382f', '#1e3029', '#2c4436'], ['#2b2a3b', '#242332', '#353447'], ['#39323e', '#2f2934', '#453d4b'], ['#3a2d2c', '#312625', '#473735'], ['#2c3635', '#252e2e', '#364240'], ['#33201f', '#2a1919', '#402726']];
function ground(n) {
  n = Math.min(n, 5); const key = 'gr' + n; if (cache[key]) return cache[key];
  const W = 231, H = 170, c = cv(W, H), x = c.getContext('2d'), [A, D, L] = FLOOR[n], R = (f, a, b, w = 1, h = 1) => { x.fillStyle = f; x.fillRect(Math.round(a), Math.round(b), Math.round(w), Math.round(h)); };
  let sd = 91 + n * 57; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647, at = () => [rnd() * W, rnd() * H];
  // 가장자리가 들쭉날쭉한 둥근 얼룩
  const blob = (f, u, v, w, h) => { for (let j = -h; j <= h; j++) { const q = Math.sqrt(1 - (j / h) ** 2) * w; R(f, u - q - rnd() * 2, v + j, q * 2 + rnd() * 3, 1); } };
  const many = (k, f) => { for (let i = 0; i < k; i++) f(...at(), i); };
  // 굽은 금: 용암, 갈라진 땅
  const crack = (u, v, k, f) => { let d = rnd() * 6.3; for (let i = 0; i < k; i++) { f(u, v); d += rnd() * 1.2 - .6; u += Math.cos(d) * 2; v += Math.sin(d) * 2; } };
  const stone = (u, v, w, f, l, d) => { blob('#0b081066', u + 1, v + 2, w + 1, w * .7 + 1); blob(d, u, v, w, w * .75); blob(f, u, v - 1, w - 1, w * .6); R(l, u - w * .4, v - w * .5, w * .6, 1); };
  R(A, 0, 0, W, H);
  if (n !== 2) { many(26, (u, v) => blob(rnd() > .5 ? D : L, u, v, 8 + rnd() * 18, 5 + rnd() * 10)); many(16, (u, v) => blob(A, u, v, 6 + rnd() * 14, 4 + rnd() * 8)); many(420, (u, v) => R(rnd() > .5 ? D : L, u, v, 1 + rnd() * 2)); }
  if (n === 0) {        // 숲: 풀밭을 가로지르는 흙길, 풀, 꽃
    for (let a = -4; a < W; a += 3) blob('#3a3328', a, 92 + Math.sin(a / 34) * 16, 7, 9 + rnd() * 3); for (let a = 0; a < W; a += 5) blob('#443b2d', a, 92 + Math.sin(a / 34) * 16 + rnd() * 6 - 3, 4, 3);
    many(150, (u, v) => { R('#3f6146', u, v, 1, 3); R('#34523c', u + 2, v + 1, 1, 2); R('#34523c', u - 1, v + 1, 1, 2); });
    many(16, (u, v) => { const f = rnd() > .5 ? '#a99a5c' : '#8a6f8f'; R(f, u - 1, v, 3, 1); R(f, u, v - 1, 1, 3); }); many(7, (u, v) => stone(u, v, 3 + rnd() * 3, '#4d5a58', '#64726e', '#37423f'));
  }
  if (n === 1) {        // 굴: 젖은 바위 바닥, 물웅덩이, 빛나는 버섯
    many(9, (u, v) => crack(u, v, 16, (a, b) => R('#1b1a27', a, b, 2, 1))); for (const [u, v, w] of [[44, 40, 17], [178, 118, 22], [92, 150, 12]]) { blob('#1b2836', u, v, w, w * .5); blob('#21394a', u, v, w - 3, w * .5 - 2); R('#3f6a78', u - w * .4, v - 2, w * .5, 1); }
    many(12, (u, v) => stone(u, v, 3 + rnd() * 4, '#444257', '#5a5870', '#2f2d3f')); many(15, (u, v) => { blob('#5fe0cf14', u, v, 7, 6); blob('#3f9c92', u, v, 2, 2); R('#a8efe4', u - 1, v - 1, 2, 1); });
  }
  if (n === 2) {        // 석문: 깨진 돌판, 가운데 문양
    for (let j = 0, q = 0; j < H; j += 17, q++) for (let a = q % 2 ? -14 : 0; a < W; a += 28) { const f = rnd(); R(f < .25 ? D : f > .8 ? L : A, a, j, 28, 17); R('#221d27', a, j, 28, 1); R('#221d27', a, j, 1, 17); R('#4a4151', a + 1, j + 1, 26, 1); if (rnd() < .3) crack(a + 6 + rnd() * 14, j + 5, 6, (u, v) => R('#241f29', u, v, 2, 1)); }
    for (let i = 0; i < 360; i += 2) { const t = i * Math.PI / 180; for (const r of [40, 34]) R('#5b5163', W / 2 + Math.cos(t) * r * 1.2, H / 2 + Math.sin(t) * r, 2, 1); if (i % 60 === 0) blob('#3f8d86', W / 2 + Math.cos(t) * 44, H / 2 + Math.sin(t) * 37, 2, 2); }
    many(60, (u, v) => R('#57604f', u, v, 1 + rnd() * 3, 1));
  }
  if (n === 3) {        // 야영지: 밟혀 다져진 흙, 꺼진 모닥불, 통나무, 발자국
    many(40, (u, v) => { R('#2a2020', u, v, 2, 3); R('#2a2020', u + 4, v + 3, 2, 3); }); many(40, (u, v) => { R('#5a5238', u, v, 1, 2); R('#4a442f', u + 1, v + 1, 1, 1); });
    for (const [u, v] of [[60, 56], [170, 112]]) { blob('#ff9a3c0c', u, v, 26, 20); blob('#1c1516', u, v, 9, 7); for (let i = 0; i < 8; i++) stone(u + Math.cos(i * .785) * 11, v + Math.sin(i * .785) * 8, 2.5, '#5c5251', '#776b68', '#3c3433'); blob('#8a3a22', u, v, 4, 3); R('#d9772f', u - 2, v, 3, 1); R('#ffb347', u + 1, v - 1, 1, 1); }
    for (const [u, v] of [[106, 34], [132, 142], [28, 122]]) { R('#0b081055', u, v + 6, 30, 2); R('#4a3024', u, v, 30, 6); R('#5f4031', u, v, 30, 2); R('#8a6a4c', u + 28, v, 3, 6); R('#4a3024', u + 29, v + 2, 1, 2); }
  }
  if (n === 4) {        // 묘지: 바닥에 누운 묘석과 파헤친 흙
    many(90, (u, v) => { R('#46574c', u, v, 1, 2); R('#3b4a41', u + 1, v + 1, 1, 1); });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const u = 10 + i * 38 + (j % 2) * 14 + rnd() * 5, v = 10 + j * 42 + rnd() * 6; if (rnd() < .25) continue; blob('#231f1f', u + 7, v + 20, 8, 11); blob('#2d2726', u + 7, v + 20, 6, 9); R('#14191b', u - 1, v - 1, 16, 10); R('#56625f', u, v, 14, 8); R('#6d7a75', u, v, 14, 1); R('#3c4745', u + 3, v + 3, 8, 1); R('#3c4745', u + 4, v + 5, 6, 1); }
    many(9, (u, v) => { R('#a49c86', u, v, 6, 1); R('#a49c86', u - 1, v - 1, 2, 3); R('#a49c86', u + 5, v - 1, 2, 3); }); many(12, (u, v) => blob('#b9cdc70a', u, v, 26, 6));
  }
  if (n === 5) {        // 둥지: 식은 용암 위로 난 붉은 금, 뼈, 재
    many(16, (u, v) => crack(u, v, 12, (a, b) => R('#1d1112', a, b, 3, 1))); many(8, (u, v) => crack(u, v, 26, (a, b) => { blob('#ff5a2a0a', a, b, 5, 4); R('#7c2a1c', a - 1, b, 4, 2); R('#d9592a', a, b, 2, 1); }));
    for (const [u, v, w] of [[14, 18, 15], [216, 152, 17], [212, 24, 11]]) { blob('#5a1f18', u, v, w + 3, w * .7 + 3); blob('#b8431f', u, v, w, w * .7); blob('#e88434', u - 1, v, w * .6, w * .35); }
    many(10, (u, v) => stone(u, v, 3 + rnd() * 4, '#4a3130', '#634341', '#241516')); many(9, (u, v) => { R('#b3a184', u, v, 7, 1); R('#b3a184', u - 1, v - 1, 2, 3); R('#b3a184', u + 6, v - 1, 2, 3); });
  }
  // 가장자리를 어둡게 눌러 가운데로 눈이 가게 한다
  for (let i = 0; i < 10; i++) { const f = '#0b04080f', m = 20 - i * 2; R(f, 0, 0, W, m); R(f, 0, H - m, W, m); R(f, 0, 0, m, H); R(f, W - m, 0, m, H); }
  return cache[key] = c.toDataURL();
}
// 능력치 아이콘 9x9
const I = {
 hp:'.kk...kk.|krrk.krrk|krwrkrrrk|krrrrrrrk|krrrrrrrk|.krrrrrk.|..krrrk..|...krk...|....k....',
 mp:'....k....|....k....|.kk.k.kk.|kbbkkkbbk|kbwbkbwbk|kbbbkbbbk|kbbbkbbbk|kbbk.kbbk|.kk...kk.',
 ev:'..kkkkk..|.kwwwwwk.|kwwwwwwwk|kwkkwkkwk|kwkkwkkwk|kwwwkwwwk|.kwwwwwk.|.kwkwkwk.|..kkkkk..',
 atk:'......kkk|.....kggk|....kgwk.|...kgwk..|kkkgwk...|kykwk....|.kyk.....|knkyk....|kk.kkk...',
 def:'kkkkkkkkk|kggggbbbk|kgwggbbbk|kgwggbbbk|kggggbbbk|kggggbbbk|.kgggbbk.|..kggbk..|...kkk...',
 spd:'..kkkk...|..kyyk...|..kyyk...|..kyyk...|..kyykkk.|..kyyyyyk|.kkyyyyyk|knnnnnnnk|kkkkkkkkk',
};
function icon(n) {
  if (cache['i' + n]) return cache['i' + n];
  const c = cv(9, 9), x = c.getContext('2d'), C = { ...P, b: '#58b7ff', n: '#a0623a' };
  I[n].split('|').forEach((r, j) => [...r].forEach((q, i) => { if (C[q]) { x.fillStyle = C[q]; x.fillRect(i, j, 1, 1); } }));
  return cache['i' + n] = c.toDataURL();
}
// 주점 사람들과 소품. 사람은 캐릭터와 같은 방식, 소품은 네모를 쌓아 그린다
S.keep = [{ m: '#8a3f33', d: '#5a2a28', h: '#b5623a', a: '#e6d3b8' }, '........|....kkkk|...kssss|...kssss|...kshhs|...ksess|...kssrs|...khhhh|...khhrr|..kkhhhh|.kmmkhhh|.kmmmkaa|.kssmaaa|..kkmaaa|...kmaaa|...kkkkk'];
S.sell = [{ m: '#4a3a6b', d: '#2f2547', b: '#8fd06a' }, '......kk|....kkmm|...kmmmm|...kmmdd|..kmmdkk|..kmdkkk|..kmdkbk|..kmdkkk|..kmmdkk|..kkmmdd|.kmmkmmm|.kmmmkmd|.kssmmmd|..kkmmyd|...kmmmd|...kkkkk'];
function prop(n) {
  if (cache['p' + n]) return cache['p' + n];
  const [w, h] = { door: [54, 66], bar: [54, 44], shop: [44, 44], table: [92, 50], fire: [26, 36], flame: [14, 15], moon: [20, 20], claw: [22, 18], hook: [10, 30], stain: [34, 12], web: [24, 18], junk: [30, 22], wall: [32, 24], floor: [40, 24], die: [26, 26], rock: [22, 19], wick: [8, 16] }[n];
  const c = cv(w, h), x = c.getContext('2d'), R = (f, a, b, w, h) => { x.fillStyle = f; x.fillRect(a, b, w, h); };
  const K = '#170810', plank = (a, b, w, h, m = '#4d3a31', l = '#6a5244', d = '#33251f') => { R(K, a, b, w, h); R(m, a + 1, b + 1, w - 2, h - 2); R(l, a + 1, b + 1, w - 2, 1); R(d, a + 1, b + h - 2, w - 2, 1); };
  const oval = (f, cx, cy, rx, ry) => { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y / (ry + .5)) ** 2)); R(f, cx - w, cy + y, w * 2, 1); } };
  const crack = (a, b, list) => { for (const [i, j] of list) R('#1e1514', a + i, b + j, 1, 2); };
  if (n === 'die') { // 12면 주사위: 오각형 면 하나가 정면
    const row = (f, y, a, b) => R(f, a, y, b - a, 1); for (let y = 0; y < 26; y++) { const w = y < 7 ? 5 + y * 1.3 : y < 19 ? 13 : 13 - (y - 18) * 1.3; row(K, y, 13 - w, 13 + w); if (y && y < 25) row(y < 9 ? '#fff0dc' : y < 18 ? '#d9b99c' : '#a07a68', y, 14 - w, 12 + w); }
    for (let y = 4; y < 21; y++) { const w = y < 11 ? (y - 3) * 1.25 : 9 - (y - 11) * .35; row('#7a4f4a', y, 13 - w - 1, 13 + w + 1); row('#f7e3c4', y, 13 - w, 13 + w); }
  }
  if (n === 'rock') { for (const [a, b, w, h] of [[5, 0, 12, 19], [2, 3, 18, 14], [0, 6, 22, 8]]) R(K, a, b, w, h); for (const [a, b, w, h] of [[6, 1, 10, 17], [3, 4, 16, 12], [1, 7, 20, 6]]) R('#8a7a80', a, b, w, h); R('#b3a3a6', 6, 2, 8, 3); R('#b3a3a6', 3, 5, 5, 4); R('#5a4a52', 9, 14, 9, 3); R('#5a4a52', 13, 9, 6, 2); R(K, 10, 6, 1, 5); R(K, 11, 10, 3, 1); }
  if (n === 'wick') { R(K, 1, 7, 6, 9); R('#fff0dc', 2, 8, 4, 7); R('#d9b99c', 5, 8, 1, 7); R('#ff9a3c', 2, 2, 4, 5); R('#ffe08a', 3, 3, 2, 4); R('#ff9a3c', 3, 0, 1, 2); }
  // 주점은 돌벽과 썩은 나무. 따뜻한 색은 화로와 촛불에만 쓴다
  if (n === 'wall') {
    R('#17121a', 0, 0, 32, 24); [[0, 0, 13], [14, 0, 17], [-6, 8, 15], [10, 8, 12], [23, 8, 14], [0, 16, 9], [10, 16, 14], [25, 16, 6]].forEach(([a, y, w], i) => { const f = ['#2b252c', '#322b31', '#272129'][i % 3]; R(f, a, y, w, 7); R('#3d353b', a, y, w, 1); R('#1f1a21', a, y + 6, w, 1); });
    R('#3d353b', 4, 3, 2, 1); R('#2c332d', 26, 21, 3, 1);
  }
  if (n === 'floor') {
    R('#151015', 0, 0, 40, 24); [[0, 0, 11, 7], [12, 0, 15, 7], [28, 0, 11, 7], [-5, 8, 12, 7], [8, 8, 9, 7], [18, 8, 16, 7], [35, 8, 5, 7], [0, 16, 16, 7], [17, 16, 9, 7], [27, 16, 12, 7]].forEach(([a, y, w, h], i) => { R(['#362b26', '#2d2420', '#3b302a'][i % 3], a, y, w, h); R('#463932', a, y, w, 1); });
    R('#151015', 20, 2, 1, 3); R('#151015', 21, 4, 3, 1); R('#151015', 5, 19, 4, 1); R('#151015', 8, 20, 1, 2); R('#6b5c3a', 30, 11, 4, 1); R('#6b5c3a', 12, 13, 3, 1); R('#574a30', 3, 5, 5, 1);
  }
  if (n === 'door') { // 양쪽으로 열린 철문 너머의 밤
    R(K, 4, 10, 46, 56); for (let j = 12; j < 66; j += 7) { R('#4a4249', 5, j, 6, 6); R('#5e555b', 5, j, 6, 1); R('#4a4249', 43, j, 6, 6); R('#5e555b', 43, j, 6, 1); }
    // 병든 하늘, 핏빛 달, 말라 죽은 나무, 기울어진 묘비, 문턱에서 어둠으로 끌려간 핏자국
    ['#120f1a', '#1b1622', '#261c2a', '#33222d', '#3f282f'].forEach((f, i) => R(f, 12, 14 + i * 7, 30, 8)); for (const [a, y, w] of [[12, 19, 9], [15, 24, 12], [33, 32, 9]]) R('#17131d', a, y, w, 1);
    oval('#2c1318', 32, 25, 8, 7); oval('#7c2a2a', 32, 25, 6, 5); oval('#a8453a', 32, 24, 5, 4); R('#7c2a2a', 29, 23, 2, 2); R('#7c2a2a', 33, 26, 3, 1); R('#8d352f', 34, 22, 1, 1); R('#261c2a', 25, 27, 10, 1); R('#261c2a', 30, 29, 9, 1);
    for (let k = 0; k < 30; k++) { const v = (k * 7) % 5; R('#0b090f', 12 + k, 45 - v, 1, 8 + v); }   // 먼 숲
    const T = '#040306', B = (a, b, L) => { for (const [i, j, w = 1, h = 1] of L) R(T, a + i, b + j, w, h); };
    B(0, 0, [[17, 32, 3, 26], [16, 40, 5, 18], [15, 52, 7, 7], [14, 57, 9, 2], [18, 24, 1, 9], [19, 28, 1, 5], [20, 27, 2, 1], [21, 25, 1, 2], [22, 24, 3, 1], [24, 22, 1, 2], [25, 21, 2, 1], [20, 33, 3, 1], [22, 32, 3, 1], [24, 31, 4, 1], [27, 29, 1, 2], [28, 28, 2, 1], [27, 32, 3, 1], [16, 30, 1, 5], [15, 28, 1, 3], [14, 26, 1, 3], [13, 24, 1, 3], [15, 34, 2, 1], [13, 33, 2, 1], [12, 31, 1, 2], [17, 22, 1, 3], [16, 20, 1, 2], [19, 21, 1, 4], [20, 19, 1, 2]]);
    B(26, 28, [[0, 0, 2, 2], [2, 0], [-1, 1], [0, 2]]);   // 까마귀
    R('#120e13', 12, 53, 30, 13); R('#1b151b', 12, 53, 30, 1); for (const [a, y, w] of [[13, 60, 6], [33, 58, 7], [15, 64, 5], [35, 63, 6]]) R('#1d171d', a, y, w, 1);
    for (const [a, y, w, h, t] of [[33, 45, 5, 9, 0], [24, 47, 4, 7, 1]]) { R(K, a - 1, y - 1, w + 2, h + 1); R('#37323a', a, y, w, h); R('#4a444d', a, y, w, 1); R('#26222a', a + w - 1, y + 1, 1, h - 1); R(K, a - 1 + (t ? w + 1 : 0), y - 1, 1, 1); R('#1d1a20', a + 1, y + 3, w - 2, 1); R('#1d1a20', a + Math.floor(w / 2), y + 2, 1, 4); }
    R(T, 39, 43, 1, 13); R(T, 37, 46, 5, 1); R(T, 38, 47, 1, 1);   // 기운 십자가
    for (const [a, y, w] of [[28, 54, 2], [27, 55, 3], [27, 56, 2], [26, 57, 4], [25, 58, 3], [26, 59, 3], [24, 60, 4], [24, 61, 5], [23, 62, 5], [24, 63, 4], [22, 64, 7], [23, 65, 6]]) R(y % 3 ? '#4a1219' : '#651a20', a, y, w, 1); R('#651a20', 31, 62, 2, 1); R('#4a1219', 20, 63, 1, 1); R('#4a1219', 31, 58, 1, 1);
    for (const a of [2, 43]) { R(K, a, 14, 9, 52); R('#3f302a', a + 1, 15, 7, 50); R('#251b19', a + 3, 15, 1, 50); R('#251b19', a + 6, 15, 1, 50); for (const y of [20, 38, 56]) { R('#6c7480', a, y, 9, 3); R('#3b414b', a, y + 2, 9, 1); R('#a9b7c4', a + 1, y, 1, 1); R('#a9b7c4', a + 7, y, 1, 1); } }
    crack(43, 28, [[2, 0], [3, 2], [2, 4], [4, 5]]); R('#7a2026', 4, 44, 3, 2); R('#7a2026', 4, 46, 1, 5); R('#7a2026', 6, 46, 1, 3);
    plank(0, 0, 54, 15); R('#8f9aa6', 2, 2, 1, 1); R('#8f9aa6', 51, 2, 1, 1); R('#8f9aa6', 2, 12, 1, 1); R('#8f9aa6', 51, 12, 1, 1); crack(0, 0, [[9, 1], [10, 3], [46, 9], [45, 11]]);
  }
  if (n === 'bar') {
    R(K, 2, 11, 50, 4); R('#4d3a31', 3, 12, 30, 2); R('#4d3a31', 35, 13, 16, 2); R('#6a5244', 3, 12, 30, 1); const B = ['#4d6b42', '#7a2a30', '#4a5f78', '#7a5430'];
    [[5, 9], [10, 7], [15, 7], [28, 8], [39, 6], [46, 8]].forEach(([a, t], i) => { const y = i > 3 ? 1 : 0; R(K, a, 11 - t + y, 4, t); R(B[i % 4], a + 1, 14 - t + y, 2, t - 3); R('#b9b0a4', a + 1, 14 - t + y, 1, 1); });
    R(K, 21, 8, 5, 3); R('#4d6b42', 22, 9, 3, 2); R('#4d6b42', 22, 7, 1, 2); R('#4d6b42', 24, 8, 1, 1);
    plank(0, 27, 54, 17); plank(0, 26, 54, 4, '#665044', '#8a6d58', '#3d2d26'); crack(0, 0, [[7, 31], [8, 33], [47, 36], [46, 38], [47, 40]]); R('#3b1518', 33, 27, 8, 2); R('#3b1518', 35, 29, 1, 5); R('#3b1518', 39, 29, 1, 2);
    R(K, 6, 19, 7, 8); R('#77818c', 7, 21, 4, 5); R('#b9b0a4', 7, 20, 4, 1); R(K, 43, 16, 3, 11); R('#a9b7c4', 44, 20, 1, 7); R('#6a5244', 43, 16, 3, 4);
  }
  if (n === 'shop') {
    R(K, 2, 3, 2, 26); R(K, 40, 3, 2, 26); R(K, 0, 0, 44, 6); for (let i = 0; i < 7; i++) { const h = [7, 5, 9, 6, 4, 8, 6][i]; R(K, i * 6, 0, 8, h + 2); R(i % 2 ? '#2f2840' : '#4b3a4b', 1 + i * 6, 1, 6, h); R(i % 2 ? '#221c30' : '#352836', 1 + i * 6, h, 6, 1); } R(K, 22, 3, 3, 2);
    R(K, 5, 8, 1, 5); R(K, 3, 12, 6, 7); R('#6f9a55', 4, 13, 4, 5); R('#b7cf90', 5, 14, 2, 2);
    plank(0, 27, 44, 17, '#372a3c', '#4d3d52', '#241b29'); plank(0, 26, 44, 4, '#4d3d52', '#6b5870', '#33263a'); crack(0, 0, [[5, 31], [6, 33], [38, 37], [37, 39]]);
    R(K, 3, 20, 8, 7); R('#d8ccb4', 4, 21, 6, 4); R('#d8ccb4', 5, 25, 4, 1); R(K, 5, 22, 1, 2); R(K, 8, 22, 1, 2); R(K, 34, 20, 6, 7); R('#8f2f35', 35, 23, 4, 3); R('#b9b0a4', 35, 22, 4, 1);
  }
  if (n === 'table') { // 원탁과 의자. 용병은 뒤에 둘, 양옆에 둘 앉는다
    for (const a of [3, 73]) { oval(K, a + 8, 31, 9, 3); oval('#5a4539', a + 8, 30, 8, 2); R(K, a + 1, 33, 3, 9); R(K, a + 12, 33, 3, 9); R('#4d3a31', a + 2, 33, 1, 8); R('#4d3a31', a + 13, 33, 1, 8); }
    R(K, 34, 30, 24, 16); R('#33251f', 35, 30, 22, 15); oval(K, 46, 27, 31, 10); oval('#33251f', 46, 26, 30, 9); oval(K, 46, 24, 31, 10); oval('#5a4539', 46, 24, 30, 9); oval('#6a5244', 46, 23, 28, 7); oval('#5a4539', 46, 24, 27, 7);
    for (const [a, y, w] of [[24, 21, 44], [20, 25, 52], [26, 29, 40]]) R('#42322a', a, y, w, 1); R('#3b1518', 58, 25, 8, 3); R('#3b1518', 60, 28, 3, 1); crack(0, 0, [[31, 25], [32, 27], [33, 28]]);
    R(K, 44, 24, 5, 2); R('#cfc3b0', 45, 20, 3, 5); R('#ff9a3c', 45, 16, 2, 4); R('#ffe08a', 45, 18, 1, 2); R(K, 27, 20, 5, 6); R('#77818c', 28, 21, 3, 4); R('#b9b0a4', 28, 21, 3, 1);
    R('#a9b7c4', 38, 22, 1, 4); R('#6a5244', 37, 18, 3, 1); R(K, 38, 15, 1, 3); R('#d8ccb4', 53, 21, 4, 3); R('#d8ccb4', 34, 27, 3, 2); R('#7a2026', 35, 27, 1, 1);
    plank(16, 35, 60, 15); R('#8f9aa6', 18, 37, 1, 1); R('#8f9aa6', 73, 37, 1, 1); crack(0, 0, [[22, 45], [23, 47], [70, 36], [69, 38]]);
  }
  if (n === 'fire') { // 쇠 화로
    R(K, 1, 14, 24, 3); R(K, 3, 17, 20, 7); R('#3b1512', 4, 16, 18, 6); R('#ff6a2a', 5, 18, 3, 2); R('#c2452c', 10, 19, 5, 2); R('#ff9a3c', 17, 18, 3, 2); for (const a of [3, 8, 13, 18, 22]) { R('#3b414b', a, 14, 1, 10); } R('#6c7480', 1, 14, 24, 1); R('#3b414b', 3, 23, 20, 1);
    for (let k = 0; k < 11; k++) { R(K, 6 - k * .4, 24 + k, 3, 1); R('#4a515c', 7 - k * .4, 24 + k, 1, 1); R(K, 17 + k * .4, 24 + k, 3, 1); R('#4a515c', 18 + k * .4, 24 + k, 1, 1); } R(K, 12, 24, 2, 9);
  }
  if (n === 'claw') for (const a of [2, 8, 14]) for (let k = 0; k < 16; k++) { R('#0d090e', a + k * .35, 1 + k, k > 3 && k < 12 ? 2 : 1, 1); if (k % 3 === 0) R('#4a4149', a + k * .35 + 2, 1 + k, 1, 1); }
  if (n === 'hook') { for (let k = 0; k < 14; k += 2) { R(k % 4 ? '#3b414b' : '#6c7480', 4 + (k % 4 ? 0 : 1), k, 1, 2); } R(K, 1, 13, 9, 10); R('#cfc3b0', 2, 14, 7, 6); R('#cfc3b0', 3, 20, 5, 2); R(K, 3, 16, 2, 2); R(K, 6, 16, 2, 2); R('#8f8474', 4, 21, 1, 1); R('#8f8474', 6, 21, 1, 1); }
  if (n === 'stain') { oval('#3b1218', 15, 5, 13, 4); oval('#4d161c', 13, 5, 8, 2); R('#3b1218', 28, 7, 4, 1); R('#3b1218', 31, 3, 2, 1); R('#3b1218', 1, 9, 2, 1); R('#3b1218', 22, 10, 3, 1); }
  if (n === 'web') { for (let k = 0; k < 18; k++) { R('#6b6470', 23 - k * 1.2, k, 1, 1); R('#4a444f', 23 - k * .45, k, 1, 1); R('#4a444f', 23 - k * 1.3, k * .3, 1, 1); } for (const r of [6, 11, 16]) for (let t = 0; t < 7; t++) R('#4a444f', 23 - Math.cos(t / 6 * 1.57) * r, Math.sin(t / 6 * 1.57) * r, 1, 1); }
  if (n === 'junk') { // 부서진 통과 뼈
    R(K, 1, 3, 16, 18); R('#4d3a31', 2, 6, 14, 14); R('#4d3a31', 2, 4, 3, 3); R('#4d3a31', 8, 3, 3, 4); R('#4d3a31', 14, 5, 2, 2); for (const a of [5, 9, 13]) R('#2a1e1b', a, 6, 1, 14); R('#6c7480', 1, 9, 16, 2); R('#6c7480', 1, 17, 16, 2); R(K, 7, 11, 5, 6); R('#1e1514', 6, 12, 7, 3);
    R(K, 18, 15, 9, 7); R('#cfc3b0', 19, 16, 7, 4); R('#cfc3b0', 20, 20, 5, 1); R(K, 20, 17, 2, 2); R(K, 23, 17, 2, 2); R('#a89c88', 15, 20, 5, 1); R('#a89c88', 26, 20, 4, 1); R('#cfc3b0', 29, 19, 1, 3);
  }
  if (n === 'flame') { [[6, 0, 2], [5, 2, 4], [3, 5, 7], [2, 8, 10], [1, 11, 12]].forEach(([a, b, w]) => R('#e2503f', a, b, w, 4)); [[6, 4, 2], [5, 7, 5], [3, 10, 8]].forEach(([a, b, w]) => R('#ff9a3c', a, b, w, 5)); R('#ffe08a', 6, 9, 3, 3); R('#ffe08a', 5, 12, 5, 3); }
  if (n === 'moon') { R(K, 0, 0, 20, 20); R('#4a4249', 1, 1, 18, 18); R('#14213a', 3, 3, 14, 14); R('#cfdcee', 11, 6, 3, 4); R('#cfdcee', 5, 5, 1, 1); for (let k = 0; k < 20; k++) { R('#4d3a31', k, 4 + k * .25, 1, 4); R('#6a5244', k, 4 + k * .25, 1, 1); R('#4d3a31', k, 15 - k * .2, 1, 3); R('#6a5244', k, 15 - k * .2, 1, 1); } }   // 널빤지로 막은 창
  return cache['p' + n] = c.toDataURL();
}
// 장비 그림 16x16. 칠한 뒤 테두리를 자동으로 두른다. D는 왼쪽 아래에서 오른쪽 위로 긋는 빗금
function item(n) {
  if (cache['g' + n]) return cache['g' + n];
  const c = cv(16, 16), x = c.getContext('2d', { willReadFrequently: true }), R = (f, a, b, w = 1, h = 1) => { x.fillStyle = f; x.fillRect(a, b, w, h); };
  const D = (f, s, e, o = 0) => { for (let t = s; t <= e; t++) R(f, t + o, 15 - t); };
  const blade = (s, e, lo, mid, hi) => { D(lo, s, e, 1); D(mid, s, e); D(hi, s, e - 1, -1); R(mid, e + 1, 14 - e); };
  const guard = (t, f, k = 2) => { for (let i = -k; i <= k; i++) { R(f, t + i, 15 - t + i); R(f, t + i + (i < k ? 1 : 0), 15 - t + i); } };
  const G = '#ffd166', W = '#a0623a', w = '#6a4028', V = '#f4f0ff', M = '#a9b7c4', m = '#6c7885';
  const shaft = (f, d) => { D(f, 1, 10); D(d, 1, 10, 1); };
  const vest = (f, d, l) => { R(f, 3, 2, 3, 4); R(f, 10, 2, 3, 4); R(f, 2, 3, 2, 3); R(f, 12, 3, 2, 3); R(f, 4, 4, 8, 10); R(l, 4, 3, 1, 9); R(l, 3, 2, 3, 1); R(d, 11, 5, 1, 9); R(d, 4, 13, 8, 1); };
  ({
    war1() { D(W, 1, 3); guard(4, '#6c5a4a'); blade(5, 12, '#5d6670', '#8f9aa6', '#a9b2bb'); R('#8a5a3a', 8, 7); R('#8a5a3a', 11, 5); },
    war2() { D(W, 1, 3); R(G, 1, 14); guard(4, G, 3); blade(5, 12, m, M, V); D(M, 6, 12, 2); },
    war3() { D('#7a2026', 1, 3); R(G, 1, 14); guard(4, G, 3); blade(5, 12, '#8a2430', '#ef5b5b', '#ffd9c0'); D('#5a1622', 6, 12, 2); R('#ff9a3c', 13, 2); R('#ffe08a', 4, 11); },
    rog1() { D(W, 2, 5); guard(6, '#6c5a4a', 1); blade(7, 11, '#7a4a32', '#9a8a80', '#b8aca4'); R('#a0522d', 9, 6); },
    rog2() { D(W, 2, 4); guard(5, G, 1); blade(6, 12, m, M, V); for (let t = 0; t < 7; t++) { R(M, 9 - t, 9 - t); R(V, 10 - t, 9 - t); } for (let t = 0; t < 3; t++) R(W, 11 + t, 11 + t); R(G, 10, 11); R(G, 11, 10); },
    rog3() { D('#2f2547', 1, 4); guard(5, '#8a6cc8', 1); for (const [a, b, q] of [[6, 8, 3], [7, 7, 3], [8, 6, 3], [9, 5, 3], [10, 4, 3], [11, 3, 2], [12, 2, 2], [12, 1, 1]]) { R('#5b3f91', a, b, q, 1); R('#c9a8ff', a, b, 1, 1); } R('#8fd06a', 5, 10); },
    mag1() { shaft(W, w); R(W, 10, 2, 4, 4); R('#c28452', 10, 2, 3, 1); R(w, 12, 4, 2, 2); R('#6f9a55', 9, 7, 2, 1); },
    mag2() { shaft('#7a5a8a', '#553c63'); R('#3f86c8', 10, 1, 4, 5); R('#7fd0ff', 11, 0, 2, 5); R('#e6f8ff', 11, 1, 1, 3); R(G, 9, 6, 3, 1); },
    mag3() { shaft('#4a4f8a', '#30345f'); R(G, 11, 0, 2, 7); R(G, 8, 3, 8, 2); R(G, 10, 2, 4, 4); R('#fff6d0', 11, 2, 2, 3); R('#9fe8ff', 7, 1); R('#9fe8ff', 14, 8); },
    cle1() { shaft(W, w); R('#8a5a3a', 9, 1, 5, 5); R('#b98050', 9, 1, 4, 2); R(w, 12, 4, 2, 2); R(M, 8, 3); R(M, 14, 3); R(M, 11, 6); R(M, 11, 0); },
    cle2() { shaft(M, m); R(M, 9, 2, 5, 4); R(V, 10, 1, 3, 2); R('#ef5b5b', 11, 3, 2, 2); R(m, 12, 5, 2, 1); R(M, 14, 0); R(M, 9, 0); R(G, 5, 10, 2, 1); },
    cle3() { R(G, 3, 4, 10, 4); R(G, 4, 8, 8, 1); R('#d99a2e', 11, 4, 2, 4); R('#ff9a3c', 4, 4, 8, 1); R('#fff6d0', 4, 5, 1, 2); R(G, 7, 9, 2, 3); R('#d99a2e', 5, 12, 6, 2); R(G, 5, 12, 5, 1); R('#ef5b5b', 7, 6, 2, 1); R('#fff6d0', 7, 1, 2, 2); R('#fff6d0', 4, 2); R('#fff6d0', 11, 2); },
    arm1() { vest('#8a5a3a', '#5a3826', '#b07a4c'); R('#5a3826', 7, 5, 1, 8); R('#d9b48a', 8, 6); R('#d9b48a', 8, 9); R('#3f2a20', 4, 11, 8, 1); },
    arm2() { vest('#7d8995', '#59636d', '#a9b7c4'); for (let j = 5; j < 13; j++) for (let i = 5; i < 11; i++) if ((i + j) % 2) R('#4f5963', i, j); R('#8a5a3a', 4, 11, 8, 1); },
    arm3() { vest('#a9b7c4', '#6c7885', V); R(G, 2, 2, 4, 1); R(G, 10, 2, 4, 1); R(G, 7, 5, 2, 5); R(G, 6, 6, 4, 2); R('#6c7885', 5, 11, 6, 1); R(G, 4, 13, 8, 1); },
    tri1() { R(G, 5, 6, 6, 8); R('#d99a2e', 9, 7, 2, 6); R(G, 4, 7, 1, 6); R('#d99a2e', 11, 7, 1, 6); x.clearRect(6, 8, 4, 4); R('#58b7ff', 6, 3, 4, 3); R('#e6f8ff', 7, 3); },
    tri2() { for (const [a, b] of [[3, 2], [2, 3], [2, 4], [2, 5], [3, 6], [4, 7], [5, 8], [6, 9], [12, 2], [13, 3], [13, 4], [13, 5], [12, 6], [11, 7], [10, 8], [9, 9]]) R(M, a, b); R('#5fe0cf', 6, 10, 4, 4); R('#c9fff6', 7, 10, 1, 2); R('#2f8f88', 8, 13, 2, 1); },
    tri3() { R('#ef5b5b', 7, 1, 2, 3); R('#fff0dc', 4, 4, 8, 10); R('#d9b99c', 10, 5, 2, 9); R('#c2202a', 7, 5, 2, 7); R('#c2202a', 5, 7, 6, 1); R('#c2202a', 5, 10, 6, 1); R('#5fe0cf', 13, 6); R('#5fe0cf', 13, 9); R('#5fe0cf', 2, 8); },
  })[n]();
  const p = x.getImageData(0, 0, 16, 16).data, on = (a, b) => a >= 0 && b >= 0 && a < 16 && b < 16 && p[(b * 16 + a) * 4 + 3];
  for (let b = 0; b < 16; b++) for (let a = 0; a < 16; a++) if (!on(a, b) && (on(a - 1, b) || on(a + 1, b) || on(a, b - 1) || on(a, b + 1))) R('#170810', a, b);
  return cache['g' + n] = c.toDataURL();
}
// 운영자가 올린 모션과 효과. 그림이 크므로 화면을 그릴 때마다 넣지 않고 스타일에 한 번만 적는다
const MOVES = [['idle', '대기', 4], ['attack', '공격', 6], ['skill', '스킬', 8], ['hurt', '맞음', 2], ['down', '쓰러짐', 4]];
const skins = {}; let css = null;
function skin(heroes) {
  for (const k in skins) delete skins[k];
  let t = '';
  for (const id in heroes) { const h = heroes[id]; if (!h.sheet && !h.fxA && !h.fxB) continue; skins[id] = h; if (h.sheet) t += `.s-${id}{background-image:url(${h.sheet})}`; for (const k of ['A', 'B']) if (h['fx' + k]) t += `.f${k}-${id}{background-image:url(${h['fx' + k]})}`; }
  css ||= document.head.appendChild(document.createElement('style')); if (css.textContent !== t) css.textContent = t;
}
return { MOVES, skins, skin, sprite, scene, ground, icon, item, prop, custom, builtin, big: id => sprite(id).startsWith('data:') && (custom[id] ? custom[id].startsWith('data:') || !!DRAWN[custom[id].slice(7)] : !!DRAWN[id]) };
})();
