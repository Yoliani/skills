const L = require('../lib'), G = require('../rigs/girl'), { whale } = require('../rigs/whale');
const { lerp, clamp, inv, E, kf, wob, blink, at, fill, stroke, shape, softEdge, edge, dab, glow, blob, curve, ell, rr, tube, poly, rpoly, lg, rg, alpha, mix, layer, sparkle } = L;
// perspective brick wall: rows fan out to the right
const wall = lit => c => {
  fill(c, L.rr(-100, -100, 2120, 1300, 0), lit ? '#2546c8' : '#161048'); const R = L.rng(12), row = (j, x) => { const l = -190 + j * 155, r = 40 + j * 118 - 10; return lerp(l, r, (x + 60) / 2040) - (j - 5) * 0; };
  for (let j = 0; j < 11; j++) { let x = -90 - R() * 160; while (x < 2020) { const w = (110 + R() * 210) * lerp(1.15, .8, clamp(x / 1900)), sk = -34 + 10 * (x / 1900), k = R(), dk = R() < .2; const q = [[x + 2, row(j, x) + 3], [x + w - 2, row(j, x + w) + 3], [x + w - 2 + sk, row(j + 1, x + w + sk) - 3], [x + 2 + sk, row(j + 1, x + sk) - 3]]; const col = lit ? mix(dk ? '#2a55d8' : '#4f86f4', '#7fb4ff', k * .5) : mix(dk ? '#211b58' : '#362c7a', '#2b2468', k); shape(c, poly(q), col, (c, p) => { softEdge(c, p, 3, 5, lit ? '#a9d4ff' : '#4f45a0', .3, 3); softEdge(c, p, -10, -16, lit ? '#1c3ec4' : '#161048', .4, 5); }); x += w; } }
  if (!lit) { c.fillStyle = lg(c, 0, 0, 1920, 200, [alpha('#0e0a3a', .5), alpha('#0e0a3a', .05), alpha('#0e0a3a', .4)]); c.fillRect(-100, -100, 2120, 1300); }
};
const ground = c => { fill(c, poly([[-100, 962], [2020, 1028], [2020, 1300], [-100, 1300]]), '#120d3c'); for (const [x, y, w, h] of [[60, 960, 150, 92], [170, 976, 60, 40], [1340, 1010, 40, 26], [1800, 1014, 240, 130], [1950, 1000, 200, 110], [1650, 1030, 90, 50]]) shape(c, ell(x, y, w, h), '#140e40', (c, p) => { edge(c, p, 0, 5, '#2a2a7a', .5); }); fill(c, poly([[-100, 980], [2020, 1046], [2020, 1300], [-100, 1300]]), '#100b38'); };
exports.finish = { vig: .35 };
exports.draw = (c, t, T) => {
  const born = 2.03, on = E.out(inv(born, born + .3, t)), sp = inv(.7, .85, t);
  // the idea: a spark climbs from the laptop, hesitates, then bursts into a whale
  const S = kf(t, [[.7, [468, 960]], [.98, [500, 870], E.out], [1.3, [546, 735]], [1.62, [512, 700]], [1.99, [560, 700], E.in]]);
  const lvl = Math.max(on, sp * .22);
  L.cam(c, { x: 960 + on * 4, y: 540, z: 1.0 + kf(t, [[0, 0], [1.93, .03], [2.08, .06, E.out], [3.2, .035]]), r: t > born ? Math.sin((t - born) * 30) * .004 * Math.exp(-(t - born) * 6) : 0 }, c => {
    layer(c, 'wh:dark', wall(false), 0, 0); if (on > 0) { c.save(); c.globalAlpha = on * .34; layer(c, 'wh:lit', wall(true), 0, 0); c.restore(); }
    if (on > 0) { // aurora ribbons and light pool
      glow(c, 1080, 480, 1250, '#1c5cff', .55 * on, 760); glow(c, 1150, 380, 760, '#2f9dff', .45 * on, 420);
      c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 4; i++) { const w = Math.sin(t * 1.3 + i) * 40, y = 60 + i * 210; const p = blob([[700 + i * 120, y - 260 + w, .5], [1100, y - 60 - w], [1500, y - 30 + w], [2100, y - 330], [2100, y - 220], [1520, y + 74 + w], [1080, y + 30 - w]]); c.fillStyle = lg(c, 700, 0, 2000, 0, [alpha('#4fb4ff', 0), alpha('#4fb4ff', .22 * on), alpha('#8fe0ff', .1 * on)]); c.fill(p); } c.restore(); }
    layer(c, 'wh:ground', ground, 0, 0); if (on > 0) { dab(c, 900, 1010, 1000, 60, '#2f6df0', .35 * on); }
    if (sp > 0 && t < born + .1) { const k = sp * (1 - inv(born, born + .1, t)), pl = 1 + .18 * Math.sin(t * 22); glow(c, S[0], S[1], 250 * pl, '#2f6dff', .6 * k); glow(c, S[0], S[1], 90 * pl, '#9fe0ff', .7 * k); }
    at(c, 366, 992, { s: 1.22 }, c => G.sitting(c, t, { glow: Math.max(on * .9, sp * .55), look: kf(t, [[0, [.2, -.1]], [.45, [.3, -.3]], [.75, [.5, .5]], [1, [.6, .2]], [1.4, [.6, -.3]], [1.9, [.5, -.4]], [3.2, [.45, -.45]]]), lid: Math.max(kf(t, [[0, .1], [.2, .3], [.55, .34], [.72, 0], [1.4, 0], [1.55, .25], [1.8, 0]]), 1 - blink(t, [.36, 2.95], .2)), brow: { l: [kf(t, [[.7, 0], [.9, -22], [1.5, 6], [1.9, -34]]), .1], r: [kf(t, [[.7, 0], [.9, -18], [1.5, 6], [1.9, -30]]), .12] }, mouth: t < .7 ? 'smile' : t < born ? 'small' : 'open', headR: kf(t, [[0, .16], [.7, .2], [1.3, .02], [2.2, -.08]]) + on * Math.sin(t * 2) * .02, sway: t > born ? -40 * Math.exp(-(t - born) * 4) : 0 }));
    if (sp > 0 && t < born) { sparkle(c, S[0], S[1], 34 + 8 * Math.sin(t * 20), '#eafcff', 1, .2); for (let i = 0; i < 10; i++) { const u = (t * 1.4 + i / 10) % 1; sparkle(c, S[0] + Math.sin(i * 5) * 26 * u, S[1] + u * 70, 9 * (1 - u), '#bfeaff', sp * (1 - u)); } }
    if (t > born - .12) { // birth: grows from the spark with an overshoot, flipper sweeps out
      const u = t - born + .12, k = kf(u, [[0, 0], [.1, .24], [.22, .74], [.34, 1.05], [.5, 1]]), pos = [lerp(570, 1120, E.sine(clamp(u / .38))), lerp(700, 380, E.sine(clamp(u / .38))) + Math.sin(t * 1.9) * 12 - Math.max(0, t - 2.4) * 16];
      whale(c, pos[0], pos[1], { t: t * 1.5 + 1, s: 2.36 * k, r: lerp(-.5, -.1, E.out(clamp(u / .7))) + Math.sin(t * 1.3) * .015, glow: 1, lift: 46, flap: lerp(1.0, 0, E.out(clamp((u - .15) / .75))), blink: blink(t, [2.75], .2) });
      const b = u / .8; if (b > 0 && b < 1) { c.save(); c.globalCompositeOperation = 'lighter'; for (let i = 0; i < 34; i++) { const a = L.hash(i) * 6.28, d = (120 + L.hash(i + 50) * 900) * E.out(b), x = 575 + Math.cos(a) * d, y = 695 + Math.sin(a) * d * .7; at(c, x, y, { r: a }, c => fill(c, blob([[-26 * (1 - b) - 4, 0, .2], [0, -5], [18 * (1 - b) + 4, 0, .2], [0, 5]]), alpha('#c9f1ff', 1 - b))); } c.restore(); glow(c, 640, 660, 700, '#7fc4ff', .26 * (1 - b) * (1 - b)); }
      L.twinkles(c, t * 1.2, [[1290, 60, 34, .1], [1610, 175, 20, .4], [560, 180, 18, .6], [1720, 560, 26, .8], [980, 760, 20, .3], [760, 90, 16, .9], [1460, 720, 18, .5]], '#eafcff', on);
      for (let i = 0; i < 16; i++) { const v = (t * .22 + L.hash(i)) % 1; fill(c, ell(560 + L.hash(i + 7) * 1300 + Math.sin(v * 8 + i) * 20, 960 - v * 900, 4 + L.hash(i + 3) * 7), alpha(i % 4 ? '#7fd8ff' : '#6ff0e0', on * .7 * Math.sin(v * Math.PI))); }
    }
    L.dust(c, t, { n: 14, a: .35, col: '#a9b8ff' });
  });
};
