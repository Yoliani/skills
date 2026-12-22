// Drawing toolkit: every shape in the film is built from these primitives.
// Everything is a pure function of time, so any frame can be rendered in isolation.
const { createCanvas, Path2D, GlobalFonts, DOMMatrix } = require('@napi-rs/canvas');
const fs = require('fs'), path = require('path');
// each file in fonts/ is registered under its own name: fonts/KMont900.ttf is the family KMont900
for (const f of fs.readdirSync(path.join(__dirname, 'fonts'))) if (/\.(ttf|otf)$/.test(f)) GlobalFonts.registerFromPath(path.join(__dirname, 'fonts', f), f.slice(0, -4));

const { width: W, height: H } = JSON.parse(fs.readFileSync(path.join(__dirname, 'film.json'), 'utf8')), TAU = Math.PI * 2, PI = Math.PI;

// ---------------------------------------------------------------- math
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const inv = (a, b, x) => clamp((x - a) / (b - a)); // progress of x between a and b, clamped 0..1
const E = {
  lin: t => t,
  in: t => t * t * t,
  out: t => 1 - Math.pow(1 - t, 3),
  io: t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
  sine: t => .5 - .5 * Math.cos(PI * t),
  back: t => 1 + 2.70158 * Math.pow(t - 1, 3) + 1.70158 * Math.pow(t - 1, 2),
  elastic: t => (t <= 0 ? 0 : t >= 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - .75) * TAU / 3) + 1),
  bounce: t => {
    const n = 7.5625, d = 2.75;
    if (t < 1 / d) return n * t * t;
    if (t < 2 / d) return n * (t -= 1.5 / d) * t + .75;
    if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + .9375;
    return n * (t -= 2.625 / d) * t + .984375;
  },
};
// keyframes: kf(t, [[time, value, ease?], ...]); value may be a number or array. The ease applies to the segment ENDING at that key.
function kf(t, keys) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    if (t <= keys[i][0]) {
      const [t0, a] = keys[i - 1], [t1, b, e = E.sine] = keys[i];
      const k = e((t - t0) / (t1 - t0));
      return Array.isArray(a) ? a.map((v, j) => lerp(v, b[j], k)) : lerp(a, b, k);
    }
  }
  return keys[keys.length - 1][1];
}
const hash = n => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };
function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
// smooth 1-D noise in -1..1
function wob(t, seed = 0) { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return lerp(hash(i + seed * 57.3), hash(i + 1 + seed * 57.3), u) * 2 - 1; }
// blink factor 1=open 0=closed; pass blink times
const blink = (t, times, d = .16) => { let k = 1; for (const b of times) { const x = (t - b) / d; if (x > 0 && x < 1) k = Math.min(k, Math.abs(x * 2 - 1)); } return k; };

// ---------------------------------------------------------------- colour
const _cc = new Map();
function rgb(c) {
  if (Array.isArray(c)) return c;
  let v = _cc.get(c); if (v) return v;
  if (c[0] === '#') {
    let h = c.slice(1); if (h.length === 3) h = [...h].map(x => x + x).join('');
    v = [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); v.push(h.length === 8 ? parseInt(h.slice(6), 16) / 255 : 1);
  } else { v = c.match(/[\d.]+/g).map(Number); if (v.length < 4) v.push(1); }
  _cc.set(c, v); return v;
}
const css = v => `rgba(${v[0] | 0},${v[1] | 0},${v[2] | 0},${v[3] === undefined ? 1 : +v[3].toFixed(4)})`;
const mix = (a, b, t) => { a = rgb(a); b = rgb(b); return css([0, 1, 2, 3].map(i => lerp(a[i], b[i], t))); };
const alpha = (c, a) => { c = rgb(c); return css([c[0], c[1], c[2], c[3] * a]); };
const light = (c, k) => mix(c, '#fff', k), dark = (c, k) => mix(c, '#07054a', k); // darkening goes toward navy, never black

