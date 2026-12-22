// "Money made it big": monster king laughing on a stone tower, golden ladder shoots up and lights. tower2.js reuses everything here.
// World units = pixels of the wide shot (tower2): tower top edge y=189, ground y=1010, tower centre x=957.
const L = require('../lib');
const { W, H, TAU, PI, clamp, lerp, inv, E, kf, wob, mix, alpha, blob, curve, poly, ell, rr, tube, at, fill, stroke, lg, rg, dab, glow, shape, clipTo, edge, softEdge, sparkle, cached } = L;

const tw = (c, T, pts, col, a = 1) => { for (const [x, y, r, p = 0, sp = 3.2] of pts) { const k = Math.max(0, Math.sin(T * sp + p * TAU)); sparkle(c, x, y, r * (.4 + .6 * k), col, a * k, .06); } };

// ---------------------------------------------------------------- sky and clouds
function sky(c, key, hy, x0, x1) { // hy: screen y the sunset sinks towards; the night half fades out between x0 and x1
  c.drawImage(cached('tower:sky' + key, W, H, c => {
    c.save(); c.translate(1210, hy); c.scale(1.55, 1); c.fillStyle = rg(c, 0, 0, 1500, [[0, '#ffb544'], [.1, '#feab44'], [.17, '#f99a49'], [.235, '#f57f52'], [.305, '#ef5c61'], [.365, '#e6466f'], [.435, '#d1397c'], [.49, '#bd2b88'], [.62, '#97218d'], [.7, '#7c1c88'], [.79, '#561884'], [1, '#2c147a']]); c.fillRect(-1200, -1600, 2400, 3200); c.restore();
    const m = L.createCanvas(W, H), k = m.getContext('2d'); // cool night half, fading out behind the tower
    k.fillStyle = lg(k, 0, 0, 0, H, [[0, '#070d55'], [.35, '#12166c'], [.62, '#1e1a80'], [1, '#43219f']]); k.fillRect(0, 0, W, H);
    dab(k, 560, hy - 40, 760, 560, '#7a34c4', .85); dab(k, 640, hy + 20, 420, 330, '#a848c4', .7); dab(k, 0, 0, 900, 700, '#040a4a', .6); dab(k, 980, 60, 560, 420, '#30157a', .8);
    k.globalCompositeOperation = 'destination-in'; k.fillStyle = lg(k, x0, 0, x1, 40, [[0, 'rgba(0,0,0,1)'], [.2, 'rgba(0,0,0,.95)'], [.45, 'rgba(0,0,0,.6)'], [.7, 'rgba(0,0,0,.22)'], [1, 'rgba(0,0,0,0)']]); k.fillRect(0, 0, W, H);
    c.drawImage(m, 0, 0);
  }), 0, 0);
}
// flat-bottomed three-lobe cloud, base left corner x, base y, width w
function cloud(c, x, y, w, top, bot) { const s = w / 252, p = new L.Path2D(); p.roundRect(x, y - 46 * s, 252 * s, 46 * s, 23 * s); for (const [dx, dy, rx, ry] of [[124, -36, 76, 74], [45, -29, 44, 30], [207, -29, 44, 30]]) { p.moveTo(x + (dx + rx) * s, y + dy * s); p.ellipse(x + dx * s, y + dy * s, rx * s, ry * s, 0, 0, TAU); } c.save(); c.beginPath(); c.rect(x - 9, y - 300 * s, w + 18, 300 * s); c.clip(); shape(c, p, lg(c, 0, y - 110 * s, 0, y, [top, bot]), c => dab(c, x + 105 * s, y - 95 * s, 80 * s, 34 * s, top, .7)); c.restore(); }
function bigCloud(c, x, y, s, top, bot) { const p = new L.Path2D(); p.roundRect(x, y - 52 * s, 900 * s, 52 * s, 26 * s); for (const [dx, dy, rx, ry] of [[74, -33, 72, 46], [252, -42, 138, 135], [486, -88, 180, 181], [690, -60, 130, 120]]) { p.moveTo(x + (dx + rx) * s, y + dy * s); p.ellipse(x + dx * s, y + dy * s, rx * s, ry * s, 0, 0, TAU); } c.save(); c.beginPath(); c.rect(x - 9, y - 400 * s, 960 * s, 400 * s); c.clip(); shape(c, p, lg(c, 0, y - 270 * s, 0, y, [top, bot]), c => { dab(c, x + 430 * s, y - 230 * s, 170 * s, 70 * s, '#ffa06a', .45); dab(c, x + 215 * s, y - 150 * s, 120 * s, 50 * s, '#ffa06a', .35); }); c.restore(); }
const MOTES = [[258, 252], [231, 651, 3], [174, 687, 3], [343, 596, 2], [181, 755, 3], [140, 317, 9, 1], [436, 352, 2.5], [176, 71, 2], [60, 420, 2], [90, 880, 2.5], [1548, 422, 3.5], [1356, 810, 6], [1748, 525, 4], [1795, 752, 5], [1322, 1051, 5], [1180, 250, 2.5], [1690, 160, 2.5], [1220, 520, 3], [1885, 820, 4]];
function motes(c, T, k = 1) { MOTES.forEach(([x, y, r = 2.5, sp], i) => { const a = .5 + .45 * Math.sin(T * (1 + i % 4 * .3) + i * 2), X = x + 8 * wob(T * .4, i), Y = y - (T * 5 + i * 30) % 24; if (sp) sparkle(c, x, y, r * (.6 + .6 * a), '#a9b6ff', a, .08); else fill(c, ell(X, Y, r * k, r * k * (.75 + .5 * Math.abs(Math.sin(T * 1.3 + i)))), alpha(x > 1000 ? '#ffd2b8' : '#cfd6ff', a * .8)); }); }

