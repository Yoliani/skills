const L = require('../lib'), Mo = require('../rigs/monster'); const { C } = Mo;
const { lerp, clamp, inv, E, kf, wob, blink, at, fill, stroke, shape, softEdge, edge, dab, glow, blob, curve, ell, rr, tube, poly, rpoly, lg, rg, alpha, mix, layer, Path2D } = L;
const HIT1 = 1.2, HIT2 = 1.98, BLOW = 2.62;
const bg = c => { c.fillStyle = lg(c, 0, 0, 1920, 500, ['#2a1468', '#1c1160', '#140d56']); c.fillRect(0, 0, 1920, 1080); fill(c, poly([[-20, -20], [270, -20], [1000, 420], [560, 742], [-20, 290]]), lg(c, 0, 100, 800, 600, ['#8a2f92', alpha('#4a1c7c', .5)])); dab(c, 120, 60, 520, 320, '#a83a9c', .5); dab(c, 1000, 350, 700, 480, '#3a1c86', .35); };
const desk = c => {
  c.fillStyle = lg(c, 0, 742, 0, 1080, ['#7e3030', '#6b2530', '#54193a']); c.fillRect(-100, 742, 2120, 400);
  const r = L.rng(3); for (const [y, h, col] of [[826, 70, '#8a3a30'], [908, 62, '#5c1d30'], [972, 68, '#4a1532'], [1038, 60, '#36102e']]) { c.fillStyle = alpha(col, .75); c.fillRect(-100, y, 2120, h); for (let i = 0; i < 9; i++) fill(c, rr(r() * 1900 - 60, y + r() * h, 160 + r() * 400, 4 + r() * 5, 4), alpha(r() > .5 ? '#a04a38' : '#3e1230', .28)); }
  c.fillStyle = alpha('#c0583c', .5); c.fillRect(-100, 742, 2120, 5); dab(c, 980, 800, 900, 120, '#b85038', .35);
};
const QUAD = [[702, 784], [1278, 782], [1448, 976], [513, 985]]; // paper in perspective
const S0 = [980, 880];
// map unit square to the paper so the drawing and the ink sit in perspective
function onPaper(c, fn) { c.save(); c.clip(poly(QUAD)); c.translate(980, 0); fn(c); c.restore(); }
const persp = (u, v) => { const k = lerp(.615, 1, v), y = 783 + 198 * Math.pow(v, 1.15); return [980 + u * 467 * k, y]; };
function paper(c) {
  fill(c, poly(QUAD.map(([x, y]) => [x + (x - 980) * .012, y + 9])), alpha('#2a0a24', .5)); shape(c, poly(QUAD), '#fde0b6', c => { dab(c, 1200, 960, 500, 90, '#e8b48e', .45); dab(c, 800, 800, 320, 60, '#fff2d8', .6); });
  c.save(); c.clip(poly(QUAD));
  shape(c, blob([[736, 905, .5], [752, 872], [800, 850], [870, 845], [960, 852], [1030, 872], [1100, 890], [1160, 884], [1196, 864, .5], [1212, 872, .5], [1200, 902], [1160, 926], [1090, 940], [1000, 947], [880, 947], [780, 938]]), '#7f8fd0', c => { fill(c, blob([[720, 914], [860, 914, .4], [930, 938, .4], [1010, 945], [1120, 932], [1100, 980], [700, 980]]), '#c9cdea'); });
  fill(c, blob([[912, 925, .3], [990, 922], [1028, 946, .2], [960, 948]]), '#6b7cc4'); fill(c, blob([[1200, 870, .3], [1158, 862], [1142, 842, .3], [1180, 838], [1212, 852], [1240, 840], [1264, 844, .3], [1252, 862], [1214, 872, .3]]), '#7f8fd0'); fill(c, ell(849, 898, 9, 5), '#3a3f98');
  for (const [x, y, w, h, r] of [[915, 810, 24, 11, 0], [878, 822, 24, 8, .3], [948, 822, 22, 8, -.3], [912, 834, 7, 10, 0]]) fill(c, ell(x, y, w, h, r), '#9cc4ea'); c.restore();
}
function ink(c, str, y, size, k, seed) { if (k <= 0) return; c.save(); c.clip(poly(QUAD)); c.translate(978, y); const s = 1 + (1 - k) * .12; c.scale(s, s * .8); c.transform(1, 0, -.16, 1, 0, 0); c.rotate(-.03); c.font = `${size}px KMont900`; c.textAlign = 'center'; c.lineJoin = 'round'; c.strokeStyle = '#fff0d6'; c.lineWidth = 16; c.strokeText(str, 0, 0); c.fillStyle = '#d61f2c'; c.fillText(str, 0, 0); c.restore(); }
// stamp with the gripping fist. Origin = centre of the rubber face. tilt 0 upright .. 1 shown to camera
function stamp(c, tilt) {
  const face = tilt > .06;
  at(c, 0, 0, { r: .2 * tilt }, c => {
    const ry = 78 * tilt + 6, H = 112; // base is a short cylinder seen from slightly below
    fill(c, new Path2D(rr(-198, -H, 396, H, 0)), 'rgba(0,0,0,0)');
    // handle
    shape(c, rpoly([[-34, -300], [34, -300], [46, -170], [74, -150], [78, -96], [-78, -96], [-74, -150], [-46, -170]], 8), '#7d3c26', (c, p) => { softEdge(c, p, -24, 0, '#5a2420', .7, 6); softEdge(c, p, 10, 0, '#a8583a', .5, 4); });
    shape(c, ell(0, -392, 102, 92), '#a65a36', (c, p) => { softEdge(c, p, -30, -30, '#7a3226', .75, 8); dab(c, -38, -432, 52, 34, '#e09a68', .8); });
    // base
    const B = new Path2D(); B.moveTo(-198, -10); B.lineTo(-186, -H + 6); B.quadraticCurveTo(-160, -H - 24 - ry * .15, 0, -H - 30 - ry * .15); B.quadraticCurveTo(160, -H - 24 - ry * .15, 186, -H + 6); B.lineTo(198, -10); B.ellipse(0, -8, 198, ry, 0, 0, Math.PI); B.closePath();
    shape(c, B, '#b3643c', (c, p) => { softEdge(c, p, -40, 0, '#7e3a2a', .75, 7); softEdge(c, p, 14, 14, '#d08a58', .55, 5); c.fillStyle = alpha('#8a4430', .35); c.fillRect(-52, -220, 5, 230); c.fillRect(72, -220, 5, 230); });
    if (face) { fill(c, ell(0, -6, 198, ry), '#6a2a24'); shape(c, ell(-2, -3, 178, ry * .86), '#e0231f', (c, p) => { softEdge(c, p, 0, 20 * tilt, '#a81226', .6, 6); dab(c, -60, 20 * tilt, 110, 40 * tilt, '#ff5a40', .55); }); }
    // fist
    Mo.skin(c, blob([[-150, -330], [-120, -372], [-74, -366], [-52, -320], [-66, -262], [-112, -246], [-146, -276]]), { col: '#b8268c', sh: [-8, -12], shA: .5 });
    Mo.skin(c, blob([[-78, -352], [-20, -400], [60, -394], [112, -340], [116, -262], [96, -190], [44, -150], [-10, -176], [-54, -190], [-90, -232], [-82, -280], [-60, -300]]), { col: '#c42a94', sh: [-14, -18], shA: .5, hl: [10, 16], hlCol: '#e04aa4', hlA: .4 });
    stroke(c, curve([[-62, -292], [-10, -306], [44, -292], [72, -262]]), '#8a1c78', 9); stroke(c, curve([[-50, -186], [-6, -196], [40, -172]]), '#8a1c78', 7);
  });
}
exports.finish = { vig: .35 };
exports.draw = (c, t, T) => {
  // stamp hand position: [x, y, tilt]
  const P = kf(t, [[0, [1420, 520, 1]], [.45, [1428, 508, 1]], [.8, [1424, 540, 1]], [1.02, [1412, 470, 1], E.out], [HIT1, [978, 930, 0], E.in], [HIT1 + .12, [978, 930, 0]], [HIT1 + .36, [1310, 520, 1], E.out], [1.72, [1372, 545, 1]], [1.84, [1340, 470, 1], E.out], [HIT2, [985, 976, 0], E.in], [HIT2 + .12, [985, 976, 0]], [HIT2 + .36, [1190, 560, 1], E.out], [2.75, [1440, 560, 1], E.io], [3, [1448, 580, 1]]]);
  const hit = b => t > b ? Math.exp(-(t - b) * 9) * Math.cos((t - b) * 40) : 0, shake = hit(HIT1) + hit(HIT2), sq = kf(t, [[0, 0], [.75, 0], [1.02, -26], [HIT1, 34, E.in], [1.5, 0, E.back], [1.72, 0], [1.84, -20], [HIT2, 34, E.in], [2.3, 0, E.back], [2.6, 8], [3, 14]]), br = Math.sin(t * 2.8) * 4;
  const puffK = t - BLOW;
  L.cam(c, { x: 960 + shake * 4, y: 540 + shake * 14 - 0, z: 1.015 + t * .006 }, c => {
    c.drawImage(L.cached('stamp:bg', 1920, 1080, bg), -40, -26, 2000, 1125);
    // resting arm
    Mo.skin(c, blob([[470, 432], [330, 462], [210, 520], [120, 600], [80, 680], [92, 780], [400, 800], [440, 620]]), { sh: [14, -24], shA: .75 }); fill(c, blob([[410, 455, .3], [255, 520, .3], [385, 605, .3], [450, 540]]), alpha('#7d1a6e', .8));
    const far = t < HIT1 - .06 || t > HIT1 + .2 && t < HIT2 - .06 || t > HIT2 + .24; // arm behind the body while raised
    const arm = c => { const sx = 1360, sy = 470, hx = P[0] + 60, hy = P[1] - 260; Mo.skin(c, L.hose([[sx - 60, sy], [lerp(sx, hx, .55) + 150, Math.max(sy, hy + 110) + 20], [hx + 20, hy + 40]], 172), { col: '#8d1d7a', sh: [-20, -20], shA: .6 }); };
    if (P[2] > .5) arm(c);
    at(c, 940, 760, { sx: 1 - sq * .0006, sy: 1 - sq * .0016 - br * .0012 }, c => { c.translate(-940, -760 + sq * .5);
      at(c, 610, 178, { r: -.14 }, c => Mo.horn(c, -1)); at(c, 1126, 108, { r: .04 }, c => Mo.horn(c, 1));
      Mo.skin(c, blob([[920, 90], [1050, 112], [1160, 176], [1270, 280], [1370, 420], [1450, 560], [1500, 740], [1500, 1000, .2], [370, 1000, .2], [372, 720], [390, 580], [440, 430], [540, 290], [660, 182], [790, 116]]), { sh: [-24, -6], shA: .35, inner: c => { dab(c, 900, 640, 700, 260, '#e2329a', .75); dab(c, 640, 160, 280, 190, '#9a2ea4', .4); shape(c, blob([[900, 540], [1140, 470], [1300, 520], [1400, 640], [1440, 760], [1440, 1000], [440, 1000], [450, 680], [560, 560], [680, 492]]), '#fb7592', (c, p) => { softEdge(c, p, 0, 30, '#ff9a9c', .45, 6); }); shape(c, blob([[660, 480], [900, 430], [1160, 460], [1120, 505], [1010, 538], [890, 544], [770, 526]]), '#d92f92'); } });
      at(c, 768, 128 - Math.max(0, -sq) * .5 - Math.abs(shake) * 14, { r: -.14 + shake * .08 }, c => Mo.crown(c));
      const nod = kf(t, [[0, 0], [1.02, -8], [HIT1, 10], [1.5, 0], [2.6, 0], [2.7, 12], [3, 10]]);
      at(c, 902, 277 + nod, { r: -.06 + wob(t, 2) * .02 }, c => { Mo.face(c, { look: kf(t, [[0, [.3, 0]], [.1, [.3, 0]], [.25, [.15, .3]], [.85, [.05, .25]], [1.0, [.1, .4]], [1.5, [.1, .2]], [1.9, [.1, .4]], [2.35, [0, .3]], [3, [.1, .35]]]), lid: Math.max(kf(t, [[0, .22], [.2, .38], [.8, .24], [1.2, .3], [1.6, .28], [2.3, .55], [3, .56]]), kf(t, [[1.3, 0], [1.38, 1], [1.56, 1], [1.64, 0], [1.9, 0], [1.96, 1], [2.16, 1], [2.26, 0]])), low: kf(t, [[0, 0], [.2, .5], [1, .25], [1.6, .2], [2.4, .5]]), browY: kf(t, [[0, 6], [1, 16], [1.2, -4], [1.6, 4], [1.9, 14], [2, -4], [3, 0]]),
        mouth: Mo.mouthAt(t, [[0, 'big'], [.14, 'talk'], [.4, 'small'], [.62, 'talk'], [1.08, 'grin'], [1.2, 'big'], [1.62, 'smirk'], [1.8, 'talk'], [1.92, 'grin'], [2.0, 'big'], [2.32, 'smirk'], [2.5, 'talk'], [BLOW - .06, 'o']], .12) }); if (t > BLOW) stroke(c, ell(0, 172, 46, 58), '#6d1d7e', 13); });
    });
    layer(c, 'stamp:desk', desk, -60, 0, 2040, 1080);
    // fingers drumming on the table
    fill(c, ell(386, 790, 234, 22), alpha('#3a0c28', .55)); const tap = i => -Math.pow(Math.max(0, Math.sin(t * 7 - i * .8)), 5) * 20 * (t < 1 || t > 2.6 ? 1 : 0);
    fill(c, tube([[560, 716], [600, 738]], 60, 54), '#8d1d7a');
    Mo.skin(c, blob([[150, 740], [180, 690], [260, 644], [380, 624], [500, 646], [566, 700], [580, 750], [400, 760]]), { col: '#c22a92', sh: [0, -8], shA: .3, hl: [8, 14], hlCol: '#dc48a4', hlA: .4 });
    [[268, 0], [412, 1], [540, 2], [196, 3]].forEach(([x, i]) => Mo.skin(c, tube([[x + 20 - (i === 3 ? -14 : 0), 706 + tap(i)], [x + 4, 748 + tap(i)], [x - 6, i === 3 ? 752 : 766]], 104 - (i === 3) * 24, 90 - (i === 3) * 26), { col: '#c22a92', sh: [-14, -10], shA: .42, hl: [6, 10], hlCol: '#dc48a4', hlA: .3 }));
    for (const x of [320, 458]) stroke(c, curve([[x - 6, 708], [x + 14, 730], [x + 22, 764]]), '#8a1c78', 10);
    at(c, 0, Math.abs(shake) * -8, c => { paper(c); ink(c, "you didn't", 852, 82, E.out(inv(HIT1, HIT1 + .15, t)), 1); ink(c, 'create', 935, 92, E.out(inv(HIT2, HIT2 + .15, t)), 2); });
    // shadow of the stamp on the table
    const hgt = clamp((930 - P[1]) / 430); if (P[0] < 1330) fill(c, ell(P[0] - 0, 925, 200, 34), alpha('#3a1a50', .5 * (1 - hgt)));
    if (P[2] <= .5) { const hx = P[0] + 40, hy = P[1] - 250; Mo.skin(c, L.hose([[1300, 560], [lerp(1340, hx, .35) + 40, 640], [hx + 40, hy + 40]], 176), { col: '#a3228a', sh: [-20, -30], shA: .7 }); }
    at(c, P[0], P[1], { r: P[2] ? 0 : 0, s: 1 }, c => stamp(c, P[2]));
    // ink splats and dust on each hit
    for (const [b, y, sd] of [[HIT1, 920, 3], [HIT2, 970, 8]]) { const u = t - b; if (u < 0 || u > .75) continue; const r = L.rng(sd); for (let i = 0; i < 26; i++) { const s = i % 2 ? 1 : -1, v = 260 + r() * 520, x = P[0] * 0 + 980 + s * (190 + v * u * (1.3 - u)), yy = y - (r() * 420) * u + 1100 * u * u - r() * 10; fill(c, ell(x, Math.min(yy, y - 34 + L.hash(i * 3.7 + sd) * 84), 4 + r() * 7, 3 + r() * 5), alpha('#d61f2c', 1 - u / .75)); } for (let i = 0; i < 12; i++) { const s = i % 2 ? 1 : -1; fill(c, ell(980 + s * (180 + E.out(u / .75) * (90 + r() * 120)), y - r() * 26 - u * 26, 18 + r() * 24 + u * 20, 14 + r() * 16 + u * 12), alpha('#f3c69c', .55 * (1 - u / .75))); } }
    // blowing the ink dry
    if (puffK > 0) for (let i = 0; i < 5; i++) { const u = ((puffK * 3.2 + i * .23) % 1), x0 = 914 - i * 8 + (i - 2) * 26 * u; stroke(c, curve([[lerp(914, x0 - 34, u), lerp(500, 740, u)], [lerp(912, x0 - 50, u), lerp(530, 800, u)]]), alpha('#ffe4ee', .75 * Math.sin(u * Math.PI)), 9); }
    L.dust(c, t, { n: 16, a: .45 });
  });
};
