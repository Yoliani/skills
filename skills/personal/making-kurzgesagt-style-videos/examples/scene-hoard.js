const L = require('../lib'), Mo = require('../rigs/monster'); const { C } = Mo;
const { lerp, clamp, inv, E, kf, wob, blink, at, fill, stroke, shape, softEdge, edge, dab, glow, blob, curve, ell, rr, tube, lg, rg, alpha, mix, layer, coin, sparkle } = L;

// ---- static art
const bg = c => { c.fillStyle = lg(c, 0, 0, 0, 1080, ['#070a4a', '#0d0c55', '#2a1368', '#4a1a6a']); c.fillRect(0, 0, 1920, 1080); dab(c, 960, 420, 760, 620, '#3a26a8', .75); dab(c, 960, 340, 520, 460, '#4c33c4', .5); };
function pileCoins(c, list, seed) { const r = L.rng(seed); for (const [x, y, s = 1] of list) { coin(c, x, y, (66 + r() * 14) * s, (r() - .5) * .62 + .04, .92 + r() * .22, { flat: 1, th: .5, face: ['#fdc42f', '#fbb828', '#fdcb3a'][Math.floor(r() * 3)], rim: ['#f0861a', '#ea7a18', '#f59422'][Math.floor(r() * 3)] }); } }
const belly = c => { // coins held against the belly
  fill(c, blob([[470, 760], [560, 670], [700, 640], [960, 610], [1200, 640], [1330, 680], [1420, 760], [1400, 1090], [480, 1090]]), '#f28d1c');
  const P = []; const r = L.rng(8); for (let j = 0; j < 8; j++) { const y = 624 + j * 50, half = 300 + Math.min(j, 3) * 70; for (let x = 950 - half + (j % 2) * 60; x < 950 + half; x += 134) P.push([x + (r() - .5) * 52, y + Math.pow(Math.abs(x - 950) / 480, 2) * 92 + (r() - .5) * 30]); } pileCoins(c, P, 21); };
const mounds = c => { const r = L.rng(5), P = []; for (let j = 0; j < 8; j++) for (let x = -20; x < 1960; x += 128) { const e = Math.pow(Math.abs(x - 950) / 950, 2.2); P.push([x + (r() - .5) * 60, 985 + j * 42 - e * 195 + (r() - .5) * 26, 1.06]); } fill(c, blob([[-60, 830], [120, 870], [330, 960], [960, 990], [1600, 960], [1800, 880], [1980, 820], [1980, 1200], [-60, 1200]]), '#e87f1c'); pileCoins(c, P.sort((a, b) => a[1] - b[1]), 33); c.fillStyle = lg(c, 0, 900, 0, 1080, [alpha('#c23a3a', 0), alpha('#a02a52', .55)]); c.globalCompositeOperation = 'multiply'; c.fillRect(0, 760, 1920, 320); };

