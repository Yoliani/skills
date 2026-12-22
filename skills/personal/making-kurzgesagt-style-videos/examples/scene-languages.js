// 35.6-44.6  "Then they wanted channels in Korean, Hindi, and four other languages, which was just too expensive to do on their own"
// World = the wide shot (1920x1080). The people live in their own space (the close shot at 1:1) so they can move against the wall.
const L = require('../lib');
const { E, kf, clamp, lerp, inv, wob, blob, curve, poly, ell, rr, rpoly, tube, at, fill, stroke, line, lg, rg, dab, glow, shape, edge, mix, alpha, light, dark, cached, rng, PI, TAU, Path2D } = L;

let Q = 1; // airbrush quality for the live figures, set per frame from the shot size
const softEdge = (c, p, dx, dy, col, a = .5, n = 7) => L.softEdge(c, p, dx, dy, col, a, Math.max(2, Math.round(n * Q)));
const CUT = 2.15; // 37.75, hard cut from close to wide
// ---------------------------------------------------------------- the wall
const D = 1.6; // sprite density: the close shot magnifies the wall 1.6x
const VP = [905, 1130]; // the tiles are extruded towards this point, so the sides facing the crowd show
const F = { ko: ['한', 'KKR'], ja: ['あ', 'KJP'], wo: ['を', 'KJP'], pt: ['ã', 'KMont800'], ce: ['ç', 'KMont800'], hi: ['अ', 'KDeva'], aa: ['आ', 'KDeva'], ar: ['ع', 'KArab'] };
const PAL = { // unlit top, unlit bottom, lit top, lit bottom
  violet: ['#a350a0', '#7a3a98', '#c878ee', '#8b3ed6'], teal: ['#5f928a', '#3a7686', '#5fd0c8', '#2590ac'], pink: ['#e25468', '#b8305f', '#ff7a92', '#ea2f80'],
  magenta: ['#c84a7c', '#9c2f72', '#ff74b4', '#d034a0'], orchid: ['#c85488', '#8e3c8c', '#f28adf', '#b843d6'], navy: ['#6a4688', '#4c387e', '#8f7cf0', '#4f3cba'],
  blue: ['#62699a', '#465688'], plum: ['#994a86', '#6f387e'], wine: ['#a84660', '#7c2f5c'], orange: ['#f5984e', '#e0703e'], rose: ['#b84068', '#a43a62'],
};
// front faces: corners TL TR BR BL, colour, glyph, glyph centre, glyph height, glyph colour
const SMALL = [
  [[[165, -30], [335, -30], [292, 122], [126, 126]], 'plum', 'pt', [228, 55], 66, .45],
  [[[378, 8], [592, 12], [548, 166], [322, 152]], 'teal', 'ja', [457, 84], 94, .9],
  [[[655, -60], [852, -60], [842, 44], [650, 17]], 'orange'],
  [[[626, 22], [828, 45], [782, 186], [572, 152]], 'plum', 'ce', [708, 100], 92, .8],
  [[[903, 70], [1072, 70], [1086, 200], [889, 198]], 'orange', 'aa', [984, 132], 74, .85],
  [[[1120, 14], [1330, 4], [1377, 164], [1163, 166]], 'wine', 'ce', [1241, 88], 92, .85],
  [[[1350, -70], [1560, -70], [1594, 62], [1383, 80]], 'teal', 'ko', [1472, 4], 74, .8],
  [[[1389, 95], [1600, 72], [1668, 234], [1424, 254]], 'magenta', 'ja', [1524, 163], 98, .85],
  [[[1643, 34], [1862, 8], [1928, 184], [1688, 206]], 'wine', 'pt', [1785, 104], 98, .5],
  [[[44, 125], [232, 125], [192, 290], [-2, 293]], 'teal', 'ko', [106, 204], 92, .75],
  [[[30, 296], [200, 293], [164, 443], [-12, 449]], 'pink', 'pt', [91, 368], 92, .85],
  [[[1451, 255], [1703, 236], [1757, 394], [1481, 413]], 'blue', 'ko', [1589, 322], 86, .9],
  [[[1714, 210], [1932, 190], [1992, 360], [1764, 373]], 'navy', 'ce', [1846, 290], 104, .65],
  [[[20, 461], [148, 461], [110, 613], [-22, 613]], 'navy', 'ce', [54, 538], 86, .75],
  [[[547, 492], [700, 495], [676, 643], [528, 639]], 'orchid', 'aa', [612, 567], 78, .95],
  [[[1138, 462], [1336, 459], [1364, 648], [1168, 651]], 'blue', 'ko', [1243, 550], 104, .95],
  [[[1768, 386], [1932, 370], [1992, 545], [1843, 553]], 'pink', 'pt', [1893, 462], 100, .75],
  [[[-60, 630], [92, 632], [52, 816], [-92, 816]], 'blue', 'wo', [2, 722], 76, .8],
  [[[518, 660], [676, 660], [662, 848], [493, 843]], 'blue', 'ce', [591, 756], 110, .95],
  [[[1192, 655], [1413, 649], [1448, 842], [1200, 847]], 'pink', 'pt', [1325, 750], 108, 1, '#f7b93e'],
  [[[1853, 570], [1965, 560], [2014, 740], [1893, 753]], 'blue', 'ja', [1950, 655], 90, .6],
  [[[18, 820], [152, 822], [118, 986], [-18, 986]], 'plum', 'ko', [63, 890], 82, .5],
  [[[206, 800], [444, 802], [424, 1012], [158, 1012]], 'teal', 'ja', [309, 903], 122, .95],
  [[[478, 855], [690, 852], [684, 1020], [436, 1020]], 'magenta'],
  [[[708, 880], [872, 880], [872, 1020], [700, 1020]], 'rose'], [[[886, 884], [1172, 884], [1180, 1020], [886, 1020]], 'rose'],
  [[[1190, 868], [1322, 850], [1348, 1020], [1192, 1020]], 'magenta'],
  [[[1348, 862], [1486, 859], [1510, 1020], [1342, 1020]], 'plum', 'wo', [1424, 932], 76, .95],
  [[[1490, 798], [1650, 794], [1686, 1020], [1518, 1020]], 'magenta'],
  [[[1650, 795], [1932, 764], [1994, 1020], [1700, 1020]], 'teal', 'ja', [1822, 896], 146, .95],
];
const HERO = [ // same, plus the time it lights up (words: Korean 38.10, Hindi 39.30, "four other languages" 39.82-40.6)
  { id: 'ja', q: [[672, 200], [1050, 202], [1060, 506], [616, 492]], col: 'teal', g: 'ja', c: [842, 354], h: 208, on: 39.86 },
  { id: 'pt', q: [[1050, 172], [1396, 169], [1456, 440], [1062, 448]], col: 'pink', g: 'pt', c: [1248, 297], h: 178, on: 40.1 },
  { id: 'ko', q: [[242, 147], [664, 150], [612, 463], [161, 456]], col: 'violet', g: 'ko', c: [430, 304], h: 198, on: 38.08 },
  { id: 'ar', q: [[166, 462], [531, 465], [491, 799], [61, 801]], col: 'magenta', g: 'ar', c: [305, 638], h: 254, on: 40.32 },
  { id: 'ce', q: [[1361, 436], [1768, 387], [1890, 778], [1440, 801]], col: 'navy', g: 'ce', c: [1601, 605], h: 252, on: 40.54 },
  { id: 'hi', q: [[694, 480], [1166, 483], [1206, 864], [653, 864]], col: 'orchid', g: 'hi', c: [922, 658], h: 194, on: 39.13 },
].map(h => ({ ...h, on: h.on - 35.6 }));
const ALL_ON = 5.18; // 40.78, all six pulse together

