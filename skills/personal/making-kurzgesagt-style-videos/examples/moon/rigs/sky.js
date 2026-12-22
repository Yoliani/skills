// The cast of "The Moon is leaving us". Both are balls of radius 100 with the origin at their centre.
const L = require('../lib'); const { lerp, clamp, at, fill, stroke, shape, softEdge, edge, dab, glow, blob, curve, ell, rr, rpoly, tube, hose, alpha, mix, wob, P, TAU } = L;
const NAVY = '#1b1657', CREAM = '#fde6b8';
const MOUTH = { smile: 'M-13,0 Q0,13 14,-1', flat: 'M-9,3 Q1,1 11,3', sad: 'M-13,9 Q0,-5 13,8', smirk: 'M-8,4 Q6,8 15,-3' };
function mouth(c, name, col = NAVY) {
  if (name === 'o') return shape(c, ell(1, 5, 7, 9), col, c => fill(c, ell(1, 12, 6, 5), '#ff7a80'));
  if (name === 'open') return shape(c, 'M-17,-3 Q1,3 18,-4 C18,16 8,23 0,23 C-9,23 -17,15 -17,-3 Z', col, c => fill(c, ell(1, 22, 12, 9), '#ff7a80'));
  stroke(c, MOUTH[name], col, 5);
}
// o: { s, r, dir: 1 walks right, step: walk phase in cycles, gait: 0 stands .. 1 walks (fade it, or the feet snap), look, lid, brow (+ up), worry (+ inner ends up, - angry), mouth, bag, wave: 0..1 arm raised, wag: phase, sweat, lit, rim, rimAt, tail: scarf angle }
// Feet stand at y = 132.
function moon(c, x, y, o) {
  o = { s: 1, r: 0, dir: 1, t: 0, step: 0, gait: 0, look: [0, 0], lid: 0, brow: 0, worry: 0, mouth: 'smile', bag: true, wave: 0, wag: 0, lit: '#f4e4e6', dark: '#8d78c8', rim: '#ffcf9a', rimAt: [5, -3], feet: true, scarf: true, ...o };
  const d = o.dir, ph = o.step, g = o.gait, bob = lerp(Math.sin(o.t * 2.4) * 2, -Math.abs(Math.sin(ph * TAU)) * 9, g), [rx, ry] = [o.rimAt[0] * d, o.rimAt[1]];
  at(c, x, y, { s: o.s, r: o.r, sx: d }, c => {
    if (o.feet) for (const k of [.5, 0]) { const u = (ph + k) * TAU, fx = lerp(k ? 24 : -20, Math.cos(u) * 24 + 2, g), fy = 126 - Math.max(0, Math.sin(u)) * 20 * g; fill(c, tube([[(k ? 24 : -20) * .8, 80 + bob], [fx, fy - 6]], 17, 15), k ? '#6a55a8' : '#8d78c8'); shape(c, blob([[fx - 14, fy - 14], [fx + 8, fy - 14], [fx + 28, fy - 4], [fx + 28, fy + 6, .3], [fx - 16, fy + 6, .3]]), k ? '#8f2f4c' : '#c8403f', (c, p) => edge(c, p, rx * .5, 2, '#ff9a7a', .6)); }
    c.translate(0, bob);
    if (o.scarf) for (const [w, a] of [[0, 0], [1.3, .28]]) { const q = i => [-66 - i * 34, 58 + i * (4 - a * 40) + Math.sin(o.t * 5 - i * 1.1 + w) * (4 + i * 5)]; shape(c, tube([q(0), q(1), q(2), q(3)], 24, 34, true, false), a ? '#b52d3a' : '#ea4a3c', (c, p) => softEdge(c, p, 0, -8, '#8f2340', .5, 4)); }
    // far arm: down at the side, or up and waving
    const up = o.wave, A = -2.05 + Math.sin(o.wag * TAU) * .32, hx = lerp(-104, -78 + Math.cos(A) * 92, up), hy = lerp(64, 6 + Math.sin(A) * 92, up);
    fill(c, hose([[-78, 26], [lerp(-104, -104, up), lerp(40, -16, up)], [hx, hy]], 20), '#b7a3dc');
    at(c, hx, hy, { r: up * (A + Math.PI / 2) }, c => { for (const [fx, fy] of [[-11, -13], [1, -18], [13, -13]]) fill(c, tube([[0, 0], [fx * up, fy * up]], 13, 13), '#d8c6e8'); shape(c, ell(0, 0, 16, 15), '#d8c6e8', (c, p) => softEdge(c, p, 4, -4, '#a08bd0', .6, 4)); });
    const ball = ell(0, 0, 100, 98);
    shape(c, ball, o.lit, (c, p) => {
      for (const [cx, cy, r] of [[-58, -48, 20], [-22, -78, 11], [62, -58, 14], [-78, 12, 11], [84, -12, 11], [20, 78, 13]]) shape(c, ell(cx + o.look[0] * 5, cy, r, r * .9), mix(o.lit, o.dark, .34), (c, q) => edge(c, q, rx * -.7, 3, mix(o.lit, o.dark, .75), .7));
      softEdge(c, p, rx * -6, ry * -5 - 6, o.dark, .8, 12); edge(c, p, rx, ry, o.rim, .85); if (o.under) dab(c, 0, 90, 110, 60, o.under, .6);
    });
    if (o.scarf) shape(c, blob([[-90, 46, .3], [-40, 66], [20, 70], [84, 50, .3], [80, 74, .3], [22, 96], [-36, 92], [-80, 72, .3]]), '#ea4a3c', (c, p) => { softEdge(c, p, rx * -2, -9, '#a92340', .7, 5); edge(c, p, rx * .5, 3, '#ff9a6a', .6); });
    // face slides over the ball with the look, which turns the head
    at(c, 10 + o.look[0] * 32, 2 + o.look[1] * 18, c => {
      for (const s of [-1, 1]) {
        dab(c, s * 48, 22, 18, 12, '#ff6f86', .55); const e = 1 - clamp(o.lid);
        if (e < .2) stroke(c, `M${s * 30 - 11},-2 Q${s * 30},6 ${s * 30 + 11},-2`, NAVY, 5); else shape(c, ell(s * 30, -4, 12, 17 * e), NAVY, c => fill(c, ell(s * 30 + 3 + o.look[0] * 3, -4 - 7 * e, 4.4, 5 * e), '#fff'));
        at(c, s * 31, -36 - o.brow, { r: s * o.worry * .4 }, c => stroke(c, curve([[-11, 3], [0, -2], [11, 3]]), '#5a4596', 7));
      }
      at(c, 0, 24, c => mouth(c, o.mouth));
    });
    if (o.sweat > 0) { const u = o.sweat % 1; at(c, -46 - u * 26, -82 - Math.sin(u * 2.6) * 26, { r: -.8, s: 1.7, a: 1 - u * u }, c => shape(c, 'M0,-14 C4,-4 10,0 10,8 C10,15 5,18 0,18 C-5,18 -10,15 -10,8 C-10,0 -4,-4 0,-14 Z', '#8fd2ff', c => fill(c, ell(-3, 7, 2.5, 4), '#fff'))); }
    // near arm with the suitcase
    if (o.bag) { const sw = lerp(Math.sin(o.t * 2) * .03, Math.sin(ph * TAU * 2) * .12, g); at(c, 66, 74, { r: sw }, c => {
      stroke(c, 'M-15,10 C-15,-6 15,-6 15,10', '#5a2a48', 6); shape(c, rr(-40, 8, 80, 54, 9), '#17908e', (c, p) => { softEdge(c, p, rx * -2, -10, '#0c4f68', .75, 6); for (const q of [-26, 18]) { c.fillStyle = '#f0a03c'; c.fillRect(q, 0, 8, 70); } edge(c, p, rx * .6, 2.5, '#7fe6d0', .7); fill(c, ell(0, 36, 9, 8), CREAM); });
    }); fill(c, hose([[88, 50], [96, 68], [66, 80]], 18), '#d8c6e8'); shape(c, ell(66, 78, 16, 14), '#eadcee', (c, p) => softEdge(c, p, rx * -1, -4, '#a08bd0', .6, 4)); }
  });
}
const LAND = [[[-96, -40], [-70, -74], [-34, -88], [-16, -70], [-30, -50], [-46, -44], [-52, -20], [-74, -8], [-92, -14]], [[-60, 26], [-38, 20], [-22, 36], [-28, 62], [-44, 88], [-56, 70], [-66, 48]], [[30, -92], [64, -80], [92, -44], [100, -8], [84, 4], [70, -18], [48, -24], [40, -46], [22, -66]], [[56, 34], [82, 24], [98, 34], [84, 62], [62, 72], [50, 54]]];
// o: { s, r, t, look, lid, brow, worry, mouth }
function earth(c, x, y, o) {
  o = { s: 1, r: 0, look: [0, 0], lid: 0, brow: 0, worry: 0, mouth: 'smile', ...o };
  glow(c, x, y, 165 * o.s, '#3f8cff', .5);
  at(c, x, y, { s: o.s, r: o.r }, c => {
    shape(c, ell(0, 0, 100), '#2a8fdd', (c, p) => {
      dab(c, -40, 30, 90, 80, '#45b8f0', .6); for (const q of LAND) shape(c, blob(q), '#3fae6c', (c, p) => { softEdge(c, p, 5, -4, '#8fdc7a', .6, 5); softEdge(c, p, -4, 3, '#1d7a72', .5, 4); });
      const k = o.t * 1.6; for (const [cx, cy, w, h] of [[-70, -58, 46, 10], [-84, -48, 34, 9], [46, 78, 50, 10], [30, 69, 32, 9], [66, -34, 40, 9], [-94, 60, 40, 9]]) fill(c, rr(cx + k, cy, w, h, h / 2), alpha('#eaf6ff', .9));
      softEdge(c, p, -26, 20, '#3a1f9a', .75, 16); softEdge(c, p, 7, -6, '#ffb070', .5, 6); edge(c, p, 1.6, -1.4, '#ffe2b0', .9);
    });
    at(c, 14 + o.look[0] * 12, -2 + o.look[1] * 10, c => {
      for (const s of [-1, 1]) {
        dab(c, s * 46, 20, 15, 10, '#ff5f86', .5); const e = 1 - clamp(o.lid), x0 = s * 25;
        if (e < .2) stroke(c, `M${x0 - 14},-6 Q${x0},4 ${x0 + 14},-6`, NAVY, 4); else { c.save(); c.beginPath(); c.rect(x0 - 24, -10 - 20 * (2 * e - 1), 48, 60); c.clip(); shape(c, ell(x0, -10, 16.5, 20), CREAM, c => { const px = x0 + o.look[0] * 7, py = -10 + o.look[1] * 8; fill(c, ell(px, py, 9, 12), NAVY); fill(c, ell(px + 2.5, py - 5, 2.8), '#fff'); }); c.restore(); if (e < .97) stroke(c, `M${x0 - 16},${-10 - 20 * (2 * e - 1)} L${x0 + 16},${-10 - 20 * (2 * e - 1)}`, NAVY, 3.4); }
        at(c, s * 26, -38 - o.brow, { r: s * o.worry * .4 }, c => stroke(c, curve([[-12, 3], [0, -2], [12, 3]]), NAVY, 7));
      }
      at(c, 0, 25, { s: .85 }, c => mouth(c, o.mouth));
    });
  });
}
module.exports = { moon, earth };