const upperArm = (c, side, k) => { // raised arm behind the body
  at(c, 960, 0, { sx: side }, c => { Mo.skin(c, blob([[-470, 445, 0], [-600, 440], [-660, 372], [-835, 372], [-842, 470], [-800, 570], [-690, 616], [-520, 600, 0], [-440, 520]]), { col: '#8d1c78', sh: [18, -40], shCol: '#5f1570' }); });
};
const fistCoin = (c, t, toss) => { // left fist flicking a coin
  at(c, 232, 300, { r: wob(t * .8, 3) * .03 }, c => {
    const h = toss > 0 && toss < 1 ? Math.sin(toss * Math.PI) * 150 : 0, spin = toss > 0 && toss < 1 ? toss * Math.PI * 6 : 0; coin(c, 96, -102 - h, 62, -.5 + spin * .1, spin);
    Mo.skin(c, blob([[-92, 72], [-106, 0], [-86, -80], [-22, -112], [36, -100], [58, -62], [50, -40], [96, -22], [100, 28], [62, 74], [44, 112], [-20, 124], [-70, 110]]), { col: '#b32489', sh: [-14, -16], shA: .5, hl: [10, 16], hlCol: '#d8389a', hlA: .4 });
    stroke(c, curve([[-22, -16], [6, -42], [48, -52]]), '#7a1c74', 18); shape(c, ell(70, 40, 30, 20, .35), '#8d1c78');
  });
};
const openHand = (c, k) => { // right hand, k: 0 open .. 1 fist
  at(c, 1690, 480, c => {
    const F = [[-60, -20, -122, -78, 40], [2, -60, 22, -128, 41], [62, -24, 142, -44, 40], [50, 40, 108, 98, 41]], G = [[-80, -34, -92, -80, 56], [-10, -70, -26, -96, 58], [62, -40, 64, -74, 60], [58, 40, 84, 40, 52]];
    const palm = () => {
    Mo.skin(c, blob([[-92, 60], [-90, -10], [-56, -62], [0, -84], [60, -58], [84, 0], [70, 66], [0, 96], [-60, 92]]), { col: '#c22a90', sh: [-12, -14], shA: .4 });
    shape(c, ell(6, 14, lerp(52, 40, k), lerp(66, 44, k)), '#8d1c78', (c, p) => softEdge(c, p, 8, -10, '#a8248a', .8, 4));
    }, fingers = () => {
    F.forEach((f, i) => { const g = f.map((v, j) => lerp(v, G[i][j], k)); Mo.skin(c, tube([[g[0], g[1]], [(g[0] + g[2]) / 2 * 1.04, (g[1] + g[3]) / 2 * 1.02], [g[2], g[3]]], g[4] * 1.75, g[4] * 1.9), { col: '#c22a90', sh: [-9, -10], shA: .32, hl: [8, 9], hlCol: '#dd3f9c', hlA: .5 }); });
    };
    if (k < .5) { fingers(); palm(); } else { palm(); fingers(); }
  });
};
const hug = (c, side, br) => { // big lower arm wrapping the hoard, fingers digging into the coins
  at(c, 955, br, { sx: side }, c => {
    fill(c, blob([[-740, 890, .3], [-560, 900], [-400, 880, .3], [-520, 960], [-590, 1012, .1], [-640, 980, .1], [-722, 942, .1]]), '#7c1c78');
    Mo.skin(c, blob([[-770, 760], [-752, 690], [-690, 646], [-600, 628], [-540, 640, .2], [-585, 716, .2], [-480, 728], [-428, 712], [-398, 674], [-336, 664], [-302, 700], [-250, 700], [-214, 726], [-220, 764], [-206, 776], [-172, 812], [-186, 856], [-228, 872], [-232, 916], [-280, 946], [-360, 920], [-408, 876], [-520, 884], [-650, 888], [-738, 842]]), { col: '#b9277f', sh: [-20, -46], shCol: '#8a1c78', shA: .8, hl: [16, 22], hlCol: '#cf3391', hlA: .45 });
    shape(c, blob([[-632, 650, .3], [-560, 624, .2], [-540, 640, .2], [-576, 706, .3], [-630, 690]]), '#8a1c74');
    stroke(c, curve([[-286, 774], [-258, 766], [-224, 760]]), '#861d72', 15); stroke(c, curve([[-280, 882], [-256, 880], [-232, 882]]), '#861d72', 15);
  });
};
// The gloating king on his gold. o: { look, lid, low, mouth, angry, bounce, hand, toss, dark(0..1), eyesOnly }
function king(c, t, o) {
  const br = Math.sin(t * 2.6) * 5 + (o.bounce || 0);
  upperArm(c, 1); at(c, 0, 0, c => upperArm(c, -1)); fistCoin(c, t, o.toss === undefined ? -1 : o.toss); openHand(c, o.hand || 0);
  at(c, 960, 760, { sx: 1 + br * .0008, sy: 1 - br * .0022 }, c => { c.translate(-960, -760);
    at(c, 678, 190 + br * .3, { r: -.12 }, c => Mo.horn(c, -1)); at(c, 1178, 146 + br * .3, { r: .02 }, c => Mo.horn(c, 1));
    Mo.skin(c, blob([[965, 108], [1130, 142], [1240, 222], [1345, 338], [1440, 500], [1500, 610], [1530, 740], [1500, 860], [960, 900], [400, 860], [378, 700], [428, 570], [500, 420], [600, 300], [700, 200], [820, 132]]), { sh: [-30, -10], shA: .45, inner: c => {
      dab(c, 960, 720, 760, 330, '#f0388e', .8); dab(c, 640, 180, 260, 200, '#9c2496', .35);
      shape(c, blob([[960, 470], [1190, 492], [1330, 570], [1430, 670], [1475, 760], [1475, 900], [410, 900], [420, 720], [480, 620], [600, 540], [760, 480]]), C.belly, (c, p) => { softEdge(c, p, 0, 34, '#ff9d94', .5, 6); dab(c, 960, 560, 420, 90, '#d83a7c', .5); });
      o.shade && o.shade(c);
    } });
    at(c, 838, 142 + br * .4 - (o.crownUp || 0), { r: -.12 + (o.crownR || 0) }, c => Mo.crown(c));
    at(c, 952, 282 + (o.headY || 0), { r: o.headR || 0 }, c => Mo.face(c, { look: o.look, lid: o.lid, low: o.low, angry: o.angry === undefined ? 1 : o.angry, mouth: o.mouth, browY: o.browY || 0, lidCol: o.lidCol }));
  });
  fill(c, blob([[395, 700], [1520, 700], [1560, 900], [1400, 1000], [500, 1000], [360, 900]]), '#7c1c78');
  c.drawImage(L.cached('hoard:belly', 1920, 1080, belly), 0, br * .35);
  hug(c, 1, br * .5); hug(c, -1, br * .5);
  c.drawImage(L.cached('hoard:mounds', 1920, 1080, mounds), 0, 0);
}
// two streams of falling coins, closed-form gravity
function rain(c, t, t0, t1) {
  const r = L.rng(77);
  for (let i = 0; i < 130; i++) { const a = r(), b = r(), d = r(), e = r(), g = r(), side = i % 2, tb = lerp(t0 + side * .32, t1, a), u = t - tb; if (u < 0 || u > 1.3) continue; const x = (side ? 1450 : 420) + (b - .5) * 420 + (d - .5) * 190 * u, y = -80 + 260 * u + 1050 * u * u, near = e > .88, s = near ? 46 : 20 + e * 9; if (y > 1130) continue; coin(c, x, y, s, g * 6 + u * 2, g * 9 + u * (7 + d * 5), { a: near ? .75 : 1 }); if (near) dab(c, x, y, s * 1.6, s * 1.6, '#ffb52a', .35); }
}
const glints = [[838, 820, 18, .1], [1042, 884, 32, .4], [1006, 948, 38, .7], [1082, 926, 26, .2], [1243, 906, 20, .5], [336, 921, 16, .9], [1540, 916, 24, .3], [225, 980, 32, .6], [1606, 1030, 44, .8], [410, 1046, 24, .15], [190, 965, 14, .45], [1832, 1022, 22, .95]];
const wrap = (c, t, T, z, fn) => L.cam(c, { x: 960 , y: 540 , z }, c => { layer(c, 'hoard:bg', bg); L.stars(c, T, { n: 34, seed: 9, h: 760, max: 8, col: '#6d5bd0', a: .55, cross: 0 }); fn(c); L.twinkles(c, T, glints, '#fff0b8'); L.dust(c, T, { n: 16, a: .55 }); });