function glyph(c, key, cx, cy, h, col, q) {
  const [ch, font] = F[key]; c.save(); c.font = `200px ${font}`; c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  const m = c.measureText(ch), bw = m.actualBoundingBoxRight + m.actualBoundingBoxLeft, bh = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent, s = h / bh;
  // lean with the tile: x axis along its top/bottom edges, y axis partly along its sides
  const [a, b, d, e] = q, ang = (Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.atan2(d[1] - e[1], d[0] - e[0])) / 2, sk = ((a[0] + b[0]) / 2 - (e[0] + d[0]) / 2) / ((e[1] + d[1]) / 2 - (a[1] + b[1]) / 2);
  c.translate(cx, cy); c.rotate(ang); c.transform(1, 0, -sk * .55, 1, 0, 0); c.scale(s, s);
  c.fillStyle = col; c.fillText(ch, -bw / 2 + m.actualBoundingBoxLeft, bh / 2 - m.actualBoundingBoxDescent); c.restore();
}
// one key: extruded body, face with a soft vertical gradient, bevel light, letter
function tile(c, q, pal, g, gc, gh, ga, gcol, lit, seed, big, part = 3, dep = big ? .055 : .042) {
  const [t0, b0, t1, b1] = PAL[pal], top = lit ? t1 : t0, bot = lit ? b1 : b0, R = big ? 46 : 26, xs = q.map(p => p[0]), ys = q.map(p => p[1]);
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), w = x1 - x0, h = y1 - y0;
  const shr = k => rpoly(q.map(([x, y]) => [lerp(x, VP[0], k * dep), lerp(y, VP[1], k * dep * .8)]), R);
  const side = mix(dark(bot, .5), '#4a1560', .4); if (part & 1) for (let i = 10; i > 0; i--) fill(c, shr(i / 10), mix(mix(bot, side, .72), side, i / 10));
  if (!(part & 2)) return;
  const p = rpoly(q, R);
  shape(c, p, lg(c, 0, y0, 0, y1, [[0, top], [.55, mix(top, bot, .7)], [1, bot]]), (c, p) => {
    const r = rng(seed + 7); for (let i = 0; i < 9; i++) dab(c, x0 + r() * w, y0 + r() * h, w * (.15 + r() * .25), h * (.08 + r() * .14), i % 2 ? light(top, .25) : dark(bot, .3), .09, (r() - .5) * .8);
    L.softEdge(c, p, 0, -h * .09, dark(bot, .35), .35, 6); L.softEdge(c, p, 0, h * .05, light(top, .45), lit ? .5 : .3, 5);
    L.softEdge(c, p, q[0][0] + q[1][0] > VP[0] * 2 ? 9 : -9, 0, dark(bot, .4), .25, 4);
    edge(c, p, 0, big ? 3.2 : 2.2, light(top, lit ? .75 : .42), .8);
    if (lit) dab(c, gc[0], gc[1], w * .5, h * .5, '#ffd9f0', .24);
  });
  if (g) { glyph(c, g, gc[0] - 1, gc[1] + (big ? 5 : 3), gh, alpha(dark(bot, .45), .35), q); glyph(c, g, gc[0], gc[1], gh, lit ? '#fff4d2' : mix(mix(bot, '#f6bd92', .8), gcol || '#f6bd92', gcol ? 1 : .4).replace(/,1\)$/, `,${ga})`), q); }
}
const GAP = (c, col) => { c.fillStyle = col; c.fillRect(-200, -200, 2400, 1500); };
const wall = () => cached('lang:wall', 1920 * D, 1080 * D, c => {
  c.scale(D, D); GAP(c, lg(c, 0, 0, 0, 1010, ['#7a3060', '#48195c', '#551c60', '#8a345a']));
  dab(c, 940, 40, 420, 420, '#ff9a35', .95); dab(c, 940, 20, 230, 460, '#ffbe55', .8);
  for (const s of SMALL) tile(c, s[0], s[1], 0, 0, 0, 0, 0, false, 1, false, 1);
  for (const h of HERO) tile(c, h.q, h.col, 0, 0, 0, 0, 0, false, 1, true, 1);
  SMALL.forEach((s, i) => tile(c, s[0], s[1], s[2], s[3], s[4], s[5] === undefined ? 1 : s[5], s[6], false, i + 1, false, 2));
  // far keys sink into dusk at the sides, the floor light climbs up from below, the sun falls in at the top
  for (const [x, y, rx, ry, a] of [[0, 40, 480, 360, .5], [1930, 40, 560, 500, .62], [1980, 560, 260, 620, .32], [-60, 620, 260, 620, .3]]) dab(c, x, y, rx, ry, '#1d0c52', a);
  c.globalCompositeOperation = 'soft-light'; dab(c, 960, 120, 760, 420, '#ff9a48', .9); dab(c, 960, 620, 1200, 560, '#ff7a50', .35); c.globalCompositeOperation = 'source-over';
  c.fillStyle = lg(c, 0, 850, 0, 1010, [alpha('#ff6f35', 0), alpha('#ff6f35', .5)]); c.fillRect(0, 850, 1920, 200);
});
const PAD = 64;
for (const h of HERO) { const xs = h.q.map(p => p[0]), ys = h.q.map(p => p[1]), x0 = Math.min(...xs) - PAD, y0 = Math.min(...ys) - PAD; h.box = [x0, y0, Math.max(...xs) - x0 + PAD, Math.max(...ys) - y0 + PAD]; }
// three states per key: 0 waiting, 1 fully lit, 2 settled glow (lit over waiting), the last two with the shadow they drop when raised
const heroSprite = (h, st) => { const [x0, y0, w, hh] = h.box; return cached(`lang:h${h.id}${st}`, Math.ceil(w * D), Math.ceil(hh * D), c => {
  c.scale(D, D); if (st) { L.blurFill(c, rpoly(h.q.map(([x, y]) => [x - x0 + 6, y - y0 + 24]), 46), 'rgba(24,8,72,.62)', 26); glow(c, h.c[0] - x0, h.c[1] - y0, w * .56, PAL[h.col][2], .3, hh * .56); }
  if (st !== 1) { c.save(); c.translate(-x0, -y0); tile(c, h.q, h.col, h.g, h.c, h.h, 1, null, false, h.on * 10, true, 3, .016); c.restore(); }
  if (st) { if (st === 2) c.globalAlpha = .74; c.drawImage(cached(`lang:f${h.id}`, Math.ceil(w * D), Math.ceil(hh * D), c => { c.scale(D, D); c.translate(-x0, -y0); tile(c, h.q, h.col, h.g, h.c, h.h, 1, null, true, h.on * 10, true, 3, .016); }), 0, 0, w, hh); }
}); };
const halo = col => cached('lang:halo' + col, 128, 128, c => dab(c, 64, 64, 64, 64, col));
const beams = () => cached('lang:beams', 960, 540, c => { c.scale(.5, .5); L.rays(c, 950, -520, 1180, [[PI / 2 + .02, .15, .75], [PI / 2 + .3, .07, .42], [PI / 2 - .29, .065, .36], [PI / 2 - .5, .05, .2], [PI / 2 + .52, .05, .2]], '#f5762c'); });
const beams2 = () => cached('lang:beams2', 960, 540, c => { c.scale(.5, .5); L.rays(c, 950, -520, 1250, [[PI / 2 - .10, .06, .4], [PI / 2 + .16, .05, .36], [PI / 2 - .38, .06, .2], [PI / 2 + .41, .04, .2]], '#f58a34'); });
const duskL = () => cached('lang:dusk', 480, 270, c => { c.scale(.25, .25); dab(c, -60, 960, 330, 640, '#170a56', 1, .25); dab(c, -20, 1090, 330, 330, '#170a56', .9); dab(c, 1990, 60, 260, 560, '#1a0a5c', .95, -.12); dab(c, 1960, 1090, 300, 240, '#2a0f55', .55); });
const dimMap = () => cached('lang:dim', 480, 270, c => { c.fillStyle = lg(c, 0, 0, 0, 270, [[0, '#8a7a96'], [.35, '#c0a6ac'], [.65, '#efd2c6'], [1, '#fff8f0']]); c.fillRect(0, 0, 480, 270); });

