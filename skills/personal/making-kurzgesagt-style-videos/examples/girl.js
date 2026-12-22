// The girl: 3/4 head rig (facing right) used in every close shot, plus frontal head for the finale.
// 3/4 head space: ~430 wide face, origin at the middle of the face. Matches the desk close-up scale at s=1.
const L = require('../lib'); const { lerp, clamp, at, fill, stroke, shape, softEdge, edge, dab, blob, curve, ell, rr, tube, lg, rg, alpha, mix, Path2D } = L;
const C = { skin: '#f8a384', skinL: '#ffb795', skinD: '#e0736a', hair: '#0c1460', hairD: '#070b45', hairL: '#1d2f8e', top: '#f0562c', topD: '#b52d3a', topL: '#ff7f3a', white: '#fdeccb', navy: '#0f1458', lip: '#e2574f', pants: '#121a56' };
// mouths in head space, mouth centre near (52,214)
function mouthG(c, name, k = 1) {
  const st = (d, w = 11) => stroke(c, L.P(d), C.lip, w);
  if (name === 'flat') st('M-40,-6 C-14,-10 12,-4 34,6'); else if (name === 'sad') st('M-30,14 C-24,-14 12,-20 34,10', 12); else if (name === 'tongue') { fill(c, ell(24, 22, 15, 17), '#ff7f8c'); stroke(c, L.P('M24,14 L23,24'), '#e25a70', 3); st('M-40,-10 C-14,-12 14,-4 38,10', 12); }
  else if (name === 'smile') st('M-32,-4 C-14,14 16,14 34,-8'); else if (name === 'oh') { shape(c, ell(4, 4, 17, 20), '#8e1f45', c => fill(c, ell(4, 18, 14, 9), '#ff6f7c')); }
  else if (name === 'open') { shape(c, L.P('M-34,-10 C-10,-2 24,-6 42,-22 C46,8 34,40 6,40 C-16,38 -30,14 -34,-10 Z'), '#8e1f45', c => { fill(c, ell(10, 40, 26, 20), '#ff6f7c'); }); }
  else if (name === 'grit') { stroke(c, L.P('M-34,2 C-10,-8 20,-6 38,-2'), C.lip, 12); }
  else if (name === 'small') st('M-18,2 C-6,-5 10,-4 20,4', 10);
}
// o: { look:[x,y], lid 0..1, lidTilt, brow:{l:[dy,rot], r:[dy,rot]}, mouth, tears 0..1, sweat 0..1, tired 0..1, tilt, hairSway, under:{col,a} light from below, wink, squint, big, ear:true, lock, cheek }
function eyeG(c, x, y, rx, ry, o, side) {
  let lid = o.lid || 0; if (o.wink === side) lid = 1;
  if (o.tired) dab(c, x + 4, y + ry * .75, rx * 1.35, ry * .85, '#cf5a5c', .55 * o.tired);
  if (lid > .78) { stroke(c, curve([[x - rx, y + ry * .15], [x, y + ry * (o.happyClosed ? -.15 : .55)], [x + rx, y + ry * .15]]), C.navy, 9); return; }
  const tilt = o.lidTilt === undefined ? .2 : o.lidTilt, ly = y - ry + lid * ry * 1.75; const clipLid = new Path2D(); // everything above the lid line is hidden
  c.save(); if (lid > .02) { c.translate(x, ly); c.rotate(tilt); clipLid.rect(-300, 0, 600, 600); c.clip(clipLid); c.rotate(-tilt); c.translate(-x, -ly); }
  shape(c, ell(x, y, rx, ry, .08), C.white, c => {
    if (o.tears) { c.fillStyle = lg(c, 0, y, 0, y + ry, [alpha('#7fb8e6', .2), alpha('#5fa8e2', .95)]); c.fillRect(x - rx, y + ry * .15, rx * 2, ry); }
    const k = o.big || 1, px = x + o.look[0] * rx * .42, py = y + o.look[1] * ry * .34; fill(c, ell(px, py, rx * .54 * k, ry * .62 * k, .06), C.navy); fill(c, ell(px + rx * .14, py - ry * .24, rx * .17, rx * .18), '#fffaf0'); if (o.shine) fill(c, ell(px - rx * .18, py + ry * .24, rx * .09), '#fffaf0');
    if (o.tears) fill(c, blob([[x - rx, y + ry * .72], [x, y + ry * .55], [x + rx, y + ry * .75], [x, y + ry * 1.2]]), alpha('#a8dcff', .85));
    softEdge(c, ell(x, y, rx, ry, .08), 0, 10, '#caa08c', .45, 4);
  });
  if (o.squint) fill(c, ell(x, y + ry * 1.5, rx * 1.5, ry * (.6 + o.squint * .5)), C.skin);
  c.restore();
  if (lid > .02) at(c, x, ly, { r: tilt }, c => stroke(c, L.P(`M${-rx * .98},0 L${rx * .98},0`), C.navy, 9)); else stroke(c, curve([[x - rx * .97, y - ry * .35], [x - rx * .45, y - ry * .93], [x + rx * .35, y - ry * .98], [x + rx * .95, y - ry * .4]]), C.navy, 9);
}
const brow = (c, x, y, w, o, big) => at(c, x, y + o[0], { r: o[1] }, c => stroke(c, big ? curve([[-w, 4], [0, -6], [w, 4]]) : L.P(`M${-w},0 L${w},0`), C.navy, 27));
// back hair mass, draw before the body; swing is lag in units
function backHair(c, o) {
  const s = o.hairSway || 0;
  shape(c, blob([[-300, -330], [-151, -430], [69, -430], [260, -330], [380, -150], ...near([[389, 34], [440, 104 + s * .4], [492, 178 + s, .4], [420, 250 + s]], o.far || 0), [230, 200], [-100, 220], [-231, 129], [-321, 112 - s * .3], [-400, 40 - s * .5], [-520, -30 - s], [-624, -78 - s, .4], [-606, -156 - s * .8], [-531, -216 - s * .4], [-430, -246]]), C.hair, (c, p) => { softEdge(c, p, 0, -40, C.hairD, .6, 7); softEdge(c, p, 16, 26, C.hairL, .3, 6); o.hairRim && edge(c, p, ...o.hairRim); });
}
// upright bob for standing/sitting poses; same units as the head but drawn unrotated
function bob(c, o) {
  const s = o.hairSway || 0;
  shape(c, blob([[-211, -517], [0, -526], [174, -400], [240, -200], [282, -24], [390, 94 + s * .5], [352, 197 + s, .6], [211, 235 + s], [-117, 205], [-352, 235], [-540, 305 + s], [-775, 320 + s, .7], [-907, 235 + s, .7], [-890, 131 + s], [-752, 24 + s * .4], [-658, -165], [-493, -410]].map(([a, b, k]) => [a * (o.bobW || 1), b, k].filter(v => v !== undefined))), C.hair, (c, p) => { softEdge(c, p, 0, -46, C.hairD, .6, 7); softEdge(c, p, 16, 26, C.hairL, .3, 6); o.bobLight && softEdge(c, p, ...o.bobLight); });
}
const near = (pts, k) => pts.map(p => [lerp(p[0], 318, k), lerp(p[1], 150, k), ...p.slice(2)]); // shortens the far lock of hair
function head34(c, o) {
  o = { look: [0, .1], lid: 0, brow: { l: [0, .2], r: [0, .16] }, mouth: 'flat', ...o };
  const U = o.under;
  // far-side hair behind the cheek
  if (!o.noFar) shape(c, blob([[300, -100], [372, -26], ...near([[389, 34], [440, 104 + (o.hairSway || 0) * .5], [490, 176 + (o.hairSway || 0), .4], [400, 260]], o.far || 0), [230, 210], [240, 100]]), C.hair, (c, p) => { softEdge(c, p, 14, 0, C.hairD, .5, 5); if (o.hairLight) softEdge(c, p, -18, 0, o.hairLight, .75, 6); });
  // face
  const F = blob([[-262, 4], [-241, 94], [-171, 174], [-71, 239], [29, 262], [140, 246], [229, 194], [272, 130], [309, 50], [336, -51], [300, -190], [60, -290], [-200, -220], [-262, -80]]);
  shape(c, F, C.skin, (c, p) => {
    softEdge(c, p, 26, -10, C.skinD, .45, 7); dab(c, -60, -140, 300, 90, C.skinD, .35); dab(c, 120, 60, 200, 170, C.skinL, .5);
    if (o.cheek !== 0) { dab(c, -120, 150, 78, 52, '#ff6b5e', .38 * (o.cheek || 1)); dab(c, 236, 150, 50, 40, '#ff6b5e', .38 * (o.cheek || 1)); }
    if (U) { dab(c, U.x === undefined ? 80 : U.x, U.y === undefined ? 270 : U.y, U.rx || 260, U.ry || 130, U.col, U.a || .8); }
    if (o.rimL) edge(c, p, ...o.rimL);
  });
  // nose
  if (o.nose === 'soft') stroke(c, L.P('M128,96 C152,98 156,120 130,124'), alpha('#e0604f', .85), 9); else stroke(c, L.P('M72,66 C78,98 98,80 108,96 C118,110 108,116 112,126'), '#ee7a62', 20);
  eyeG(c, -34, 6, 82, 74, o, 'l'); eyeG(c, 212, 84, 67, 64, o, 'r');
  at(c, 42, 182, { r: .1, s: o.mouthS || 1.05 }, c => mouthG(c, o.mouth));
  if (o.tearDrop !== undefined && o.tearDrop > 0 && o.tearDrop < 1) at(c, -84, 90 + o.tearDrop * 120, { s: .9 + o.tearDrop * .4 }, c => { shape(c, 'M0,-34 C6,-14 20,-4 20,12 C20,26 10,32 0,32 C-10,32 -20,26 -20,12 C-20,-4 -6,-14 0,-34 Z', '#86c4f2', c => fill(c, ell(-6, 12, 5, 8), '#eefaff')); });
  // fringe: one confident mass with two cut notches
  shape(c, blob([[-191, -121, .1], [-290, -180], [-385, -262, .5], [-271, -386], [-151, -444], [-51, -461], [69, -441], [224, -366], [339, -305], [409, -216], [441, -106], [439, -16, .1], [359, -46, .1], [239, -96, .1], [250, -160], [235, -238, .1], [199, -180], [129, -148], [39, -163], [-63, -201, .1], [-39, -249, .1], [-100, -190]]), C.hair, (c, p) => {
    softEdge(c, p, 0, -22, C.hairD, o.noFar ? .3 : .55, 6); if (!o.noFar) softEdge(c, p, -10, 26, C.hairL, .35, 6); dab(c, 90, -300, 250, 60, C.hairL, .4); if (o.hairLight) softEdge(c, p, -20, 4, o.hairLight, .5, 6); });
  const B = o.brow; brow(c, 36, -103, 33, B.l, o.archBrow); brow(c, 249, -32, 31, B.r, o.archBrow);
  // ear
  shape(c, blob([[-290, -186], [-215, -160], [-190, -92], [-225, -18], [-290, 10], [-355, -20], [-386, -88], [-362, -156]]), C.skin, (c, p) => { softEdge(c, p, 14, -16, C.skinD, .45, 6); dab(c, -290, -90, 50, 60, C.skinL, .5); });
  if (o.sweat) for (const [x, y, s, ph] of [[-110, -118, 1, 0], [-218, 82, .95, .5]]) { const u = (o.sweat * .55 + ph) % 1; at(c, x - u * 4, y + u * 34, { s: s * (1 - Math.pow(u, 6)) }, c => shape(c, 'M8,-40 C10,-14 22,2 18,18 C14,34 -10,34 -18,18 C-24,2 0,-16 8,-40 Z', '#fcd5bd', c => { fill(c, ell(-7, 12, 5, 7), '#fffaf4'); })); }
}
// ---- frontal head (finale). Origin = middle of face, ~150 wide.
function headFront(c, o) {
  o = { look: [0, 0], lid: 0, mouth: 'smile', brow: 0, sway: 0, ...o }; const s = o.sway;
  shape(c, blob([[0, -110], [58, -106], [92, -60], [106, 10], [124, 44 + s], [132, 78 + s, .4], [100, 86 + s], [40, 74], [-50, 74], [-110, 80 - s], [-138, 78 - s, .4], [-134, 40 - s], [-108, 0], [-88, -60], [-54, -104]]), C.hair, (c, p) => { softEdge(c, p, 0, -16, C.hairD, .6, 5); if (o.rim) edge(c, p, ...o.rim); });
  for (const d of [-1, 1]) shape(c, blob([[d * 66, -10], [d * 88, -16], [d * 100, 4], [d * 92, 24], [d * 72, 26]]), C.skin, (c, p) => softEdge(c, p, 0, -6, C.skinD, .4, 3));
  shape(c, blob([[-72, -20], [-70, 20], [-46, 50], [0, 62], [46, 50], [70, 20], [72, -20], [40, -70], [-40, -70]]), C.skin, (c, p) => { softEdge(c, p, 0, -12, C.skinD, .35, 5); dab(c, 0, -44, 90, 26, C.skinD, .45); for (const d of [-1, 1]) dab(c, d * 46, 26, 24, 15, '#ff5f5a', .5 + (o.blush || 0)); });
  for (const d of [-1, 1]) { const x = d * 35, y = 6; if (o.lid > .9 || o.happy || o.wink === d) stroke(c, curve([[x - 19, y + 6], [x, y - 8], [x + 19, y + 6]]), C.navy, 5); else { const ly = y - 17 + (o.lid || 0) * 30; c.save(); c.beginPath(); c.rect(x - 40, ly, 80, 80); c.clip(); fill(c, ell(x, y, 18.5, 17), '#fff3da'); const px = x + o.look[0] * 6.5, py = y + o.look[1] * 5; fill(c, ell(px, py, 10.5, 12.5), C.navy); fill(c, ell(px + 3, py - 5, 3.6), '#fff'); c.restore(); stroke(c, o.lid > .15 ? L.P(`M${x - 19},${ly} L${x + 19},${ly}`) : curve([[x - 20, y - 5], [x - 8, y - 16], [x + 9, y - 16], [x + 20, y - 4]]), C.navy, 5.5); } }
  stroke(c, L.P('M-3,14 C2,11 5,16 1,18'), alpha('#e0604f', .9), 4);
  if (o.mouth === 'open') shape(c, 'M-17,26 C-6,30 8,30 18,26 C18,42 8,48 0,48 C-10,48 -17,40 -17,26 Z', '#8e1f45', c => fill(c, ell(1, 48, 11, 8), '#ff6f7c')); else if (o.mouth === 'line') stroke(c, 'M-10,33 C-3,35 6,35 11,32', C.lip, 4); else stroke(c, 'M-15,29 C-7,37 8,37 16,28', C.lip, 4.2);
  shape(c, blob([[-80, 8, .1], [-92, -40], [-66, -96], [-10, -114], [50, -108], [88, -62], [84, 2, .1], [70, -26, .1], [58, -30, .1], [44, -30, .1], [36, -62], [24, -80, .1], [16, -50], [10, -30, .1], [-56, -30, .1], [-58, -52, .1], [-68, -18]]), C.hair, (c, p) => { softEdge(c, p, 0, -8, C.hairD, .5, 4); softEdge(c, p, -4, 10, C.hairL, .35, 4); if (o.rim) edge(c, p, ...o.rim); });
  for (const d of [-1, 1]) at(c, d * 36, -22 - o.brow, { r: d * (o.browR || 0) }, c => stroke(c, 'M-13,0 L13,0', C.navy, 7.5));
}
module.exports = { C, head34, backHair, bob, headFront };
// ---- shaded parts shared by the close shots
const limb = (c, p, o = {}) => shape(c, p, o.col || C.skin, (c, p) => { softEdge(c, p, ...(o.sh || [10, -10]), o.shCol || C.skinD, o.shA || .5, 6); if (o.dab) dab(c, ...o.dab); if (o.rim) edge(c, p, ...o.rim); });
const cloth = (c, p, o = {}) => shape(c, p, o.col || C.top, (c, p) => { softEdge(c, p, ...(o.sh || [16, -18]), o.shCol || C.topD, o.shA || .6, 7); if (o.dab) dab(c, ...o.dab); if (o.rim) edge(c, p, ...o.rim); });
// small cross-legged girl with a laptop, origin = floor centre. ~ 330 tall. o: { look, lid, mouth, glow, headR, happy }
function sitting(c, t, o) {
  const br = Math.sin(t * 2.3) * 1.5;
  dab(c, 10, 6, 190, 24, '#05042c', .7);
  at(c, 4, -203 + br, { s: .205 }, c => bob(c, { hairSway: Math.sin(t * 2) * 10 + (o.sway || 0), bobW: 1, bobLight: o.glow ? [-34, 6, '#2f7fe0', .5 * o.glow] : null }));
  shape(c, blob([[-128, -34], [-92, -72], [-20, -84], [60, -78], [130, -60], [158, -28], [140, -4], [70, 0], [-30, 2], [-110, 0]]), '#121a5a', (c, p) => { softEdge(c, p, 10, -14, '#090b38', .6, 5); });
  for (const q of [[[30, -80], [96, -78], [152, -50], [150, -22], [96, -10], [10, -14], [-10, -44]], [[-124, -46], [-96, -74], [-40, -72], [16, -48], [84, -26], [82, -4], [10, 0], [-86, -4], [-122, -20]]]) shape(c, blob(q), '#17216a', (c, p) => { softEdge(c, p, 5, -14, '#0a0c3c', .65, 5); edge(c, p, 0, 3, '#3a4aa8', .35); o.glow && softEdge(c, p, -4, 9, '#2f8fe8', .5 * o.glow, 4); });
  shape(c, blob([[62, -30], [96, -30], [112, -14], [104, 0], [60, 0]]), '#e9e2ff', (c, p) => softEdge(c, p, 0, -8, '#8a86c8', .7, 4));
  cloth(c, blob([[-54, -146], [10, -152], [44, -140], [50, -104], [44, -66, .3], [-52, -66, .3], [-58, -110]]), { col: '#f0692c', sh: [10, -10], rim: o.glow ? [-4, 2, '#ffd9a0', .6 * o.glow] : undefined }); limb(c, tube([[6, -186], [-2, -144]], 26, 32), { sh: [0, 30], shA: .85 });
  limb(c, tube([[-66, -112], [-60, -76], [-22, -62]], 26, 20)); cloth(c, blob([[-78, -128], [-52, -150], [-30, -132], [-36, -100], [-70, -96]]), { col: '#f67c30', sh: [7, -8] }); limb(c, tube([[46, -112], [52, -84], [34, -68]], 22, 17)); cloth(c, blob([[26, -140], [50, -142], [66, -118], [56, -98], [32, -104]]), { col: '#f67c30', sh: [6, -7], rim: o.glow ? [-3, 2, '#ffe2b0', .7 * o.glow] : undefined });
  fill(c, L.rpoly([[-24, -56], [92, -46], [84, -32], [-20, -40]], 4), '#1d2f80'); shape(c, L.rpoly([[14, -98], [118, -84], [92, -34], [-10, -46]], 6), mix('#16286e', '#2a63c8', o.glow || 0), (c, p) => { edge(c, p, -3, 3, '#6fc8ff', .3 + .7 * (o.glow || 0)); });
  at(c, 4, -210 + br, { s: .205, r: -.42 + (o.headR || 0) }, c => head34(c, { look: o.look, lid: o.lid, mouth: o.mouth, brow: o.brow || { l: [0, .1], r: [0, .1] }, nose: 'soft', lidTilt: .1, archBrow: true, noFar: true, hairLight: o.glow ? alpha('#3a8fe8', .9 * o.glow) : 0, under: o.glow ? { col: '#bfe6ff', a: .7 * o.glow, x: 200, y: 160, rx: 200, ry: 220 } : 0, happyClosed: true, mouthS: 1.3 }));
}
Object.assign(module.exports, { limb, cloth, sitting });
