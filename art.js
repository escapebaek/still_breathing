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
function scene(n) {
  const key = 'bg' + n; if (cache[key]) return cache[key];
  const c = cv(256, 160), x = c.getContext('2d'), R = (f, a, b, w, h) => { x.fillStyle = f; x.fillRect(Math.round(a), Math.round(b), Math.ceil(w), Math.ceil(h)); };
  const sky = [['#ffd9a0','#ffb27d','#f58a68','#d9605f'],['#f7c59a','#dd8f7d','#b0636f','#7c4260'],['#ffc06a','#f5813f','#cf4632','#8b2733']][n];
  let sd = 7 + n; const rnd = () => (sd = sd * 16807 % 2147483647) / 2147483647;
  sky.slice().reverse().forEach((f, i) => { R(f, 0, i * 24, 256, 60); if (i) for (let a = 0; a < 256; a += 4) { R(f, a, i * 24 - 2, 2, 1); R(f, a + 2, i * 24 - 1, 2, 1); } });
  for (let j = -18; j <= 18; j++) { const w = Math.sqrt(324 - j * j); R('#fff0c4', 128 - w, 62 + j, w * 2, 1); }
  for (let i = 0; i < 6; i++) { const a = rnd() * 230, b = 10 + rnd() * 40; R('#fff0dc88', a, b, 26, 2); R('#fff0dc88', a + 6, b - 2, 14, 2); }
  for (let a = 0; a < 256; a++) { R('#a94e58', a, 82 + Math.sin(a / 19) * 7 + Math.sin(a / 7) * 2, 1, 60); R('#7d3648', a, 92 + Math.sin(a / 27 + 2) * 7 + Math.sin(a / 5) * 1.5, 1, 60); }
  for (const [a, h] of [[8, 70], [40, 46], [205, 40], [236, 74]]) { R('#4b2234', a, 112 - h, 13, h); R('#8f4a50', a, 112 - h, 3, h); R('#4b2234', a - 3, 109 - h, 19, 5); R('#8f4a50', a - 3, 109 - h, 19, 1); for (let j = 118 - h; j < 110; j += 13) R('#341525', a, j, 13, 1); }
  R('#63303f', 0, 104, 256, 56); R('#9a5350', 0, 104, 256, 2);
  for (let j = 108, q = 4; j < 160; j += q, q += 2) { R('#522535', 0, j, 256, 1); for (let a = (j * 13) % 30; a < 256; a += 22 + q * 2) R('#522535', a, j, 1, q); }
  for (let i = 0; i < 60; i++) R(rnd() > .5 ? '#7d4048' : '#4a2030', rnd() * 256, 108 + rnd() * 52, 3, 1);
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
  const [w, h] = { board: [58, 44], bar: [54, 44], shop: [44, 44], table: [88, 34], fire: [36, 48], flame: [14, 15], moon: [20, 20], wall: [32, 24], floor: [40, 24] }[n];
  const c = cv(w, h), x = c.getContext('2d'), R = (f, a, b, w, h) => { x.fillStyle = f; x.fillRect(a, b, w, h); };
  const K = '#170810', plank = (a, b, w, h, m = '#6b3f2a', l = '#8a5636', d = '#4a2a20') => { R(K, a, b, w, h); R(m, a + 1, b + 1, w - 2, h - 2); R(l, a + 1, b + 1, w - 2, 1); R(d, a + 1, b + h - 2, w - 2, 1); };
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