function drawWall(c, t) {
  c.drawImage(wall(), 0, 0, 1920, 1080);
  const off = clamp((t - 5.45) / .5);
  for (const h of HERO) {
    const u = t - h.on, v = t - ALL_ON, lit = u <= 0 ? 0 : 1;
    const flash = u > 0 ? Math.exp(-u * 3.2) : 0, flash2 = v > 0 ? Math.exp(-v * 3) * .6 : 0;
    const f = Math.max(0, Math.max(flash, flash2) - .09) / .91, pop = u > 0 ? (.045 + .075 * Math.exp(-u * 2.6)) * E.elastic(clamp(u / .55)) : 0, pop2 = v > 0 ? .035 * Math.sin(clamp(v / .35) * PI) : 0;
    const s = 1 + pop + pop2 - off * .02 * lit + .0035 * Math.sin(t * 1.7 + h.on * 5), bob = lit * Math.sin(t * 2.1 + h.on * 3) * 1.6, [x0, y0, w, hh] = h.box;
    const light1 = (img, a, rx, ry) => { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = a; c.drawImage(img, h.c[0] - rx, h.c[1] - ry, rx * 2, ry * 2); c.restore(); };
    if (f > 0) light1(halo(PAL[h.col][2]), clamp(.62 * f), w * .74, hh * .78);
    c.save(); c.translate(h.c[0], h.c[1] + bob); c.scale(s, s); c.rotate(u > 0 ? Math.sin(u * 13) * Math.exp(-u * 5) * .018 : 0); c.translate(-h.c[0], -h.c[1]);
    c.drawImage(heroSprite(h, lit ? 2 : 0), x0, y0, w, hh); if (f > 0) { c.globalAlpha = f; c.drawImage(heroSprite(h, 1), x0, y0, w, hh); c.globalAlpha = 1; light1(halo('#fff0dc'), f * .26, w * .46, hh * .46); }
    c.restore();
  }
  const a = (1 - off * .55); c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = (.42 + .1 * Math.sin(t * .9)) * a; c.drawImage(beams(), 0, 0, 960, 340, Math.sin(t * .35) * 14, 0, 1920, 680); if (off < 1) c.globalAlpha = (.34 - .12 * Math.sin(t * .9 + .7)) * a * (1 - off), c.drawImage(beams2(), 0, 0, 960, 360, Math.sin(t * .27 + 2) * 22, 0, 1920, 720); c.restore();
  // twinkles around each key as it lights
  for (const h of HERO) {
    const u = t - h.on; if (u < 0 || u > 1.15) continue; const r = rng(Math.round(h.on * 100));
    for (let i = 0; i < 15; i++) { const z0 = (i + r() * .8) / 15 * 4, e = Math.floor(z0) % 4, f = z0 % 1, A = h.q[e], B = h.q[(e + 1) % 4], d0 = r() * .1, dl = r() * .28, life = .45 + r() * .4, v = (u - dl) / life, out = 1.03 + d0 + E.out(clamp(v)) * .1, x = lerp(A[0], B[0], f), y = lerp(A[1], B[1], f), z = 9 + r() * 15; if (v > 0 && v < 1) L.sparkle(c, h.c[0] + (x - h.c[0]) * out, h.c[1] + (y - h.c[1]) * out, z * Math.sin(v * PI), '#fff6dc', 1); }
  }
}

