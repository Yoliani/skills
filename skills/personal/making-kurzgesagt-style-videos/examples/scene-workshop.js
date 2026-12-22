// 57.25-62.6  "When an idea is too big to make alone, everybody takes help."
// One painter in front of a giant empty canvas; at "everybody" (60.82) the crew drops in and the painting explodes into colour.
// World coordinates = the reference frame at 62.3 s. The camera pushes in from .967 to 1.003, so static layers carry a margin.
const L = require('../lib'), rig = require('../people'), { walk } = rig;
const { E, kf, clamp, lerp, inv, wob, blob, curve, poly, ell, rr, rpoly, tube, at, fill, stroke, line, lg, rg, dab, glow, shape, edge, softEdge, mix, alpha, light, dark, cached, clipTo, rng, PI, TAU, Path2D } = L;

const WIDE = 1.17; // the rig is slim next to the reference crew, so everybody is drawn a little broader
const person = (c, x, y, o) => at(c, x, y, { sx: WIDE, sy: 1.03 }, c => rig.person(c, 0, 0, o));
const GO = 3.58; // 60.83: help arrives
const M = 60, D = 1.2; // layer margin and density
const layer = (c, key, x, y, w, h, fn, d = D) => c.drawImage(cached('ws:' + key, Math.ceil(w * d), Math.ceil(h * d), g => { g.scale(d, d); g.translate(-x, -y); fn(g); }), x, y, w, h);

// ---------------------------------------------------------------- wood
const WOOD = '#84392f', WOODD = '#4e1f42', WOODL = '#d86a38';
// a squared timber from a to b, w wide; lit = strength of the warm light on its upper/left face
function beam(c, a, b, w0, col = WOOD, lit = .7, seed = 1) {
  const w = w0 * 1.22;
  const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy); at(c, a[0], a[1], { r: Math.atan2(dy, dx) }, c => {
    const flip = Math.cos(Math.atan2(dy, dx)) < -.01 || (Math.abs(dx) < Math.abs(dy) && dy < 0) ? -1 : 1, p = rr(0, -w / 2, l, w, 2.5);
    shape(c, p, lg(c, 0, 0, l, 0, [col, mix(col, WOODD, .3)]), c => {
      const r = rng(seed * 7 + Math.round(l)); for (let i = 0; i < l / 26; i++) { const x = r() * l; dab(c, x, (r() - .5) * w, 18 + r() * 34, 2 + r() * 2.5, i % 2 ? WOODD : '#ffb070', .22); }
      const v = Math.abs(dy) > Math.abs(dx); c.fillStyle = alpha(WOODL, lit); if (v) { const s = dy > 0 ? 1 : -1; c.fillRect(0, s > 0 ? w * .24 : -w / 2, l, w * .26); c.fillStyle = alpha(WOODD, .45); c.fillRect(0, s > 0 ? -w / 2 : w * .22, l, w * .28); } else { c.fillRect(0, -w / 2, l, w * .24); c.fillStyle = alpha(WOODD, .5); c.fillRect(0, w * .18, l, w * .32); }
    });
  });
}
function plank(c, x0, y0, x1, y1, th, col = '#93402f', lit = .8) { // platform seen from slightly below its top edge
  shape(c, poly([[x0, y0], [x1, y1], [x1, y1 + th], [x0, y0 + th]]), lg(c, 0, y0, 0, y0 + th, [col, mix(col, WOODD, .55)]), c => { c.fillStyle = alpha(WOODL, lit); c.fill(poly([[x0, y0], [x1, y1], [x1, y1 + th * .28], [x0, y0 + th * .28]])); const r = rng(Math.round(x0 + x1)); for (let i = 0; i < (x1 - x0) / 60; i++) { const x = lerp(x0, x1, r()); dab(c, x, lerp(y0, y1, inv(x0, x1, x)) + th * r(), 40, 2.5, r() > .5 ? '#ffb070' : WOODD, .3); } });
}
const bolt = (c, x, y, r = 3.2) => { fill(c, ell(x, y, r), '#4b1f42'); fill(c, ell(x - r * .3, y - r * .3, r * .4), '#f0a060'); };

// ---------------------------------------------------------------- cans
function can(c, x, y, w, h, body, drip, o = {}) { // x,y = left/top
  const ry = w * .1, p = new Path2D(); p.moveTo(x, y + ry); p.lineTo(x + w * .015, y + h - ry); p.ellipse(x + w / 2, y + h - ry, w * .485, ry, 0, PI, 0, true); p.lineTo(x + w, y + ry); p.closePath(); const sh = o.sh || mix(body, '#5a2a78', .55);
  if (!o.noShadow) dab(c, x + w * .55, y + h - ry * .4, w * .78, ry * 1.7, '#260c44', .6);
  if (o.handle) stroke(c, curve([[x + 3, y + h * .2], [x + w * .1, y - h * .28], [x + w * .5, y - h * .46], [x + w * .9, y - h * .28], [x + w - 3, y + h * .2]]), o.handle, Math.max(2.4, w * .045));
  shape(c, p, body, (c, p) => {
    softEdge(c, p, -w * .3, 0, sh, .7, 7); softEdge(c, p, w * .07, 0, light(body, .5), .5, 4);
    if (o.label) { c.fillStyle = alpha(o.label, .9); c.fillRect(x - 2, y + h * .46, w + 4, h * .3); c.fillStyle = alpha('#fff', .22); c.fillRect(x - 2, y + h * .46, w * .35, h * .3); }
    if (drip) { const r = rng(Math.round(x + w)), n = 5, q = new Path2D(); q.moveTo(x - 4, y); let px = x - 4; for (let i = 0; i < n; i++) { const ww = (w + 8) / n, d = h * (.16 + r() * .36), nx = px + ww; q.lineTo(px, y + h * .16); q.bezierCurveTo(px + ww * .12, y + h * .16, px + ww * .08, y + d + h * .1, px + ww * .42, y + d + h * .1); q.bezierCurveTo(px + ww * .78, y + d + h * .1, px + ww * .72, y + h * .2, nx, y + h * .16); px = nx; } q.lineTo(x + w + 4, y); q.closePath(); fill(c, q, drip); c.save(); c.clip(q); dab(c, x + w * .22, y + h * .2, w * .16, h * .2, '#fff', .4); dab(c, x + w, y + h * .2, w * .4, h * .4, sh, .5); c.restore(); }
  });
  // lid ring and opening
  fill(c, ell(x + w / 2, y + ry * 1.05, w * .53, ry * 1.25), mix(body, '#4a2070', .28)); fill(c, ell(x + w / 2, y + ry * .75, w * .53, ry * 1.2), light(body, .35)); shape(c, ell(x + w / 2, y + ry * .8, w * .45, ry * .92), o.paint || drip || mix(body, '#4a2070', .3), c => { dab(c, x + w * .36, y + ry * .55, w * .2, ry * .5, '#fff', .5); });
}

