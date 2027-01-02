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
};
// 그림 파일로 만든 기본 캐릭터 (52x52)
const DRAWN = { arc: 'data:image/png;base64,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' };
Object.assign(DRAWN, Free.mon);
// 그림 파일로 만든 영웅 (art/hero/아이디.png, 114x80). 무기까지 그려 옆으로 넓다. 몸은 한가운데, 발은 맨 아래
const EX = 'cas vor ala ely mor'.split(' ');   // EX는 날개와 광배까지 담느라 칸이 1.2배다 (137x96). 화면에서도 그만큼 키워 몸 크기를 맞춘다
const WIDE = 'bar cam ric tin cla val dam sel mal oph rox fre nis ves kal aur say rav zar lil'.split(' ').concat(EX);
for (const k of WIDE) DRAWN[k] = `art/hero/${k}.png`;
const custom = {}, builtin = [...new Set([...Object.keys(S), ...Object.keys(Free.mon), ...WIDE])], cache = {}, cv = (w, h) => Object.assign(document.createElement('canvas'), { width: w, height: h });
// 그림을 아직 못 받은 영웅은 비슷한 직업의 그림을 빌려 쓴다. 운영 화면에서 그림을 올리면 바뀐다
const LEND = { mar: 'cle', kae: 'lan', rol: 'war', rin: 'hex', eth: 'cle', jac: 'mag', bea: 'lan', kir: 'rog', ast: 'arc', iso: 'mag' };
for (const k in LEND) if (DRAWN[LEND[k]]) DRAWN[k] = DRAWN[LEND[k]]; else S[k] = S[LEND[k]];
// 영웅 크기(114x80)로 올린 그림인지 PNG 머리말에서 읽는다
const wideImg = v => v.startsWith('sprite:') ? WIDE.includes(v.slice(7)) : v.startsWith('data:image/png;base64,') && (b => b.charCodeAt(18) * 256 + b.charCodeAt(19) === 114 && b.charCodeAt(22) * 256 + b.charCodeAt(23) === 80)(atob(v.slice(22, 54)));
function sprite(id, plain) {   // plain: 운영자가 바꾸기 전의 내장 그림
  if (custom[id] && !plain) return custom[id].startsWith('sprite:') ? sprite(custom[id].slice(7), true) : custom[id];
  if (DRAWN[id]) return DRAWN[id];
  if (!S[id]) return DRAWN.slime;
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
 rng:'....y....|....y....|..yyyyy..|..y...y..|yyy.r.yyy|..y...y..|..yyyyy..|....y....|....y....',
 spd:'..kkkk...|..kyyk...|..kyyk...|..kyyk...|..kyykkk.|..kyyyyyk|.kkyyyyyk|knnnnnnnk|kkkkkkkkk',
};
function icon(n) {
  if (cache['i' + n]) return cache['i' + n];
  const c = cv(9, 9), x = c.getContext('2d'), C = { ...P, b: '#58b7ff', n: '#a0623a' };
  I[n].split('|').forEach((r, j) => [...r].forEach((q, i) => { if (C[q]) { x.fillStyle = C[q]; x.fillRect(i, j, 1, 1); } }));
  return cache['i' + n] = c.toDataURL();
}
// 주점 소품은 art/tav의 그림 파일이다. 한 칸이 캐릭터 그림의 한 칸과 같은 크기로 보인다
const TAV = new Set('wall floor door bar barf shop shopf keep sell table sign pit flame junk moon claw web stain chand cage beam post'.split(' '));
function prop(n) {
  if (TAV.has(n)) return `art/tav/${n}.png`;
  if (cache['p' + n]) return cache['p' + n];
  const [w, h] = { die: [26, 26], rock: [22, 19], wick: [8, 16] }[n];
  const c = cv(w, h), x = c.getContext('2d'), R = (f, a, b, w, h) => { x.fillStyle = f; x.fillRect(a, b, w, h); };
  const K = '#170810';
  if (n === 'die') { // 12면 주사위: 오각형 면 하나가 정면
    const row = (f, y, a, b) => R(f, a, y, b - a, 1); for (let y = 0; y < 26; y++) { const w = y < 7 ? 5 + y * 1.3 : y < 19 ? 13 : 13 - (y - 18) * 1.3; row(K, y, 13 - w, 13 + w); if (y && y < 25) row(y < 9 ? '#fff0dc' : y < 18 ? '#d9b99c' : '#a07a68', y, 14 - w, 12 + w); }
    for (let y = 4; y < 21; y++) { const w = y < 11 ? (y - 3) * 1.25 : 9 - (y - 11) * .35; row('#7a4f4a', y, 13 - w - 1, 13 + w + 1); row('#f7e3c4', y, 13 - w, 13 + w); }
  }
  if (n === 'rock') { for (const [a, b, w, h] of [[5, 0, 12, 19], [2, 3, 18, 14], [0, 6, 22, 8]]) R(K, a, b, w, h); for (const [a, b, w, h] of [[6, 1, 10, 17], [3, 4, 16, 12], [1, 7, 20, 6]]) R('#8a7a80', a, b, w, h); R('#b3a3a6', 6, 2, 8, 3); R('#b3a3a6', 3, 5, 5, 4); R('#5a4a52', 9, 14, 9, 3); R('#5a4a52', 13, 9, 6, 2); R(K, 10, 6, 1, 5); R(K, 11, 10, 3, 1); }
  if (n === 'wick') { R(K, 1, 7, 6, 9); R('#fff0dc', 2, 8, 4, 7); R('#d9b99c', 5, 8, 1, 7); R('#ff9a3c', 2, 2, 4, 5); R('#ffe08a', 3, 3, 2, 4); R('#ff9a3c', 3, 0, 1, 2); }
  return cache['p' + n] = c.toDataURL();
}
// 장비, 스킬, 전리품 그림은 free.js의 아이콘을 쓴다. 성배만 직접 그린다 (16x16, 테두리는 자동)
function item(n) {
  if (Free.icon[n]) return Free.icon[n];
  if (cache['g' + n]) return cache['g' + n];
  const c = cv(16, 16), x = c.getContext('2d', { willReadFrequently: true }), R = (f, a, b, w = 1, h = 1) => { x.fillStyle = f; x.fillRect(a, b, w, h); }, G = '#ffd166';
  R(G, 3, 4, 10, 4); R(G, 4, 8, 8, 1); R('#d99a2e', 11, 4, 2, 4); R('#ff9a3c', 4, 4, 8, 1); R('#fff6d0', 4, 5, 1, 2); R(G, 7, 9, 2, 3); R('#d99a2e', 5, 12, 6, 2); R(G, 5, 12, 5, 1); R('#ef5b5b', 7, 6, 2, 1); R('#fff6d0', 7, 1, 2, 2); R('#fff6d0', 4, 2); R('#fff6d0', 11, 2);
  const p = x.getImageData(0, 0, 16, 16).data, on = (a, b) => a >= 0 && b >= 0 && a < 16 && b < 16 && p[(b * 16 + a) * 4 + 3];
  for (let b = 0; b < 16; b++) for (let a = 0; a < 16; a++) if (!on(a, b) && (on(a - 1, b) || on(a + 1, b) || on(a, b - 1) || on(a, b + 1))) R('#170810', a, b);
  return cache['g' + n] = c.toDataURL();
}
// 운영자가 올린 모션과 효과. 그림이 크므로 화면을 그릴 때마다 넣지 않고 스타일에 한 번만 적는다
const MOVES = [['idle', '대기', 4], ['attack', '공격', 6], ['skill', '스킬', 8], ['hurt', '맞음', 2], ['down', '쓰러짐', 4]];
const skins = {}; let css = null;
document.head.appendChild(document.createElement('style')).textContent = Object.entries(Free.fx).map(([k, v]) => `.x-${k}{background-image:url(${v})}`).join('');   // 무료 이펙트
// 움직이는 무료 몬스터. 운영자가 그림을 바꾼 몬스터에는 쓰지 않는다
const moving = () => Object.fromEntries(Object.entries(Free.moves).filter(([k]) => !custom[k]).map(([k, rows]) => [k, { sheet: `art/${k}.png`, rows }]));
function skin(own) {
  const heroes = { ...moving(), ...own };
  for (const k in skins) delete skins[k];
  let t = '';
  for (const id in heroes) { const h = heroes[id]; if (!h.sheet && !h.fxA && !h.fxB) continue; skins[id] = h; if (h.sheet) t += `.s-${id}{background-image:url(${h.sheet})}`; for (const k of ['A', 'B']) if (h['fx' + k]) t += `.f${k}-${id}{background-image:url(${h['fx' + k]})}`; }
  css ||= document.head.appendChild(document.createElement('style')); if (css.textContent !== t) css.textContent = t;
}
return { moving, MOVES, skins, skin, sprite, scene, ground, icon, item, prop, custom, builtin, wideImg, huge: id => EX.includes(custom[id]?.startsWith('sprite:') ? custom[id].slice(7) : custom[id] ? '' : id), lent: id => id in LEND && !custom[id], wide: id => custom[id] ? wideImg(custom[id]) : WIDE.includes(id), big: id => WIDE.includes(id) && !custom[id] || sprite(id).startsWith('data:') && (custom[id] ? custom[id].startsWith('data:') || !!DRAWN[custom[id].slice(7)] : !!DRAWN[id]) };
})();