// ---------------------------------------------------------------- the four, from behind. Origin = floor point between the heels; ~490 px tall.
const RIM = '#ff9c45';
// silhouette of a union of circles, star-shaped around (cx,cy): one clean outline for curly hair
function curls(cx, cy, list, n = 150) {
  const p = new Path2D(); for (let i = 0; i < n; i++) { const a = i / n * TAU, dx = Math.cos(a), dy = Math.sin(a); let m = 5; for (const [x, y, r] of list) { const ox = x - cx, oy = y - cy, b = ox * dx + oy * dy, d = r * r - (ox * ox + oy * oy - b * b); if (d > 0) m = Math.max(m, b + Math.sqrt(d)); } i ? p.lineTo(cx + dx * m, cy + dy * m) : p.moveTo(cx + dx * m, cy + dy * m); } p.closePath(); return p;
}
// relaxed or gripping hand; a = direction the fingers point
function hand(c, x, y, a, s, skin, grip, flip = 1) {
  const D2 = mix(skin, '#a0264a', .42);
  at(c, x, y, { r: a - PI / 2, s, sx: flip }, c => {
    if (grip) {
      shape(c, blob([[-24, -16], [-4, -27], [19, -20], [26, 0], [21, 20], [0, 27], [-19, 21], [-27, 3]]), skin, (c, p) => { softEdge(c, p, 9, -9, D2, .5, 5); edge(c, p, -2.5, 2.5, '#ffd09a', .8); });
      for (let i = 0; i < 3; i++) stroke(c, curve([[-23, -8 + i * 11], [-12, -10 + i * 11], [-2, -7 + i * 11]]), alpha(D2, .85), 2.6);
      return;
    }
    fill(c, tube([[13, -8], [25, 6], [23, 20]], 15, 11), mix(skin, D2, .25));
    shape(c, blob([[-17, -22], [0, -26], [17, -20], [21, 0], [19, 20], [10, 33], [-3, 36], [-15, 29], [-21, 8]]), skin, (c, p) => { softEdge(c, p, 8, -10, D2, .5, 5); edge(c, p, -2.5, 2, '#ffd09a', .75); });
    for (const [x0, y0, x1, y1] of [[-8, 14, -7, 31], [3, 14, 4, 32]]) stroke(c, curve([[x0, y0], [(x0 + x1) / 2 - 1, (y0 + y1) / 2], [x1, y1]]), alpha(D2, .8), 2.4);
  });
}
function legs(c, col, sh, kn) {
  const dk = dark(col, .45);
  for (const s of [-1, 1]) {
    fill(c, blob([[s * 6, -14], [s * 80, -14], [s * 86, -2], [s * 78, 8], [s * 14, 8], [s * 3, -2]]), sh); fill(c, rr(Math.min(s * 8, s * 82), -2, 74, 9, 4), light(sh, .2));
    const p = blob([[0, -150, 0], [s * 80, -150, 0], [s * (84 + kn), -80], [s * 83, -8, .2], [s * 7, -8, .2], [s * 5, -70]]);
    shape(c, p, lg(c, 0, -140, 0, 0, [col, mix(col, '#8a3357', .35)]), (c, p) => { softEdge(c, p, s * 26, 0, dk, .55, 6); softEdge(c, p, -s * 9, 0, '#e8683e', .55, 5); edge(c, p, -s * 2.6, 0, RIM, .75); stroke(c, curve([[s * 60, -40], [s * 40, -34], [s * 20, -38]]), alpha(dk, .5), 4); stroke(c, curve([[s * 70, -24], [s * 46, -17], [s * 16, -23]]), alpha(dk, .45), 4); });
    fill(c, rr(s > 0 ? 22 : -62, -122, 40, 36, 5), alpha(dk, .5)); stroke(c, `M${s > 0 ? 24 : -60},-113 h36`, alpha(light(col, .35), .4), 2);
  }
  fill(c, poly([[-7, -78], [7, -78], [0, -132]]), dk);
}
// upper arm and forearm are separate tapered shapes: a single tube would fold over itself at the elbow
function arm(c, sh, el, wr, col, w = 64, part = 3) {
  const dk = dark(col, .32), s = Math.sign(sh[0]) || 1, seg = (a, b, w0, w1, bow) => { const m = [lerp(a[0], b[0], .5) + s * bow, lerp(a[1], b[1], .5) - bow * .4], p = tube([a, m, b], w0, w1); shape(c, p, col, (c, p) => { softEdge(c, p, -s * 17, -11, dk, .5, 6); softEdge(c, p, -s * 7, 8, light(col, .35), .3, 4); edge(c, p, -s * 2.8, 2, RIM, .7); }); };
  if (part & 1) seg(sh, el, w * 1.02, w * .98, 5);
  if (part & 2) {
    seg(el, wr, w * .98, w * .66, 3); dab(c, el[0] - s * 14, el[1] - 2, 26, 20, dk, .22);
    const a = Math.atan2(wr[1] - el[1], wr[0] - el[0]); at(c, wr[0], wr[1], { r: a }, c => { shape(c, rr(-11, -w * .36, 20, w * .72, 9), mix(col, dk, .28), (c, p) => { for (let i = -3; i <= 3; i++) line(c, [[-9, i * 6.2], [8, i * 6.2]], alpha(dk, .4), 1.6); }); });
  }
}
function torso(c, col, sg, br) {
  const dk = dark(col, .32), up = -br * 3 + sg * 15, W = 1 + br * .008;
  const p = blob([[-40, -322 + up], [0, -327 + up], [40, -322 + up], [72 * W, -299 + up * 1.1], [88 * W, -258 + up], [84 * W, -196], [80, -131, .35], [0, -124], [-80, -131, .35], [-84 * W, -196], [-88 * W, -258 + up], [-72 * W, -299 + up * 1.1]]);
  shape(c, p, lg(c, 0, -320, 0, -130, [light(col, .08), col, mix(col, dk, .25)]), (c, p) => {
    softEdge(c, p, 20, 0, dk, .42, 6); softEdge(c, p, -20, 0, dk, .42, 6); softEdge(c, p, 0, 16, light(col, .4), .4, 5); dab(c, -14, -262 + up, 70, 60, light(col, .4), .22);
    for (const [x, y, rx, rot] of [[-40, -168, 34, .25], [38, -162, 36, -.2], [6, -152, 40, .05]]) dab(c, x, y + sg * 4, rx, 7, dk, .3, rot);
    c.fillStyle = alpha(dk, .32); c.fillRect(-100, -147, 200, 30); for (let i = -10; i <= 10; i++) line(c, [[i * 8.2, -145], [i * 8, -122]], alpha(dk, .5), 2); line(c, [[-90, -148], [90, -148]], alpha(light(col, .3), .35), 2.4);
  });
  // ribbed collar
  shape(c, blob([[-43, -319 + up], [-24, -332 + up], [0, -335 + up], [24, -332 + up], [43, -319 + up], [22, -311 + up], [0, -308 + up], [-22, -311 + up]]), mix(col, dk, .35), c => { for (let i = -5; i <= 5; i++) line(c, [[i * 7.4, -336 + up], [i * 8, -306 + up]], alpha(dk, .45), 2); });
  return up;
}
// skull, ears, cheek. turn -1..1 looks left/right. nod 0..1 drops the head forward (away from us)
function headBase(c, skin, turn, w = 62) {
  const D2 = mix(skin, '#9c2550', .42), s = turn < 0 ? -1 : 1, k = Math.abs(turn);
  if (k > .05) shape(c, blob([[s * 10, -20], [s * (w - 6 + k * 10), -34], [s * (w + 4 + k * 16), -2], [s * (w + 6 + k * 18), 14], [s * (w + k * 8), 34], [s * (w - 18), 52], [s * 6, 58]]), skin, (c, p) => { softEdge(c, p, s * 16, -8, D2, .4, 5); edge(c, p, -s * 3, 0, '#ffcf8c', .85); });
}
function ear(c, x, y, s, skin, a = 1) { const D2 = mix(skin, '#9c2550', .5); shape(c, ell(x, y, 15, 21, s * .12), skin, (c, p) => { softEdge(c, p, -s * 7, -4, D2, .5, 4); edge(c, p, -s * 2.8, 2, '#ffd59a', .85); }); stroke(c, curve([[x + s * 5, y - 9], [x - s * 3, y - 7], [x - s * 4, y + 3], [x + s * 2, y + 9]]), alpha(D2, .8), 3); }
const lock = (c, pts, col, w) => fill(c, tube(pts, u => w * Math.sin(clamp(.06 + u * .94) * PI) + .6, 0, false, false), col);
function hairPaint(c, p, col, hi, w = 90) { softEdge(c, p, 0, -46, dark(col, .4), .5, 7); softEdge(c, p, 0, 16, hi, .5, 5); dab(c, -10, -50, w * .8, 34, hi, .3); }

