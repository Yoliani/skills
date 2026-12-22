const L = require('../lib'), { moon } = require('../rigs/sky');
const { W, H, lerp, clamp, inv, E, kf, wob, blink, at, fill, stroke, shape, softEdge, edge, dab, glow, blob, curve, ell, rr, poly, lg, alpha, layer } = L;
const RY = 560, NAIL = '#ffc2ae';
const room = c => { // 2300x1300, drawn from -180,-110: wooden table seen from above, lamp pool in the middle
  c.fillStyle = '#6a2b3e'; c.fillRect(0, 0, 2300, 1300); const r = L.rng(5);
  for (let j = 0; j < 7; j++) { const y = j * 190 - 20, p = rr(-20, y, 2340, 184, 6), col = ['#7a3341', '#6f2d40', '#83393f'][j % 3]; shape(c, p, col, (c, p) => { softEdge(c, p, 0, 5, '#b8583f', .5, 4); softEdge(c, p, 0, -14, '#451a3c', .6, 6); for (let i = 0; i < 9; i++) { const x = r() * 2200, w = 160 + r() * 420, yy = y + 24 + r() * 130; stroke(c, curve([[x, yy], [x + w / 2, yy + (r() - .5) * 22], [x + w, yy]]), alpha(r() < .5 ? '#4f1f3a' : '#a34a3e', .4), 4 + r() * 4); } }); }
  dab(c, 1250, 560, 1150, 760, '#ff9a4a', .75); dab(c, 1300, 480, 640, 420, '#ffc46a', .5); dab(c, 40, 1200, 900, 600, '#1d0c48', .85); dab(c, 2260, 1240, 700, 520, '#1d0c48', .8); dab(c, 60, 60, 800, 380, '#1d0c48', .6);
};
const ruler = c => { // 2300x240, top edge at y = 30
  L.blurFill(c, rr(-40, 52, 2400, 172, 10), alpha('#2a0c34', .75), 16);
  shape(c, rr(-40, 30, 2400, 150, 10), '#fbab22', (c, p) => { softEdge(c, p, 0, -26, '#d9602a', .7, 8); edge(c, p, 0, 6, '#fff0b0', .9); L.brushy(c, 0, 40, 2300, 130, '#ffd060', 30, .16, 3); for (let i = 0; i < 116; i++) { const big = i % 10 === 0, mid = i % 5 === 0; c.fillStyle = '#5a1f4c'; c.fillRect(20 + i * 20, 36, big ? 6 : 4, big ? 62 : mid ? 44 : 28); if (big) L.text(c, String(i / 10), 23 + i * 20, 150, 46, '#5a1f4c'); } });
};
const finger = c => { // 1500x480: a giant finger from the left; its tip ends at x = 1120, axis y = 250
  const p = blob([[-60, 40, 0], [300, 52], [620, 66], [880, 78], [1040, 108], [1112, 180], [1120, 252], [1100, 330], [1020, 402], [860, 430], [600, 440], [300, 452], [-60, 470, 0]]);
  L.blurFill(c, p, alpha('#2a0c34', .8), 24, 10, 34);
  shape(c, p, '#ee8f6c', (c, p) => { softEdge(c, p, 0, -52, '#a8405a', .85, 14); softEdge(c, p, 0, 20, '#ffc08a', .7, 8); dab(c, 760, 170, 420, 90, '#ffb58c', .7); for (const [x, k] of [[330, 1], [372, .8], [414, .6]]) stroke(c, curve([[x, 130], [x + 26 * k, 240], [x - 4, 352]]), alpha('#a8405a', .6), 10); });
};
exports.finish = { vig: .45, vigCol: '#1a0838' };
exports.draw = (c, t) => {
  const go = kf(t, [[.35, 0, E.lin], [3.95, 1, E.lin]]), nail = lerp(1070, 1300, go), dash = kf(t, [[1.0, 0], [1.5, 1], [2.3, 1], [2.85, 0]]), mx = nail - 10 + dash * 118;
  L.cam(c, { x: 960 + t * 16, y: 540 - t * 3, z: 1.03 + t * .012 }, c => {
    layer(c, 'nail:room', room, -180, -110, 2300, 1300);
    // finger first, then the nail that grows out over its tip
    const br = Math.sin(t * 2.2) * 2; layer(c, 'nail:finger', finger, 0, 660 + br, 1500, 480);
    const tip = nail + 34, y = 890 + br, N = blob([[842, y - 88], [930, y - 118], [1060, y - 120], [tip - 40, y - 104], [tip, y - 48], [tip + 8, y], [tip, y + 48], [tip - 40, y + 104], [1060, y + 120], [930, y + 118], [842, y + 88], [818, y]]);
    fill(c, blob([[1040, y - 96], [tip - 40, y - 78], [tip + 12, y + 30], [tip - 22, y + 134], [1040, y + 142]]), alpha('#5a1a40', .45));
    shape(c, N, NAIL, (c, p) => { fill(c, blob([[1062, y - 130, 0], [2000, y - 130, 0], [2000, y + 130, 0], [1062, y + 130, 0], [1096, y + 66], [1106, y], [1096, y - 66]]), '#fff1d6'); fill(c, ell(838, y, 62, 78), '#ffe0cc'); softEdge(c, p, 0, -26, '#d9705a', .6, 8); softEdge(c, p, 0, 10, '#fff6e0', .8, 5); fill(c, blob([[900, y - 84], [1160, y - 88], [1200, y - 74], [1150, y - 62], [900, y - 62]]), alpha('#ffffff', .6)); });
    for (let i = 0; i < 3; i++) { const u = (t * .9 + i / 3) % 1; if (t > .4) stroke(c, curve([[tip + 34 + u * 54, y - 44], [tip + 48 + u * 54, y], [tip + 34 + u * 54, y + 44]]), alpha('#fff0c8', .75 * Math.sin(u * Math.PI)), 7); }
    layer(c, 'nail:ruler', ruler, -180, RY - 30, 2300, 240);
    // level line between the Moon and the nail
    const lvl = 1 - clamp(dash * 4); if (t > .3 && lvl > 0) for (let i = 0; i < 5; i++) fill(c, rr(tip - 3, RY + 196 + i * 13, 6, 8, 3), alpha('#fff0c8', .8 * lvl));
    // tiny Moon marching along the ruler's edge
    const s = .98, ph = go * 3.6 + dash * 1.9; dab(c, mx + 10, RY + 6, 110, 16, '#5a1a3a', .7);
    moon(c, mx, RY + 4 - 132 * s, { t, s, step: ph, gait: inv(.35, .6, t), lit: '#fff0dc', dark: '#b0688c', rim: '#fff3c8', rimAt: [-4, 5], r: dash * .1, look: kf(t, [[0, [.5, 0]], [.72, [.5, 0]], [.9, [.05, .85]], [1.12, [.05, .85]], [1.3, [.6, .05]], [2.72, [.6, .1]], [2.92, [-.15, .8]], [3.4, [-.15, .8]], [3.6, [.4, .1]]]), lid: 1 - blink(t, [.78, 2.2, 3.45], .18) + .3 * inv(2.9, 3.05, t) * (1 - inv(3.5, 3.6, t)), brow: kf(t, [[.85, 0], [.98, 10, E.back], [1.2, 0]]), worry: kf(t, [[.8, 0], [1, .8], [1.3, -.7], [2.6, -.4], [2.95, .7]]), mouth: t < .85 ? 'smile' : t < 1.15 ? 'o' : t < 2.75 ? 'smirk' : t < 3.45 ? 'sad' : 'flat', sweat: t > 1.35 && t < 3.3 ? (t - 1.35) * 1.5 : 0 });
    L.dust(c, t, { n: 26, a: .5, col: '#ffd9a0' });
  });
};
