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
return { sprite, scene, icon, custom, builtin };
})();