// ---------------------------------------------------------------- tower
const TL = [[817, 189], [828, 302], [821, 400], [794, 839], [782, 1012]], TR = [[1088, 189], [1087, 302], [1096, 392], [1124, 839], [1135, 1012]], TM = [[956, 189], [958, 560], [962, 839], [960, 1012]];
const poly2 = (a, b) => { const p = curve(a, .7); const r = [...b].reverse(); for (const q of r) p.lineTo(q[0], q[1]); p.closePath(); return p; };
const LEFTF = poly2(TL, TM), RIGHTF = poly2(TR, TM);
const BL_ = [[856, 327, 60, 37], [818, 383, 53, 40], [876, 545, 62, 38], [790, 662, 70, 60], [852, 776, 60, 38], [900, 430, 46, 26, .5], [905, 660, 40, 24, .5], [810, 890, 54, 34, .6], [893, 895, 52, 32, .7], [838, 236, 48, 26, .5]];
const BR_ = [[1021, 315, 42, 28, 'd'], [1014, 386, 100, 62, 'p'], [1053, 545, 60, 35, 'd'], [1010, 600, 120, 71, 'p'], [944, 781, 82, 55, 'd'], [1062, 860, 90, 47, 'p'], [968, 470, 44, 28, 'd'], [975, 235, 56, 28, 'd'], [980, 905, 60, 32, 'd'], [1040, 735, 46, 26, 'd']];
function tower(c, warm = 0, cool = 0) {
  shape(c, LEFTF, lg(c, 0, 189, 0, 1010, ['#1f1060', '#24135c', '#241460']), (c, p) => {
    for (const [x, y, w, h, k = 1] of BL_) { shape(c, rr(x, y, w, h, h * .48), alpha('#33197a', k), (c, q) => edge(c, q, 0, 3, '#43259a', .5 * k)); }
    dab(c, 800, 620, 60, 520, '#3a2499', .5); softEdge(c, p, 7, 0, '#4a35b8', .5, 4); if (cool > 0) dab(c, 806, 560, 90, 500, '#3a7fe8', .3 * cool); dab(c, 890, 189, 150, 46, '#120845', .7);
  });
  shape(c, RIGHTF, lg(c, 0, 189, 0, 1010, ['#472087', '#4b2284', '#51237f']), (c, p) => {
    dab(c, 1110, 560, 105, 620, '#8a2f86', .6); dab(c, 1140, 940, 150, 260, '#c04a7a', .4);
    for (const [x, y, w, h, k] of BR_) shape(c, rr(x, y, w, h, h * .48), k === 'p' ? lg(c, x, 0, x + w, 0, ['#6d2c80', '#93387e']) : '#3b1d78', (c, q) => edge(c, q, 0, 3, k === 'p' ? '#b04b86' : '#5a2f96', .4));
    softEdge(c, p, -6, 0, '#e0607a', .55, 4); if (warm > 0) dab(c, 1096, 360, 80, 420, '#ff9a4e', .4 * warm); dab(c, 1020, 189, 150, 42, '#32125f', .7);
  });
  fill(c, poly([[817, 188], [956, 188], [956, 193], [818, 193]]), '#3a2388'); fill(c, poly([[956, 188], [1088, 188], [1088, 193], [956, 193]]), '#8a3a92');
}

