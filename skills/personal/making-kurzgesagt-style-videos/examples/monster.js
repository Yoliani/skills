// The monster king: a reusable face rig (eyes, lids, brows, morphing mouth, horns, crown) plus hands and shaded body helper.
// Face space: origin midway between the eyes, eyes ~240 units apart (the size he has in the hoard shot).
const L = require('../lib'); const { lerp, clamp, at, fill, stroke, shape, softEdge, edge, dab, blob, curve, ell, rr, tube, lg, rg, alpha, mix, Path2D } = L;
const C = { body: '#ae1f88', bodyL: '#c92a92', bodyD: '#7d1a6e', deep: '#5c1666', belly: '#fb6f8c', bellyL: '#ff8f97', navy: '#1b1657', lid: '#8a2490', brow: '#3a1a7c', horn: '#ecc9a5', hornL: '#fbe3bf', hornD: '#c79a92', cream: '#fbe0b0', tooth: '#f9deae', toothD: '#d9ac90', gold: '#fdc52d', goldL: '#ffe06a', goldD: '#ee7a22', pink: '#e0368c' };

// Mouths are 7 points along the top lip and 7 along the bottom lip, so any two blend.
const M = {
  grin: { t: [[-308, 45], [-235, 92], [-130, 122], [-5, 132], [120, 122], [228, 84], [304, 28]], b: [[-308, 45], [-268, 150], [-160, 238], [-5, 263], [150, 236], [262, 140], [304, 28]], teeth: 1 },
  big: { t: [[-312, 25], [-235, 80], [-130, 114], [-5, 126], [120, 114], [228, 74], [308, 8]], b: [[-312, 25], [-275, 165], [-165, 285], [-5, 322], [155, 283], [268, 155], [308, 8]], teeth: 1 },
  smirk: { t: [[-285, 62], [-215, 96], [-120, 116], [-5, 122], [115, 110], [215, 76], [285, 34]], b: [[-285, 62], [-240, 128], [-140, 178], [-5, 196], [135, 174], [235, 116], [285, 34]], teeth: .8 },
  talk: { t: [[-212, 143], [-150, 158], [-70, 166], [5, 156], [70, 146], [140, 142], [212, 115]], b: [[-212, 143], [-160, 188], [-85, 208], [-5, 212], [75, 196], [150, 172], [212, 115]], teeth: .52 },
  small: { t: [[-168, 135], [-115, 150], [-55, 156], [0, 152], [55, 154], [115, 146], [168, 128]], b: [[-168, 135], [-122, 172], [-60, 192], [0, 196], [60, 190], [122, 168], [168, 128]], teeth: .5 },
  frown: { t: [[-165, 192], [-112, 152], [-55, 140], [0, 138], [55, 140], [112, 156], [165, 194]], b: [[-165, 196], [-112, 192], [-55, 184], [0, 188], [55, 184], [112, 194], [165, 198]], teeth: .5 },
  worry: { t: [[-160, 182], [-108, 152], [-52, 146], [0, 156], [55, 142], [108, 148], [160, 172]], b: [[-160, 190], [-108, 196], [-52, 184], [0, 200], [55, 184], [108, 196], [160, 180]], teeth: .5 },
  o: { t: [[-34, 172], [-28, 146], [-16, 130], [0, 125], [16, 130], [28, 146], [34, 172]], b: [[-34, 172], [-28, 200], [-16, 217], [0, 222], [16, 217], [28, 200], [34, 172]], teeth: 0 },
};
const mixMouth = (a, b, k) => { a = typeof a === 'string' ? M[a] : a; b = typeof b === 'string' ? M[b] : b; const f = s => a[s].map((p, i) => [lerp(p[0], b[s][i][0], k), lerp(p[1], b[s][i][1], k)]); return { t: f('t'), b: f('b'), teeth: lerp(a.teeth, b.teeth, k) }; };
// keyframed mouth: [[time, name], ...]; each change takes d seconds and overshoots a little
function mouthAt(t, keys, d = .16) { let m = M[keys[0][1]]; for (let i = 1; i < keys.length; i++) { if (t < keys[i][0]) break; m = mixMouth(m, keys[i][1], L.E.back(clamp((t - keys[i][0]) / d))); } return m; }
function lipPath(m) { const p = new Path2D(), T = m.t, B = [...m.b].reverse(); const seg = (q, first) => { first ? p.moveTo(...q[0]) : p.lineTo(...q[0]); for (let i = 0; i < q.length - 1; i++) { const a = q[Math.max(0, i - 1)], b = q[i], c = q[i + 1], d = q[Math.min(q.length - 1, i + 2)]; p.bezierCurveTo(b[0] + (c[0] - a[0]) / 6, b[1] + (c[1] - a[1]) / 6, c[0] - (d[0] - b[0]) / 6, c[1] - (d[1] - b[1]) / 6, c[0], c[1]); } }; seg(T, true); seg(B, false); p.closePath(); return p; }
const along = (q, u) => { const x = clamp(u) * (q.length - 1), i = Math.min(q.length - 2, Math.floor(x)), f = x - i; return [lerp(q[i][0], q[i + 1][0], f), lerp(q[i][1], q[i + 1][1], f), Math.atan2(q[i + 1][1] - q[i][1], q[i + 1][0] - q[i][0])]; };
const TEETH = [[0, .16, 34, 50], [0, .335, 45, 78], [0, .70, 36, 48, 1], [0, .865, 34, 40], [1, .52, 42, 66], [1, .815, 36, 46]]; // [bottom?, position, half width, length, darker]
function mouth(c, m, o = {}) {
  const p = lipPath(m), k = m.teeth;
  if (o.chin) stroke(c, p, o.chin, 34);
  stroke(c, p, C.navy, 9 + k * 9); // rounds the corners
  shape(c, p, C.navy, c => {
    if (k > .02) for (const [bot, u, hw, len, dk] of TEETH) { const [x, y, a] = along(bot ? m.b : m.t, u), q = along(bot ? m.t : m.b, u), gap = Math.hypot(q[0] - x, q[1] - y), w = hw * k, h = Math.min(len * k, gap * (u > .8 ? .4 : .62)); at(c, x, y, { r: a * (bot ? .6 : .25) }, c => { shape(c, rr(-w, bot ? -h : -20, w * 2, h + 20, [Math.min(w * .92, h * .95)]), dk ? C.toothD : C.tooth, c => { if (!dk) dab(c, bot ? w * .7 : w * .8, 0, w * .8, h, C.toothD, .5); }); }); }
  });
}
function eye(c, side, o) {
  const x = side * 120, y = side * -4, R = 89, open = clamp(1 - o.lid, 0, 1), la = side * (o.angry || 0) * -.26 + (o.lidTilt || 0);
  at(c, x, y, { sx: o.eyeS || 1, sy: o.eyeS || 1 }, c => {
    const E = ell(0, 0, R, R * .98);
    if (open < .04) { fill(c, E, o.lidCol || C.lid); stroke(c, curve([[-R * .72, R * .5], [0, R * .82], [R * .72, R * .5]]), C.brow, 9); return; }
    shape(c, E, o.lidCol || C.lid, c => { // the lid colour is the base, so no pale fringe shows around it
      at(c, 0, lerp(-R, R, 1 - open), { r: la }, c => { c.fillStyle = C.cream; c.fillRect(-200, 0, 400, 400); });
      dab(c, 0, R * .9, R * 1.2, R * .6, '#e9b98f', .35);
      const [px, py] = o.look; fill(c, rr(px * 46 - 20, py * 30 - 46 * (o.pup || 1), 40, 92 * (o.pup || 1), 20), C.navy);
      at(c, 0, lerp(-R, R, 1 - open), { r: la }, c => { c.fillStyle = o.lidCol || C.lid; c.fillRect(-200, -300, 400, 300); c.fillStyle = alpha(C.navy, .16); c.fillRect(-200, 0, 400, 9); });
      if (o.low) at(c, 0, R - o.low * 70, { r: side * -.06 }, c => { c.fillStyle = o.skin || C.body; c.beginPath(); c.ellipse(0, 90, 130, 90, 0, 0, Math.PI * 2); c.fill(); });
    });
  });
}
// whole face. o: { look:[-1..1,-1..1], lid 0..1, angry 0..1.3 (negative = worried), low 0..1 lower lids, browY, mouth, chin, horns:bool, crown:{x,y,r,s,lift}, rimCol, skew }
function face(c, o) {
  o = { look: [0, 0], lid: .35, angry: 1, low: 0, browY: 0, mouth: M.grin, ...o };
  o.mouth && mouth(c, o.mouth, o);
  for (const s of [-1, 1]) {
    // purple socket behind the eye gives the heavy-lidded look
    at(c, s * 122, -18 - s * 4, c => fill(c, ell(0, 0, 90, 82), alpha(o.lidCol || C.lid, o.socket === undefined ? .85 : o.socket)));
    eye(c, s, { ...o, lid: Array.isArray(o.lid) ? o.lid[s > 0 ? 1 : 0] : o.lid });
    const a = s * (-.52 * o.angry) , by = -112 - o.browY + Math.max(0, -o.angry) * -14;
    if (!o.noBrow) at(c, s * 92 + s * (1 - Math.abs(o.angry)) * 14, by, { r: a }, c => stroke(c, curve([[-42, s < 0 ? 8 : 13], [0, -9], [42, s < 0 ? 13 : 8]]), C.brow, 42));
  }
  if (o.blush) for (const s of [-1, 1]) dab(c, s * 196, 118, 74, 44, '#ff5f86', .8 * o.blush);
}
function horn(c, side, o = {}) { // base centre at origin, pointing up and slightly outward
  const p = side < 0 ? blob([[-22, 66, .2], [-52, 6], [-46, -44], [-16, -62, .15], [6, -26], [50, 12, .2]]) : blob([[22, 58, .2], [48, 6], [40, -48], [0, -72, .15], [-8, -34], [-46, 12, .2]]);
  shape(c, p, C.horn, (c, p) => { softEdge(c, p, side < 0 ? -14 : 14, 8, C.hornL, .9, 5); softEdge(c, p, 0, -26, C.hornD, .6, 6); if (o.rim) edge(c, p, side < 0 ? 5 : -5, 5, o.rim, .8); });
}
function crown(c, o = {}) { // base centre at origin
  fill(c, L.poly([[-66, -4], [-104, -76], [-72, -62], [-34, -108], [-20, 0]]), C.goldD); fill(c, L.poly([[-40, -60], [-32, -112], [6, -76]]), '#d9651f');
  shape(c, L.rpoly([[-40, 8], [-76, -92], [-28, -58], [14, -134], [48, -34]], 4), C.gold, (c, p) => { softEdge(c, p, 16, 0, '#f79a22', .5, 5); c.fillStyle = alpha(C.goldL, .75); c.beginPath(); c.moveTo(-10, -140); c.lineTo(60, -140); c.lineTo(80, 20); c.lineTo(22, 20); c.closePath(); c.fill(); if (o.rim) edge(c, p, -5, 4, o.rim, .8); });
}
// body fill with the standard airbrushed magenta lighting
function skin(c, p, o = {}) { shape(c, p, o.col || C.body, (c, p) => { softEdge(c, p, ...(o.sh || [-26, -20]), o.shCol || C.bodyD, o.shA === undefined ? .75 : o.shA, 8); if (o.hl) softEdge(c, p, ...o.hl, o.hlCol || C.pink, o.hlA || .5, 6); if (o.rim) { softEdge(c, p, o.rim[0] * 2.6, o.rim[1] * 2.6, o.rimCol || '#ff7a4a', .55, 4); edge(c, p, ...o.rim, o.rimCol2 || '#ffb060', .95); } o.inner && o.inner(c, p); }); }
module.exports = { C, M, mixMouth, mouthAt, mouth, face, horn, crown, skin };
