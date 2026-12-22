const L = require('../lib'), { moon } = require('../rigs/sky'), { person } = require('../people');
const { W, H, lerp, clamp, inv, E, kf, wob, blink, at, fill, stroke, shape, softEdge, edge, dab, glow, blob, curve, ell, rr, poly, tube, lg, alpha, layer } = L;
const sky = c => { // 2200x1400, drawn from -140,-160
  c.fillStyle = lg(c, 0, 0, 0, 1300, ['#070a4a', '#101a78', '#2a2fa8', '#6a4fc8', '#a86ad0']); c.fillRect(0, 0, 2200, 1400); dab(c, 1450, 520, 1050, 760, '#4a8cff', .6);
  for (const [x, y, w, f] of [[150, 330, 460, 1], [2050, 300, 260, -1], [760, 190, 300, 1]]) L.stratus(c, x, y, w, '#1f2792', f);
};
const far = c => { // hills, sea of mist and a sleeping village; same origin as the sky
  shape(c, blob([[-60, 1130, 0], [240, 1010], [560, 1070], [900, 990], [1300, 1060], [1700, 970], [2260, 1080, 0], [2260, 1420, 0], [-60, 1420, 0]]), '#4a3fb0', (c, p) => { softEdge(c, p, -6, 16, '#8fa0ff', .6, 6); dab(c, 1450, 1040, 620, 130, '#7f9cff', .5); });
  shape(c, blob([[-60, 1230, 0], [360, 1180], [800, 1220], [1240, 1130], [1720, 1160], [2260, 1100, 0], [2260, 1420, 0], [-60, 1420, 0]]), '#2c2788', (c, p) => { softEdge(c, p, -5, 14, '#6f86f0', .6, 6); });
  const r = L.rng(4); for (let i = 0; i < 9; i++) { const x = 1330 + i * 78 + r() * 30, y = 1146 + Math.sin(i * .8) * 8, h = 34 + r() * 34, w = 44 + r() * 18; shape(c, poly([[x, y + 20], [x, y - h], [x + w / 2, y - h - 30], [x + w, y - h], [x + w, y + 20]]), '#1c1a6a', (c, p) => edge(c, p, -3, 3, '#7f9cff', .6)); if (r() < .75) { const q = rr(x + w * .3, y - h * .75, w * .26, 14, 3); fill(c, q, '#ffc85a'); glow(c, x + w * .43, y - h * .6, 34, '#ff9a35', .5); } }
};
const hill = c => shape(c, blob([[-60, 930, 0], [300, 880], [700, 900], [1100, 1010], [1500, 1170], [1900, 1290], [2260, 1330, 0], [2260, 1420, 0], [-60, 1420, 0]]), '#1a2a6e', (c, p) => { softEdge(c, p, -14, 26, '#4f8cf0', .75, 10); edge(c, p, -3, 5, '#bfe6ff', .8); dab(c, 300, 1400, 1100, 360, '#0c0f48', .9); const r = L.rng(9); for (let i = 0; i < 46; i++) { const x = r() * 1500, y = 950 + r() * 380 + Math.max(0, x - 700) * .3; stroke(c, curve([[x, y], [x + 5, y - 16], [x + 14, y - 24]]), alpha('#3f6fd8', .55), 5); } });
function cat(c, x, y, s, t, up) { // seen from the side, looking up at the Moon; origin on the ground
  at(c, x, y, { s }, c => {
    const w = Math.sin(t * 2.6); stroke(c, curve([[-34, -12], [-74, -10 - w * 4], [-92, -44 - w * 12], [-78 + w * 10, -66 - w * 10]]), '#141048', 13);
    const paint = (p, sh) => shape(c, p, '#1b1657', (c, p) => { softEdge(c, p, -7, 6, '#4f7ae0', .55, 5); edge(c, p, -2.5, 2, '#bfe6ff', .8); });
    paint(blob([[-40, 0, .3], [-46, -34], [-24, -70], [6, -92], [26, -74], [30, -34], [34, 0, .3]])); at(c, 12, -96, { r: -.34 * up }, c => { paint(blob([[-26, 4], [-28, -20], [-26, -46, 0], [-10, -30], [8, -30], [22, -46, 0], [26, -18], [30, -4], [16, 12], [-10, 14]])); fill(c, ell(14, -10, 4, 5.5 * Math.max(.15, blink(t, [1.1, 3.7]))), '#ffe28a'); });
  });
}
exports.finish = { vig: .4 };
exports.draw = (c, t) => {
  const up = E.back(inv(1.12, 1.5, t)), w = E.back(inv(1.98, 2.3, t)), wag = Math.sin((t - 2.0) * 13) * w, mw = E.back(inv(2.6, 2.95, t)), rise = E.io(inv(3.0, 5.2, t)), mx = 1370 + rise * 46, my = 420 - rise * 34 + Math.sin(t * 1.5) * 6, ms = 2.25 - rise * .12;
  L.cam(c, { x: 960 + t * 3, y: 556 - t * 8, z: 1.03 + t * .006 }, c => {
    layer(c, 'wave:sky', sky, -140, -160, 2200, 1400); L.stars(c, t, { n: 80, seed: 21, x: -80, y: -120, w: 2080, h: 900, max: 3, a: .8, cross: .25, col: '#dfe6ff' });
    glow(c, mx, my, 640, '#5f9cff', .55); glow(c, mx, my, 380, '#cfe0ff', .45); for (const [r, a] of [[310, .09], [400, .06]]) fill(c, ell(mx, my, r + Math.sin(t * 1.4) * 5), alpha('#dfeaff', a));
    moon(c, mx, my, { t, s: ms, dir: -1, r: wob(t * .8, 5) * .03, lit: '#fff6ea', dark: '#a9b2ec', rim: '#ffffff', rimAt: [4, 4], look: kf(t, [[0, [-.4, -.3]], [2.2, [-.4, -.3]], [2.42, [.8, .75]], [5.1, [.75, .7]]]), lid: 1 - blink(t, [.8, 2.28, 3.9], .18), brow: kf(t, [[2.25, 0], [2.45, 9, E.back], [3.2, 4]]), worry: .55, mouth: t < 2.35 ? 'flat' : t < 2.6 ? 'o' : 'open', wave: mw, wag: (t - 2.6) * 1.9 });
    layer(c, 'wave:far', far, -140, -160, 2200, 1400); layer(c, 'wave:hill', hill, -140, -160, 2200, 1400);
    // telescope
    at(c, 268, 745, c => { for (const q of [[-34, 0], [30, 4], [2, 10]]) stroke(c, curve([[0, -118], [q[0] / 2, -60], q]), '#5a2a58', 9); at(c, 0, -124, { r: -.42 }, c => { shape(c, rr(-62, -14, 78, 28, 6), '#c8403f', (c, p) => { softEdge(c, p, 0, -9, '#7a1f4c', .7, 5); edge(c, p, 0, 3, '#ffc0b0', .8); }); shape(c, rr(8, -20, 66, 40, 7), '#ea4a3c', (c, p) => { softEdge(c, p, 0, -12, '#8f2340', .7, 5); edge(c, p, -3, 3, '#ffd9d0', .9); }); }); });
    // child: talks to the cat, looks up, waves with the whole body
    const hop = Math.max(0, Math.sin((t - 2.0) * 13)) * 7 * w * (t < 4.2 ? 1 : 0), sh = [470, 757];
    fill(c, ell(sh[0], sh[1] + 2, 78, 10), alpha('#080a3c', .6));
    person(c, sh[0], sh[1] - hop, { s: 1.5, dir: 1, style: 'curly', hair: '#5a2350', skin: '#e89a78', top: '#fbab22', pants: '#3a2a90', shoes: '#c8403f', lean: lerp(.12, -.1, up), head: lerp(.24, -.32, up) + wag * .03, hip: [wag * 2, -91], footB: [-12, 0], footF: [13, 0], handF: [lerp(12, 44, w) + wag * 24, lerp(-84, -218, w) + Math.abs(wag) * 8], elbowF: -1, handB: [lerp(26, 30, up), -92 + Math.sin(t * 2.5)], light: '#dff0ff', smile: true });
    cat(c, 640, 779, 1.08, t, up);
    for (const [x, y, k] of [[180, 800, 0], [770, 860, 1], [560, 880, 2.2], [900, 920, 3.1]]) { const g = .5 + .5 * Math.sin(t * 2.2 + k * 2); glow(c, x + wob(t * .6, k) * 40, y + wob(t * .5, k + 9) * 26, 26, '#ffe07a', .8 * g); fill(c, ell(x + wob(t * .6, k) * 40, y + wob(t * .5, k + 9) * 26, 4), alpha('#fff6c0', g)); }
    L.dust(c, t, { n: 16, a: .4, col: '#dfe6ff' });
  });
  const out = inv(4.6, 5.08, t); if (out > 0) { c.fillStyle = alpha('#04021c', E.sine(out)); c.fillRect(0, 0, W, H); }
};