// ---------------------------------------------------------------- the hall
function windowArch(c, x0, x1, yt, yb0, yb1, seed) {
  const w = x1 - x0, cx = (x0 + x1) / 2, r = w / 2, spring = yt + r * 1.02, p = new Path2D(); p.moveTo(x0, yb0); p.lineTo(x0, spring); p.bezierCurveTo(x0, spring - r * .56, cx - r * .56, yt, cx, yt); p.bezierCurveTo(cx + r * .56, yt, x1, spring - r * .5, x1, spring + 14); p.lineTo(x1, yb1); p.closePath();
  stroke(c, p, '#170d3e', 18); stroke(c, p, '#3a2378', 7);
  shape(c, p, lg(c, 0, yt, 0, yb1, ['#33229e', '#4229b0', '#4b34b6', '#3b3aa6']), (c, p) => {
    dab(c, cx - w * .2, yt + r * .7, w * .5, w * .4, '#6a52e0', .4); const q = rng(seed); for (let i = 0; i < 16; i++) fill(c, ell(x0 + q() * w, yt + q() * (yb0 - yt) * .7, .8 + q() * 1.4), alpha('#cfc4ff', .35 + q() * .5));
    // city beyond the glass
    let x = x0 - 10; while (x < x1) { const bw = w * (.12 + q() * .16), bh = w * (.12 + q() * .42) + inv(x0, x1, x) * 30, by = lerp(yb0, yb1, inv(x0, x1, x)); fill(c, rr(x, by - bh, bw, bh + 60, 3), q() > .5 ? '#2a3a94' : '#263084'); for (let k = 0; k < 4; k++) if (q() > .45) fill(c, rr(x + 4 + q() * (bw - 12), by - bh + 8 + q() * (bh - 16), 4, 5, 1), alpha('#ffc27a', .75)); x += bw + 2; }
    dab(c, cx, yb1, w * .8, w * .4, '#5a48d8', .3); softEdge(c, p, 10, 12, '#150c40', .5, 5);
    // moonlight sheen across the panes
    c.fillStyle = 'rgba(170,160,255,.13)'; c.fill(poly([[x0, yb0 - w * .5], [x1, yt + w * .1], [x1, yt + w * .45], [x0, yb0 - w * .1]]));
  });
  const m = '#1a1048', sl = (yb1 - yb0) / w, bar = (y, k) => { line(c, [[x0, y], [x1, y + sl * w * k]], m, 9, 'butt'); line(c, [[x0, y - 3.5], [x1, y - 3.5 + sl * w * k]], alpha('#6a52d0', .55), 2, 'butt'); };
  clipTo(c, p, c => { line(c, [[cx, spring - r * .35], [cx, yb1 + 20]], m, 9, 'butt'); line(c, [[cx + 4, spring - r * .35], [cx + 4, yb1 + 20]], alpha('#6a52d0', .5), 2, 'butt'); line(c, [[x0 + w * .27, spring], [x0 + w * .27, yb1]], m, 5, 'butt'); line(c, [[x1 - w * .23, spring], [x1 - w * .23, yb1]], m, 5, 'butt'); bar(spring + 4, .35); bar(lerp(spring, yb0, .56), .8); const q2 = new Path2D(); q2.ellipse(cx, spring + 4, r * .5, r * .56, 0, PI, TAU); stroke(c, q2, m, 7); for (const a of [-.3, -.7]) line(c, [[cx + Math.cos(a * PI) * r * .5, spring + Math.sin(a * PI) * r * .56], [cx + Math.cos(a * PI) * r * 1.2, spring + Math.sin(a * PI) * r * 1.2]], m, 7); });
  // sill
  shape(c, poly([[x0 - 16, yb0 + 4], [x1 + 16, yb1 + 8], [x1 + 16, yb1 + 26], [x0 - 16, yb0 + 22]]), '#3b2478', c => { c.fillStyle = alpha('#7a5cd0', .5); c.fill(poly([[x0 - 16, yb0 + 4], [x1 + 16, yb1 + 8], [x1 + 16, yb1 + 12], [x0 - 16, yb0 + 8]])); });
}
const hall = c => layer(c, 'hall', -M, -M, 1920 + 2 * M, 1080 + 2 * M, c => {
  c.fillStyle = lg(c, 0, -M, 0, 960, ['#1c1149', '#24155a', '#2a1a60', '#321a62']); c.fillRect(-M, -M, 2100, 1300);
  dab(c, 760, 420, 720, 620, '#4a2a86', .55); dab(c, 1800, 420, 420, 560, '#3f2274', .5); dab(c, 60, 760, 420, 420, '#160c3c', .55);
  // masonry: faint courses, columns and a high arcade
  const r = rng(4); for (let j = 0; j < 26; j++) for (let i = 0; i < 12; i++) if (r() > .62) { const x = -40 + i * 170 + (j % 2) * 80, y = 10 + j * 36; shape(c, rr(x, y, 70 + r() * 80, 27, 7), alpha(r() > .5 ? '#4a2f8c' : '#130a38', .16)); }
  for (const [x, w] of [[655, 165], [1105, 150], [1500, 140]]) { shape(c, rr(x, -80, w, 700, 0), '#2f1c66', c => { dab(c, x, 200, 60, 600, '#150b3c', .7); dab(c, x + w, 200, 40, 500, '#6040a8', .35); }); shape(c, rr(x - 20, 62, w + 40, 26, 6), '#3d2580', c => { c.fillStyle = alpha('#7a5cc8', .4); c.fillRect(x - 20, 62, w + 40, 5); }); }
  for (const x of [830, 960, 1270, 1385]) { shape(c, 'M' + x + ',44 V-4 C' + x + ',-70 ' + (x + 100) + ',-70 ' + (x + 100) + ',-4 V44 Z', '#281c80', c => { dab(c, x + 40, 20, 80, 40, '#4a38b8', .4); line(c, [[x + 50, -70], [x + 50, 50]], '#1a1048', 6); }); }
  // ceiling beams and round vent
  beam(c, [-60, 34], [660, -16], 26, '#2a1552', .08); beam(c, [250, -60], [660, 112], 16, '#28144e', .06);
  shape(c, ell(293, 87, 52), '#2b1a66', (c, p) => { softEdge(c, p, 12, 10, '#150b3c', .7, 5); dab(c, 310, 104, 40, 40, '#4a34a0', .4); });
  windowArch(c, 34, 243, 120, 414, 456, 3); windowArch(c, 301, 418, 240, 470, 487, 8);
  shape(c, poly([[-M, 470], [280, 512], [280, 530], [-M, 492]]), '#2f1c66', c => { c.fillStyle = alpha('#6a4cc0', .4); c.fill(poly([[-M, 470], [280, 512], [280, 516], [-M, 474]])); });
  // shelves full of tins
  shape(c, rr(-M, 560, 208, 360, 4), '#1f1148'); const cols = ['#4a2f9a', '#6a3a90', '#8a4a88', '#3a3a9c', '#7a3a74', '#55409a'];
  for (const y of [632, 702, 772, 846]) { let x = -M + 6; while (x < 132) { const w = 17 + r() * 22, h = 20 + r() * 34; if (r() > .14) can(c, x, y - h, w, h, cols[Math.floor(r() * 6)], r() > .5 ? cols[Math.floor(r() * 6)] : null, { noShadow: true }); x += w + 4 + r() * 5; } shape(c, rr(-M, y, 212, 10, 2), '#4b2a6e', c => { c.fillStyle = alpha('#b06a90', .5); c.fillRect(-M, y, 212, 2.6); }); }
  line(c, [[146, 556], [146, 916]], '#3b2160', 9); dab(c, 30, 740, 190, 240, '#1a0f46', .4);
  // stacked frames and rolls leaning in the dark on the right
  shape(c, poly([[1790, 640], [1990, 620], [1990, 950], [1810, 950]]), '#3a2076', c => { dab(c, 1980, 700, 160, 260, '#1a0f46', .7); }); stroke(c, poly([[1800, 652], [1990, 632], [1990, 945], [1818, 945]]), '#5a2f7a', 7); shape(c, rr(1770, 742, 74, 46, 5), '#4a2c8c');
  // floor: violet boards with a warm pool under the canvas
  c.fillStyle = lg(c, 0, 900, 0, 1140, ['#5a2560', '#7a3272', '#6a3078', '#56296f']); c.fillRect(-M, 902, 2100, 260); dab(c, 0, 900, 700, 60, '#2a1454', .8); dab(c, 1900, 900, 300, 60, '#2a1454', .7);
  for (let i = -8; i < 9; i++) line(c, [[1080 + i * 120, 902], [1080 + i * 330, 1150]], alpha('#35155a', .28), 3);
  shape(c, blob([[700, 985], [860, 966], [1160, 960], [1440, 968], [1520, 990], [1390, 1006], [1240, 1016], [1180, 1036], [1010, 1052], [820, 1058], [700, 1050], [760, 1030], [640, 1018]]), alpha('#e85c40', .85), c => { dab(c, 1080, 985, 420, 40, '#ffa050', .7); });
  dab(c, 1080, 1000, 700, 100, '#f2643e', .7); dab(c, 1080, 975, 420, 34, '#ffb060', .5); const q = rng(12); for (let i = 0; i < 46; i++) dab(c, 200 + q() * 1600, 950 + q() * 140, 60 + q() * 140, 3 + q() * 5, i % 3 ? '#ff8a50' : '#4a2070', .16);
});
// lamps swing a little, with a flickering cone
function lamp(c, t, x, y, s, sd) {
  const a = Math.sin(t * 1.3 + sd) * .022, f = 1 + .05 * wob(t * 6, sd), my = y; // y = mouth
  at(c, x, -80, { r: a }, c => { c.translate(0, 80); line(c, [[0, -90], [0, my - 62 * s]], '#3e2468', 5 * s); shape(c, rr(-13 * s, my - 70 * s, 26 * s, 26 * s, 6 * s), '#5d356e', (c, p) => edge(c, p, -3, 0, '#a86a7a', .6));
    dab(c, 0, my + 34 * s, 200 * s, 170 * s, '#a8663e', .5 * f); dab(c, 0, my + 26 * s, 110 * s, 90 * s, '#f0a050', .42 * f);
    shape(c, blob([[-56 * s, my, 0], [-46 * s, my - 24 * s], [-20 * s, my - 48 * s], [20 * s, my - 48 * s], [46 * s, my - 24 * s], [56 * s, my, 0]]), '#6a3d72', (c, p) => { softEdge(c, p, -16 * s, 0, '#3a1f5c', .7, 5); softEdge(c, p, 6 * s, 4 * s, '#c07a80', .6, 4); });
    shape(c, ell(0, my, 56 * s, 13.5 * s), '#ffd392', c => { dab(c, 0, my, 34 * s, 10 * s, '#fff6d8', .95); }); fill(c, ell(0, my + 3 * s, 15 * s, 12 * s), '#fff3cc'); });
}