// ---------------------------------------------------------------- paths
const _pc = new Map();
// SVG path string -> cached Path2D
function P(d) { if (typeof d !== 'string') return d; let p = _pc.get(d); if (!p) { p = new Path2D(d); if (_pc.size > 5000) _pc.clear(); _pc.set(d, p); } return p; }
// Organic outline through points. Each point is [x, y] (smooth) or [x, y, 0] (sharp corner); third value 0..1 = local roundness.
function blob(pts, closed = true, tension = 1) {
  const n = pts.length, p = new Path2D(), g = i => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
  p.moveTo(pts[0][0], pts[0][1]);
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
    const sb = (b[2] === undefined ? 1 : b[2]) * tension, sc = (c[2] === undefined ? 1 : c[2]) * tension;
    const L = Math.hypot(c[0] - b[0], c[1] - b[1]);
    const tan = (p0, p1, p2) => { const dx = p2[0] - p0[0], dy = p2[1] - p0[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
    const tb = tan(a, b, c), tc = tan(b, c, d);
    p.bezierCurveTo(b[0] + tb[0] * L * .36 * sb, b[1] + tb[1] * L * .36 * sb, c[0] - tc[0] * L * .36 * sc, c[1] - tc[1] * L * .36 * sc, c[0], c[1]);
  }
  if (closed) p.closePath();
  return p;
}
// open curve; three points give one clean arc through the middle point
function curve(pts, tension = 1) { if (pts.length !== 3) return blob(pts, false, tension); const [a, b, d] = pts, p = new Path2D(); p.moveTo(a[0], a[1]); p.quadraticCurveTo(2 * b[0] - (a[0] + d[0]) / 2, 2 * b[1] - (a[1] + d[1]) / 2, d[0], d[1]); return p; }
function poly(pts) { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); p.closePath(); return p; }
function ell(x, y, rx, ry = rx, rot = 0) { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot, 0, TAU); return p; }
function rr(x, y, w, h, r) { const p = new Path2D(); p.roundRect(x, y, w, h, r); return p; }
// polygon with rounded corners (stone blocks, papers, boards)
function rpoly(pts, r) {
  const p = new Path2D(), n = pts.length;
  for (let i = 0; i < n; i++) {
    const a = pts[(i + n - 1) % n], b = pts[i], c = pts[(i + 1) % n], R = b[2] === undefined ? r : b[2];
    const l1 = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, l2 = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1, k1 = Math.min(R, l1 / 2) / l1, k2 = Math.min(R, l2 / 2) / l2;
    const s = [lerp(b[0], a[0], k1), lerp(b[1], a[1], k1)], e = [lerp(b[0], c[0], k2), lerp(b[1], c[1], k2)];
    i ? p.lineTo(s[0], s[1]) : p.moveTo(s[0], s[1]); p.quadraticCurveTo(b[0], b[1], e[0], e[1]);
  }
  p.closePath(); return p;
}
// tapered tube along a polyline/curve: widths interpolate from w0 to w1 (arms, legs, tails). Returns a closed smooth Path2D.
function tube(pts, w0, w1, capStart = true, capEnd = true) {
  const L = [], R = [], n = pts.length;
  // resample through a Catmull-Rom so bends are smooth
  const S = []; const g = i => pts[clamp(i, 0, n - 1)];
  const K = Math.max(8, Math.min(28, Math.round((typeof w0 === 'function' ? 80 : Math.max(w0, w1)) / 6)));
  for (let i = 0; i < n - 1; i++) for (let k = 0; k < K; k++) {
    const u = k / K, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), u2 = u * u, u3 = u2 * u;
    S.push([0, 1].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * u + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * u2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * u3)));
  }
  S.push(pts[n - 1].slice(0, 2));
  const m = S.length;
  for (let i = 0; i < m; i++) {
    const a = S[Math.max(0, i - 1)], b = S[Math.min(m - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, w = (typeof w0 === 'function' ? w0(i / (m - 1)) : lerp(w0, w1, i / (m - 1))) / 2;
    L.push([S[i][0] + nx * w, S[i][1] + ny * w, w]); R.push([S[i][0] - nx * w, S[i][1] - ny * w, w]);
  }
  const p = new Path2D(); p.moveTo(L[0][0], L[0][1]);
  for (let i = 1; i < m; i++) p.lineTo(L[i][0], L[i][1]);
  const cap = (c, from, w) => { const a = Math.atan2(from[1] - c[1], from[0] - c[0]); p.arc(c[0], c[1], w, a, a - PI, true); };
  if (capEnd) cap(S[m - 1], L[m - 1], L[m - 1][2]);
  for (let i = m - 1; i >= 0; i--) p.lineTo(R[i][0], R[i][1]);
  if (capStart) cap(S[0], R[0], R[0][2]);
  p.closePath(); return p;
}
// arm of constant width as a stroked centreline. Use it when an elbow folds tightly, where tube() breaks into a polygon.
function hose(pts, w) { const p = curve(pts).stroke({ width: w, cap: 1, join: 1 }); return p.simplify() || p; }
// two-bone IK: returns elbow point for shoulder a, target b, lengths l1,l2; bend = +1/-1
function ik(a, b, l1, l2, bend = 1) {
  const dx = b[0] - a[0], dy = b[1] - a[1]; let d = Math.hypot(dx, dy) || .001; const D = Math.min(d, (l1 + l2) * .999);
  const A = Math.acos(clamp((l1 * l1 + D * D - l2 * l2) / (2 * l1 * D), -1, 1)), th = Math.atan2(dy, dx) + A * bend;
  const el = [a[0] + Math.cos(th) * l1, a[1] + Math.sin(th) * l1];
  const end = d <= D ? b : [a[0] + dx / d * D, a[1] + dy / d * D];
  return [el, end];
}

// ---------------------------------------------------------------- paint
// run fn in a saved/restored state with optional transform
function at(c, x, y, o, fn) { if (typeof o === 'function') { fn = o; o = {}; } c.save(); c.translate(x, y); if (o.r) c.rotate(o.r); if (o.s !== undefined || o.sx !== undefined || o.sy !== undefined) c.scale((o.s === undefined ? 1 : o.s) * (o.sx === undefined ? 1 : o.sx), (o.s === undefined ? 1 : o.s) * (o.sy === undefined ? 1 : o.sy)); if (o.a !== undefined) c.globalAlpha *= clamp(o.a); fn(c); c.restore(); }
function fill(c, p, col) { c.fillStyle = col; c.fill(P(p)); }
function stroke(c, p, col, w, cap = 'round', join = 'round') { c.strokeStyle = col; c.lineWidth = w; c.lineCap = cap; c.lineJoin = join; c.stroke(P(p)); }
const line = (c, pts, col, w, cap = 'round') => { const p = new Path2D(); pts.forEach((q, i) => i ? p.lineTo(q[0], q[1]) : p.moveTo(q[0], q[1])); stroke(c, p, col, w, cap); };
function lg(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); norm(stops).forEach(([o, k]) => g.addColorStop(o, k)); return g; }
function rg(c, x, y, r, stops, r0 = 0, fx = x, fy = y) { const g = c.createRadialGradient(fx, fy, r0, x, y, r); norm(stops).forEach(([o, k]) => g.addColorStop(o, k)); return g; }
const norm = s => Array.isArray(s[0]) && typeof s[0][0] === 'number' && s[0].length === 2 ? s : s.map((c, i) => [i / (s.length - 1), c]);
const SOFT = [[0, 1], [.15, .93], [.3, .78], [.45, .56], [.6, .34], [.75, .16], [.88, .05], [1, 0]];
// airbrush dab: soft elliptical spot. The basic tool for shading/glow.
function dab(c, x, y, rx, ry, col, a = 1, rot = 0) {
  if (a <= 0) return; c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.scale(1, ry / rx);
  c.fillStyle = rg(c, 0, 0, rx, SOFT.map(([o, k]) => [o, alpha(col, k * a)])); c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore();
}
// additive glow
function glow(c, x, y, r, col, a = 1, ry = r) { c.save(); c.globalCompositeOperation = 'lighter'; dab(c, x, y, r, ry, col, a); c.restore(); }
// fill a path then paint details clipped inside it: shape(c, path, colour, c => { dab(...); edge(...) })
function shape(c, p, col, inner) { p = P(p); c.fillStyle = col; c.fill(p); if (inner) { c.save(); c.clip(p); inner(c, p); c.restore(); } }
function clipTo(c, p, fn) { c.save(); c.clip(P(p)); fn(c); c.restore(); }
const BIG = 4000;
// hard crescent on the inside edge of p, facing opposite to (dx,dy): rim light or core shadow. Call inside shape().
function edge(c, p, dx, dy, col, a = 1) {
  const q = new Path2D(); q.rect(-BIG, -BIG, BIG * 2, BIG * 2); q.addPath(P(p), new DOMMatrix([1, 0, 0, 1, dx, dy]));
  c.fillStyle = alpha(col, a); c.fill(q, 'evenodd');
}
// soft version: airbrushed inner edge shading built from several crescents
function softEdge(c, p, dx, dy, col, a = .5, steps = 7) { steps = Math.max(steps, Math.min(26, Math.ceil(Math.hypot(dx, dy) / 3.2))); const k = 1 - Math.pow(1 - a, 1 / steps); for (let i = 1; i <= steps; i++) edge(c, p, dx * i / steps, dy * i / steps, col, k); }
// blurred copy of a path (cast shadows, defocus). Costly: prefer inside cached layers.
function blurFill(c, p, col, blur, dx = 0, dy = 0) { c.save(); c.translate(dx, dy); c.filter = `blur(${blur}px)`; c.fillStyle = col; c.fill(P(p)); c.filter = 'none'; c.restore(); }
// neon stroke: wide translucent strokes under a bright core
function neon(c, p, col, w, core = '#eaffff', a = 1) { c.save(); c.globalCompositeOperation = 'lighter'; for (const [m, k] of [[7, .06], [4.6, .09], [3, .14], [2, .25]]) stroke(c, p, alpha(col, k * a), w * m); c.restore(); stroke(c, p, alpha(core, a), w); }