// ---------------------------------------------------------------- ladder. side 1 = gold on the right, -1 = icy blue on the left
const RUNGS = 19, warp = s => s * (.78 + .22 * s);
const GEO = { 1: { t0: [1086, 207], t1: [1098, 194], b0: [1328, 1008], b1: [1391, 1008] }, '-1': { t0: [823, 207], t1: [811, 194], b0: [588, 1008], b1: [525, 1008] } };
const PAL = { 1: { face: ['#ffbb26', '#ffcf2f'], side: ['#dd5a2a', '#e8622c'], hot: '#fff4c6', hotSide: '#f58a30', glow: '#ffb845' }, '-1': { face: ['#8fd2ff', '#c9f1ff'], side: ['#3676df', '#4f93f2'], hot: '#ffffff', hotSide: '#8fd0ff', glow: '#4fb4ff' } };
const on = (g, k, s) => [lerp(g['t' + k][0], g['b' + k][0], s), lerp(g['t' + k][1], g['b' + k][1], s)];
const mid = (side, i) => { const g = GEO[side], s = warp(i / RUNGS), a = on(g, 0, s), b = on(g, 1, s); return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; }; // centre of rung i counted from the top (may be fractional)
// hot(s): 0..1 light at position s (0 top, 1 foot); from: how much of the top is still missing
function ladder(c, side, hot, from = 0) {
  const g = GEO[side], pal = PAL[side], N = 12, col = (a, b) => Array.from({ length: N + 1 }, (_, i) => { const s = i / N; return [s, mix(mix(a[0], a[1], s), b, clamp(hot(s)))]; });
  c.save(); if (side < 0) c.globalCompositeOperation = 'lighter'; for (let i = 0; i <= 15; i++) { const s = i / 15, h = clamp(hot(s)); if (h > .03 && s >= from - .03) { const [x, y] = [(on(g, 0, s)[0] + on(g, 1, s)[0]) / 2, on(g, 0, s)[1]]; dab(c, x, y, 62 + 70 * s, 78 + 60 * s, pal.glow, (side < 0 ? .3 : .36) * h); } } c.restore();
  const F = lg(c, 0, 194, 0, 1008, col(pal.face, pal.hot)), S = lg(c, 0, 194, 0, 1008, col(pal.side, pal.hotSide)), w = s => lerp(5.2, 10.6, s), dp = s => lerp(6.5, 13, s) * -side;
  const rail = (k, dx0, dx1, colr) => { const a = on(g, k, from), b = on(g, k, 1), p = new L.Path2D(), wa = w(from), wb = w(1), d0 = dx0 * dp(from), d1 = dx1 * dp(1); p.moveTo(a[0] - wa + d0, a[1]); p.quadraticCurveTo(a[0] + d0 - 3 * side, a[1] - wa * 2.2, a[0] + wa + d0, a[1]); p.lineTo(b[0] + wb + d1, b[1]); p.lineTo(b[0] - wb + d1, b[1]); p.closePath(); fill(c, p, colr); };
  // depth faces first: rung undersides, then the thickness of both rails
  for (let i = 1; i < RUNGS; i++) { const s = warp(i / RUNGS); if (s < from) continue; const a = on(g, 0, s), b = on(g, 1, s), h = lerp(7, 15.5, s); fill(c, poly([[a[0], a[1] + h * .3], [b[0], b[1] + h * .3], [b[0], b[1] + h * 1.05], [a[0], a[1] + h * 1.05]]), S); }
  rail(1, 1, 1, S); rail(0, 1, 1, S);
  for (let i = 1; i < RUNGS; i++) { const s = warp(i / RUNGS); if (s < from) continue; const a = on(g, 0, s), b = on(g, 1, s), h = lerp(7, 15.5, s); fill(c, poly([[a[0], a[1] - h * .5], [b[0], b[1] - h * .5], [b[0], b[1] + h * .5], [a[0], a[1] + h * .5]]), F); }
  rail(0, 0, 0, F); rail(1, 0, 0, F);
  const hl = side > 0 ? '#fff0a0' : '#ffffff'; for (const k of [0, 1]) { const a = on(g, k, Math.max(from, .02)), b = on(g, k, 1); stroke(c, poly([[a[0] + side * w(from) * .5, a[1]], [b[0] + side * 6, b[1]], [b[0] + side * 6, b[1]]]), alpha(hl, .5), 1.6); }
}