// ---------------------------------------------------------------- the canvas
const IN = [[681, 190], [1747, 19], [1700, 892], [622, 873]]; // painted surface
const inner = poly(IN);
const PL = [1202, 444, 255], RA = -.452; // planet, ring tilt
const ring = (a, b, s = 0) => ell(1170, 412, a, b, RA + s);
const MOONS = [[848, 291, 33], [1588, 139, 44], [1603, 329, 25], [1434, 682, 33]];
const easel = c => layer(c, 'easel', 560, -M, 1290, 1080, c => {
  // props and shadow behind the canvas, then the skirting under it
  beam(c, [1772, 40], [1840, 900], 26, '#5a2a58', .2); dab(c, 1780, 480, 60, 520, '#1a0c40', .5);
  shape(c, poly([[640, 900], [1700, 918], [1690, 946], [650, 930]]), '#6d2a4a'); for (const [x, w] of [[770, 60], [980, 40], [1200, 40], [1420, 46], [1620, 40]]) shape(c, rr(x, 922, w, 46, 3), '#7e3446', c => { c.fillStyle = alpha('#d86a48', .4); c.fillRect(x, 922, 10, 50); });
  shape(c, inner, lg(c, 700, 60, 1500, 900, ['#4b2784', '#43227a', '#3a1d70', '#351a68']), (c, p) => {
    dab(c, 1000, 260, 620, 380, '#5a3098', .4); dab(c, 1300, 1000, 800, 300, '#2c155c', .6); dab(c, 800, 560, 300, 240, '#5c2f86', .4); L.brushy(c, 640, 20, 1100, 860, '#6a3cae', 34, .06, 3);
    softEdge(c, p, 0, 14, '#1f0f4c', .5, 5); softEdge(c, p, 12, 0, '#1f0f4c', .4, 4);
    // pencil sketch, two passes so it reads as drawn by hand
    const S = '#a98cd8'; for (const [k, a, dx] of [[1, .62, 0], [1.008, .34, 1.4]]) { c.save(); c.translate(dx, -dx * .6); stroke(c, ell(PL[0], PL[1], PL[2] * k, PL[2] / k * 1.004), alpha(S, a), 2.2); stroke(c, ring(409 * k, 91), alpha(S, a), 2.1); stroke(c, ring(338, 50 * k), alpha(S, a * .85), 1.8); MOONS.forEach(([x, y, r]) => stroke(c, ell(x, y, r * k, r / k), alpha(S, a), 2)); c.restore(); }
  });
  // timber frame, each side with a lit face, a shaded inner lip and a rim
  const rail = (o0, o1, i1, i0, col, lip, hi) => { shape(c, poly([o0, o1, i1, i0]), col, c => { const m = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; c.fillStyle = lip; c.fill(poly([m(o0, i0, .74), m(o1, i1, .74), i1, i0])); c.fillStyle = hi; c.fill(poly([o0, o1, m(o1, i1, .16), m(o0, i0, .16)])); const r = rng(Math.round(o0[0] + i1[1])); for (let i = 0; i < 16; i++) { const k = r(), a = m(o0, o1, k), b = m(i0, i1, k), z = m(a, b, r()); dab(c, z[0], z[1], 70, 3, r() > .5 ? '#ffc890' : '#c04a3c', .22, Math.atan2(o1[1] - o0[1], o1[0] - o0[0])); } }); };
  rail([600, 902], [660, 172], [681, 190], [622, 873], '#e5753f', '#a84440', '#ffa868');
  rail([1788, -10], [1738, 918], [1700, 892], [1747, 19], '#e07040', '#f79a5c', '#9c3f48');
  rail([660, 172], [1788, -10], [1747, 19], [681, 190], '#f88e4a', '#b84e44', '#ffbe80');
  rail([600, 902], [1738, 922], [1700, 892], [622, 873], '#f78a48', '#ffb572', '#b04a44'); shape(c, poly([[600, 902], [1738, 922], [1738, 932], [600, 912]]), '#7e2f42');
  for (const [x, y] of [[671, 181], [1764, 6], [1716, 905], [612, 888]]) bolt(c, x, y, 3.6);
  dab(c, 660, 540, 120, 90, '#ff8a4a', .0);
});