const HS = 1.09;
const headR = (c, o) => { // tousled brown curls
  c.scale(HS, HS); const h = '#4a2036', hi = '#96403c', t = o.t, sx = o.turn * 9, w = i => wob(t * 1.3, i) * 1.4;
  headBase(c, o.skin, o.turn);
  const list = [[0, -6, 60], [-24, 14, 56], [-76, 32, 23], [-84, 6, 18], [-72, -20, 23], [-66, -46, 17], [-44, -58, 19], [-22, -66, 20], [2, -72, 17], [24, -66, 21], [48, -60, 18], [66, -42, 20], [84, -24, 17], [82, -2, 17], [74, 16, 13], [-60, 54, 21], [-30, 62, 19], [2, 60, 18], [34, 50, 18]].map(([x, y, r], i) => [x - sx + w(i), y + w(i + 30), r]);
  const p = curls(-sx, -6, list);
  shape(c, p, h, (c, p) => { hairPaint(c, p, h, hi); for (const [x, y, r, a0] of [[-62, 6, 18, 2.7], [-44, -34, 19, 3], [-8, -44, 18, 3.2], [30, -40, 18, 3.6], [60, -18, 16, 4], [-28, -2, 20, 2.8], [14, -8, 20, 3.2], [-48, 38, 17, 2.4], [-8, 32, 19, 2.8], [30, 24, 16, 3.4]]) { const q = new Path2D(); q.arc(x - sx, y, r, a0, a0 + 2.3); stroke(c, q, alpha(hi, .55), 6); const q2 = new Path2D(); q2.arc(x - sx, y + 3, r, a0 + 3.3, a0 + 5.2); stroke(c, q2, alpha(dark(h, .45), .4), 7); } edge(c, p, 0, 4, RIM, .75); edge(c, p, 3, 2, '#e8682f', .4); });
  ear(c, 62 - o.turn * 8, 26, 1, o.skin);
};
const headY = (c, o) => { // big orange curls and glasses
  c.scale(HS, HS); const h = '#ea541f', hi = '#ff9238', t = o.t, sx = o.turn * 10, w = i => wob(t * 1.2, i + 20) * 1.6;
  headBase(c, o.skin, o.turn, 60);
  // glasses: temple, hinge and the rim of the far lens
  if (o.turn > .1) { const gx = 62 + o.turn * 22; fill(c, ell(gx + 2, -2, 11, 22), 'rgba(255,220,170,.2)'); stroke(c, ell(gx + 2, -2, 14 + o.turn * 3, 26, .06), '#2a1a55', 5.5); }
  const list = [[0, -4, 60], [-14, 12, 58], [-70, 42, 30], [-80, 4, 27], [-56, -34, 31], [-14, -56, 33], [32, -54, 30], [62, -26, 25], [54, 0, 20], [-36, 60, 28], [8, 60, 27], [40, 48, 17]].map(([x, y, r], i) => [x - sx + w(i), y + w(i + 9), r]);
  const p = curls(-sx, 0, list);
  shape(c, p, h, (c, p) => { softEdge(c, p, 0, -44, '#b02e2c', .55, 7); softEdge(c, p, 0, 16, hi, .5, 5); dab(c, -20, -34, 60, 34, '#ff9a40', .4); for (const [x, y, r, a0] of [[-54, 4, 22, 2.6], [-20, -28, 24, 3], [24, -24, 22, 3.6], [-38, 40, 19, 2.3], [2, 16, 24, 2.8], [30, 28, 16, 3.6]]) { const q = new Path2D(); q.arc(x - sx, y, r, a0, a0 + 2.5); stroke(c, q, alpha('#ffac4e', .5), 6); const q2 = new Path2D(); q2.arc(x - sx, y + 3, r, a0 + 3.4, a0 + 5.2); stroke(c, q2, alpha('#a82a2c', .32), 7); } edge(c, p, 0, 4.5, '#ffc05a', .8); edge(c, p, 4, 2, '#ff9c3c', .4); });
  ear(c, 58 - o.turn * 8, 20, 1, o.skin); if (o.turn > .1) line(c, [[56 - o.turn * 8, 4], [62 + o.turn * 12, -5]], '#2a1a55', 6);
};
const headT = (c, o) => { // dark bun
  c.scale(HS, HS); const h = '#3a1c40', hi = '#74344f', sx = o.turn * 9, bx = 44 + o.lag * 4, by = -80 - o.bob;
  headBase(c, o.skin, o.turn, 58); ear(c, 80 - sx * .4, 8, 1, mix(o.skin, '#7a2038', .45));
  const p = blob([[-82, -4], [-78, -38], [-54, -68], [-14, -80], [32, -80], [66, -54], [82, -14], [78, 24], [60, 50], [20, 62], [-24, 62], [-46, 50], [-56, 26], [-66, 8]].map(([x, y]) => [x - sx, y]));
  const bun = blob([[bx - 52, by + 6], [bx - 44, by - 30], [bx - 10, by - 50], [bx + 30, by - 42], [bx + 52, by - 8], [bx + 48, by + 30], [bx + 16, by + 48], [bx - 28, by + 40]]);
  shape(c, p, h, (c, p) => { hairPaint(c, p, h, hi, 80); for (let i = 0; i < 6; i++) { const u = i / 5; lock(c, [[lerp(-70, 64, u) - sx, lerp(24, 40, Math.sin(u * PI))], [lerp(-44, 60, u) - sx, -20], [bx - 18 + i * 6, by + 34]], alpha(i % 2 ? dark(h, .3) : hi, .34), 12); } edge(c, p, 0, 4, RIM, .7); edge(c, p, 3, 0, RIM, .4); });
  dab(c, bx - 4, by + 46, 46, 13, dark(h, .5), .75);
  shape(c, bun, h, (c, p) => { hairPaint(c, p, h, hi, 50); softEdge(c, p, -12, -16, dark(h, .4), .5, 5); for (const [r, a0, k] of [[33, 3.4, 1], [20, 2.6, 0]]) { const q = new Path2D(); q.arc(bx - 2, by, r, a0, a0 + 3); stroke(c, q, alpha(k ? hi : dark(h, .3), .5), 7); } edge(c, p, 1, 4, RIM, .8); });
  stroke(c, curve([[bx - 34, by + 35], [bx - 6, by + 46], [bx + 30, by + 42]]), '#ef8a3a', 7);
  lock(c, [[-54 - sx, 36], [-64 - sx, 56], [-54 - sx, 76]], h, 9); ear(c, -68 - sx * .6, 14, -1, o.skin);
};
const headP = (c, o) => { // short tousled hair
  c.scale(HS, HS); const h = '#40203f', hi = '#86384f', sx = o.turn * 9, t = o.t, k = wob(t * 1.1, 60) * 3 + o.lag * 3;
  headBase(c, o.skin, o.turn, 58);
  const p = curls(-sx, 0, [[0, -4, 60], [-60, -14, 27], [-50, -42, 26], [-20, -58, 24], [14, -60, 25], [44, -48, 27], [68, -22, 23], [78, 8, 20], [66, 34, 23], [36, 52, 22], [4, 58, 19], [-26, 52, 20], [-46, 34, 17], [-38, -66, 14], [-46 + k, -78, 8], [-50 + k * 1.6, -86, 5], [52, -68, 9]].map(([x, y, r], i) => [x - sx + wob(t * 1.1, i + 70) * 1.2, y, r]));
  shape(c, p, h, (c, p) => { hairPaint(c, p, h, hi, 80); for (const [a, b, d, m] of [[[-54, 30], [-62, -10], [-44, -54], 0], [[-28, 52], [-36, 0], [-24, -62], 1], [[4, 56], [-2, 2], [-10, -64], 0], [[34, 50], [36, 0], [26, -62], 1], [[62, 38], [64, -2], [62, -48], 0], [[80, 30], [80, 6], [74, -18], 1]]) lock(c, [a, b, d].map(q => [q[0] - sx, q[1]]), alpha(m ? dark(h, .3) : hi, .4), 17); edge(c, p, 0, 4, RIM, .75); edge(c, p, 3, 1, RIM, .35); });
  ear(c, -68 - sx * .5, 22, -1, o.skin);
};
function paintBrush(c, x, y, r, s, wet = 1) {
  at(c, x, y, { r, s }, c => { // origin = grip, bristles up
    shape(c, blob([[-6, 86, .4], [-9, 30], [-8, -20], [-12, -52, .3], [12, -52, .3], [8, -20], [9, 30], [6, 86, .4]]), '#6a2a34', (c, p) => { softEdge(c, p, 6, 0, '#3a1236', .6, 4); edge(c, p, -2.4, 0, '#e87a3a', .9); });
    shape(c, rr(-17, -80, 34, 32, 5), '#f3d6c4', (c, p) => { softEdge(c, p, 10, 0, '#a86a8e', .6, 4); line(c, [[-17, -57], [17, -57]], alpha('#a86a8e', .7), 3); line(c, [[-17, -72], [17, -72]], alpha('#a86a8e', .5), 3); });
    shape(c, blob([[-17, -80, .2], [17, -80, .2], [19, -98], [10, -116], [2, -134], [-7, -116], [-18, -98]]), '#fff0dc', (c, p) => { c.fillStyle = '#f0602c'; c.fill(blob([[-24, -97], [-10, -91], [0, -99], [10, -90], [24, -98], [16, -145], [-14, -145]])); softEdge(c, p, 7, 0, '#b0305a', .4, 4); dab(c, -5, -110, 7, 15, '#ffc07a', .8); });
  });
}
function planRoll(c, x, y, r, len = 214, w = 66, face = 1) {
  at(c, x, y, { r }, c => {
    shape(c, rr(-len / 2, -w / 2, len, w, [6, w * .4, w * .4, 6]), lg(c, 0, -w / 2, 0, w / 2, ['#fff0c4', '#fbd38c', '#dd9560']), (c, p) => { stroke(c, curve([[-len / 2, w * .16], [0, w * .2], [len / 2, w * .15]]), alpha('#c97648', .5), 3); softEdge(c, p, 12, 0, '#d98a56', .5, 4); edge(c, p, 0, 3, '#fff8de', .9); });
    line(c, [[-len * .16, -w / 2 + 2], [-len * .145, w / 2 - 2]], '#c22a5e', 8);
    shape(c, ell(len / 2 - 6, 0, w * .3, w / 2), '#f8d7a0', (c, p) => { softEdge(c, p, 6, -4, '#cf8457', .6, 4); }); const q = new Path2D(); for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU * 2.2, k = 1 - i / 46; const X = len / 2 - 6 + Math.cos(a) * w * .24 * k, Y = Math.sin(a) * w * .42 * k; i ? q.lineTo(X, Y) : q.moveTo(X, Y); } stroke(c, q, '#b86a48', 3);
  });
}
const mixP = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
// legs and torso are baked at full airbrush quality, once per shot size, then only moved and stretched
function part(c, key, x, y, w, h, fn) { const d = Q > .6 ? 1.5 : .8; c.drawImage(cached(`lang:${key}:${d}`, Math.ceil(w * d), Math.ceil(h * d), g => { const q = Q; Q = 1; g.scale(d, d); g.translate(-x, -y); fn(g); Q = q; }), x, y, w, h); }
// shared body. o: col, pants, shoe, skin, head(fn), turn, sag, armL/armR {el, wr, a}, idle seed, over(c) drawn after the arms
function figure(c, x, y, t, o) {
  const sd = o.seed, br = Math.sin(t * 2.1 + sd * 1.9) * (1 - o.sag * .3), sw = wob(t * .45, sd) * .010 + o.lean, hop = o.hop || 0;
  c.save(); c.translate(x, y - Math.max(0, hop) * 16); c.scale(1 - hop * .012, 1 + hop * .02);
  at(c, 0, 0, { sx: 1 + wob(t * .4, sd + 5) * .008 }, c => part(c, 'legs' + sd, -96, -162, 192, 180, c => legs(c, o.pants, o.shoe, 0)));
  c.translate(0, -140); c.rotate(sw); c.translate(0, 140);
  const up = -br * 3 + o.sag * 15, sL = [-60, -284 + up], sR = [60, -284 + up];
  const doArm = (A, S, part = 3) => { if (!A) return; if (part & 2 && !A.noHand) hand(c, A.wr[0] + Math.cos(A.a) * 15, A.wr[1] + Math.sin(A.a) * 15, A.a, A.hs || .95, o.skin, A.grip, S[0] < 0 ? -1 : 1); arm(c, S, A.el, A.wr, o.col, 64, part); };
  doArm(o.armL, sL); doArm(o.armR, sR, o.armRFront ? 1 : 3);
  // neck
  shape(c, blob([[-26, -368 + up], [26, -368 + up], [31, -318 + up], [-31, -318 + up]]), mix(o.skin, '#a83248', .38));
  at(c, 0, -128, { sx: 1 + br * .008 + o.sag * .012, sy: 1 - up / 195 }, c => { c.translate(0, 128); part(c, 'torso' + sd, -104, -348, 208, 236, c => torso(c, o.col, 0, 0)); });
  if (o.armRFront) doArm(o.armR, sR, 2); if (o.mid) o.mid(c, up);
  // head: nod slides it down and forward, so we see more crown and less neck
  c.save(); c.translate(o.sag * (o.hx || 0), -384 + up * 1.15 + o.sag * 40 - br * 1.2); c.rotate(o.tilt + wob(t * .6, sd + 9) * .018 + o.sag * (o.sagR || 0)); c.scale(1, 1 - o.sag * .07 + (o.look || 0) * .02);
  dab(c, 0, 62, 60, 20, dark(o.col, .5), .45); o.head(c, { t, turn: o.turn, skin: o.skin, lag: o.lag || 0, bob: o.bob || 0 }); c.restore();
  if (o.over) o.over(c, up);
  c.restore();
}
const HIP = s => ({ el: [s * 134, -212], wr: [s * 101, -143], a: s > 0 ? PI * .60 : PI * .40 }), HANG = s => ({ el: [s * 116, -196], wr: [s * 113, -118], a: PI / 2 + s * .02 });
const pose = (a, b, k) => ({ el: mixP(a.el, b.el, k), wr: mixP(a.wr, b.wr, k), a: lerp(a.a, b.a, k), hs: a.hs, grip: a.grip });

