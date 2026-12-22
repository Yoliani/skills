// The girl's glowing star-filled whale. Local space: ~600 wide, facing left, origin at body centre.
const L = require('../lib'); const { at, fill, stroke, shape, softEdge, edge, dab, glow, blob, ell, lg, rg, alpha, mix, sparkle, lerp, clamp } = L;
function whale(c, x, y, o) {
  const q6 = o.s > 1.5 ? 18 : 6; const t = o.t || 0, s = o.s || 1, amp = o.amp === undefined ? 1 : o.amp;
  const W = (px, py) => { const u = clamp((px + 290) / 590); return [px, py + (Math.sin(t * 2.1 - u * 2.6) * 26 * u * u + Math.sin(t * 2.1) * -4) * amp - (o.lift || 0) * u * u]; }; // swimming wave, strongest at the tail
  const B = pts => blob(pts.map(p => { const q = W(p[0] - 780, p[1] - 190); if (p[2] !== undefined) q.push(p[2]); return q; }));
  at(c, x, y, { s, r: o.r || 0, sx: o.flip ? -1 : 1, a: o.a }, c => {
    if (o.glow) { glow(c, 0, 0, 460, '#2f7dff', .5 * o.glow, 300); glow(c, -20, 0, 300, '#59c8ff', .28 * o.glow, 170); }
    const fl = Math.sin(t * 2.1 + .8);
    // far flipper
    at(c, -190 + 30, 62, { r: fl * .16 }, c => { c.translate(160, -62); const p = blob([[584, 250, .4], [650, 262, .4], [676, 292], [692, 322], [712, 340, .2], [686, 348], [645, 334], [608, 300]].map(q => [q[0] - 780, q[1] - 190, q[2]])); shape(c, p, lg(c, -190, 60, -80, 160, ['#3fa4f2', '#9fe6ff']), (c, p) => edge(c, p, -4, -3, '#e2fbff', .6)); });
    // tail flukes with translucent light
    const flx = Math.sin(t * 2.1 - 2.9) * .14, tp = W(238, -70);
    at(c, tp[0], tp[1], { r: flx }, c => { const f = (p, a, b) => shape(c, blob(p), lg(c, 0, 0, a, b, ['#2f9cf0', '#a9e9ff']), (c, p) => { softEdge(c, p, 0, -8, '#dffbff', .5, q6); }); f([[-6, 6, .3], [-46, -20], [-70, -62], [-64, -72, .3], [-34, -66], [4, -32], [10, -4, .3]], -60, -60); f([[-2, 6, .3], [4, -36], [28, -66], [56, -80, .2], [60, -56], [40, -16], [14, 4, .3]], 50, -70); });
    const body = B([[490, 172, .5], [540, 122], [630, 97], [720, 108], [800, 138], [872, 156], [945, 150], [1002, 116], [1034, 112], [1032, 170], [1005, 222], [958, 266], [895, 302], [850, 305], [740, 283], [655, 270], [575, 238], [512, 202]]);
    shape(c, body, lg(c, -290, -60, 250, 60, [[0, '#1c49d6'], [.35, '#1f55dd'], [.62, '#2f86ee'], [1, '#4cc0fa']]), (c, p) => {
      dab(c, 100, 60, 220, 120, '#45b6fb', .5); dab(c, -160, -40, 170, 90, '#143bc4', .55);
      shape(c, B([[470, 172, .3], [545, 157], [620, 172], [690, 200], [760, 240], [850, 276], [930, 262], [1010, 210], [960, 330], [700, 330], [500, 260]]), lg(c, 0, -30, 0, 110, ['#ffffff', '#d3ecff', '#9fd0ff']), (c, q) => { softEdge(c, q, 0, 10, '#8fb8f5', .5, q6); dab(c, 130, 90, 120, 60, '#59c2fb', .5); });
      softEdge(c, p, 3, 15, '#7fe4ff', .75, q6); edge(c, p, 1, 5, '#c9f6ff', .8); softEdge(c, p, -16, -6, '#6fdcff', .5, q6);
    });
    const e = W(-133, -24); if (o.happy) stroke(c, L.curve([[e[0] - 12, e[1] + 4], [e[0], e[1] - 7], [e[0] + 12, e[1] + 4]]), '#0d1460', 6); else { fill(c, ell(e[0], e[1], 11, 11.5 * (o.blink === undefined ? 1 : Math.max(.12, o.blink))), '#0d1460'); if ((o.blink || 1) > .5) fill(c, ell(e[0] - 4, e[1] - 4, 3), '#cfeaff'); }
    // stars inside the body
    for (const [sx, sy, r, ph] of [[728, 152, 10, 0], [808, 200, 15, .2], [844, 210, 9, .5], [870, 250, 16, .7], [948, 200, 14, .35], [988, 170, 9, .6], [900, 178, 7, .9]]) { const q = W(sx - 780, sy - 190), k = .6 + .4 * Math.sin(t * 4 + ph * 6.3); glow(c, q[0], q[1], r * 2.6, '#bff2ff', .5 * k); sparkle(c, q[0], q[1], r * (.8 + .4 * k), '#ffffff', .95, .32); }
    for (const [sx, sy, r] of [[760, 164, 3.5], [886, 198, 4], [828, 262, 3], [920, 222, 3], [968, 218, 3.5], [860, 232, 2.5]]) { const q = W(sx - 780, sy - 190); fill(c, ell(q[0], q[1], r), alpha('#c9f1ff', .85)); }
    // near flipper
    at(c, -78, 12, { r: fl * -.2 + (o.flap || 0) }, c => { c.translate(78, -12); shape(c, blob([[678, 188, .4], [735, 202], [785, 248], [850, 306], [912, 336, .25], [892, 351], [830, 352], [768, 326], [718, 280], [690, 235]].map(q => [q[0] - 780, q[1] - 190, q[2]])), lg(c, -100, 0, 110, 160, ['#1f52dc', '#2b70ea', '#7fd6fb']), (c, p) => { softEdge(c, p, -8, 8, '#59b9fa', .55, q6); edge(c, p, -3, 3, '#c9f6ff', .55); }); });
  });
}
module.exports = { whale };