// one bank of cumulus: discs merged into one scalloped form, then cut again further in for each darker or warmer tone, so the
// contour repeats inside the cloud like brushed cel shading. (lx,ly) points to the light.
function bank(c, discs, tones, lx, ly, step = 11, seed = 1) {
  const cv = L.createCanvas(1290, 1080), g = cv.getContext('2d'), r = rng(seed); g.translate(-560, M);
  const union = (dx, dy, k, wb) => { const p = new Path2D(); for (const [x, y, z] of discs) { const q = Math.max(4, z * k + (r() - .5) * wb); p.moveTo(x + dx + q, y + dy); p.arc(x + dx, y + dy, q, 0, TAU); } return p; };
  fill(g, union(0, 0, 1, 0), tones[0]); g.globalCompositeOperation = 'source-atop';
  tones.slice(1).forEach((col, i) => { const d = step * (i + 1) * (1 + i * .55); fill(g, union(-lx * d, -ly * d, 1 - i * .04, 7 + i * 5), col); });
  // airbrush: warm bloom on the lit shoulders, dusk in the folds, dry-brush streaks
  for (const [x, y, z] of discs) if (r() > .5) { dab(g, x + lx * z * .5, y + ly * z * .5, z * .9, z * .7, tones[0], .28); dab(g, x - lx * z * 1.4, y - ly * z * 1.2, z * 1.1, z * .8, tones[tones.length - 1], .25); }
  for (let i = 0; i < 40; i++) { const [x, y, z] = discs[Math.floor(r() * discs.length)]; dab(g, x + (r() - .5) * z * 2, y + (r() - .5) * z * 2, z * (1 + r() * 1.4), 4 + r() * 8, r() > .5 ? light(tones[0], .3) : tones[tones.length - 1], .16, -.4 * lx + (r() - .5) * .6); }
  c.drawImage(cv, 560, -M);
}
// discs scattered along an edge path; bulk discs fill the body towards (bx,by)
function lumps(path, r0, r1, seed, fillTo, n = 3) { const r = rng(seed), o = []; for (let i = 0; i < path.length - 1; i++) { const a = path[i], b = path[i + 1]; for (let k = 0; k < n; k++) { const u = (k + r() * .7) / n; o.push([lerp(a[0], b[0], u) + (r() - .5) * 12, lerp(a[1], b[1], u) + (r() - .5) * 12, r0 + r() * (r1 - r0)]); if (fillTo) for (let j = 1; j < 5; j++) o.push([lerp(lerp(a[0], b[0], u), fillTo[0], j * .2), lerp(lerp(a[1], b[1], u), fillTo[1], j * .2), r1 * (1.1 + j * .32)]); } } return o; }
const PX = 560, PY = -M, PW = 1290, PH = 1080;
const painting = () => cached('ws:painting', PW * D, PH * D, c => {
  c.scale(D, D); c.translate(-PX, -PY); c.save(); c.clip(inner);
  // deep violet space with magenta gas
  c.fillStyle = lg(c, 700, 100, 1500, 900, ['#5b2f94', '#6a2f82', '#7a3486', '#5a2c80']); c.fillRect(560, -60, 1300, 1080);
  for (const [x, y, rx, ry, col, a, ro] of [[960, 250, 330, 150, '#a8407c', .7, -.4], [1420, 90, 360, 120, '#3b2180', .8, -.2], [1650, 60, 260, 150, '#38207c', .85, 0], [740, 230, 180, 150, '#4a2f9c', .8, 0], [1060, 790, 420, 150, '#a0407e', .75, -.1], [1250, 800, 300, 120, '#6b3aa8', .7, 0], [1480, 420, 170, 260, '#8a3a86', .7, .3], [1130, 120, 300, 60, '#8a3a90', .55, -.18], [900, 420, 160, 200, '#7a3490', .6, 0]]) dab(c, x, y, rx, ry, col, a, ro);
  const q = rng(21); for (let i = 0; i < 60; i++) dab(c, 640 + q() * 1100, 20 + q() * 860, 50 + q() * 130, 9 + q() * 20, ['#c0508c', '#4a2ca0', '#8a48c0', '#e0607a'][Math.floor(q() * 4)], .16, -.42 + (q() - .5) * .3);
  // clouds, far to near: plum, rose, coral, orange, peach
  bank(c, lumps([[680, 320], [770, 372], [860, 420], [905, 505], [968, 640], [1004, 720], [935, 800], [905, 900]], 30, 56, 5, [640, 760], 2), ['#a8427e', '#983a7c', '#86347e'], .72, -.7, 16, 2);
  bank(c, lumps([[1760, 30], [1660, 95], [1570, 180], [1490, 290], [1476, 400], [1392, 470], [1462, 620], [1432, 760], [1300, 850], [1230, 915]], 30, 58, 9, [1730, 700], 2), ['#b0447c', '#9c3a7c', '#86347e'], -.72, -.7, 16, 3);
  bank(c, lumps([[660, 400], [715, 408], [745, 455], [810, 495], [832, 560], [890, 612], [940, 662], [915, 735], [850, 790], [838, 880]], 22, 44, 14, [640, 780], 3), ['#f0647a', '#e24e6c', '#cf4470'], .75, -.65, 12, 4);
  bank(c, lumps([[1755, 90], [1698, 122], [1655, 192], [1610, 245], [1552, 300], [1556, 392], [1498, 440], [1448, 512], [1452, 560], [1535, 542], [1555, 610], [1560, 700], [1510, 762], [1450, 835], [1380, 880], [1330, 915]], 22, 44, 17, [1740, 740], 3), ['#ee5e78', '#dc4a6e', '#c64072'], -.75, -.65, 12, 5);
  bank(c, lumps([[650, 470], [705, 480], [750, 535], [800, 566], [845, 622], [868, 672], [830, 742], [790, 800], [775, 900]], 20, 42, 23, [630, 800], 3), ['#ff8f56', '#fb7446', '#f2603f'], .75, -.65, 12, 6);
  bank(c, lumps([[1755, 200], [1705, 262], [1662, 330], [1640, 420], [1590, 478], [1560, 520], [1606, 600], [1612, 700], [1560, 790], [1500, 850], [1450, 910]], 20, 42, 29, [1745, 760], 3), ['#ff8850', '#f86c46', '#ec5644'], -.75, -.65, 12, 7);
  bank(c, lumps([[640, 590], [690, 580], [740, 630], [768, 700], [735, 780], [720, 890]], 18, 40, 33, [622, 800], 3), ['#ffc078', '#ffa658', '#fb8c48'], .7, -.7, 11, 8);
  bank(c, lumps([[1750, 400], [1702, 470], [1690, 560], [1680, 660], [1640, 760], [1590, 830], [1560, 910]], 18, 40, 37, [1735, 800], 3), ['#ffb870', '#ff9c52', '#f58446'], -.7, -.7, 11, 9);
  c.save(); c.globalCompositeOperation = 'lighter'; dab(c, 690, 740, 200, 220, '#ff7a30', .12); dab(c, 1690, 720, 180, 230, '#ff7a30', .1); dab(c, PL[0], PL[1], 420, 420, '#ff6a30', .42); c.restore();
  // stars
  const s = rng(8); for (let i = 0; i < 150; i++) { const x = 650 + s() * 1080, y = 30 + s() * 850, r = .8 + s() * 2; fill(c, ell(x, y, r), alpha(s() > .4 ? '#ffe6c8' : '#ffb0c0', .35 + s() * .6)); } for (const [x, y, r] of [[760, 250, 12], [1010, 170, 9], [1300, 110, 13], [1500, 330, 9], [1000, 790, 12], [1290, 780, 9], [1660, 90, 10], [900, 390, 9], [1130, 830, 8]]) L.sparkle(c, x, y, r, '#ffe9cf', .9);
  // small moons
  const moon = (x, y, r, a, b, sh) => { dab(c, x, y, r * 1.9, r * 1.9, a, .3); shape(c, ell(x, y, r), lg(c, x - r, y - r, x + r, y + r, [a, b]), (c, p) => { softEdge(c, p, -r * .42, -r * .34, sh, .75, 7); c.fillStyle = alpha('#fff', .13); c.fill(poly([[x - r, y - r], [x + r * .6, y - r], [x - r * .3, y + r], [x - r, y + r]])); const m = rng(Math.round(x)); for (let i = 0; i < 6; i++) { const u = x + (m() - .5) * r * 1.5, v = y + (m() - .5) * r * 1.5, z = r * (.09 + m() * .13); fill(c, ell(u, v, z, z * .8), alpha(sh, .42)); fill(c, ell(u + z * .25, v + z * .3, z * .8, z * .6), alpha(a, .4)); } edge(c, p, 2.2, 2.2, '#fff0c8', .75); }); };
  moon(...MOONS[0], '#ffb45a', '#f7823e', '#d64a4e'); moon(...MOONS[1], '#8f7af4', '#6a46c6', '#4b2596'); moon(...MOONS[2], '#ffbc62', '#f48a3e', '#d84c50'); moon(...MOONS[3], '#ffb050', '#f57a3e', '#cc4056'); moon(1399, 170, 15, '#ffc068', '#f58c40', '#d2504e'); moon(1373, 727, 12, '#ffb458', '#f58440', '#d2504e'); moon(786, 386, 8, '#ff9e6a', '#f0705a', '#c04070'); moon(1500, 585, 6, '#ffb890', '#f07a70', '#a84080');
  // ring behind the planet
  const RG = lg(c, 800, 600, 1545, 220, [[0, '#ffb884'], [.25, '#ffd2a0'], [.5, '#ffdcae'], [.75, '#ffc296'], [1, '#f49a8c']]);
  const band = (a0, b0, a1, b1, col, al = 1) => { const p = new Path2D(); p.ellipse(1170, 412, a0, b0, RA, 0, TAU); p.ellipse(1170, 412, a1, b1, RA, TAU, 0, true); c.save(); c.globalAlpha *= al; c.fillStyle = col; c.fill(p, 'evenodd'); c.restore(); };
  const ringArt = () => { band(409, 91, 338, 50, RG); band(409, 91, 398, 85, '#ff9e76', .75); band(385, 77, 376, 72, '#f08a68', .7); band(366, 66, 361, 63, '#fff3d4', .85); band(347, 55, 338, 50, '#ff9a72', .7); };
  c.save(); c.globalAlpha = .95; ringArt(); c.restore();
  // the planet: wavy tilted bands, airbrushed volume, painterly streaks
  const [px, py, pr] = PL, P0 = ell(px, py, pr);
  shape(c, P0, '#fba23a', (c, p) => {
    at(c, px, py, { r: -.36 }, c => {
      const w = rng(6), B = [[-270, '#ffb942'], [-205, '#fcab3a'], [-160, '#ffc04c'], [-120, '#fb9d36'], [-78, '#feb040'], [-30, '#fb9736'], [22, '#ffab42'], [62, '#f98834'], [104, '#fc9a3c'], [138, '#f6713a'], [176, '#f98a40'], [205, '#f05c46'], [240, '#ea4b54']];
      B.forEach(([y, col], i) => { const f = w() * 6, a = 5 + w() * 7, q = new Path2D(); q.moveTo(-300, 320); for (let x = -300; x <= 300; x += 12) q.lineTo(x, y + Math.sin(x * .021 + f) * a + Math.sin(x * .057 + f * 2) * a * .45 - (1 - (x / 280) ** 2) * -16); q.lineTo(300, 320); q.closePath(); fill(c, q, col); });
      for (let i = 0; i < 90; i++) { const y = -250 + w() * 500; dab(c, -240 + w() * 480, y, 40 + w() * 100, 2 + w() * 6, w() > .5 ? '#ffe28a' : '#e8553a', .24); }
      // storm
      shape(c, ell(-92, 126, 46, 19), '#f0603c', (c, p) => { softEdge(c, p, 0, 7, '#ffbe62', .7, 4); fill(c, ell(-88, 128, 24, 8), '#ffb250'); }); shape(c, ell(86, -112, 27, 10), '#ffdc82'); shape(c, ell(150, 62, 20, 7), '#ffcf70');
    });
    dab(c, px - 130, py - 120, 210, 230, '#ffe48a', .3); softEdge(c, p, -96, -78, '#e03f55', .72, 12); dab(c, px + 190, py + 190, 170, 170, '#a02a70', .5); softEdge(c, p, -18, -14, '#8a2a7c', .45, 5);
    // shadow the ring drops across the bands
    c.save(); c.translate(-6, 34); c.globalAlpha = .34; const q = new Path2D(); q.ellipse(1170, 412, 409, 91, RA, 0, PI); q.ellipse(1170, 412, 338, 50, RA, PI, 0, true); fill(c, q, '#a8304a'); c.restore();
    edge(c, p, 5, 5, '#fff2b8', .9); softEdge(c, p, 16, 14, '#ffe28a', .5, 5);
  });
  // front half of the ring
  c.save(); c.translate(1170, 412); c.rotate(RA); c.beginPath(); c.rect(-460, 0, 920, 160); c.restore(); c.save(); c.clip(); ringArt(); at(c, 1170, 412, { r: RA }, c => { c.save(); c.globalCompositeOperation = 'lighter'; dab(c, -40, 72, 240, 18, '#ffb060', .16); c.restore(); }); c.restore();
  // splashes and flicks of paint
  const f = rng(44); for (let i = 0; i < 70; i++) { const x = 650 + f() * 1080, y = 30 + f() * 850; fill(c, ell(x, y, 1.5 + f() * 3.6, 1.5 + f() * 3.2, f() * 3), alpha(['#ffd070', '#ff7a6a', '#7ad8e8', '#fff0d8', '#c070f0'][Math.floor(f() * 5)], .6)); }
  c.globalCompositeOperation = 'soft-light'; for (let i = 0; i < 60; i++) { const x = 640 + f() * 1100, y = 20 + f() * 860; dab(c, x, y, 60 + f() * 140, 3 + f() * 6, f() > .5 ? '#ffffff' : '#200840', .3, -.42 + (f() - .5) * .24); } c.globalCompositeOperation = 'source-over';
  softEdge(c, inner, 0, 11, '#2a0f50', .5, 5); softEdge(c, inner, 9, 0, '#2a0f50', .35, 4); c.restore();
});
// paint arrives in scribbled swaths: [x, y, angle, row length, rows, start]; each one zigzags across its patch
const SW = [[1110, 455, -.40, 330, 9, 0], [1230, 300, -.35, 250, 8, .03], [1330, 610, -.42, 280, 9, .06], [990, 300, -.42, 260, 8, .05], [860, 590, -.38, 260, 9, .03], [1090, 690, -.38, 330, 8, .13], [1480, 420, -.42, 300, 10, .12], [860, 380, -.36, 330, 9, .14], [1420, 200, -.32, 380, 9, .17], [780, 780, -.36, 330, 9, .16], [1150, 160, -.26, 420, 8, .2], [1620, 620, -.40, 330, 11, .2], [1140, 830, -.24, 460, 8, .24], [820, 230, -.3, 360, 8, .25], [1640, 260, -.38, 330, 11, .25], [1480, 800, -.32, 420, 9, .28], [1650, 90, -.24, 330, 8, .33], [690, 640, -.5, 300, 10, .27], [1660, 830, -.3, 330, 8, .36], [700, 880, -.2, 300, 6, .34]];
const swath = SW.map(([x, y, a, l, n, t0], i) => { const r = rng(i + 50), p = new Path2D(), sp = 25; let len = 0, X, Y; for (let k = 0; k < n * 2; k++) { const v = (k / 2 - n / 2) * sp, u = (k % 2 ? 1 : -1) * l / 2 * (.72 + r() * .42), wx = x + Math.cos(a) * u - Math.sin(a) * v, wy = y + Math.sin(a) * u + Math.cos(a) * v; if (k) { p.lineTo(wx, wy); len += Math.hypot(wx - X, wy - Y); } else p.moveTo(wx, wy); X = wx; Y = wy; } return { p, len, t0 }; });
function paint(c, t) {
  const u = t - GO; if (u <= 0) return;
  if (u > .98) { c.drawImage(painting(), PX, PY, PW, PH); return; }
  const cv = cached('ws:mask', PW, PH, () => { }), g = cv.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, PW, PH); g.translate(-PX, -PY);
  g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#fff'; g.lineWidth = 33; for (const s of swath) { const k = E.sine(clamp((u - s.t0) / .4)); if (k > 0) { g.setLineDash([s.len * k + .01, 1e5]); g.stroke(s.p); } } g.setLineDash([]);
  const all = clamp((u - .66) / .3); if (all > 0) { g.globalAlpha = all; g.fillRect(PX, PY, PW, PH); g.globalAlpha = 1; }
  g.globalCompositeOperation = 'source-in'; g.drawImage(painting(), PX, PY, PW, PH); c.save(); c.clip(inner);
  c.drawImage(cv, PX, PY, PW, PH); c.restore();
}
// the lonely first patch of paint
function patch(c, t, x, y) {
  const g = 1 + .04 * Math.sin(t * 3); glow(c, x + 40, y, 130, '#ff7030', .4 * g, 100);
  shape(c, blob([[x - 2, y - 6, .3], [x + 8, y - 34], [x + 24, y - 36], [x + 60, y - 32], [x + 86, y - 24], [x + 80, y - 12], [x + 68, y - 8], [x + 78, y + 14], [x + 70, y + 28], [x + 48, y + 27], [x + 22, y + 36], [x + 14, y + 26], [x + 20, y + 14], [x + 2, y + 10]]), '#ff7440', (c, p) => { softEdge(c, p, 6, 7, '#ffc078', .6, 5); c.fillStyle = alpha('#ffc890', .75); c.fill(poly([[x + 70, y - 30], [x + 100, y - 30], [x + 100, y + 40], [x + 40, y + 40]])); for (let i = 0; i < 4; i++) line(c, [[x + 4, y - 22 + i * 14], [x + 62, y - 26 + i * 14]], alpha('#e2503a', .35), 3); });
}