const XS = [640, 1000, 1346, 1682], FY = 950;
const SAG = [6.98, 7.12, 6.88, 7.24]; // 42.5-42.85, one after another
const sagAt = (t, i) => { const k = clamp((t - SAG[i]) / .7); return k <= 0 ? 0 : E.back(k) * (1 + .03 * Math.sin((t - SAG[i]) * 1.6)); };
// every key that lights makes them hop, each a little later than the neighbour
const hopAt = (t, i) => { let v = 0; for (const h of HERO) { const u = (t - h.on - .05 - i * .035) / .3; if (u > 0 && u < 1) v = Math.max(v, Math.sin(u * PI) * (h.id === 'ko' ? .75 : .45)); } const w = (t - 7.02 - i * .03) / .22; if (w > 0 && w < 1) v = Math.max(v, Math.sin(w * PI) * .9); return v; };

function people(c, t) {
  const S = [0, 1, 2, 3].map(i => sagAt(t, i)), H = [0, 1, 2, 3].map(i => hopAt(t, i));
  // floor light and long shadows, lit from the wall
  { const d = Q > .6 ? 1 : .6; c.drawImage(cached('lang:floor' + d, 4000 * d, 290 * d, c => { c.scale(d, d); c.translate(900, -925); // reaches past both screen edges at every camera position
    c.fillStyle = lg(c, 0, 928, 0, 1090, [[0, '#ff9436'], [.2, '#fb822c'], [1, '#ee6228']]); c.fillRect(-1200, 928, 4600, 700);
  dab(c, 980, 985, 1300, 90, '#ffa844', .45); dab(c, -700, 1080, 1000, 260, '#571a5e', .7); dab(c, 2850, 1080, 900, 260, '#571a5e', .5);
  const r = rng(9); for (let i = 0; i < 26; i++) { const x = -800 + r() * 3600, y = 945 + r() * 150; dab(c, x, y, 120 + r() * 200, 4 + r() * 7, i % 2 ? '#ffc468' : '#d9502c', .16); }
  c.fillStyle = '#ffb558'; c.fillRect(-1200, 926, 4600, 3);
  }), -900, 925, 4000, 290); }
  const LX = 1000, LY = 640; XS.forEach((x, i) => { for (const s of [-1, 1]) { const a = x + s * 6, b = x + s * 84, k = (1190 - LY) / (FY - LY), g = xx => LX + (xx - LX) * k * 1.02, sg = S[i] * 6, p = poly([[a, FY], [b, FY], [g(b) + sg, 1190], [g(a) + sg, 1190]]); fill(c, p, lg(c, 0, FY, 0, 1130, [alpha('#6d1f55', .96), alpha('#7d2a5c', .86)])); } });
  // 1 red, brush in the right hand: thinks with it against the cheek, holds it up, lets it sink
  {
    const up = kf(t, [[0, .12], [.55, .12], [.95, 1, E.back], [1.9, 1], [2.149, .8], [2.15, 0], [5.9, 0], [6.5, .75, E.back], [6.98, .7], [7.7, 0]]), s = clamp(S[0], 0, 1.1), wig = Math.sin(t * 9) * 4 * (up > .8 ? 1 : .3) * (1 - s);
    const el = mixP([146, -204], [118, -186], s), wr = [lerp(lerp(158, 126, up), 122, s) + wig * .5, lerp(lerp(-262, -272, up), -128, s) + wob(t * 1.4, 3) * 4], ang = lerp(lerp(.10, -.42, up), 2.75, s) + wig * .006;
    figure(c, XS[0], FY, t, { seed: 1, col: '#e2423c', pants: '#45285c', shoe: '#2a1444', skin: '#f5824e', head: headR, turn: kf(t, [[0, .75], [.6, .75], [1, .95], [2.2, .5], [2.5, -.35], [3.5, .1], [3.8, .55], [4.5, .85], [5, .7], [6.9, .6], [7.8, .25]]), tilt: kf(t, [[0, .02], [1, .10], [2.15, 0], [2.5, -.08], [3.8, .02], [5, .07], [7.2, .02]]), sag: S[0], sagR: .1, hx: 6, lean: .004, hop: H[0], look: 1,
      armL: pose(HIP(-1), HANG(-1), S[0]), armR: { el, wr, a: -PI / 2 + ang + .15, grip: true, hs: .98, noHand: true },
      over: c => { const hx = wr[0] + Math.cos(-PI / 2 + ang + .15) * 15, hy = wr[1] + Math.sin(-PI / 2 + ang + .15) * 15; paintBrush(c, hx, hy, ang, .92); hand(c, hx, hy, ang, .98, '#f5824e', true, 1); } });
  }
  // 2 yellow, hands on hips
  figure(c, XS[1], FY, t, { seed: 2, col: '#f7a01e', pants: '#4a2a60', shoe: '#2c1546', skin: '#f58a4c', head: headY, turn: kf(t, [[0, .8], [1.1, .8], [1.5, .3], [2.15, .8], [2.6, .25], [3.6, .35], [4.3, .6], [5, .95], [6.6, .7], [7.9, .55]]), tilt: kf(t, [[0, 0], [1.2, .02], [1.6, -.06], [2.4, -.05], [4, 0], [5, .06], [6.6, 0]]), sag: S[1], sagR: -.09, hx: -4, lean: 0, hop: H[1], look: 1, armL: pose(HIP(-1), HANG(-1), S[1]), armR: pose(HIP(1), HANG(1), S[1]) });
  // 3 teal, bun, plan under the arm; it slips away at 42.6
  {
    const drop = 7.02, u = t - drop, s = S[2], q = clamp(s), hold = u < 0, R = hold ? { el: [132, -204], wr: [72, -170], a: PI, noHand: true } : pose({ el: [132, -204], wr: [84, -160], a: PI * .9, hs: 1 }, HANG(1), q);
    const lagK = Math.sin(t * 2.4) * .3 + Math.sin(Math.max(0, u) * 9) * Math.exp(-Math.max(0, u) * 3) * (u > 0 ? 2 : 0);
    figure(c, XS[2], FY, t, { seed: 3, col: '#1c7a80', pants: '#5a2436', shoe: '#2c1130', skin: '#e8744a', head: headT, turn: kf(t, [[0, -.2], [.8, -.2], [1.2, .35], [2.15, -.2], [2.5, -.7], [3.4, -.4], [4.1, -.25], [4.8, .4], [5.6, 0], [6.7, -.15]]), tilt: kf(t, [[0, 0], [1.2, .04], [2.5, -.06], [4.8, .05], [6.6, 0]]), sag: s, sagR: -.13, hx: -8, lag: lagK, bob: H[2] * 5, lean: 0, hop: H[2], look: 1,
      armL: pose({ el: [-136, -214], wr: [-92, -150], a: PI * .36 }, HANG(-1), s),
      armRFront: true, armR: R, mid: c => { if (!hold) return; const y = Math.sin(t * 2.1 + 5.7) * -2.4; planRoll(c, 34 + wob(t * .8, 31) * 2, -213 + y, -.45 + wob(t * .7, 30) * .02, 232, 68); hand(c, 40, -176 + y, PI * .97, 1, '#e8744a', true, -1); } });
    if (u >= 0) { // falls, bounces, rolls to the right and rocks still
      const fy = -FALLH(u), roll = kf(u, [[0, 0], [.3, 14], [1.15, 66, E.out], [1.4, 59], [1.65, 62]]), rot = kf(u, [[0, -.46], [.28, .1, E.lin], [.46, -.10], [.62, .03], [.8, 0]]), x = XS[2] + 34 + roll, y = FY + 2 - 33 + fy;
      const air = clamp(-fy / 170); dab(c, x, FY + 6, 130 - 40 * air, 15, '#5e1a50', .75 - .5 * air); planRoll(c, x, y, rot, 232, 68);
      const p = clamp((u - .28) / .5); if (p > 0 && p < 1) for (let i = 0; i < 7; i++) fill(c, ell(x - 110 + i * 36 + (i - 3) * p * 26, FY - 4 - Math.sin(p * PI) * (10 + (i % 3) * 9), 9 * (1 - p)), alpha('#ffd28a', .6 * (1 - p)));
    }
  }
  // 4 pink shirt
  figure(c, XS[3], FY, t, { seed: 4, col: '#fbb8a2', pants: '#46285a', shoe: '#2c1546', skin: '#f58c5c', head: headP, turn: kf(t, [[0, -.35], [1.3, -.35], [1.7, -.8], [2.15, -.4], [2.6, -.85], [3.6, -.5], [4.2, -.1], [4.8, .35], [5.6, -.1], [6.8, -.4]]), tilt: kf(t, [[0, 0], [1.7, -.05], [2.6, -.07], [4.8, .06], [6.6, -.02]]), sag: S[3], sagR: .12, hx: 8, lag: Math.sin(t * 2.1), lean: 0, hop: H[3], look: 1, armL: pose(HIP(-1), HANG(-1), S[3]), armR: pose(HIP(1), HANG(1), S[3]) });
}
// height of the falling plan above the floor
const FALLH = u => { const T0 = .29, h = 172; if (u < T0) return h * (1 - (u / T0) ** 2); u -= T0; for (const [d, k] of [[.26, 34], [.16, 11], [.1, 4]]) { if (u < d) return k * 4 * (u / d) * (1 - u / d); u -= d; } return 0; };