// ---------------------------------------------------------------- caching
const _layers = new Map();
// Static art drawn once per process. cached('key', w, h, c => {...}) returns a canvas for drawImage.
function cached(key, w, h, fn) { let k = _layers.get(key); if (!k) { k = createCanvas(w, h); fn(k.getContext('2d')); _layers.set(key, k); } return k; }
const layer = (c, key, fn, x = 0, y = 0, w = W, h = H) => c.drawImage(cached(key, w, h, fn), x, y);

// ---------------------------------------------------------------- film finish
// painterly mottling + grain, multiplied over every shot
function fbmCanvas(seed, w, h, amp, base, cell, contrast) {
  const cv = createCanvas(w, h), x = cv.getContext('2d'), im = x.createImageData(w, h), r = rng(seed);
  const oct = [cell, cell / 2, cell / 4].map(s => { const gw = Math.ceil(w / s) + 1, gh = Math.ceil(h / s) + 1; return { s, gw, gh, d: Float32Array.from({ length: (gw + 1) * (gh + 1) }, r) }; });
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    let v = 0, k = .5;
    for (const o of oct) { const gx = i / o.s, gy = j / o.s, ix = gx | 0, iy = gy | 0; let fx = gx - ix, fy = gy - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); const X = ix % o.gw, X1 = (ix + 1) % o.gw, Y = (iy % o.gh) * o.gw, Y1 = ((iy + 1) % o.gh) * o.gw; v += k * lerp(lerp(o.d[Y + X], o.d[Y + X1], fx), lerp(o.d[Y1 + X], o.d[Y1 + X1], fx), fy); k *= .5; }
    const g = clamp((v / .875 - .5) * contrast + .5) , n = base + (g - .5) * amp + (r() - .5) * amp * .75, q = (j * w + i) * 4;
    im.data[q] = im.data[q + 1] = im.data[q + 2] = clamp(n, 0, 1) * 255; im.data[q + 3] = 255;
  }
  x.putImageData(im, 0, 0); return cv;
}
function finish(c, frame, { grain = .36, vig = .35, vigCol = '#0a0330' } = {}) {
  let k = _layers.get('_grain'); if (!k) { k = [0, 1, 2].map(i => fbmCanvas(11 + i, W >> 1, H >> 1, .30, .5, 110, 1.3)); _layers.set('_grain', k); }
  c.save(); c.globalCompositeOperation = 'soft-light'; c.globalAlpha = grain; const g = k[Math.floor(frame / 5) % 3]; c.drawImage(g, 0, 0, W >> 1, H >> 1, 0, 0, W, H); c.restore();
  if (vig) { c.save(); c.scale(1, H / W); c.fillStyle = rg(c, W / 2, W / 2, W * .72, [[0, alpha(vigCol, 0)], [.62, alpha(vigCol, 0)], [.85, alpha(vigCol, vig * .45)], [1, alpha(vigCol, vig)]]); c.fillRect(0, 0, W, W); c.restore(); }
}
// painted texture clipped onto one shape (use inside cached layers): soft brush dabs of a slightly different tone
function brushy(c, x, y, w, h, col, n = 24, a = .08, seed = 1) { const r = rng(seed); for (let i = 0; i < n; i++) dab(c, x + r() * w, y + r() * h, w * (.08 + r() * .2), h * (.04 + r() * .12), col, a * (.4 + r()), (r() - .5) * .8); }