// ---------------------------------------------------------------- wooden towers, ladder, trestle
const timber = c => layer(c, 'timber', 260, 160, 1920 + M - 260, 850, c => {
  // left scaffold in the dusk
  const DK = '#6e3046'; for (const [x0, y0, x1, y1, w] of [[290, 580, 296, 930, 14], [330, 580, 330, 930, 16], [452, 580, 452, 900, 13], [345, 596, 474, 706, 13], [286, 712, 520, 702, 14], [286, 774, 500, 768, 13], [330, 780, 300, 926, 12]]) beam(c, [x0, y0], [x1, y1], w, DK, .28, x0);
  plank(c, 274, 572, 640, 558, 17, '#7d3a46', .5); can(c, 408, 534, 28, 32, '#4b3099', '#6a48c0'); can(c, 440, 520, 39, 44, '#c8a0c8', '#c04ab0'); shape(c, rr(362, 676, 50, 34, 3), '#9a4a44', c => { c.fillStyle = alpha('#f09058', .5); c.fillRect(362, 676, 50, 6); c.fillStyle = alpha('#5c2747', .5); c.fillRect(384, 676, 6, 40); });
  // tower behind the ladder
  for (const [x0, y0, x1, y1, w] of [[566, 196, 574, 290, 15], [652, 190, 640, 300, 14], [602, 196, 604, 284, 9]]) beam(c, [x0, y0], [x1, y1], w, '#7c3530', .6, x0); plank(c, 556, 198, 664, 180, 15, '#93402f', .85);
  beam(c, [644, 300], [600, 720], 15, '#7a3642', .5); 
  // ladder
  const lx = y => lerp(578, 410, (y - 285) / 675), rx = y => lerp(638, 492, (y - 285) / 675); for (let i = 0; i < 13; i++) { const y = 334 + i * 47.5; beam(c, [lx(y), y + 2], [rx(y) + 3, y - 2], 12, '#8c3c30', .85, i); }
  beam(c, [582, 270], [408, 966], 17, '#923f30', .85, 3); beam(c, [642, 262], [492, 964], 17, '#7c3530', .75, 4); plank(c, 564, 284, 644, 268, 17, '#b0583c', .9);
  // trestle
  for (const [x0, y0, x1, y1, w, k] of [[692, 730, 750, 916, 13, .4], [700, 736, 530, 896, 15, .55], [546, 730, 640, 880, 11, .25], [500, 906, 762, 914, 15, .6]]) beam(c, [x0, y0], [x1, y1], w, '#6c2c3a', k, x0);
  for (const [x0, y0, x1, y1, w, k] of [[518, 724, 510, 962, 18, .75], [680, 728, 680, 968, 19, .8], [744, 728, 766, 978, 17, .8]]) beam(c, [x0, y0], [x1, y1], w, '#873a30', k, x0);
  shape(c, poly([[478, 706], [590, 698], [778, 711], [778, 716], [478, 712]]), '#c8683e'); plank(c, 477, 710, 779, 714, 20, '#93402f', .8); for (const x of [512, 680, 750]) bolt(c, x, 725);
  // right tower
  for (const [x0, y0, x1, y1, w, k, col] of [[1717, 500, 1712, 960, 30, .85, '#b0522f'], [1610, 512, 1905, 508, 15, .4], [1622, 500, 1738, 656, 16, .7], [1896, 504, 1734, 668, 17, .7], [1566, 818, 1660, 940, 14, .6], [1894, 834, 1742, 966, 15, .6], [1640, 806, 1668, 930, 13, .3]]) beam(c, [x0, y0], [x1, y1], w, col || '#732e38', k, x0);
  for (const [x0, y0, x1, y1, w] of [[1602, 474, 1602, 792, 20], [1902, 460, 1902, 990, 22], [1549, 800, 1549, 962, 19], [1602, 806, 1602, 960, 17]]) beam(c, [x0, y0], [x1, y1], w, '#873a30', .8, x0);
  plank(c, 1536, 960, 1980, 966, 15, '#732e38', .5); shape(c, poly([[1560, 455], [1722, 436], [1900, 428], [1980, 434], [1980, 446], [1560, 460]]), '#cf6e40'); plank(c, 1559, 458, 1980, 444, 21, '#93402f', .75); shape(c, poly([[1517, 789], [1600, 782], [1980, 780], [1980, 790], [1517, 794]]), '#cf6e40'); plank(c, 1516, 791, 1980, 788, 18, '#93402f', .75); for (const [x, y] of [[1602, 470], [1902, 460], [1549, 800], [1902, 798], [1735, 660]]) bolt(c, x, y, 3.6);
  can(c, 1791, 402, 31, 36, '#c08ac8', '#8a3ab8'); can(c, 1826, 387, 45, 49, '#e8d0dc', '#7a4ac0');
  for (const [x, y, w] of [[765, 955, 70], [1378, 966, 62]]) shape(c, rpoly([[x, y], [x + w, y - 2], [x + w - 6, y + 33], [x + 6, y + 33]], 3), '#b45a3c', c => { c.fillStyle = alpha('#ffa060', .7); c.fillRect(x, y - 4, w, 9); c.fillStyle = alpha(WOODD, .5); c.fillRect(x + w * .66, y, w, 40); });
});
// everything near the lens: tins on the floor, work table
const near = c => layer(c, 'near', -M, 800, 1920 + 2 * M, 340, c => {
  can(c, 204, 908, 100, 101, '#f59a34', '#ffc04e', { sh: '#c0563c', paint: '#ffcf66' });
  for (const [x, y, w, h, a, b] of [[60, 838, 34, 44, '#8a4a78', '#f0a050'], [-46, 822, 84, 44, '#e0b0a0', '#fff0d0'], [-40, 862, 102, 82, '#8c4a92', '#e0609a'], [58, 880, 65, 62, '#e8b088', '#ffe0a8']]) can(c, x, y, w, h, a, b, { noShadow: true });
  shape(c, poly([[-M, 946], [217, 946], [217, 970], [-M, 970]]), '#2c1d60', c => { c.fillStyle = alpha('#7a58c0', .55); c.fillRect(-M, 946, 300, 5); }); shape(c, rr(-M, 970, 264, 180, 0), '#4a2a80', c => { c.fillStyle = lg(c, 0, 970, 0, 1040, [alpha('#1c1048', .85), alpha('#1c1048', 0)]); c.fillRect(-M, 970, 300, 90); }); shape(c, rr(168, 968, 36, 180, 0), '#241650', c => { c.fillStyle = alpha('#6a48b0', .5); c.fillRect(168, 968, 4, 200); });
  can(c, 462, 913, 100, 95, '#d4c4e4', '#fff0e0', { label: '#2aa0b8', sh: '#7a5ab0' }); can(c, 600, 925, 82, 83, '#ffc898', '#f4607a', { sh: '#d47070' }); can(c, 1460, 948, 88, 84, '#38a0b8', '#8a48d0', { sh: '#35509c', handle: '#e8b0b8' });
});
const bigCan = c => layer(c, 'bigcan', 1560, 900, 220, 200, c => { can(c, 1605, 958, 122, 106, '#ffd8a0', null, { label: '#8a5ac0', sh: '#c07a80', paint: '#ff8a44' }); for (const x of [1602, 1730]) stroke(c, ell(x, 992, 9, 13), '#e8b0a0', 4); fill(c, blob([[1612, 972], [1630, 976], [1636, 1000], [1645, 977], [1668, 979], [1674, 1012], [1684, 978], [1722, 971], [1722, 966], [1612, 966]]), '#ff8a44'); });