// ---------------------------------------------------------------- price tag
function tag(c, t) {
  const u = t - 6.6; if (u <= 0) return; // 42.2
  const y = -640 * (1 - E.back(clamp(u / .28))) , sw = Math.sin(u * 7.4 + 1.2) * .16 * Math.exp(-u * 2.0) + Math.sin(u * 1.9) * .010, hit = Math.exp(-Math.max(0, u - .2) * 9) * clamp(u / .2);
  const body = [[642, 312], [841, 226], [1078, 226], [1277, 314], [1277, 577], [642, 577]];
  c.save(); c.translate(959, -260); c.rotate(sw); c.translate(-959, 260 + y);
  const p = rpoly(body, 13); c.save(); c.translate(13, 21); fill(c, p, 'rgba(34,10,78,.55)'); c.restore();
  // string: two strands into the hole
  c.save(); c.translate(959, 262); c.rotate(-sw * .5); c.translate(-959, -262);
  c.restore();
  shape(c, p, '#fbeccb', (c, p) => { fill(c, poly([[600, 415], [960, 605], [600, 640]]), '#f4d9a6'); softEdge(c, p, 0, -10, '#e8b878', .3, 4); edge(c, p, 0, 4, '#fffaea', .95); L.brushy(c, 642, 226, 635, 350, '#ffffff', 9, .1, 5); });
  stroke(c, ell(959, 277, 24), '#e2b877', 5); fill(c, ell(959, 277, 22), '#4a1d86'); dab(c, 959, 285, 18, 12, '#7a3ab8', .7);
  stroke(c, curve([[951, 276], [954, 256], [959, 238]]), '#e59a22', 6); stroke(c, curve([[964, 277], [963, 256], [959, 238]]), '#fbc84a', 6);
  line(c, [[959, 238], [959, -900]], '#fbc84a', 8); line(c, [[961.5, 232], [961.5, -900]], '#e59a22', 2.6); fill(c, ell(959, 236, 12, 10), '#fbc84a'); fill(c, ell(956, 233, 4, 3), '#fff0b0');
  const T = t - 6.84; L.textPop(c, 'too', 959, 392, 88, '#b90a62', T, { per: .045, dur: .3 }); L.textPop(c, 'expensive', 960, 505, SZ(c), '#b90a62', T - .13, { per: .042, dur: .3 });
  c.restore();
}
let _sz; const SZ = c => { if (!_sz) { c.save(); c.font = '100px KMont900'; _sz = 100 * 566 / c.measureText('expensive').width; c.restore(); } return _sz; };