// ---------------------------------------------------------------- monster. Origin = middle of the tower edge, units ~3.1 per world px
const NAVY = '#150b50', CREAM = '#fde6b8';
function eye(c, x, y, r, lid, ang, lk) {
  fill(c, ell(x, y, r + 3), '#8a2a9e'); shape(c, ell(x, y, r), '#93309f', c => dab(c, x, y - r * .5, r, r * .7, '#b03cb0', .5));
  if (lid > .93) { stroke(c, curve([[x - r * .82, y + r * .28], [x - r * .4, y + r * .72], [x + r * .1, y + r * .82], [x + r * .84, y + r * .3]]), '#4a1880', 9); return; }
  c.save(); c.clip(ell(x, y, r)); c.translate(x, y); c.rotate(ang); c.beginPath(); c.rect(-r * 1.6, -r + 2 * r * lid, r * 3.2, r * 3); c.clip(); c.rotate(-ang);
  shape(c, ell(0, 0, r), CREAM, c => dab(c, 0, r * .9, r * 1.1, r * .5, '#f0b98a', .5));
  const px = lk[0] * r * .42, py = lk[1] * r * .4; fill(c, ell(px, py, r * .25, r * .4), '#17125c'); fill(c, ell(px + r * .07, py - r * .17, r * .075), '#fff'); c.restore();
}
// s: {lid, lidA, look, brow:[inner drop, outer drop], grin 0..1, open, worry 0..1, bob, tap, warm, cool}
function monster(c, T, s) {
  const { lid, lidA = 0, look = [0, 0], grin = 1, open = 1, worry = 0, bob = 0, crown = 0, tap = T * 6, tapA = 1, lean = 0 } = s, sy = 1 + bob, sx = 1 - bob * .45;
  const armC = '#8d1f9d', armD = '#6a1690';
  const arm = d => { c.save(); c.scale(d, 1); shape(c, blob([[-200, -150], [-286, -146 - bob * 60], [-366, -106 - bob * 40], [-418, -52], [-424, 2, .2], [-300, 4, .3], [-190, -6]]), lg(c, -424, 0, -200, 0, ['#8a1f9e', '#7a1a96']), (c, p) => { softEdge(c, p, 0, -16, '#54128a', .6, 4); edge(c, p, 7, 5, d > 0 ? '#8a5ae8' : '#ff7ab0', .55); dab(c, -330, -110, 90, 40, '#b433b0', .5); }); c.restore(); };
  arm(1); arm(-1);
  c.save(); c.transform(sx, 0, lean, sy, 0, 0);
  const horn = d => { c.save(); c.translate(8, 0); c.scale(d, 1); shape(c, blob([[-172, -276, .4], [-196, -318], [-186, -350], [-158, -378, .1], [-152, -342], [-114, -318, .4], [-120, -262, .3]]), CREAM, (c, p) => { softEdge(c, p, d > 0 ? -10 : 9, -6, '#e0936f', .7, 4); edge(c, p, 4, 3, '#fff6da', .7); }); c.restore(); };
  // little hair tufts and the crown behind the skull line
  at(c, -92, -330, { r: -.06 + .05 * Math.sin(T * 5) + crown * .1 }, c => shape(c, blob([[-24, 14, 0], [-20, -44, .2], [-6, -28, .1], [2, -52, .2], [10, -30, .1], [22, -42, .2], [30, 10, 0]]), '#c0428c', c => dab(c, -10, -40, 20, 30, '#e0689c', .6)));
  at(c, 122, -326, { r: .1 + .05 * Math.sin(T * 5 + 1) - crown * .1 }, c => shape(c, blob([[-30, 12, 0], [-20, -52, .2], [-2, -28, .1], [18, -50, .2], [24, -22, .1], [44, -28, .2], [32, 20, 0]]), '#ff7234', c => dab(c, 30, 0, 40, 40, '#e2482f', .6)));
  horn(1); horn(-1);
  const body = blob([[-306, 6, 0], [-292, -78], [-262, -180], [-204, -280], [-112, -346], [6, -368], [124, -346], [208, -276], [262, -180], [300, -78], [312, 6, 0]]);
  shape(c, body, lg(c, 0, -368, 0, 0, ['#a524a2', '#bd26a8', '#b8249f', '#a91e98']), (c, p) => {
    dab(c, 4, -200, 190, 150, '#d233b4', .55); dab(c, -260, -20, 150, 170, '#7a1a98', .75); dab(c, 270, -20, 150, 170, '#7a1a98', .7); softEdge(c, p, 10, 6, '#7a4ae0', .45, 4); softEdge(c, p, -12, 5, '#ff6f9f', .6, 4);
    // belly
    shape(c, blob([[-196, 20, 0], [-172, -52], [-104, -98], [4, -112], [112, -98], [178, -52], [202, 20, 0]]), lg(c, 0, -110, 0, 6, ['#ee4fae', '#fb6bb0']), c => { dab(c, 0, 6, 180, 60, '#ff93b8', .7); for (const x of [-84, 0, 84]) fill(c, ell(x, 6, 30, 13), alpha('#ffb4c4', .55)); });
    // spots on the forehead side
    for (const [x, y, r] of [[-196, -188, 11], [-216, -146, 8], [212, -172, 11], [234, -126, 8], [196, -214, 6]]) fill(c, ell(x, y, r, r * .8), alpha('#8a1d98', .55));
  });
  // crown: gold front, orange back points
  at(c, -8 + crown * 6, -358 - Math.max(0, crown) * 26, { r: -.05 + crown * .12, s: .97 }, c => { fill(c, 'M-34,-2 L-16,-66 L4,-44 L42,-58 L44,-4 Z', '#e0561f'); shape(c, blob([[-42, 6, .1], [-46, -64, .15], [-24, -40, .1], [0, -86, .15], [17, -44, .1], [36, -66, .15], [38, 0, .1], [-2, 11]]), lg(c, -46, 0, 40, 0, ['#ffe24a', '#ffcb2c', '#fba324']), (c, p) => { fill(c, 'M-46,-12 Q-4,4 44,-18 L44,16 L-46,16 Z', '#f59a22'); edge(c, p, 3, 3, '#fff3a0', .6); }); fill(c, ell(-3, -15, 6.5, 8), '#e8433f'); });
  // face
  const hx = 6 + look[0] * 5, hy = look[1] * 4;
  c.save(); c.translate(hx, hy);
  const wide = worry * 4; eye(c, -80, -232, 58 + wide, lid, lidA, look); eye(c, 80, -232, 58 + wide, lid, -lidA, look);
  const bi = lerp(0, -30, worry), bo = lerp(0, 22, worry), bt = s.browUp || 0; // angry V -> raised, sloping outwards
  const brow = d => stroke(c, curve([[d * 34, -276 + bi - bt], [d * 62, -302 + bi * .55 + bo * .1 - bt], [d * 106, -312 + bo - bt]]), '#3b1476', 27); brow(-1); brow(1);
  if (grin > .02) {
    const m = open, top = [[-196, -208, .15], [-104, -160], [0, -144], [104, -160], [202, -216, .15]], bot = [[190, lerp(-190, -132, m)], [112, lerp(-150, -62, m)], [4, lerp(-134, -40, m)], [-106, lerp(-150, -64, m)], [-182, lerp(-188, -134, m)]], mouth = blob([...top, ...bot]);
    stroke(c, curve([[-208, -222], [-198, -204], [-186, -196]]), '#8a1a90', 9); stroke(c, curve([[214, -230], [204, -210], [192, -202]]), '#8a1a90', 9);
    shape(c, mouth, NAVY, c => {
      dab(c, 10, lerp(-130, -34, m), 96, 40 * m, '#a01e66', .85);
      const tooth = (x, y, w, l, r, col = CREAM) => at(c, x, y, { r }, c => shape(c, rr(-w / 2, l > 0 ? -30 : l, w, Math.abs(l) + 30, w * .46), col, (c, p) => softEdge(c, p, -5, -3 * Math.sign(l), '#e8a87c', .5, 3)));
      tooth(-140, -178, 42, 44, .16); tooth(-62, -152, 54, 66 * Math.min(1, m + .2), .03); tooth(88, -154, 42, 44, -.06, '#f3cfa4'); tooth(152, -182, 40, 48, -.2); tooth(20, lerp(-134, -40, m), 50, -48 * m, .02); tooth(148, lerp(-164, -88, m), 40, -44 * m, -.55);
    });
  }
  if (grin < .98) { const k = 1 - grin, j = Math.sin(T * 17) * 2.2 * k, y0 = -92; at(c, 14, y0, { s: 1, sy: k, sx: .6 + .4 * k }, c => { const p = blob([[-104, 14 + j, .3], [-62, -14], [-6, -34 - j], [44, -26], [92, -2], [116, 16 - j, .3], [80, 21], [36, 10], [-8, -2], [-48, 12], [-78, 20]]); stroke(c, p, '#8a1a90', 12); shape(c, p, NAVY, c => { for (const [x, y, w, h, r] of [[-64, 4, 26, 24, -.35], [-32, -18, 28, 26, -.2], [16, -24, 30, 24, .1], [66, 0, 28, 26, .4], [0, 4, 24, 16, 0], [44, 14, 24, 18, .2]]) at(c, x, y, { r }, c => fill(c, rr(-w / 2, -h / 2, w, h, 9), CREAM)); }); stroke(c, p, NAVY, 5); }); }
  if (s.sweat > 0) { const u = (T * .8) % 1; at(c, 178, -268 + u * 90, { a: s.sweat * (1 - u * u), s: 1.1 }, c => shape(c, 'M0,-26 C12,-8 16,2 12,12 C7,22 -7,22 -12,12 C-16,2 -12,-8 0,-26 Z', '#8fdcff', c => dab(c, -4, 4, 10, 14, '#fff', .8))); }
  c.restore(); c.restore();
  // forearms and hands: fingers hang over the edge and drum
  const hand = d => {
    c.save(); c.scale(d, 1); const lift = bob * 30;
    shape(c, tube([[-404, -34], [-330, -48 - lift], [-236, -42]], 78, 74), lg(c, -420, 0, -200, 0, ['#8a1f9e', '#a3259f']), (c, p) => { softEdge(c, p, 0, -14, '#6a1690', .6, 4); edge(c, p, 3, 6, '#c84ac0', .5); });
    shape(c, tube([[-196, -62], [-160, -50], [-142, -16]], 42, 34), '#9d269f', (c, p) => softEdge(c, p, -5, -6, '#6d178f', .55, 3)); // thumb rests on the ledge
    for (let i = 0; i < 3; i++) { const u = Math.max(0, Math.sin(tap - i * .8 + (d > 0 ? 0 : 1.8))) * tapA, x = -270 + i * 41, len = [16, 25, 17][i]; shape(c, tube([[x + 10, -58], [x, -30 - u * 22], [x - 3 + u * 5, len - u * 44]], 45, 41), '#ad2ca8', (c, p) => { softEdge(c, p, -9, -5, '#74199a', .75, 4); }); }
    shape(c, blob([[-300, -46], [-284, -76], [-238, -92], [-190, -86], [-160, -62], [-168, -42], [-200, -50], [-218, -40], [-240, -50], [-258, -40], [-282, -48]]), '#ad2ca8', c => dab(c, -232, -84, 62, 26, '#d555c2', .75));
    c.restore();
  };
  hand(1); hand(-1);
}
const MS = .312; // monster units -> world units
// the monster sitting on the tower edge, with a soft contact shadow on the stone
function king(c, T, s) { at(c, 953, 190, { s: MS }, c => { dab(c, 0, 20, 440, 34, '#12063f', .5); monster(c, T, s); }); }

