const L = require('../lib'), { moon, earth } = require('../rigs/sky');
const { W, H, lerp, clamp, inv, E, kf, wob, blink, at, fill, stroke, shape, softEdge, edge, dab, glow, blob, ell, rr, poly, lg, alpha, layer } = L;
const space = c => { // 2200x1300, drawn from -140,-110
  c.fillStyle = lg(c, 0, 0, 0, 1300, ['#070a4a', '#160d5c', '#32127a', '#6a1f8e']); c.fillRect(0, 0, 2200, 1300);
  dab(c, 300, 1250, 1300, 560, '#e8468c', .55); dab(c, 120, 1330, 760, 380, '#ff9a4a', .6); dab(c, 1600, 330, 900, 420, '#1f2ba0', .55);
  for (const [x, y, w] of [[1330, 200, 420], [180, 210, 300]]) L.stratus(c, x, y, w, '#2b1470'); L.brushy(c, 0, 0, 2200, 1300, '#8a4ad0', 40, .05, 4);
};
exports.finish = { vig: .4 };
exports.draw = (c, t) => {
  const out = E.out(inv(1.62, 2.12, t)), gait = Math.max(0, t - .95), go = kf(t, [[.9, 0], [1.2, .06], [4.3, 1]]), mx = lerp(1165, 1430, go), my = 470 - go * 60 + Math.sin(t * 1.7) * 6, tug = Math.exp(-Math.max(0, t - 2.12) * 7) * Math.sin((t - 2.12) * 38) * (t > 2.12 ? 1 : 0);
  L.cam(c, { x: 960 + t * 9, y: 540, z: 1.02 + t * .009 }, c => {
    layer(c, 'leaving:space', space, -140, -110, 2200, 1300); L.stars(c, t, { n: 90, seed: 8, x: -80, y: -60, w: 2080, h: 1200, max: 3.2, a: .75, cross: .2 });
    at(c, 1760 - t * 3, 880, { r: -.35 }, c => { stroke(c, 'M-120,0 A120,26 0 0 1 120,0', '#8a4a9c', 13); shape(c, ell(0, 0, 66), '#c9508c', (c, p) => { softEdge(c, p, -18, 14, '#5a1f86', .8, 8); edge(c, p, 3, -3, '#ffb890', .7); }); stroke(c, 'M-120,0 A120,26 0 0 0 120,0', '#e88aa0', 13); });
    // tape measure from Earth to the Moon's heel, lying behind both
    if (out > 0) { const a = [690, 505], b = [mx - 92, my + 60], n = [lerp(a[0], b[0], out), lerp(a[1], b[1], out)], len = Math.hypot(n[0] - a[0], n[1] - a[1]), full = Math.hypot(b[0] - a[0], b[1] - a[1]); at(c, a[0], a[1], { r: Math.atan2(n[1] - a[1], n[0] - a[0]) + tug * .012 }, c => {
      shape(c, poly([[0, -23], [len, -23], [len, 23], [0, 23]]), '#fbab22', (c, p) => { softEdge(c, p, 0, -13, '#d9602a', .65, 5); edge(c, p, 0, 4, '#ffe9a0', .8); for (let i = 1; i * 13.5 < len; i++) { c.fillStyle = '#5a1f4c'; const big = i % 5 === 0; c.fillRect(i * 13.5, -23, big ? 4 : 2.6, big ? 25 : 14); } });
      fill(c, rr(len - 7, -32, 15, 64, 5), '#c9d2ff'); }); }
    earth(c, 470, 690, { s: 3.15, r: Math.sin(t * .9) * .015 + .04 * inv(2.4, 2.9, t), t, look: kf(t, [[0, [.75, -.35]], [2.4, [.85, -.4]], [2.55, [.5, -.1]], [3.0, [.5, -.1]], [3.15, [1, -.5]]]), lid: 1 - blink(t, [.7, 2.42, 3.85], .18), brow: kf(t, [[1.6, 0], [1.75, 7, E.back], [2.5, 5]]), worry: kf(t, [[.9, 0], [1.3, .5], [2.4, .6], [2.7, 1.2]]), mouth: t < 1.0 ? 'smile' : t < 1.7 ? 'flat' : t < 2.5 ? 'o' : 'sad' });
    moon(c, mx, my, { t, s: 1.45, r: -.06 + wob(t, 3) * .03 + tug * .02, step: gait * 1.15, gait: inv(.95, 1.25, t), look: kf(t, [[0, [-.95, .3]], [.82, [-.95, .3]], [1.0, [.5, 0]], [2.55, [.55, 0]], [2.75, [-.8, .25]], [3.4, [-.8, .25]], [3.6, [.55, -.1]]]), lid: Math.max(1 - blink(t, [.86, 2.62, 3.5], .18), .02), brow: kf(t, [[2.6, 0], [2.8, 6], [3.5, 0]]), worry: kf(t, [[.8, .9], [1, .2], [2.6, .2], [2.8, .9], [3.5, .3]]), mouth: t < .8 ? 'sad' : t < 2.6 ? 'flat' : t < 3.45 ? 'sad' : 'flat' });
    L.textPop(c, '4 cm a year', 870, 330, 88, '#ffe28a', t - 2.08, { per: .035 });
    L.twinkles(c, t, [[660, 180, 22, .1], [1810, 260, 18, .5], [1240, 900, 20, .8]], '#fff0c8'); L.dust(c, t, { n: 18, a: .4 });
  });
};
