// Small full-body character rig used in crowd shots. Origin = ground point between the feet, facing right, ~200 units tall at s=1.
const L = require('./lib'); const { at, fill, stroke, shape, softEdge, edge, blob, curve, ell, rr, tube, ik, dab, line, dark, light, mix, alpha, P } = L;

// o: { s, dir:1|-1, r, skin, hair, style, top, pants, shoes, lean(rad), hip:[x,y], footB:[x,y], footF:[x,y], handB:[x,y], handF:[x,y],
//      kneeB,kneeF,elbowB,elbowF: bend sign, sleeve:'long'|'short', hood:bool, open:colour (jacket over shirt), head:tilt, view:'side'|'back',
//      behind(c, hand), mid(c), front(c, hand), harness:bool, light:colour (rim light), smile:bool }
// Hands and feet are targets in the character's own units; limbs are solved with IK. Defaults give a relaxed standing pose.
function person(c, x, y, o) {
  const d = { s: 1, dir: 1, skin: '#f0a07c', hair: '#241a4f', style: 'short', top: '#ef5a4c', pants: '#2c1c5c', shoes: '#1b1246', lean: 0, hip: [0, -92], footB: [-9, 0], footF: [10, 0], kneeB: -1, kneeF: -1, elbowB: 1, elbowF: 1, sleeve: 'long', head: 0, view: 'side', ...o };
  at(c, x, y, { s: d.s, sx: d.dir, r: d.r || 0 }, c => {
    const [hx, hy] = d.hip, sL = Math.sin(d.lean), cL = Math.cos(d.lean), up = (a, b) => [hx + a * cL + b * sL, hy - b * cL + a * sL]; // torso space: a=forward, b=up
    const sh = up(1, 58), neck = up(3, 66), hc = up(6 + d.head * 10, 86), shB = [sh[0] + 7 * cL, sh[1]], shF = [sh[0] - 5 * cL, sh[1] + 1];
    const handB = d.handB || [shB[0] + 12, shB[1] + 60], handF = d.handF || [shF[0] + 2, shF[1] + 63];
    const topD = dark(d.top, .28), pantsD = dark(d.pants, .35), skinD = mix(d.skin, '#a8325a', .28);
    const arm = (s, h, bend, col, colD, skin) => {
      const [el, en] = ik(s, h, 33, 32, bend), a = Math.atan2(en[1] - el[1], en[0] - el[0]);
      const wr = [en[0] - Math.cos(a) * 5, en[1] - Math.sin(a) * 5];
      fill(c, tube([el, wr], 9, 7.5), skin);
      fill(c, ell(en[0], en[1], 6.6, 5.6, a), skin); // hand
      fill(c, tube([[en[0] - 1, en[1] - 2], [en[0] + Math.cos(a - .9) * 7, en[1] + Math.sin(a - .9) * 7]], 4.2, 3.2), skin); // thumb
      const sl = d.sleeve === 'short' ? [[s[0], s[1]], [L.lerp(s[0], el[0], .75), L.lerp(s[1], el[1], .75)]] : [s, el, [L.lerp(el[0], wr[0], .8), L.lerp(el[1], wr[1], .8)]];
      const p = tube(sl, 15.5, d.sleeve === 'short' ? 14.5 : 11.5); shape(c, p, col, (c, p) => softEdge(c, p, 3, -4, colD, .5, 3));
      return en;
    };
    const leg = (h, f, bend, col, colD) => {
      const an = [f[0] - 1, f[1] - 7], [kn, en] = ik(h, an, 43, 42, bend);
      const a = f[2] || 0; // foot roll
      at(c, en[0], en[1] + 2, { r: a }, c => { fill(c, P('M-7,-3 L6,-4 C12,-1 19,0 19,5 L-7,5 Z'), d.shoes); });
      shape(c, tube([h, kn, en], 20, 11, true, false), col, (c, p) => softEdge(c, p, 4, 0, colD, .5, 3));
    };
    const hB = arm(shB, handB, d.elbowB, topD, topD, skinD); d.behind && d.behind(c, hB);
    leg([hx + 5, hy + 2], d.footB, d.kneeB, pantsD, pantsD); leg([hx - 3, hy + 2], d.footF, d.kneeF, d.pants, pantsD);
    // hair behind the body, then neck + torso
    at(c, hc[0], hc[1], { r: d.lean * .5 + d.head }, c => backHair(c, d));
    shape(c, tube([up(1, 55), up(5, 76)], 11, 10), skinD);
    const T = blob([up(-15, 60), up(2, 68), up(15, 60), up(17, 40), up(14, 14), up(13, -7, 0).concat(.3), up(-14, -7).concat(.3), up(-15, 20), up(-18, 42)]);
    shape(c, T, d.top, (c, p) => { softEdge(c, p, 9, -3, topD, .7, 5); if (d.open) { fill(c, blob([up(8, 70), up(20, 70), up(22, -10), up(8, -10)]), d.open); } if (d.light) edge(c, p, -2.5, 1, d.light, .85); });
    if (d.hood) shape(c, blob([up(-16, 66), up(-6, 76), up(6, 72), up(6, 62), up(-10, 56)]), dark(d.top, .12));
    if (d.harness) { stroke(c, curve([up(-13, 60), up(2, 30), up(14, 8)]), '#d9822b', 4); stroke(c, curve([up(13, 60), up(0, 30), up(-14, 8)]), '#d9822b', 4); line(c, [up(-15, 6), up(14, 6)], '#4a2550', 6); }
    d.mid && d.mid(c);
    // head
    at(c, hc[0], hc[1], { r: d.lean * .5 + d.head }, c => head(c, d, skinD));
    const hF = arm(shF, handF, d.elbowF, d.top, topD, d.skin); d.front && d.front(c, hF);
  });
}
function backHair(c, d) {
  const HD = dark(d.hair, .3), S = d.style;
  const back = { long: 'M-10,-14 C-26,-8 -20,16 -27,30 C-16,34 -4,28 0,18 Z', pony: 'M-12,-8 C-28,-14 -34,2 -29,18 C-24,16 -17,8 -13,2 Z' }[S]; if (back) fill(c, back, HD);
}
// head styles: short, crop, curly, bun, pony, long, afro, puffs
function head(c, d, skinD) {
  const H = d.hair, S = d.style;
  if (S === 'bun') fill(c, ell(-14, -17, 9.5, 9), H);
  if (S === 'puffs') { fill(c, ell(-17, -6, 11, 11), H); }
  if (S === 'afro') for (const [x, y, r] of [[-14, -3, 11], [-15, -14, 10], [-4, -20, 11], [8, -17, 9], [-12, 8, 8]]) fill(c, ell(x, y, r), H);
  if (d.view === 'back') { fill(c, ell(-14, 3, 4.5, 5.5), d.skin); fill(c, ell(14, 3, 4.5, 5.5), d.skin); fill(c, blob([[-14, 2], [-12, -13], [0, -18], [12, -13], [14, 2], [8, 13], [-8, 13]]), H); if (S === 'curly') for (let i = 0; i < 7; i++) fill(c, ell(-13 + i * 4.4, -11 - Math.sin(i / 6 * 3.14) * 7, 6), H); return; }
  // face in profile with a small nose
  shape(c, 'M-11,-12 C-4,-17 8,-16 11,-9 C12,-6 12,-4 12.5,-2 C15,0 16.5,3 14,4 C13.5,8 12,14 5,15 C-3,15 -11,10 -12,2 Z', d.skin, (c, p) => { softEdge(c, p, 5, -4, skinD, .5, 3); dab(c, 8, 7, 6, 5, '#ff6a5c', .25); if (d.light) edge(c, p, -2, 1, d.light, .7); });
  if (d.smile) stroke(c, 'M8,8.5 Q11,10 12.5,7.5', '#7a1f4a', 1.4); if (d.eye !== false) fill(c, ell(9, -1.5, 1.4, 2), '#1b1246');
  const cap = { short: 'M-14,2 C-18,-12 -10,-21 3,-20 C12,-21 17,-14 13,-8 C8,-9 3,-10 -2,-8 C-4,-4 -5,0 -7,3 C-9,6 -12,6 -14,2 Z', crop: 'M-13,2 C-16,-12 -8,-19 3,-18 C10,-18 14,-13 12,-8 C6,-11 -2,-10 -4,-6 L-6,2 Z', curly: null }[S] || 'M-13,8 C-19,-10 -10,-21 3,-19 C12,-19 15,-12 12,-7 C6,-10 -1,-8 -3,-2 C-4,3 -7,8 -13,8 Z';
  if (S === 'curly') for (const [x, y, r] of [[-12, 0, 7], [-13, -9, 7], [-6, -16, 8], [3, -18, 8], [10, -13, 6]]) fill(c, ell(x, y, r), H); else fill(c, cap, H);
  shape(c, ell(-4.5, 2, 3.4, 4.6), d.skin);
}
// one step of a looping walk/climb: returns pose fields. ph in cycles; stride, lift in units; slope = rise per unit travelled (stairs)
function walk(ph, { stride = 26, lift = 12, slope = 0, hip = -90, bob = 3 } = {}) {
  const f = k => { const u = ((ph + k) % 1 + 1) % 1; if (u < .55) { const q = u / .55, x = L.lerp(stride, -stride, q); return [x, -x * slope, q > .8 ? (q - .8) * 2.2 : 0]; } const q = (u - .55) / .45, x = L.lerp(-stride, stride, L.E.sine(q)); return [x, -x * slope - Math.sin(q * Math.PI) * lift, Math.sin(q * Math.PI) * .35]; };
  return { footF: f(0), footB: f(.5), hip: [0, hip + Math.cos(ph * 4 * Math.PI) * bob], swing: Math.sin(ph * 2 * Math.PI) };
}
module.exports = { person, head, walk };