// ---------------------------------------------------------------- tools in the rig's units
function brush(c, h, a, k = 1, tip = '#ff8a3c') { at(c, h[0], h[1], { r: a, s: k }, c => { fill(c, rr(-13, -2.8, 28, 5.6, 2.8), '#4a1f38'); fill(c, rr(-12, -2.4, 24, 1.7, .8), '#a8584a'); shape(c, rr(14, -5.2, 11, 10.4, 1.6), '#a9c4dc', c => { c.fillStyle = 'rgba(70,60,130,.45)'; c.fillRect(14, 1, 11, 6); }); shape(c, blob([[24, -5.4, .2], [32, -7.6], [41, -5.5], [46, 0], [40, 4.5], [32, 7.4], [24, 5.4, .2]]), '#fff0dc', c => { c.fillStyle = tip; c.fillRect(33, -10, 20, 20); fill(c, ell(33, -3.5, 3.4, 3), tip); fill(c, ell(33, 3.5, 3, 3), tip); dab(c, 38, -3, 6, 2.6, '#fff', .55); }); }); }
function pail(c, h, col, paintc, k = 1, sw = 0) { at(c, h[0], h[1], { r: sw, s: k }, c => { stroke(c, 'M-12,18 C-12,-3 12,-3 12,18', '#f3d9c8', 2); shape(c, poly([[-13, 15], [13, 15], [10.5, 41], [-10.5, 41]]), col, (c, p) => { softEdge(c, p, -8, 0, dark(col, .45), .6, 4); edge(c, p, 2, 0, light(col, .5), .7); }); fill(c, ell(0, 15.5, 13.6, 3.9), light(col, .35)); fill(c, ell(0, 15.7, 11.4, 2.8), paintc); fill(c, blob([[-9, 16], [-5, 16], [-5, 25], [-8, 25]]), paintc); fill(c, blob([[1, 17], [6, 17], [5, 29], [2, 29]]), paintc); }); }
const shadow = (c, x, y, w, a = .6) => dab(c, x, y, w, w * .11, '#3a0f3c', a);
const LIT = '#ffb36a';

// the painter on the trestle. Rig units, feet at (628, 703)
function painter(c, t) {
  const s = 1, fx = 628, fy = 704, dabP = Math.max(0, Math.sin(t * TAU / .5)) * clamp((1.55 - t) / .15), tired = kf(t, [[1.4, 0], [2.15, .75], [3.3, 1], [GO, .9], [GO + .22, 0, E.back]]), go = clamp((t - GO) / .2), wipe = kf(t, [[2.35, 0], [2.7, 1], [3.2, 1], [3.46, 0]]), wx = Math.sin((t - 2.7) * 15) * 5 * wipe, br = Math.sin(t * (tired > .5 ? 4.6 : 2.6)) * (1 + tired * 1.6);
  const vig = go * Math.sin(t * 11), lean = lerp(.20, .13, tired) + tired * .15 + go * .02 + dabP * .03, hip = [0 - tired * 3, -92 + tired * 6 + br * .4 + go * -2];
  const hF = [lerp(lerp(70 + dabP * 8, 66, tired), 62 + vig * 7, go), lerp(lerp(-136 + Math.sin(t * 5) * 4, -84 + br, tired), -176 + vig * 17, go)], aB = lerp(lerp(-.16 + dabP * .1, .42, tired), -.85 + vig * .3, go);
  const hd = [lerp(58, 40 + wx, wipe), lerp(-66, -180 + tired * 4, wipe)];
  person(c, fx, fy, { s, dir: 1, style: 'pony', hair: '#1f1747', skin: '#c9704f', top: '#fdeee0', pants: '#352263', shoes: '#1b1246', lean, hip, footB: [-15, 0], footF: [16, 0], head: lerp(-.10, .30, tired) - go * .3 - dabP * .03, handF: hF, elbowF: 1, handB: hd, elbowB: wipe > .4 ? 1 : 1, light: LIT, smile: go > .5, front: (c, h) => {
    brush(c, h, aB, 1.12, go > 0 ? '#ff7a4a' : '#ff8a4a'); if (wipe < .35) return;
    // the rig keeps the far arm behind the head, so the forearm that wipes her brow is drawn again in front of it
    const sL = Math.sin(lean), cL = Math.cos(lean), sb = [hip[0] + cL + 58 * sL + 7 * cL, hip[1] - 58 * cL + sL], [el, en] = L.ik(sb, hd, 33, 32, 1), a = Math.atan2(en[1] - el[1], en[0] - el[0]), wr = [en[0] - Math.cos(a) * 6, en[1] - Math.sin(a) * 6];
    fill(c, ell(en[0], en[1], 6.8, 5.6, a), '#c9704f'); shape(c, tube([el, wr], 14, 11), '#f3dcd6', (c, p) => { softEdge(c, p, 3, -4, '#a884b4', .5, 3); edge(c, p, -1.6, 1, LIT, .6); });
  } });
  // the tin she holds on to
  can(c, 656, 658, 54, 46, '#f0dce4', '#b08ad0', { handle: '#e07a3e', sh: '#9a78b8' });
  const X = fx + hF[0] * s, Y = fy + hF[1] * s;
  // drips falling from each dab
  if (t < 2.3) for (let k = 0; k < 3; k++) for (let i = 0; i < 5; i++) { const t0 = .16 + k * .5 + i * .05, u = t - t0, r = L.hash(k * 9 + i); if (u > 0 && u < .85) fill(c, ell(X + 40 + r * 22 + (r - .5) * 40 * u, Y - 6 + 24 * u + 520 * u * u, 2.4 + r * 1.6, 3.4 + r * 2 + u * 3), alpha(['#ff8a4a', '#ffc45a', '#ff7a5a', '#5ac0d8'][(k + i) % 4], clamp((.85 - u) / .15))); }
  // sweat: beads hop off her forehead, one runs down
  for (const [t0, vx, vy, z] of [[1.18, 30, -70, 1], [1.5, -44, -80, .8], [1.78, 22, -95, 1.1], [2.1, -30, -70, .8], [3.28, 60, -50, .9]]) { const u = (t - t0) / .62; if (u > 0 && u < 1) { const x = fx + 34 + vx * u * .62, y = fy - 206 + vy * u * .62 + 190 * u * u * .55; at(c, x, y, { s: z * (.5 + Math.sin(u * PI) * .8), r: vx > 0 ? .35 : -.35 }, c => { shape(c, 'M0,-11 C5,-3 6.5,1 6.5,4 A6.5,6.5 0 0 1 -6.5,4 C-6.5,1 -5,-3 0,-11 Z', '#cfe4ff', c => { dab(c, 3, 5, 5, 6, '#7a8ae8', .6); fill(c, ell(-2.4, 3, 1.6, 2.4), '#fff'); }); }); } }
  // tired puffs of breath
  for (const t0 of [2.55, 3.22]) { const u = (t - t0) / .55; if (u > 0 && u < 1) for (let i = 0; i < 3; i++) fill(c, ell(fx + 46 + u * (22 + i * 7), fy - 176 + i * 4 - u * 8, 3 + u * 5 - i), alpha('#d8c8ff', .4 * (1 - u))); }
}

// arrival: pop from the ground with squash, stretch and a hop
function arrive(c, t, t0, x, y, fn, from = [0, 40]) { const u = (t - GO - t0) / .36; if (u <= 0) return; const k = E.back(clamp(u)), h = Math.sin(clamp(u) * PI), land = u > 1 ? Math.exp(-(u - 1) * 3.2) * Math.sin((u - 1) * 9) * .05 : 0; c.save(); c.translate(x + from[0] * (1 - k), y + from[1] * (1 - k) - h * 26); c.scale(Math.max(.01, k) * (1 + land), Math.max(.01, k) * (1 + h * .12 - land)); c.translate(-x, -y); fn(c); c.restore(); }