// ---------------------------------------------------------------- shot
function draw(c, t, T) {
  const z = 1.3 * (1 + .011 * t), hop = Math.exp(-3 * t);
  sky(c, '1', 1200, 480, 1180); motes(c, T);
  cloud(c, 152 - 9 * t, 586 + 2 * Math.sin(T), 252, '#4c2cb4', '#4025a0'); bigCloud(c, 1382 + 6 * t, 644 + 2 * Math.sin(T * .8), 1, '#ff7f56', '#f58554'); cloud(c, 1420 + 11 * t, 963 + 2 * Math.sin(T * .9 + 2), 337, '#fdae55', '#ee8b50');
  fill(c, ell(1690, 1240 - 3 * t, 330, 172), '#c9466f');
  // laugh: shoulders pump, mouth opens and closes, eyes squeeze shut in the middle
  const amp = kf(T, [[18.75, .25], [19.05, .4], [19.25, 1], [20, 1], [20.35, .45], [20.66, .5]]), ph = Math.sin(T * 21), lid = kf(T, [[18.75, .3], [19.12, .34], [19.24, 1], [19.62, 1], [19.74, .36], [20.05, .3], [20.4, .38], [20.6, .34]]), look = [kf(T, [[18.75, .5], [19.1, .3], [19.7, 0], [20.1, -.05], [20.3, .45]]), .2];
  const sw = kf(T, [[19.72, -.15], [20.02, 1.2, E.sine]]), fade = kf(T, [[20.1, 1], [20.6, .74]]), from = kf(T, [[18.75, .19], [18.9, .09, E.lin], [19.04, 0, E.out]]), rise = 1 - inv(19.1, 19.45, T);
  const hot = s => Math.max(clamp((sw - (1 - s)) / .22) * fade, clamp(1 - (s - from) / .2) * rise * (T < 19.5 ? 1 : 0));
  c.save(); c.translate(657, 235 - 1.6 * t); c.scale(z, z); c.translate(-953, -189);
  tower(c, clamp(sw) * fade + rise * .6);
  ladder(c, 1, hot, from);
  king(c, T, { lid, lidA: .2, look, open: clamp(.78 + .24 * ph * amp + .1 * amp, .3, 1.12), bob: .022 * Math.sin(T * 2.4) + .045 * ph * amp + .03 * hop, crown: .5 * Math.sin(T * 21 - 1.1) * amp, tap: T * 9, tapA: .55, browUp: 6 * amp * (1 + ph), lean: .02 * Math.sin(T * 3.1) });
  if (from > 0 || rise > .5) { const p = on(GEO[1], 1, from), q = clamp(rise * 1.3 - .3); dab(c, p[0], p[1], 78, 78, '#ffc65a', .75 * q); dab(c, p[0], p[1], 26, 26, '#fff7d8', q); sparkle(c, p[0], p[1], 42 * q * (.8 + .2 * Math.sin(T * 40)), '#fffbe8', q, .07); }
  // twinkles: a trail behind the rising tip, then a burst that follows the sweep
  for (let i = 0; i < 26; i++) { const s = L.hash(i) * .95 + .02, side = L.hash(i + 40) * 2 - 1, p = mid(1, s * RUNGS), x = p[0] + side * lerp(16, 58, s) + 10, y = p[1] + (L.hash(i + 80) - .5) * 40; let k = 0; if (i < 11) { const u = (T - (18.68 + .32 * (1 - s))) / (.35 + L.hash(i + 7) * .5); if (u > 0 && u < 1) k = Math.sin(u * PI); } const born = 19.72 + (1 - s) * .27; if (T > born) k = Math.max(k, Math.sin(clamp((T - born) / .3) * PI / 2) * (.62 + .38 * Math.sin(T * (5 + 3 * L.hash(i + 3)) + i * 2))); sparkle(c, x, y, (9 + 17 * L.hash(i + 21)) * (.4 + .6 * k), '#fffaf0', clamp(k * 1.4), .065); }
  tw(c, T, [[1053, 241, 27, .1, 4], [1072, 300, 12, .55, 5], [1086, 232, 13, .3, 5]], '#fff6ea', inv(19, 19.2, T));
  c.restore();
}
module.exports = { draw, finish: { grain: .3, vig: .28, vigCol: '#0a0440' }, sky, cloud, bigCloud, motes, tower, ladder, mid, warp, RUNGS, GEO, king, monster, tw, on };
