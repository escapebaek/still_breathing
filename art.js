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
const custom = {}, builtin = Object.keys(S), cache = {}, cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
function sprite(id) {
  if (custom[id]) return custom[id].startsWith('sprite:') ? sprite(custom[id].slice(7)) : custom[id];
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
  const [w, h] = { board: [58, 44], bar: [54, 44], shop: [44, 44], table: [88, 34], fire: [36, 48], flame: [14, 15], moon: [20, 20], wall: [32, 24], floor: [40, 24], die: [26, 26], rock: [22, 19], wick: [8, 16] }[n];
  const c = cv(w, h), x = c.getContext('2d'), R = (f, a, b, w, h) => { x.fillStyle = f; x.fillRect(a, b, w, h); };
  const K = '#170810', plank = (a, b, w, h, m = '#6b3f2a', l = '#8a5636', d = '#4a2a20') => { R(K, a, b, w, h); R(m, a + 1, b + 1, w - 2, h - 2); R(l, a + 1, b + 1, w - 2, 1); R(d, a + 1, b + h - 2, w - 2, 1); };
  if (n === 'die') { // 12면 주사위: 오각형 면 하나가 정면
    const row = (f, y, a, b) => R(f, a, y, b - a, 1); for (let y = 0; y < 26; y++) { const w = y < 7 ? 5 + y * 1.3 : y < 19 ? 13 : 13 - (y - 18) * 1.3; row(K, y, 13 - w, 13 + w); if (y && y < 25) row(y < 9 ? '#fff0dc' : y < 18 ? '#d9b99c' : '#a07a68', y, 14 - w, 12 + w); }
    for (let y = 4; y < 21; y++) { const w = y < 11 ? (y - 3) * 1.25 : 9 - (y - 11) * .35; row('#7a4f4a', y, 13 - w - 1, 13 + w + 1); row('#f7e3c4', y, 13 - w, 13 + w); }
  }
  if (n === 'rock') { for (const [a, b, w, h] of [[5, 0, 12, 19], [2, 3, 18, 14], [0, 6, 22, 8]]) R(K, a, b, w, h); for (const [a, b, w, h] of [[6, 1, 10, 17], [3, 4, 16, 12], [1, 7, 20, 6]]) R('#8a7a80', a, b, w, h); R('#b3a3a6', 6, 2, 8, 3); R('#b3a3a6', 3, 5, 5, 4); R('#5a4a52', 9, 14, 9, 3); R('#5a4a52', 13, 9, 6, 2); R(K, 10, 6, 1, 5); R(K, 11, 10, 3, 1); }
  if (n === 'wick') { R(K, 1, 7, 6, 9); R('#fff0dc', 2, 8, 4, 7); R('#d9b99c', 5, 8, 1, 7); R('#ff9a3c', 2, 2, 4, 5); R('#ffe08a', 3, 3, 2, 4); R('#ff9a3c', 3, 0, 1, 2); }
  if (n === 'wall') { R('#33202a', 0, 0, 32, 24); for (const a of [0, 8, 16, 24]) { R('#22131c', a, 0, 1, 24); R('#3f2933', a + 1, 0, 1, 24); } R('#22131c', 5, 6, 1, 4); R('#22131c', 21, 15, 1, 5); R('#22131c', 28, 3, 1, 3); }
  if (n === 'floor') { R('#4a2c28', 0, 0, 40, 24); for (let j = 0; j < 4; j++) { R('#2f1a1c', 0, j * 6, 40, 1); R('#583731', 0, j * 6 + 1, 40, 1); R('#2f1a1c', [6, 25, 14, 33][j], j * 6, 1, 6); } }
  if (n === 'board') { plank(0, 0, 58, 31, '#4a2a20', '#6b3f2a', '#35191a'); for (const a of [3, 21, 39]) { R(K, a, 5, 17, 21); R('#e0c49a', a, 4, 16, 21); R('#c4a37a', a, 23, 16, 2); R('#e2503f', a + 7, 3, 2, 2); } plank(0, 29, 58, 15); }
  if (n === 'bar') {
    plank(2, 11, 50, 4); const B = ['#6cc46a', '#c23a40', '#58b7ff', '#d9823f', '#8a5a83', '#ffd166'];
    [5, 10, 15, 21, 28, 33, 39, 45].forEach((a, i) => { const t = i % 3 ? 7 : 9; R(K, a, 11 - t, 4, t); R(B[i % 6], a + 1, 14 - t, 2, t - 3); R('#fff0dc', a + 1, 14 - t, 1, 1); });
    plank(0, 27, 54, 17); plank(0, 26, 54, 4, '#a0623a', '#c4824e', '#6b3f2a'); R(K, 6, 19, 7, 8); R('#a9b7c4', 7, 21, 4, 5); R('#fff0dc', 7, 20, 4, 1); R(K, 42, 20, 6, 7); R('#ffd166', 43, 22, 4, 4); R('#fff0dc', 43, 21, 4, 1);
  }
  if (n === 'shop') {
    R(K, 2, 3, 2, 26); R(K, 40, 3, 2, 26); R(K, 0, 0, 44, 8); for (let i = 0; i < 7; i++) { R(i % 2 ? '#4a3a6b' : '#8a5a83', 1 + i * 6, 1, 6, 6); R(i % 2 ? '#2f2547' : '#5a3860', 1 + i * 6, 6, 6, 1); }
    R(K, 5, 8, 1, 5); R(K, 3, 12, 6, 7); R('#8fd06a', 4, 13, 4, 5); R('#dff5b0', 5, 14, 2, 2);
    plank(0, 27, 44, 17, '#4a2f55', '#6b4474', '#33203d'); plank(0, 26, 44, 4, '#6b4474', '#8a5a83', '#4a2f55');
    R(K, 4, 21, 5, 6); R('#58b7ff', 5, 23, 3, 3); R(K, 34, 20, 6, 7); R('#e2503f', 35, 23, 4, 3); R('#fff0dc', 35, 23, 1, 1);
  }
  if (n === 'table') { plank(4, 16, 80, 18); plank(0, 13, 88, 5, '#a0623a', '#c4824e', '#6b3f2a'); for (const a of [20, 64]) { R(K, a, 8, 6, 6); R('#d9823f', a + 1, 10, 4, 3); R('#fff0dc', a + 1, 9, 4, 1); } R(K, 41, 12, 6, 2); R('#fff0dc', 43, 7, 2, 5); R('#ff9a3c', 43, 4, 2, 3); R('#ffe9a8', 43, 5, 1, 2); }
  if (n === 'fire') {
    R(K, 3, 0, 30, 48); R('#5a4650', 4, 0, 28, 47); for (let j = 0; j < 47; j += 5) { R('#3d2d38', 4, j, 28, 1); for (let a = (j % 2) * 5 + 6; a < 32; a += 10) R('#3d2d38', a, j, 1, 5); }
    plank(0, 16, 36, 5); R(K, 8, 25, 20, 22); R('#3a1512', 9, 26, 18, 20); R('#5a4650', 8, 25, 2, 2); R('#5a4650', 26, 25, 2, 2); R('#4a2a20', 10, 43, 16, 3); R('#8a5230', 11, 42, 14, 2); R('#6f7f92', 1, 46, 34, 2);
    R(K, 14, 9, 8, 7); R('#efe2cc', 15, 9, 6, 5); R(K, 16, 11, 1, 2); R(K, 19, 11, 1, 2);
  }
  if (n === 'flame') { [[6, 0, 2], [5, 2, 4], [3, 5, 7], [2, 8, 10], [1, 11, 12]].forEach(([a, b, w]) => R('#e2503f', a, b, w, 4)); [[6, 4, 2], [5, 7, 5], [3, 10, 8]].forEach(([a, b, w]) => R('#ff9a3c', a, b, w, 5)); R('#ffe08a', 6, 9, 3, 3); R('#ffe08a', 5, 12, 5, 3); }
  if (n === 'moon') { R(K, 0, 0, 20, 20); R('#6b3f2a', 1, 1, 18, 18); R('#1c2947', 3, 3, 14, 14); R('#dfe8f5', 12, 4, 3, 1); R('#dfe8f5', 11, 5, 2, 1); R('#dfe8f5', 11, 6, 1, 2); R('#dfe8f5', 11, 8, 2, 1); R('#dfe8f5', 12, 9, 3, 1); R('#dfe8f5', 5, 6, 1, 1); R('#dfe8f5', 6, 12, 1, 1); R('#6b3f2a', 9, 3, 1, 14); R('#6b3f2a', 3, 10, 14, 1); }
  return cache['p' + n] = c.toDataURL();
}
return { sprite, scene, icon, prop, custom, builtin };
})();