function crewBack(c, t) { // ladder man, ropes, right tower
  const u = t - GO; if (u <= 0) return;
  arrive(c, t, .10, 612, 268, c => { const k = Math.sin(t * 5.2), kk = Math.sin(t * 5.2 - .7); person(c, 610, 268, { s: .98, dir: 1, style: 'short', top: '#f25a48', pants: '#33205a', skin: '#e08a62', lean: .44 + k * .03, hip: [0, -90 + k], footB: [8, -2], footF: [-10, 0], head: -.16, handB: [86, -100], handF: [80 + k * 11, -152 - k * 3], light: LIT, smile: true, front: (c, h) => brush(c, h, -.38 + kk * .3, 1.15, '#fff0dc') }); });
  // two painters on ropes: drop in from above, then swing
  const rope = (t0, x, top, fn, ph) => { const v = (t - GO - t0) / .42; if (v <= 0) return; const drop = -640 * (1 - E.back(clamp(v))), a = Math.sin(t * 2.1 + ph) * .022 + Math.sin(Math.max(0, v) * 5) * .07 * Math.exp(-v * .9); at(c, x, -260, { r: a }, c => { c.translate(-x, 260 + drop); line(c, [[x, -900], [x, top]], '#5a2a4a', 6); line(c, [[x - .8, -900], [x - .8, top]], '#f0c8a0', 3); fn(c, a); }); };
  rope(0, 952, 452, (c, a) => { const k = Math.sin(t * 6.1), l = Math.sin(t * 2.1 + 1.2); person(c, 912, 578, { s: 1.06, dir: 1, style: 'pony', hair: '#1f1747', top: '#f8a51e', pants: '#33205a', skin: '#e08a62', lean: .10, hip: [0, -92], footB: [20 + l * 5, -10], footF: [-16 - l * 6, 0, .2], kneeB: -1, kneeF: -1, head: -.12, handF: [52 + k * 5, -192 + k * 12], handB: [46, -82], light: LIT, smile: true, behind: (c, h) => pail(c, h, '#8a48b8', '#ffb04a', .95, -a * 2 + l * .06), mid: c => { line(c, [[-15, -96], [18, -99]], '#4a2550', 7); fill(c, rr(8, -105, 10, 12, 2), '#ffd27a'); stroke(c, curve([[12, -100], [36, -118], [38, -160]]), '#d9822b', 3.4); }, front: (c, h) => brush(c, h, -1.25 + k * .28, 1.2, '#ff7a3c') }); }, 0);
  rope(.2, 1214, 318, (c, a) => { const k = Math.sin(t * 5.4 + 2), l = Math.sin(t * 2.1 + 3); person(c, 1236, 512, { s: 1.02, dir: 1, style: 'short', top: '#35a8b4', pants: '#33205a', skin: '#c9704f', lean: -.12, hip: [-6, -88], footB: [34 + l * 6, -12, -.2], footF: [10 - l * 6, 0, .1], kneeB: -1, kneeF: -1, head: -.14, harness: true, handF: [36 + k * 13, -196 + k * 5], handB: [-34, -92], elbowB: 1, light: LIT, smile: true, behind: (c, h) => pail(c, h, '#a052c8', '#5ac8d8', .95, -a * 2 - l * .06), front: (c, h) => brush(c, h, -.12 + k * .4, 1.15, '#ffd070') }); }, 2.2);
}
function crewRight(c, t) {
  if (t < GO) return;
  arrive(c, t, .26, 1716, 440, c => { const k = Math.sin(t * 5.8 + 1); person(c, 1722, 440, { s: 1.1, dir: -1, style: 'curly', top: '#8d2fc4', pants: '#2c1c5c', skin: '#d98058', lean: .12 + k * .02, hip: [-6, -40], footB: [22, 0], footF: [-8, 0], kneeB: -1, kneeF: -1, head: -.10, handF: [50 + k * 5, -122 + k * 10], handB: [36, -48], light: LIT, smile: true, front: (c, h) => brush(c, h, -.85 + k * .3, 1.15, '#fff0dc') }); });
  arrive(c, t, .12, 1716, 784, c => { const k = Math.sin(t * 6.4 + 3), b = Math.sin(t * 2.4); person(c, 1716, 786, { s: 1.17, dir: -1, style: 'long', top: '#fdeee0', pants: '#352263', skin: '#a8583f', hair: '#1f1747', lean: .08, hip: [2 + b, -92 + b * .8], footB: [14, 0], footF: [-10, 0], head: -.14, handF: [47 + k * 4, -190 + k * 13], handB: [-34, -88], elbowB: 1, light: LIT, smile: true, behind: (c, h) => pail(c, h, '#ffa040', '#ffe0a0', 1, b * .08), front: (c, h) => brush(c, h, -1.2 + k * .3, 1.15, '#ffb84a') }); });
}
function crewFloor(c, t) {
  if (t < GO) return; const u = t - GO;
  // walks in from the left with a full pail
  { const v = clamp((u - .3) / 1.05); if (v > 0) { const x = lerp(-70, 168, E.out(v) * .35 + v * .65), wk = v < 1 ? walk(v * 2.6 + .2, { stride: 24 }) : { footF: [-8, 0], footB: [12, 0], hip: [Math.sin(t * 2.2) * 2, -91 + Math.sin(t * 2.6)] }, b = Math.sin(t * (v < 1 ? 9 : 2.6)); shadow(c, x, 896, 62, .5); person(c, x, 896, { s: 1.08, dir: 1, style: 'short', top: '#35a3b0', pants: '#3a2768', hair: '#33225e', skin: '#b5644a', lean: .04, ...wk, handF: [27 + b * 2, -90], handB: [-10 - b * 5, -88], head: .04 + b * .02, front: (c, h) => pail(c, h, '#ffa24a', '#ffdf9c', 1, b * .1) }); } }
  // purple jumper repaints the scaffold
  arrive(c, t, .05, 368, 984, c => { const k = Math.sin(t * 5.6 + 1.6); shadow(c, 372, 986, 78); person(c, 366, 984, { s: 1.24, dir: 1, style: 'short', hair: '#5a2a44', top: '#962fd0', pants: '#35225f', skin: '#d98058', lean: .06 + k * .015, hip: [2, -91 + k * .8], footB: [18, 0], footF: [-16, 0], head: -.22, handF: [34 + k * 9, -206 - k * 4], handB: [16, -94], light: '#e08a70', smile: true, front: (c, h) => brush(c, h, -1.0 + k * .4, 1.15, '#ffc890') }); });
  // stirs the big tin
  { const a = t * 6.5, sx = Math.cos(a), sy = Math.sin(a); arrive(c, t, .40, 1786, 1046, c => { shadow(c, 1790, 1048, 80); person(c, 1788, 1046, { s: 1.24, dir: -1, style: 'pony', top: '#f25a48', pants: '#241650', skin: '#c9704f', hair: '#1f1747', lean: .24 + sx * .015, hip: [-2 + sx, -92], footB: [16, 0], footF: [-12, 0], head: .14, handB: [70 + sx * 7, -118 + sy * 3], handF: [76 + sx * 7, -104 + sy * 3], light: LIT, smile: true, mid: null, front: (c, h) => { at(c, h[0], h[1], { r: .52 - sx * .16 }, c => { fill(c, rr(-3.2, -34, 6.4, 92, 3), '#7a3a3c'); fill(c, rr(-2.6, -33, 2.2, 88, 1), '#e8905a'); }); fill(c, ell(h[0], h[1], 6.6, 5.8), '#c9704f'); } }); }, [120, 0]);
    bigCan(c); if (u > .6) { const p = ell(1666, 969, 54, 9); clipTo(c, p, c => { for (let i = 0; i < 3; i++) { const q = new Path2D(); q.ellipse(1666, 969, 44 - i * 13, 7.4 - i * 2.2, 0, a + i, a + i + 3.6); stroke(c, q, i % 2 ? '#ffd890' : '#ffb868', 3); } dab(c, 1666 + sx * 22, 969 + sy * 3.5, 14, 5, '#d8502e', .7); }); } }
}
// the giant brush and its two carriers, heaving it back and forth along the bottom of the canvas
function carriers(c, t) {
  const u = t - GO; if (u <= 0) return; const v = clamp((u - .3) / .4), k = E.back(v), heave = Math.sin((t - 4) * 4.4), X = heave * 13 * clamp((u - .6) / .4), Y = -Math.abs(Math.cos((t - 4) * 4.4)) * 6, st = heave * 5;
  if (v <= 0) return; const hop = -(1 - k) * 470 + (v < 1 ? Math.sin(v * PI) * 30 : 0), dx = 0, dx2 = 0, air = clamp((v - .5) * 2);
  shadow(c, 945 + X * .5, 1022, 104, .7 * air); shadow(c, 1262 + X * .5, 1024, 104, .7 * air);
  const y1 = 1018, by = 872 + Y - hop, bx = X + (dx + dx2) / 2, tilt = -.115 + heave * .025;
  person(c, 1262 + dx2 + X * .6, y1 + 2 - hop, { s: 1.27, dir: -1, style: 'curly', top: '#35a8b4', pants: '#2c1c5c', skin: '#b5644a', lean: .20 + heave * .03, hip: [2, -86 + Y * .3], footB: [34 + st, 0], footF: [-34 + st * .4, 0, .15], head: -.02, handB: [62, -112 + Y * .7], handF: [30, -106 + Y * .7], elbowF: 1, light: LIT, smile: true });
  person(c, 940 + dx + X * .6, y1 - hop, { s: 1.28, dir: 1, style: 'short', top: '#fbab22', pants: '#2c1c5c', skin: '#e08a62', lean: .34 - heave * .03, hip: [-4, -84 + Y * .3], footB: [36 + st, 0], footF: [-38 + st * .4, 0, .2], head: -.14, handB: [84, -110 + Y * .7], handF: [58, -98 + Y * .7], light: LIT, smile: true });
  at(c, 1160 + bx, by, { r: tilt }, c => {
    shape(c, blob([[-168, -8, .4], [-172, 0], [-168, 9, .4], [-80, 13], [20, 11], [72, 17, .3], [72, -17, .3], [20, -11], [-80, -12]]), '#a3503a', (c, p) => { softEdge(c, p, 0, -12, '#5c2747', .7, 5); edge(c, p, 0, 3.4, '#ffb070', .9); fill(c, ell(-154, 0, 5, 4), '#4a1f38'); for (let i = 0; i < 5; i++) dab(c, -120 + i * 38, 2, 26, 2, '#6a2c3c', .5); });
    shape(c, rr(66, -25, 44, 50, 6), '#b9cde6', (c, p) => { softEdge(c, p, 0, -18, '#5a4a9c', .75, 5); edge(c, p, 0, 4, '#fff', .8); for (const x of [76, 98]) { c.fillStyle = 'rgba(80,60,140,.5)'; c.fillRect(x, -30, 3.4, 60); } });
    const w = Math.sin(t * 8.8) * 5; shape(c, blob([[108, -25, .2], [150, -36], [186, -34 + w * .4], [206, -22 + w], [226, -2 + w], [204, 14 + w], [184, 32 + w * .4], [148, 34], [108, 25, .2]]), '#fff0dc', (c, p) => { fill(c, blob([[158, -48], [150, -26], [164, -14], [152, 0], [166, 12], [152, 26], [160, 48], [240, 48], [240, -48]]), '#ff6a3c'); softEdge(c, p, 0, -20, '#b83a5a', .5, 5); dab(c, 186, -14 + w, 26, 9, '#ffc070', .85); for (let i = 0; i < 6; i++) line(c, [[112, -20 + i * 8], [148, -25 + i * 10]], 'rgba(170,110,130,.4)', 2); edge(c, p, 0, 3.4, '#fff6e0', .7); });
  });
  // hands over the handle, drips from the bristles
  const hnd = (x, y, col) => { shape(c, ell(x, y, 10, 11, .2), col, (c, p) => { softEdge(c, p, 0, -5, '#a83a50', .5, 3); }); for (let i = -1; i < 2; i++) line(c, [[x + i * 5 - 1, y + 1], [x + i * 5, y + 8]], alpha('#8a2f4a', .55), 1.8); };
  const on = x => by + (x - 1160 - bx) * Math.tan(tilt); for (const [x, col] of [[1016, '#e08a62'], [1046, '#e08a62'], [1180, '#b5644a'], [1222, '#b5644a']]) { const xx = x + X; hnd(xx, on(xx) + 3, col); }
  if (u > .7) for (let i = 0; i < 4; i++) { const z = ((t * 1.25 + i * .25) % 1), x = 1345 + X + i * 11; fill(c, ell(x, on(x) + 28 + z * z * 130, 3.4 - z, 5 + z * 3), alpha('#ff7a44', 1 - z * z)); }
}

