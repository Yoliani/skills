const L = require('../lib'), Mo = require('../rigs/monster'); const { C } = Mo;
const { lerp, clamp, inv, E, kf, wob, blink, at, fill, stroke, shape, softEdge, edge, dab, glow, blob, curve, ell, rr, tube, lg, rg, alpha, mix, layer, cloud, puff } = L;
const sky = c => {
  c.fillStyle = lg(c, 0, 0, 0, 700, [[0, '#070a52'], [.35, '#1c0f66'], [.62, '#4a1484'], [.82, '#a02a92'], [1, '#ee4a96']]); c.fillRect(0, 0, 1920, 1080);
  dab(c, 1340, 640, 900, 170, '#ff5f9c', .5); dab(c, 300, 200, 500, 300, '#0c1a78', .5);
};
const backClouds = c => { // horizon cumulus
  puff(c, 60, 690, 1, [[-80, 200, 20], [70, 150, 0]], '#9a2f9c', c => { c.fillStyle = lg(c, 0, 470, 0, 690, [alpha('#7a2aa0', .9), alpha('#ec5a9c', .9)]); c.fillRect(-300, 0, 900, 1080); });
  puff(c, 1850, 660, 1, [[-190, 60, 0], [-90, 128, 0], [60, 200, 0]], '#9a2f9c', c => { c.fillStyle = lg(c, 0, 450, 0, 660, [alpha('#8a2c9e', .95), alpha('#e8509c', .95)]); c.fillRect(1500, 0, 900, 1080); });
};
const frontClouds = c => puff(c, 150, 690, 1, [[-150, 130, 0], [30, 108, 0], [150, 62, -6]], '#b0419e', c => { c.fillStyle = lg(c, 0, 560, 0, 690, ['#b8479f', '#8d2d96']); c.fillRect(-300, 0, 900, 1080); dab(c, 40, 560, 260, 110, '#e868a4', .5); });
const wall = c => {
  fill(c, L.poly([[-40, 676], [1960, 640], [1960, 1120], [-40, 1120]]), '#150a4e');
  c.save(); c.beginPath(); c.moveTo(-40, 800); c.lineTo(1960, 782); c.lineTo(1960, 1120); c.lineTo(-40, 1120); c.clip();
  const B = [[-120, 1010, 260, 160], [100, 804, 360, 200], [476, 796, 414, 182], [904, 800, 500, 226], [1430, 812, 270, 130, .01], [1718, 798, 330, 200], [314, 1000, 420, 170], [790, 1040, 380, 160], [1404, 976, 326, 190], [1786, 1004, 300, 180]];
  const cols = ['#2a1267', '#241060', '#2f156e', '#33186f']; B.forEach(([x, y, w, h], i) => { if (i === 4) return; const p = L.rpoly([[x, y + 6], [x + w, y], [x + w + 4, y + h - 8], [x + 4, y + h]], 40); shape(c, p, cols[i % 4], (c, p) => { softEdge(c, p, 4, 12, '#57309a', .35, 6); softEdge(c, p, -14, -22, '#120845', .55, 7); L.brushy(c, x, y, w, h, '#4d2a90', 12, .13, i + 2); }); }); c.restore();
  // coping stones
  for (const [a, b, k] of [[-40, 660, 0], [664, 1960, 1]]) { const f = x => 677 - (x + 40) * .0175, p = L.rpoly([[a, f(a)], [b, f(b)], [b, f(b) + 122], [a, f(a) + 122]], 18); shape(c, p, k ? '#34176f' : '#2d1568', (c, p) => { softEdge(c, p, 0, 9, '#8a3f9e', .55, 4); softEdge(c, p, 0, -34, '#170b52', .6, 7); dab(c, (a + b) / 2, 700, 700, 60, '#55268c', .35); L.brushy(c, a, 660, b - a, 120, '#5a3098', 22, .1, 9 + k); }); }
};
// flat Earth emblem: circle, two-tone halves, pill continents and pill clouds
const earth = c => {
  const R = 236, cx = 374, cy = 478;
  shape(c, ell(cx, cy, R), '#2a8fdd', c => {
    const pill = (x, y, w, h, col) => fill(c, rr(x, y, w, h, h / 2), col), G = '#4cc76b', Wt = '#e9f4ff';
    pill(120, 310, 204, 66, G); pill(196, 366, 40, 40, G); pill(152, 394, 124, 56, G); pill(100, 464, 96, 44, G); pill(216, 540, 174, 78, G); pill(270, 636, 138, 60, G); pill(434, 236, 90, 40, G); pill(406, 334, 92, 40, G); pill(424, 414, 220, 90, G); pill(508, 520, 130, 66, G);
    pill(204, 326, 106, 32, Wt); pill(172, 493, 106, 25, Wt); fill(c, rr(226, 512, 28, 26, 0), Wt); pill(196, 531, 162, 36, Wt); fill(c, rr(297, 560, 28, 26, 0), Wt); pill(260, 582, 106, 48, Wt); pill(349, 278, 66, 30, Wt); pill(306, 444, 95, 42, Wt); pill(388, 361, 52, 24, Wt); pill(495, 336, 46, 14, Wt); fill(c, rr(508, 346, 18, 18, 0), Wt); pill(483, 360, 130, 32, Wt); pill(478, 568, 83, 37, Wt); pill(446, 626, 61, 28, Wt); pill(552, 318, 60, 26, Wt);
    c.fillStyle = 'rgba(24,60,214,.36)'; c.fillRect(cx, 0, 400, 1080); // night half
    softEdge(c, ell(cx, cy, R), 0, -26, '#6a3ac0', .35, 6); edge(c, ell(cx, cy, R), 5, 4, '#7fd0ff', .35);
  });
};
function king(c, t, o) {
  const br = Math.sin(t * 3) * 3 + o.shout * 5;
  // far shoulder / arm shadow
  fill(c, blob([[1560, 470], [1640, 560], [1636, 640], [1580, 652], [1500, 640]]), '#7a1b78');
  // left arm behind the megaphone hand
  Mo.skin(c, blob([[1120, 420], [1040, 440], [1002, 500], [1018, 560], [1066, 592], [1140, 580], [1160, 500]]), { sh: [10, -22], shA: .7 });
  at(c, 1340, 660, { sx: 1 + br * .0012, sy: 1 - br * .0018 }, c => { c.translate(-1340, -660);
    at(c, 1190, 218, { s: .62, r: -.05 }, c => Mo.horn(c, -1)); at(c, 1488, 214, { s: .62, r: .05 }, c => Mo.horn(c, 1));
    Mo.skin(c, blob([[1345, 187], [1450, 214], [1524, 280], [1590, 372], [1650, 470], [1664, 540], [1640, 590], [1590, 604], [1552, 700, .2], [1090, 720, .2], [1068, 620], [1100, 500], [1132, 400], [1140, 300], [1230, 212]]), { sh: [-20, -6], shA: .4, hl: [22, 0], hlCol: '#c92f98', hlA: .5, inner: c => {
      shape(c, blob([[1330, 430], [1440, 444], [1520, 500], [1548, 600], [1540, 720], [1130, 720], [1126, 620], [1170, 510], [1240, 450]]), '#f5628f', (c, p) => { softEdge(c, p, 0, 26, '#ff8f9d', .5, 6); softEdge(c, p, -16, 0, '#d83a86', .5, 5); });
      fill(c, blob([[1420, 420], [1500, 430], [1552, 482, .2], [1500, 500], [1440, 450]]), alpha('#d83a94', .55));
    } });
    at(c, 1286, 202 - (o.jump || 0), { s: .58, r: -.1 + (o.crownR || 0) }, c => Mo.crown(c));
    at(c, 1332, 286, { s: .585, r: o.headR }, c => Mo.face(c, { look: o.look, lid: o.lid, mouth: o.mouth, low: o.low || 0, chin: C.body, browY: o.browY || 0 }));
  });
  // megaphone, kicked by every shout
  at(c, 1168 - o.shout * 5, 344, { r: Math.sin(t * 22) * .006 * o.shout + o.tilt, s: 1 + o.shout * .035 }, c => { c.translate(-1168, -344);
    fill(c, rr(1080, 390, 26, 130, 12), '#a81f3c');
    shape(c, L.rpoly([[930, 238, 6], [1098, 298, 6], [1140, 300, 20], [1172, 322, 20], [1172, 362, 20], [1140, 388, 20], [1090, 392, 6], [930, 448, 6]], 6), '#ff5a4f', (c, p) => { softEdge(c, p, 0, -36, '#c22a48', .75, 7); edge(c, p, 0, 8, '#ff8a6a', .7); fill(c, L.poly([[1098, 280], [1140, 280], [1136, 400], [1090, 400]]), alpha('#d92c43', .75)); });
    shape(c, ell(934, 343, 52, 106, .05), '#ff5f52', c => edge(c, ell(934, 343, 52, 106, .05), -5, 0, '#ff9a78', .6)); shape(c, ell(938, 343, 34, 86, .05), '#8d1a52', (c, p) => { softEdge(c, p, 16, 0, '#e0405a', .7, 6); softEdge(c, p, -12, 0, '#4a0f4a', .7, 5); });
  });
  Mo.skin(c, blob([[1060, 404], [1100, 398], [1140, 404], [1150, 430], [1130, 444], [1146, 470], [1120, 494], [1090, 526], [1036, 520], [1016, 476], [1026, 432]]), { sh: [-10, -18], shA: .6, hl: [6, 8], hlCol: '#d03aa0' }); for (const y of [436, 466, 490]) stroke(c, curve([[1078, y + 4], [1104, y - 4], [1130, y - 2]]), '#80196f', 7);
  // near arm folded on the belly, big mitten fingers
  at(c, 0, br * .5 + o.shout * 4, c => { Mo.skin(c, blob([[1604, 392], [1654, 470], [1664, 530], [1634, 584], [1580, 606], [1500, 604], [1440, 606], [1406, 596], [1404, 574], [1424, 560], [1398, 548], [1396, 520], [1430, 506], [1434, 480], [1462, 470], [1486, 492], [1540, 482], [1560, 440]]), { sh: [-14, -24], shA: .55, hl: [8, 14], hlCol: '#c42c96' }); stroke(c, curve([[1424, 560], [1444, 556], [1462, 552]]), '#80196f', 7); });
  // legs with round soles over the edge
  for (const [x, y, k, s] of [[1132, 700, 0, 1], [1480, 716, 1.7, -1]]) { const sw = Math.sin(t * 2.4 + k) * .07 + o.shout * .05 * s; fill(c, ell(x + 18, y + 118, 82, 68), alpha('#0d0640', .5)); at(c, x, y - 90, { r: sw }, c => { Mo.skin(c, blob([[-58, 0], [0, -18], [58, 4], [70, 90], [84, 128], [84, 160], [40, 190], [-40, 190], [-88, 160], [-94, 120], [-74, 84]]), { sh: [-12, -16], shA: .5, hl: [16, 0], hlCol: '#c92f98', hlA: .45 }); shape(c, ell(-3, 156, 88, 40), '#8a1d7c', (c, p) => softEdge(c, p, 0, 16, '#a3258a', .8, 5)); }); }
}
exports.finish = { vig: .35 };
exports.draw = (c, t, T) => {
  const beats = [0, .2, .42, .96, 1.26, 1.48, 1.84, 2.18, 2.4, 2.72], z = 1 + t * .008; let shout = 0; for (const b of beats) shout = Math.max(shout, t > b ? Math.exp(-(t - b) * 5.5) * Math.min(1, (t - b) * 18) : 0);
  L.cam(c, { x: 960 + t * 3, y: 540 + t * 2, z }, c => {
    layer(c, 'mega:sky', sky); L.stars(c, t, { n: 46, seed: 12, h: 460, max: 3, a: .55, cross: .7, col: '#c9c6ff' });
    cloud(c, 232 + t * 5, 270, 326, '#451a86', '#6a2ca0'); cloud(c, 1838 - t * 5, 224, 330, '#3f1a80', '#5e2898'); layer(c, 'mega:bc', backClouds); cloud(c, 724 + t * 6, 612, 192, '#cf3f98', '#a834a0');
    const hop = E.back(inv(-.2, .5, t)); at(c, 374, 700, { s: 1, r: Math.sin(t * 1.6) * .012 - shout * .012 }, c => { c.translate(-374, -700 + 0 * hop); c.drawImage(L.cached('mega:earth', 700, 760, earth), 0, 0); });
    layer(c, 'mega:fc', frontClouds); layer(c, 'mega:wall', wall);
    king(c, t, { shout, tilt: wob(t * 1.1, 2) * .02, headR: wob(t, 6) * .03 - shout * .02, jump: shout * 12, crownR: shout * .08, look: kf(t, [[0, [-.25, .2]], [1.6, [-.25, .2]], [1.75, [-.4, .1]], [2.15, [-.4, .1]], [2.25, [-.5, -.1]], [2.75, [-.5, 0]], [2.9, [-.25, .2]]]), lid: Math.max(kf(t, [[0, .52], [.5, .42], [1, .36], [1.5, .3], [2.1, .28], [2.7, .3], [3.3, .5]]), 1 - blink(t, [1.98, 2.86], .2)), browY: shout * 12,
      mouth: Mo.mouthAt(t, [[0, 'smirk'], [.18, 'grin'], [.36, 'smirk'], [.46, 'big'], [.8, 'grin'], [.96, 'big'], [1.2, 'smirk'], [1.28, 'big'], [1.45, 'grin'], [1.52, 'big'], [1.78, 'smirk'], [1.86, 'big'], [2.08, 'smirk'], [2.2, 'big'], [2.4, 'grin'], [2.46, 'big'], [2.68, 'smirk'], [2.76, 'big'], [3, 'grin']], .1) });
    // sound rings travel from the horn to the planet
    for (let i = 0; i < 12; i++) { const u = (t - i * .3 + .1) / 1.25; if (u <= 0 || u >= 1) continue; const e = 1 - Math.pow(1 - u, 1.6), x = lerp(884, 372, e), y = lerp(343, 322, e); stroke(c, ell(x, y, lerp(44, 104, e), lerp(112, 286, e), .02), alpha(mix('#ff5a4f', '#efc08a', clamp(u * 2.2)), clamp(u * 9) * (1 - Math.pow(u, 2.2)) * .95), lerp(17, 5, e)); }
    L.textPop(c, 'kurzgesagt', 366, 752, 68, '#b7a2ff', t - .02, { per: .045 });
    L.dust(c, t, { n: 16, a: .45 });
  });
};