function draw(c, t, T) {
  c.fillStyle = '#2a1050'; c.fillRect(0, 0, 1920, 1080);
  const close = t < CUT; Q = close ? .7 : .42; const push = E.io(inv(6.22, 6.62, t)), off = clamp((t - 5.45) / .4) * .22 + clamp((t - 6.25) / .3) * .78;
  let W2, P2; // [sx, sy, tx, ty]
  if (close) { const k = 1 + .028 * t / CUT, x = 870, y = 800; W2 = [1.587 * k, 1.59 * k, 960 - 960 * k + (-420) * k, 620 - 620 * k - 728 * k]; const kp = 1 + .036 * t / CUT; P2 = [kp, kp, 1030 * (1 - kp), 800 * (1 - kp)]; }
  else {
    const z = 1 + .022 * E.sine(clamp((t - CUT) / 4)) + .03 * Math.exp(-(t - CUT) * 7), g = 1 + .012 * clamp((t - 6.62) / 2.4);
    const a = [z, z, 960 * (1 - z), 640 * (1 - z)], b = [1.148 * g, 1.23 * g, 960 - (960 + 140) * g, 540 - (540 + 216) * g]; W2 = mixP(a, b, push);
    const pz = .5618 * (1 + .026 * E.sine(clamp((t - CUT) / 4)) + .036 * Math.exp(-(t - CUT) * 7)), pa = [pz, pz, 985 - (985 - 330.3) / .5618 * pz, 1054 - (1054 - 484.3) / .5618 * pz], pb = [.597 * g, .597 * g, 985 - (985 - 298) * g, 1062 - (1062 - 467) * g]; P2 = mixP(pa, pb, push);
  }
  c.save(); c.translate(W2[2], W2[3]); c.scale(W2[0], W2[1]); drawWall(c, t); c.restore();
  if (off > 0) { c.save(); c.globalCompositeOperation = 'multiply'; c.globalAlpha = off; c.drawImage(dimMap(), 0, 0, 480, 262, 0, 0, 1920, 1048); c.restore(); }
  c.save(); c.translate(P2[2], P2[3]); c.scale(P2[0], P2[1]);
  { const y = 928; c.fillStyle = lg(c, 0, y - 210, 0, y, [alpha('#ff7a38', 0), alpha('#ff7a38', .34)]); c.fillRect(-1200, y - 210, 4600, 210); }
  people(c, t); c.restore();
  { const dx = -14 + Math.sin(t * .4) * 10; c.drawImage(duskL(), 0, 0, 90, 270, dx, 0, 367, 1080); c.drawImage(duskL(), 400, 0, 80, 270, dx + 1633, 0, 327, 1080); }
  L.dust(c, t, { n: 24, seed: 8, col: '#ffe0c0', a: .5, vx: 8, vy: -10, max: 3.6 });
  tag(c, t);
}
module.exports = { draw, finish: { grain: .38, vig: .3, vigCol: '#170550' } };