exports.finish = { vig: .35 };
exports.king = king; exports.wrap = wrap;
exports.draw = (c, t, T) => {
  // lights come up from the gold first, then the whole king
  const gold = kf(t, [[0, 0], [.35, .02], [.9, .55], [2.6, .72], [3.05, 1]]), full = kf(t, [[.75, 0], [1.6, .42], [2.7, .5], [3.1, 1]]), pop = clamp((t - 2.95) / .7);
  const eyesGone = t > .62 && t < .98; // he blinks in the dark
  const o = {
    look: kf(t, [[0, [-.55, 0]], [.28, [-.55, 0]], [.38, [.6, 0]], [1.05, [.6, .2]], [1.2, [.1, .25]], [2.2, [.1, .25]], [2.35, [.45, .2]], [2.9, [.25, .3]], [3.3, [0, .2]], [4.1, [-.45, -.3]], [4.6, [-.45, 0]], [5.05, [.3, .3]], [5.75, [.2, .4]]]),
    lid: Math.max(kf(t, [[0, .34], [.55, .34], [1.4, .5], [2.8, .48], [3.1, .3], [3.7, .42], [4.1, .26], [4.7, .3], [5.0, .52], [5.75, .55]]), 1 - blink(t, [2.18], .2)),
    mouth: Mo.mouthAt(t, [[0, 'smirk'], [2.7, 'grin'], [2.98, 'big'], [3.5, 'grin'], [4.05, 'big'], [4.5, 'grin'], [4.95, 'smirk'], [5.35, 'grin']]),
    bounce: pop > 0 ? -34 * Math.sin(pop * Math.PI * 2.4) * (1 - pop) : 0, crownUp: pop > 0 ? 46 * Math.sin(Math.min(1, pop * 1.5) * Math.PI) : 0, crownR: pop > 0 ? .1 * Math.sin(pop * 9) * (1 - pop) : 0,
    hand: kf(t, [[3.55, 0], [3.72, 1], [4.0, 1], [4.12, 0], [4.72, 0], [4.86, 1], [5.2, 1], [5.35, 0]]), toss: (t - 3.95) / .55, headR: wob(t * .7, 1) * .015, lidCol: mix('#120a3c', C.lid, full), browY: kf(t, [[3.95, 0], [4.1, 14], [4.6, 0]]),
  };
  wrap(c, t, T, 1 + t * .006, c => {
    king(c, t, o);
    // darkness: top stays dark longer than the hoard
    if (full < 1 || gold < 1) { const top = 1 - full, bot = 1 - gold; c.fillStyle = lg(c, 0, 0, 0, 1080, [[0, alpha('#030227', .97 * top)], [.42, alpha('#04032c', .95 * top)], [.62, alpha('#050430', .9 * (top * .55 + bot * .45))], [1, alpha('#050430', .97 * bot)]]); c.fillRect(-100, -100, 2120, 1280); }
    if (full < .98) { // glowing eyes survive the dark
      const k = 1 - full; if (!eyesGone) { c.save(); c.globalAlpha = clamp(k * 1.6); at(c, 952, 282, c => { for (const s of [-1, 1]) { glow(c, s * 120, 10, 190, '#a99cff', .2 * k); c.save(); Mo.face(c, { ...o, mouth: null, socket: 0, noBrow: 1 }); c.restore(); break; } }); c.restore(); } else for (const s of [-1, 1]) glow(c, 952 + s * 120, 300, 120, '#cfc4ff', .26 * k); }
    const lamp = inv(.9, 1.5, t) * (1 - inv(3, 3.5, t)); if (lamp > 0) { glow(c, 430, -60, 560, '#ffb638', .5 * lamp); glow(c, 1480, -60, 560, '#ffb638', .42 * lamp * inv(1.2, 1.7, t)); }
    rain(c, t, .95, 3.05);
  });
  const cap = t - 3.02; if (cap > 0) { const out = 1 - inv(5.28, 5.42, t); c.fillStyle = lg(c, 0, 880, 0, 1080, [alpha('#2a0c4a', 0), alpha('#2a0c4a', .8 * clamp(cap * 4) * out)]); c.fillRect(0, 860, 1920, 220); if (out > 0) at(c, 0, 0, { a: out }, c => L.textPop(c, 'more than ten million dollars', 960, 1012, 76, '#ffffff', cap, { per: .03 })); }
};