// ---------------------------------------------------------------- shared props
// four-point twinkle
function sparkle(c, x, y, r, col = '#fff3cf', a = 1, thin = .1) {
  if (a <= 0 || r <= 0) return; const p = new Path2D(), k = r * thin; p.moveTo(x, y - r); p.quadraticCurveTo(x + k * .5, y - k * .5, x + r, y); p.quadraticCurveTo(x + k * .5, y + k * .5, x, y + r); p.quadraticCurveTo(x - k * .5, y + k * .5, x - r, y); p.quadraticCurveTo(x - k * .5, y - k * .5, x, y - r); fill(c, p, alpha(col, a));
}
// twinkling cluster at fixed positions: pts [[x,y,r,phase]]
function twinkles(c, t, pts, col, a = 1) { for (const [x, y, r, ph = 0] of pts) { const k = Math.max(0, Math.sin(t * 3.2 + ph * TAU)); sparkle(c, x, y, r * (.35 + .65 * k), col, a * k); } }
function stars(c, t, { n = 70, seed = 3, x = 0, y = 0, w = W, h = H, col = '#ffe9d6', cols, max = 3, a = .9, cross = .12, drift = 0 }) {
  const r = rng(seed);
  for (let i = 0; i < n; i++) { const px = x + ((r() * w + t * drift) % w + w) % w, py = y + r() * h, s = max * (.35 + r() * .65), ph = r() * TAU, k = .65 + .35 * Math.sin(t * (1 + r() * 2) + ph), cc = cols ? cols[Math.floor(r() * cols.length)] : (r(), col); if (r() < cross) sparkle(c, px, py, s * 4.2 * k, cc, a * k); else fill(c, ell(px, py, s), alpha(cc, a * k)); }
}
// slow floating dust motes in front of the scene
function dust(c, t, { n = 24, seed = 5, col = '#ffe6c8', a = .4, vx = 9, vy = -7, max = 4 } = {}) { const r = rng(seed); for (let i = 0; i < n; i++) { const x = ((r() * W + t * vx * (.4 + r())) % W + W) % W, y = ((r() * H + t * vy * (.4 + r())) % H + H) % H, s = 1.2 + r() * max; fill(c, ell(x + wob(t * .5, i) * 14, y, s * .8, s), alpha(col, a * (.4 + .6 * Math.abs(Math.sin(t * .8 + r() * 6))))); } }
// puffy flat-bottomed cloud: circles [[dx, r]...] standing on baseline y
function puff(c, x, y, s, circles, col, inner) { const p = new Path2D(); let lo = 1e9, hi = -1e9; for (const [dx, r, up = 0] of circles) { p.moveTo(x + dx * s + r * s, y - up * s); p.arc(x + dx * s, y - up * s, r * s, 0, TAU); lo = Math.min(lo, dx - r); hi = Math.max(hi, dx + r); } c.save(); c.beginPath(); c.rect(x + lo * s - 5, y - 2000, (hi - lo) * s + 10, 2000); c.clip(); shape(c, p, col, inner); c.restore(); }
// standard small cloud with rounded ends (reads as the cute Kurzgesagt cloud)
function cloud(c, x, y, w, col, hi) { const s = w / 200; const p = new Path2D(); p.roundRect(x - 100 * s, y - 34 * s, 200 * s, 34 * s, 17 * s); for (const [dx, dy, r] of [[-8, -46, 46], [44, -32, 27], [-58, -26, 24]]) { p.moveTo(x + (dx + r) * s, y + dy * s); p.arc(x + dx * s, y + dy * s, r * s, 0, TAU); } shape(c, p, col, hi ? (c => { c.fillStyle = lg(c, 0, y - 92 * s, 0, y, [alpha(hi, .9), alpha(hi, 0)]); c.fillRect(x - w, y - w, w * 2, w * 2); }) : null); }
// long pill clouds joined by soft inner notches: bars [[x,y,w,h]...]
function bars(c, list, col) { c.fillStyle = col; for (const [x, y, w, h] of list) { c.beginPath(); c.roundRect(x, y, w, h, h / 2); c.fill(); } }
// night-sky stratus made of 3 stacked pills with a bitten notch
function stratus(c, x, y, w, col, flip = 1) { at(c, x, y, { sx: flip }, c => { const h = w * .085; fill(c, rr(0, 0, w * .72, h, h / 2), col); fill(c, rr(w * .12, h, w * .88, h, h / 2), col); fill(c, rr(w * .1, h * .4, w * .42, h * 1.2, 0), col); fill(c, rr(w * .38, h * 2, w * .5, h * .8, h * .4), col); fill(c, rr(w * .46, h * 1.5, w * .3, h, 0), col); }); }
// spotlight/godrays fan from a point: beams [[angle, halfWidth, alpha]]
function rays(c, x, y, r, beams, col, comp = 'lighter') { c.save(); c.globalCompositeOperation = comp; for (const [a, hw, k] of beams) { c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a - hw) * r, y + Math.sin(a - hw) * r); c.lineTo(x + Math.cos(a + hw) * r, y + Math.sin(a + hw) * r); c.closePath(); c.fillStyle = rg(c, x, y, r, [[0, alpha(col, k)], [.35, alpha(col, k * .6)], [.75, alpha(col, k * .15)], [1, alpha(col, 0)]]); c.fill(); } c.restore(); }
const spin = (n, t, seed = 1, k = .3) => { const r = rng(seed), o = []; for (let i = 0; i < n; i++) o.push([i / n * TAU + (r() - .5) * .2 + t, (.35 + r() * .5) * PI / n, k * (.4 + r() * .6)]); return o; };
// gold coin. flip 0..1.. = tumbling phase (0 face-on), squash gives perspective
function coin(c, x, y, r, rot = 0, flip = 0, o = {}) {
  const k = Math.cos(flip), sy = Math.max(.16, Math.abs(k)), th = r * (o.th || .26) * Math.sqrt(1 - k * k * .8), face = o.face || '#fdc02f', rim = o.rim || '#e87a14';
  at(c, x, y, { r: rot, a: o.a }, c => { fill(c, ell(0, th * .5, r, r * sy), rim); c.fillStyle = rim; c.fillRect(-r, -th * .5, r * 2, th); shape(c, ell(0, -th * .5, r, r * sy), face, c => { if (!o.flat) { c.fillStyle = alpha('#ffdf66', .75); c.beginPath(); c.moveTo(-r, -r * 1.2); c.lineTo(r * .5, -r * 1.2); c.lineTo(-r * .3, r * 1.2); c.lineTo(-r, r * 1.2); c.fill(); } }); stroke(c, ell(0, -th * .5, r * .97, r * sy * .97), alpha('#f59a1b', .7), r * .09); });
}
// Lettering drawn once at double size and placed as an image. fillText snaps each letter to whole pixels, so words tremble under a slow camera.
function lettering(c, str, size, col, font, { shadow, outline } = {}) {
  const S = 2, pad = Math.ceil(size * .5), key = ['text', str, size, col, font, shadow, outline].join('|'); let k = _layers.get(key);
  if (!k) {
    const m = createCanvas(1, 1).getContext('2d'); m.font = `${size}px ${font}`; const w = m.measureText(str).width; k = createCanvas(Math.ceil((w + pad * 2) * S), Math.ceil((size * 1.5 + pad * 2) * S)); const x = k.getContext('2d'); x.scale(S, S); x.font = `${size}px ${font}`; x.textBaseline = 'alphabetic';
    const X = pad, Y = pad + size * 1.05; if (shadow) { x.fillStyle = shadow; x.fillText(str, X + size * .02, Y + size * .06); } if (outline) { x.strokeStyle = outline; x.lineWidth = size * .2; x.lineJoin = 'round'; x.strokeText(str, X, Y); } x.fillStyle = col; x.fillText(str, X, Y); _layers.set(key, k);
  }
  c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.drawImage(k, -pad, -pad - size * 1.05, k.width / S, k.height / S); c.restore(); // baseline start at 0,0
}
// letters pop in one by one. t is seconds since the text starts, out = when they leave. align: center|left.
function textPop(c, str, x, y, size, col, t, { font = 'KMont900', per = .035, dur = .32, align = 'center', skew = 0, track = 0, out = 99, shadow, outline } = {}) {
  if (t <= 0) return; c.save(); c.font = `${size}px ${font}`; const ws = [...str].map(ch => c.measureText(ch).width + track), tot = c.measureText(str).width + track * (str.length - 1); let cx = align === 'center' ? x - tot / 2 : x; const k0 = tot / ws.reduce((a, b) => a + b, 0) || 1;
  [...str].forEach((ch, i) => { const k = E.back(clamp((t - i * per) / dur)) * (1 - E.in(clamp((t - out - i * .012) / .2))), w = ws[i] * k0; if (k > .01 && ch !== ' ') { c.save(); c.translate(cx + w / 2, y - size * .36); c.scale(k, k); if (skew) c.transform(1, 0, skew, 1, 0, 0); c.translate(-w / 2, size * .36); lettering(c, ch, size, col, font, { shadow, outline }); c.restore(); } cx += w; }); c.restore();
}
function text(c, str, x, y, size, col, font = 'KMont900', align = 'center') { c.save(); c.font = `${size}px ${font}`; const w = c.measureText(str).width; c.translate(align === 'center' ? x - w / 2 : align === 'right' ? x - w : x, y); lettering(c, str, size, col, font); c.restore(); }
// camera: zoom about a focus point that ends up at screen centre + offset
function cam(c, { x = W / 2, y = H / 2, z = 1, r = 0 }, fn) { c.save(); c.translate(W / 2, H / 2); c.rotate(r); c.scale(z, z); c.translate(-x, -y); fn(c); c.restore(); }
// stone wall made of irregular rounded blocks. rows: y positions; seeded brick widths
function stones(c, x, y, w, rows, rowH, bw, { gap = 12, r = 22, seed = 1, cols = ['#33166e', '#2b1465', '#3a1a73'], hi = '#5a2f96', sh = '#150a4d', skewY = 0 } = {}) {
  const R = rng(seed);
  for (let j = 0; j < rows; j++) { let cx = x - R() * bw * .8; const yy = y + j * rowH; while (cx < x + w) { const ww = bw * (.65 + R() * .8), j1 = () => (R() - .5) * gap * .9, q = [[cx + gap / 2 + j1(), yy + gap / 2 + j1()], [cx + ww - gap / 2 + j1(), yy + gap / 2 + j1()], [cx + ww - gap / 2 + j1(), yy + rowH - gap / 2 + j1()], [cx + gap / 2 + j1(), yy + rowH - gap / 2 + j1()]].map(([a, b]) => [a, b + a * skewY]), p = rpoly(q, r), col = cols[Math.floor(R() * cols.length)]; shape(c, p, col, (c, p) => { softEdge(c, p, 0, 10, hi, .3, 4); softEdge(c, p, -8, -14, sh, .45, 5); dab(c, cx + ww * R(), yy + rowH * R(), ww * .5, rowH * .4, hi, .16); }); cx += ww; } }
}
function steam(c, x, y, s, t, col = 'rgba(255,255,255,.6)') { for (let i = 0; i < 2; i++) { const p = new Path2D(); for (let k = 0; k <= 10; k++) { const u = k / 10, px = x + (i - .5) * 12 * s + Math.sin(u * 7 - t * 5 + i * 2) * 4 * s * (.3 + u), py = y - u * 30 * s; k ? p.lineTo(px, py) : p.moveTo(px, py); } stroke(c, p, col, 2.6 * s); } }

module.exports = { createCanvas, Path2D, W, H, TAU, PI, clamp, lerp, inv, E, kf, hash, rng, wob, blink, rgb, css, mix, alpha, light, dark, P, blob, curve, poly, ell, rr, rpoly, tube, hose, ik, at, fill, stroke, line, lg, rg, dab, glow, shape, clipTo, edge, softEdge, blurFill, neon, cached, layer, finish, brushy, sparkle, twinkles, stars, dust, puff, cloud, bars, stratus, rays, spin, coin, textPop, text, cam, stones, steam };