// ---------------------------------------------------------------- the burst
function confetti(c, t) {
  const u = t - GO; if (u < .1) return; const r = rng(77), C = ['#ffd060', '#ff7a5a', '#fff0dc', '#48bcd8', '#b050e0', '#ff5a8a', '#ffa03c'];
  for (let i = 0; i < 118; i++) {
    const fall = i % 3 === 0, t0 = fall ? .3 + r() * .9 : .16 + r() * .42, x0 = fall ? 720 + r() * 1100 : 1180 + (r() - .5) * 560, y0 = fall ? -40 - r() * 60 : 430 + (r() - .5) * 340, a = r() * TAU, v = fall ? 0 : 240 + r() * 560, life = .8 + r() * 1.05, s = 3 + r() * 5.4, col = C[Math.floor(r() * 7)], sp = r() * 9, g = 330 + r() * 160, kind = r(), q = u - t0; if (q <= 0 || q > life) continue;
    const dr = (1 - Math.exp(-q * 2.4)) / 2.4, x = x0 + Math.cos(a) * v * dr + Math.sin(q * 4 + sp) * 12, y = y0 + (Math.sin(a) * v - 130) * dr + g * q * q * (fall ? .62 : .42) + (fall ? 60 * q : 0), k = clamp(q / .08) * clamp((life - q) / .3); if (y > 1090) continue;
    if (kind < .5) at(c, x, y, { r: q * (sp - 4), sy: .35 + .65 * Math.abs(Math.cos(q * (4 + sp))) }, c => fill(c, ell(0, 0, s, s * .8), alpha(col, k))); else if (kind < .8) at(c, x, y, { r: Math.atan2(Math.sin(a) * v * Math.exp(-q * 2.4) + g * q, Math.cos(a) * v * Math.exp(-q * 2.4)) + PI / 2 }, c => fill(c, 'M0,-11 C4,-4 5,0 5,3 A5,5 0 0 1 -5,3 C-5,0 -4,-4 0,-11 Z', alpha(col, k))); else at(c, x, y, { r: q * sp }, c => fill(c, rr(-s * .9, -s * .5, s * 1.8, s, 1.5), alpha(col, k)));
  }
}
const SP = [[1070, 113, 17, 0], [1409, 180, 14, .3], [1418, 272, 21, .55], [1122, 424, 17, .8], [986, 380, 13, .2], [908, 552, 24, .45], [1078, 645, 22, .7], [1175, 600, 17, .1], [1490, 602, 19, .6], [1308, 806, 20, .35], [1383, 849, 17, .9], [1339, 782, 14, .15], [1608, 684, 12, .5], [1670, 168, 16, .75], [1353, 498, 14, .05], [760, 520, 16, .4], [830, 700, 14, .85], [1560, 420, 15, .25]];
// light thrown into the room once the picture is on: additive, low resolution
const warm = () => cached('ws:warm', 510, 300, c => { c.scale(.25, .25); c.translate(M, M); for (const [x, y, rx, ry, col, a] of [[1160, 1010, 760, 130, '#ff6a3c', .42], [1160, 985, 460, 60, '#ffa050', .2], [600, 560, 190, 420, '#ff5a34', .2], [1690, 640, 230, 330, '#ff5a34', .16], [1160, 440, 900, 520, '#ff5a50', .13], [1000, 1040, 240, 50, '#ff5a7a', .3], [1380, 1040, 260, 46, '#ffa040', .3]]) dab(c, x, y, rx, ry, col, a); });

function draw(c, t, T) {
  const z = lerp(.967, 1.003, t / 5.35) + (t > GO ? .012 * E.out(clamp((t - GO) / .5)) - .012 * E.sine(clamp((t - GO - .5) / 1.2)) : 0), sh = t > GO + .05 ? Math.exp(-(t - GO - .05) * 7) * 5 : 0, on = E.sine(clamp((t - GO - .1) / .8));
  c.save(); c.translate(960 + Math.sin(t * 61) * sh, 500 + Math.cos(t * 53) * sh); c.scale(z, z); c.translate(-960, -500);
  hall(c); L.twinkles(c, t, [[90, 210, 6, .1], [180, 260, 5, .5], [345, 310, 5, .8], [130, 330, 4, .3], [390, 380, 4, .65]], '#d8ccff', .8);
  lamp(c, t, 438, 208, 1, 0); easel(c); lamp(c, t, 1874, 132, 1.08, 2);
  if (t < GO + .75) patch(c, t, 762, 546);
  paint(c, t);
  if (on > 0) { const p = .5 + .5 * Math.sin(t * 2); glow(c, 1130, 380, 330, '#ff9a50', .05 + .05 * p); clipTo(c, inner, c => L.twinkles(c, t * 1.1, SP, '#fff4d8', on)); }
  timber(c); painter(c, t); crewBack(c, t); crewRight(c, t); near(c); if (t < GO) bigCan(c); 
  if (on > 0) { c.save(); c.globalCompositeOperation = 'lighter'; c.globalAlpha = on * (.92 + .08 * Math.sin(t * 5)); c.drawImage(warm(), -M, -M, 2040, 1200); c.restore(); }
  crewFloor(c, t); carriers(c, t); confetti(c, t);
  c.restore();
  L.dust(c, t, { n: 34, seed: 12, col: '#e8c8ff', a: .38, vx: 10, vy: -8, max: 3.4 });
}
module.exports = { draw, finish: { grain: .4, vig: .34, vigCol: '#0c0438' } };
