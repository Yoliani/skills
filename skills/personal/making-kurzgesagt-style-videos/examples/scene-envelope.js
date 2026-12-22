// "In 2015, the Gates Foundation gave them $570,000": golden envelope over a small crooked house. envelope2.js reuses world().
const L = require('../lib');
const { W, H, TAU, PI, clamp, lerp, inv, E, kf, rng, wob, mix, alpha, blob, curve, poly, rpoly, ell, rr, at, fill, stroke, line, lg, rg, dab, glow, shape, clipTo, edge, softEdge, sparkle, cached } = L;

// ---------------------------------------------------------------- coins
const FLAT = .86; // flip angle of a coin lying on the ground
function gold(c, x, y, r, rot = 0, flip = FLAT, a = 1) {
  const k = Math.cos(flip), sy = Math.max(.17, Math.abs(k)), th = r * .3 * Math.sqrt(Math.max(0, 1 - k * k)), d = k >= 0 ? 1 : -1;
  c.save(); c.translate(x, y); c.rotate(rot); if (a < 1) c.globalAlpha *= a;
  const e = (dy, m, col) => { c.fillStyle = col; c.beginPath(); c.ellipse(0, dy, r * m, r * sy * m, 0, 0, TAU); c.fill(); };
  e(d * th * .5, 1, '#d9690f'); c.fillRect(-r, -th * .5, r * 2, th);
  c.fillStyle = '#f08a1a'; c.fillRect(-r * .55, d > 0 ? 0 : -th * .5, r * .8, 0);
  e(-d * th * .5, 1, '#fba21f'); e(-d * th * .5, .8, '#ffc53d');
  c.strokeStyle = 'rgba(255,240,170,.85)'; c.lineWidth = Math.max(1, r * .1); c.lineCap = 'round'; c.beginPath(); c.ellipse(0, -d * th * .5, r * .9, r * sy * .9, 0, PI * 1.08, PI * 1.45); c.stroke();
  c.restore();
}
// defocused foreground coin: blurred once, then squashed/rotated
function bigCoin(c, x, y, r, rot, flip) {
  const s = cached('env:bigcoin', 400, 400, c => { c.filter = 'blur(13px)'; fill(c, ell(200, 200, 140, 140), '#e8860f'); c.filter = 'blur(9px)'; fill(c, ell(207, 197, 118, 122), '#ffb52e'); c.filter = 'blur(16px)'; fill(c, ell(190, 180, 70, 80), 'rgba(255,214,96,.8)'); c.filter = 'none'; });
  at(c, x, y, { r: rot, sx: .62 + .3 * Math.abs(Math.cos(flip)), sy: 1 }, c => c.drawImage(s, -r * 1.43, -r * 1.43, r * 2.86, r * 2.86));
}
const HX = 945, HR = 1848, HT = 931, hillY = x => HT + HR - Math.sqrt(HR * HR - (x - HX) * (x - HX)), G = 1600;
// time to travel from y0 with speed vy down to y1
const fallT = (y0, vy, y1) => (-vy + Math.sqrt(Math.max(0, vy * vy + 2 * G * (y1 - y0)))) / G;
// Plans one coin: launch -> optional roof hit -> hill, two shrinking hops -> rest. Every hop is a true parabola under the same gravity.
function plan({ t0, x, y, vx = 0, vy, roof, rest, r, sd }) {
  const R = rng(sd + 7), segs = []; let t = t0, px = x, py = y, v = vy;
  if (roof) {
    const x1 = roof.x; let d = .6, y1; for (let i = 0; i < 6; i++) { y1 = roof.y(t0 + d, x1) - r * .5; d = fallT(y, vy, y1); }
    segs.push({ t: t0, d, x, y, vx: (x1 - x) / d, vy }); t += d; px = x1; py = y1; v = -(vy + G * d) * (.3 + R() * .22);
  }
  const dep = rest[1] - hillY(rest[0]); let x1 = rest[0], u = 0, d1 = .7, d2, d3, v2, v3;
  for (let i = 0; i < 8; i++) { d1 = fallT(py, v, hillY(x1) + dep); v2 = (v + G * d1) * .34; d2 = 2 * v2 / G; v3 = v2 * .42; d3 = 2 * v3 / G; u = (rest[0] - px) / (d1 + d2 * .5 + d3 * .25); x1 = px + u * d1; }
  const y1 = hillY(x1) + dep, x2 = x1 + u * .5 * d2, y2 = hillY(x2) + dep;
  const hop = (ax, ay, bx, by, d) => { segs.push({ t, d, x: ax, y: ay, vx: (bx - ax) / d, vy: (by - ay - .5 * G * d * d) / d }); t += d; };
  hop(px, py, x1, y1, d1); hop(x1, y1, x2, y2, d2); hop(x2, y2, rest[0], rest[1], d3);
  const w = (R() < .5 ? -1 : 1), sp = [2.5, 8, 9 + R() * 4, 10 + R() * 4]; let f = FLAT, a = (rest[0] - HX) / HR * .8; const n = segs.length;
  for (let i = n - 1; i >= 0; i--) { const s = segs[i], k = n - 1 - i; s.f1 = f; s.w = w * sp[k]; f += s.w * s.d; s.a1 = a; s.wa = [0, .9, 1.4, 1.2][k] * w * Math.sign(u || 1); a -= s.wa * s.d; }
  return { segs, t0, end: t, land: segs[n - 3 + 1].t, rest, r, tilt: (rest[0] - HX) / HR * .8, jolt: [] };
}
function drawCoin(c, k, T) {
  if (T < k.t0) return; const born = clamp((T - k.t0) / .07);
  if (T >= k.end) { let j = 0; for (const q of k.jolt) { const u = (T - q) / .2; if (u > 0 && u < 1) j = Math.max(j, Math.sin(u * PI) * 5); } gold(c, k.rest[0], k.rest[1] - j, k.r, k.tilt, FLAT); return; }
  let s = k.segs[0]; for (const q of k.segs) if (T >= q.t) s = q; const u = T - s.t, l = s.d - u;
  gold(c, s.x + s.vx * u, s.y + s.vy * u + .5 * G * u * u, k.r * born, s.a1 - s.wa * l, s.f1 + s.w * l);
}
const jolts = list => { for (const a of list) for (const b of list) if (a !== b && Math.hypot(a.rest[0] - b.rest[0], (a.rest[1] - b.rest[1]) * 1.6) < 44 && b.land > a.end) a.jolt.push(b.land); return list; };

// ---------------------------------------------------------------- house
const FH = 74; // floor height
const arch = (x, y, w, h) => { const p = new L.Path2D(), r = w / 2; p.moveTo(x, y); p.lineTo(x, y - h + r); p.arc(x + r, y - h + r, r, PI, 0); p.lineTo(x + w, y); p.closePath(); return p; };
const DARKW = '#7d4634', LITW = '#ffdf5a';
function win(c, x, y, w, h, lit, sk) {
  c.save(); c.translate(x, y); c.transform(1, sk, 0, 1, 0, 0);
  if (lit > 0) dab(c, w / 2, -h / 2, w * 1.25, h * 1.05, '#ff9d1e', .6 * lit);
  fill(c, arch(-3.5, 1.5, w + 3.5, h + 3.5), mix('#8f4a2c', '#f0931f', lit));
  shape(c, arch(0, 0, w, h), mix(DARKW, LITW, lit), c => { c.fillStyle = lg(c, 0, -h, 0, 0, [alpha('#fff3a0', .55 * lit), alpha('#ffc93c', .3 * lit)]); c.fillRect(0, -h, w, h); });
  const m = mix('#653428', '#e9a42a', lit); c.fillStyle = m; c.fillRect(w * .46, -h, 3, h); c.fillRect(0, -h * .54, w, 3); c.restore();
}
// One storey. yb = base height, hl/hr = wall height at the left/right corner of the front, dx = crooked offset
function storey(c, yb, hl, hr, dx, lit, k, seam) {
  const a = -104 + dx, b = 76 + dx, e = b + 48, sk = -(hr - hl) / 180;
  const side = poly([[b, yb + 1], [e, yb + 4], [e - 1, yb - hr + 13], [b, yb - hr]]); shape(c, side, lg(c, b, yb - hr, e, yb, ['#b03a35', '#93283b']), c => { fill(c, rr(b + 20, yb - hl * .72, 11, hl * .42, 5), 'rgba(110,24,60,.45)'); });
  const f = poly([[a, yb - hl], [b, yb - hr], [b, yb + 1], [a + 3, yb]]);
  shape(c, f, lg(c, a, yb - hl, b, yb, ['#dd7f2b', '#ec952b', '#e98a22']), c => {
    dab(c, a + 6, yb - 4, 60, 60, '#c95f24', .35); dab(c, (a + b) / 2, yb - hl * .5, 100, 42, '#ffb13c', .45);
    const q = seam ? 6 : 11; fill(c, poly([[a - 2, yb - hl - 2], [b + 2, yb - hr - 2], [b + 2, yb - hr + q], [a - 2, yb - hl + q]]), alpha('#9c3f30', .9));
  });
  fill(c, poly([[b, yb - hr - 1], [e, yb - hr + 12], [e, yb - hr + (seam ? 18 : 23)], [b, yb - hr + (seam ? 6 : 11)]]), 'rgba(112,24,58,.55)');
  if (k > .05) { const wh = Math.min(52, hl * .7) * Math.min(1.1, k); win(c, a + 33, yb - 10, 38, wh, lit, sk * .7); win(c, a + 104, yb - 13 - (hr - hl) * .16, 38, wh, lit, sk * .7); }
}
function roof(c, y, dx, lit, t, beam, smoke) {
  c.save(); c.translate(dx, y);
  if (smoke) puffs(c, 62, -157, t, beam);
  // chimney
  const ch = (p, col) => fill(c, poly(p), col);
  ch([[48, -155], [69, -156], [68, -138], [51, -138]], '#d3718b'); ch([[53, -150], [64, -150], [64, -138], [54, -138]], '#5b2152'); ch([[65, -156], [70, -153], [69, -138], [65, -138]], '#a94b7c');
  const plane = blob([[-25, -119, 0], [40, -100, 0], [136, -14, .3], [132, -10, .3], [80, -29, 0]]);
  shape(c, plane, lg(c, -10, -110, 120, -10, ['#ff5a35', '#fb4730', '#d3302f']), c => { dab(c, 60, -84, 60, 26, '#ff7440', .5, .7); dab(c, 40, -46, 70, 16, '#c22a33', .4, .75); });
  fill(c, poly([[80, -29], [132, -10], [136, -14], [137, -12], [132, -7], [80, -25]]), '#a3242f');
  shape(c, poly([[41, -121], [64, -122], [64, -68], [41, -90]]), lg(c, 0, -120, 0, -70, ['#c04c6c', '#b24361'])); fill(c, poly([[64, -122], [77, -120], [77, -63], [64, -68]]), '#8c3270');
  fill(c, rpoly([[33, -136], [67, -139], [67, -124], [37, -120]], 3), '#d05a76'); fill(c, rpoly([[67, -139], [83, -133], [81, -120], [67, -124]], 3), '#9c3a72'); fill(c, poly([[41, -120], [67, -123], [77, -120], [77, -116], [64, -118], [41, -116]]), 'rgba(80,16,70,.45)');
  // gable
  const g = blob([[-25, -121, .4], [-125, 0, .4], [-121, 3, .4], [82, -27, .3], [80, -32, .3]], true);
  shape(c, g, lg(c, -110, 0, 40, -80, ['#d93f2c', '#d9532c', '#e06a2b']), c => {
    dab(c, -20, -44, 74, 50, '#f58a2a', .55 * (.4 + .6 * lit)); fill(c, poly([[-25, -122], [84, -31], [70, -24], [-27, -106]]), '#bd3b30'); fill(c, poly([[-25, -122], [-27, -106], [-118, 4], [-128, 2]]), alpha('#ff6a3a', .55));
  });
  // round attic window
  const x = -23, wy = -51; if (lit > 0) dab(c, x, wy, 46, 46, '#ffa928', .7 * lit); fill(c, ell(x - 1.5, wy + 1, 25.5, 25.5), mix('#8f4a2c', '#f0941f', lit)); shape(c, ell(x, wy, 23, 23), mix(DARKW, '#ffe974', lit), c => dab(c, x - 4, wy - 6, 20, 18, '#fffac0', .7 * lit));
  c.save(); c.translate(x, wy); c.rotate(-.09); c.fillStyle = mix('#653428', '#dfa228', lit); c.fillRect(-1.6, -23, 3.6, 46); c.fillRect(-23, -1.6, 46, 3.4); c.restore();
  c.restore();
}
function puffs(c, x, y, t, beam) {
  const q = []; for (let i = 0; i < 8; i++) { const u = (i / 8 + t * .2) % 1; q.push([x + u * (30 + 18 * wob(t * .5, 3)) + Math.sin(u * 8 - t * 3) * 7 * u, y - 3 - u * 94, 13.5 * Math.pow(Math.sin(PI * clamp(u * .97 + .03)), .75), i]); }
  const col = mix('#6a56bd', '#a97f9f', beam * .75), hi = mix('#8574d6', '#c79bb0', beam * .75);
  for (const [X, Y, r, i] of q) { fill(c, ell(X, Y, r * 1.05, r * .95), col); fill(c, ell(X + (i % 2 ? 7 : -6), Y + 4, r * .62), col); } for (const [X, Y, r] of q) fill(c, ell(X - r * .3, Y - r * .3, r * .42, r * .36), alpha(hi, .6));
}
const spring = (x, k = 6.5, w = 15) => x <= 0 ? 0 : 1 - Math.exp(-k * x) * Math.cos(w * x);
// Whole house standing on y=0. pops = times at which a storey is added; T = film time.
const DX = [0, 7, -5];
function house(c, T, { pops = [], born = -9, beam = 0, smoke = true, phase = 0, base = 1 } = {}) {
  let sx = 1, sy = 1; const kick = (x, m) => { if (x > -.14 && x < 0) { const q = Math.sin((x + .14) / .14 * PI * .5); sy -= .07 * q * m; sx += .05 * q * m; } else if (x >= 0 && x < 1.2) { const q = Math.exp(-5.5 * x) * Math.cos(17 * x + .3); sy += (x < .02 ? -.05 : .09 * Math.sin(17 * x) * Math.exp(-5 * x)) * m; sx -= .06 * Math.sin(17 * x) * Math.exp(-5 * x) * m; } };
  if (T < born) return; if (T < born + 1.4) { const s = Math.max(.12, spring(T - born, 6.5, 13)); sy *= s; sx *= 1 + (1 - s) * .42; }
  for (const p of pops) kick(T - p, 1);
  sy *= 1 + .006 * Math.sin(T * 2.1 + phase); const lean = .006 * Math.sin(T * 1.7 + phase);
  const done = pops.filter(p => T >= p), n = base + done.length;
  c.save(); c.transform(sx, 0, lean, sy, 0, 0); let y = 0;
  const bornLit = born > 0 ? clamp((T - born - .42) / .12) : 1;
  for (let i = 0; i < n; i++) {
    const top = i === n - 1, p = i >= base ? done[i - base] : -9, g = i >= base ? Math.max(0, spring(T - p, 7, 16)) : 1, fl = x => x <= 0 ? 0 : x < .07 ? .7 : x < .13 ? .25 : 1;
    const lit = Math.min(bornLit, i >= base ? fl(T - p - .4) : 1), h = i >= base ? Math.max(1, FH * g) : FH, dx = DX[i] || 0;
    if (top) { storey(c, y, h, h + 28, dx, lit, i >= base ? g : 1); roof(c, y - h, dx, born > 0 ? clamp((T - born - .3) / .1) : 1, T + phase, beam, smoke); }
    else storey(c, y, h, h + 1, dx, lit, i >= base ? g : 1, true);
    y -= h;
  }
  c.restore();
}
function dustPuff(c, x, y, t, sd, w = 120) { if (t <= 0 || t > .8) return; const R = rng(sd); for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, v = 40 + R() * 130, vy = -(30 + R() * 150), r = (2.5 + R() * 6.5) * (1 - t / .8), k = 1 - Math.exp(-4 * t); fill(c, ell(x + s * (w * (.75 + R() * .25) + v * k * .7), y + vy * k * .4 + 190 * t * t * .5, r), alpha('#ffe3ba', .95)); } }

// ---------------------------------------------------------------- envelope: centre at 0,0, 580 x 243
function envelope(c, open, T, press = 0) {
  const TLx = -291, TLy = -121, TRx = 289, TRy = -122, o = clamp(open, 0, 1.2), ap = lerp(38, -286, o), up = ap < -121;
  const flap = back => blob([[TLx + 5, TLy + 2, 0], [-26, ap + (up ? 14 : -14), .55], [2, ap, .9], [28, ap + (up ? 14 : -14), .55], [TRx - 5, TRy + 2, 0]]);
  const arcY = -121 - 53 * clamp((o - .35) / .65);
  if (up) shape(c, flap(), lg(c, 0, -286, 0, -120, ['#ff9c2b', '#ffab35', '#ffb63c']), (c, p) => { dab(c, 0, -165, 200, 70, '#ffd25a', .6); edge(c, p, 0, 5, '#ffc452', .8); });
  const body = rpoly([[TLx, TLy], [TRx, TRy], [292, 119], [-285, 121]], 14);
  if (o > .02) {
    const inside = new L.Path2D(); inside.moveTo(TLx + 3, TLy + 3); inside.quadraticCurveTo(-120, arcY + 8, 0, arcY); inside.quadraticCurveTo(120, arcY + 8, TRx - 3, TRy + 3); inside.lineTo(60, 60); inside.lineTo(-60, 60); inside.closePath();
    shape(c, inside, lg(c, 0, arcY, 0, -60, [[0, '#d5702f'], [.4, '#ef8f30'], [1, '#ffd24a']]), c => {
      dab(c, -250, -118, 170, 70, '#9b3a33', .95, .2); dab(c, 250, -118, 170, 70, '#9b3a33', .95, -.2); dab(c, 0, -82, 190, 46, '#ffd94e', .9);
      const sh = curve([[-230, -58], [-100, -69], [0, -72], [100, -69], [230, -58]]); sh.lineTo(230, 90); sh.lineTo(-230, 90); sh.closePath(); fill(c, sh, '#ffe562'); dab(c, 0, -52, 200, 30, '#fffbc8', .9);
    });
  }
  clipTo(c, body, c => {
    const side = (s, x) => { const p = poly([[x, -124], [0, 4], [x, 126]]); shape(c, p, lg(c, x, 0, 0, 0, ['#fbc13a', '#f7b93a', '#f2ab36']), c => { fill(c, blob([[x, -122, 0], [x - s * -36, -40], [x - s * -26, 60], [x, 124, 0]]), alpha('#ffd257', .5)); dab(c, 0, 0, 200, 90, '#ee9730', .4); if (o > .3) dab(c, 0, -20, 190, 60, '#ffdf66', .6 * o); }); };
    if (o <= .02) fill(c, body, '#f8a52e'); side(1, -292); side(-1, 294);
    const bot = blob([[-298, 130, 0], [-268, 104, .4], [-24, -6, .5], [24, -6, .5], [272, 102, .4], [304, 130, 0]]);
    shape(c, bot, lg(c, 0, 0, 0, 122, ['#f39431', '#fb9f2f', '#f59129']), c => { dab(c, 0, 26, 210, 70, '#e07a26', .4); }); stroke(c, curve([[-280, 112], [-268, 104], [-24, -6]]), 'rgba(214,110,30,.35)', 2.5); stroke(c, curve([[24, -6], [272, 102], [288, 112]]), 'rgba(214,110,30,.35)', 2.5);
    softEdge(c, body, 0, -8, '#e27b1f', .35, 4); edge(c, body, 3, 0, '#ffe08a', .35);
  });
  if (!up) { c.save(); c.translate(0, 0); const p = flap(); fill(c, blob([[TLx + 8, TLy + 8, 0], [-26, ap - 6, .55], [2, ap + 9, .9], [28, ap - 6, .55], [TRx - 8, TRy + 8, 0]]), 'rgba(150,72,20,.6)'); shape(c, p, lg(c, 0, -122, 0, 40, ['#ffae3a', '#ffa632', '#f7982c']), c => dab(c, -60, -110, 260, 60, '#ffc655', .5)); c.restore(); }
  // wax seal: slightly irregular rim, pressed inner disc, star emboss
  at(c, 4, 7, { s: 1 + press }, c => {
    const wax = blob(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * TAU, r = 61 + [1, -1, 2, 0, -2, 1.5, 0][i % 7]; return [Math.cos(a) * r, Math.sin(a) * r]; }));
    dab(c, 3, 8, 74, 72, '#c8611c', .55); shape(c, wax, '#ee6b4c', (c, p) => { softEdge(c, p, -6, -8, '#b8333f', .75, 5); edge(c, p, 3, 4, '#ff9a72', .7); });
    fill(c, ell(1, 2, 45), '#d9533f'); shape(c, ell(-.5, 0, 44.5), '#ec684b', c => dab(c, -14, -16, 46, 40, '#ff8a66', .6));
    const st = (r, dy) => poly(Array.from({ length: 10 }, (_, i) => { const a = -PI / 2 + i / 10 * TAU, q = i % 2 ? r * .5 : r; return [Math.cos(a) * q, Math.sin(a) * q + dy]; }));
    c.lineJoin = 'round'; stroke(c, st(20, 2), '#c5443c', 5); fill(c, st(20, 2), '#c5443c'); stroke(c, st(20, 0), '#f98a68', 4); fill(c, st(20, 0), '#f98a68');
  });
}

// ---------------------------------------------------------------- sky
const STARS = [[594, 67, '#d88cc0'], [952, 101, '#e8dca8', 3], [1357, 40, '#7a45ad'], [1306, 126, '#552a80'], [400, 56, '#fbe7b8', 0, 1], [1506, 75, '#fff3cf', 0, 1], [474, 162, '#553088'], [507, 200, '#673090'], [1424, 213, '#c86ab8'], [172, 299, '#f0d3ae'], [442, 312, '#5b3292'], [1555, 315, '#8a4090'], [1438, 354, '#5b3292'], [1783, 346, '#d24f80'], [544, 370, '#ee8a70'], [281, 389, '#633a98'], [69, 447, '#f0e4a8', 0, 1], [399, 481, '#c07ad0'], [1388, 472, '#f2a8d8', 0, 1], [598, 524, '#673694'], [1279, 572, '#e88262'], [1679, 570, '#eaa8c0'], [1458, 598, '#673694'], [1862, 661, '#f6b4cc', 0, 1], [91, 630, '#c0609c'], [169, 709, '#6638a0'], [1580, 680, '#673694'], [412, 754, '#dc78b0'], [1686, 736, '#6638a0'], [1378, 762, '#9c449c'], [330, 841, '#8a48b0'], [1505, 841, '#b8509c'], [156, 180, '#5b3292', 3.5], [1640, 40, '#e8dca8', 3], [820, 210, '#5b3292', 3], [1130, 250, '#7a45ad', 3], [700, 640, '#8a48b0', 3], [1240, 700, '#c86ab8', 3]];
const notch = (p, x, y1, y2, xs) => { p.moveTo(xs, y1); p.lineTo(x, y1); p.arc(x, (y1 + y2) / 2, (y2 - y1) / 2, -PI / 2, PI / 2, xs < x); p.lineTo(xs, y2); p.closePath(); };
const pills = list => { const p = new L.Path2D(); for (const [x0, y0, x1, y1] of list) p.roundRect(x0, y0, x1 - x0, y1 - y0, (y1 - y0) / 2); return p; };
const CL = (() => {
  const a = pills([[-160, 92, 204, 147], [-160, 175, 357, 216]]); notch(a, 121, 146, 176, -100);
  const b = pills([[1694, 92, 2100, 177], [1813, 170, 2100, 236], [1599, 228, 2100, 289]]);
  const d = new L.Path2D('M1491,393 H1624 A17,17 0 0 1 1624,427 H1621 A5.5,5.5 0 0 0 1621,438 H1839 A18.5,18.5 0 0 1 1839,475 H1491 A41,41 0 0 1 1491,393 Z');
  const e = new L.Path2D('M180,531 H487 A30,30 0 0 1 508,592 H623 A26.5,26.5 0 0 1 623,645 H292 A16.5,16.5 0 0 1 292,612 H314 A11,11 0 0 0 314,590 H180 A29.5,29.5 0 0 1 180,531 Z');
  return [[a, 0, -1], [b, 1, 1], [d, 2, 1], [e, 3, -1]];
})();
function puffCloud(c, list, y1, top, bot) { const p = new L.Path2D(); let mn = 1e9; for (const [x, y, r] of list) { p.moveTo(x + r, y); p.arc(x, y, r, 0, TAU); p.rect(x - r, y, r * 2, 400); mn = Math.min(mn, y - r); } shape(c, p, lg(c, 0, mn, 0, y1, [top, bot]), c => { for (const [x, y, r] of list) { dab(c, x - r * .2, y - r * .55, r * .9, r * .55, top, .5); } }); }
function sky(c, T, t) {
  c.drawImage(cached('env:sky', W, H, c => {
    c.fillStyle = lg(c, 0, 0, 0, H, [[0, '#1a1040'], [.35, '#1c1144'], [.7, '#251450'], [1, '#33175c']]); c.fillRect(0, 0, W, H);
    dab(c, 0, 420, 700, 900, '#1a0f56', .5); dab(c, W, 420, 700, 900, '#1a0f56', .5);
    dab(c, 960, 1040, 1150, 560, '#5e1b78', .9); dab(c, 960, 1020, 1000, 330, '#a02a78', .85); dab(c, 960, 960, 620, 170, '#b8357a', .5);
  }), 0, 0);
  for (let i = 0; i < STARS.length; i++) { const [x, y, col, r = 5.4, sp] = STARS[i], tw = Math.sin(T * (1.1 + (i % 5) * .22) + i * 2.4), k = .72 + .28 * tw; fill(c, ell(x, y, r * (.85 + .15 * tw)), alpha(col, k)); if (sp) sparkle(c, x, y, 24 * clamp(tw * 1.6 - .2), '#fff3cf', 1, .06); }
  for (const [p, i, s] of CL) { c.save(); c.translate(s * t * 1.2 + wob(T * .2, i) * 5, 0); fill(c, p, i % 2 ? '#2e1a6e' : '#2a1766'); c.restore(); }
}
function horizon(c, T) {
  c.save(); c.translate(0, Math.sin(T * .7) * 2);
  puffCloud(c, [[-90, 940, 120], [60, 895, 116], [222, 960, 90], [325, 985, 70]], 1080, '#381f7c', '#5c2378'); puffCloud(c, [[432, 1030, 62], [500, 1060, 44]], 1080, '#702678', '#86297a');
  puffCloud(c, [[1900, 895, 133], [1690, 975, 122], [1550, 1005, 77]], 1080, '#3b207f', '#5c2378'); puffCloud(c, [[1452, 1040, 54], [1390, 1066, 42]], 1080, '#702678', '#86297a'); c.restore();
  c.save(); c.translate(0, Math.sin(T * .7 + 1.4) * 3);
  puffCloud(c, [[-70, 1040, 90], [35, 1005, 102], [163, 1050, 62], [250, 1090, 52]], 1080, '#802a78', '#6c2476'); puffCloud(c, [[1757, 1013, 108], [1615, 1055, 60], [1905, 1047, 62], [1990, 1060, 70]], 1080, '#862c7a', '#6c2476'); c.restore();
}
const bush = (c, x, y, s, T, i) => at(c, x, y, { s, sx: 1 + .012 * Math.sin(T * 1.9 + i) }, c => { fill(c, ell(-47, 2, 28), '#0f4f6b'); fill(c, ell(42, -4, 27), '#0d4766'); fill(c, ell(0, -18, 44), '#0f5b74'); c.save(); c.clip(ell(0, -18, 44)); dab(c, -12, -38, 40, 32, '#1b7d88', .7); c.restore(); fill(c, ell(20, 6, 26), '#0d4766'); fill(c, ell(-20, 8, 26), '#0e4d69'); });
function hill(c, beam) {
  const p = ell(HX, HT + HR, HR); c.save();
  shape(c, p, lg(c, 0, 925, 0, 1090, ['#331a63', '#2b185c', '#251553']), (c, p) => {
    dab(c, 60, 1090, 620, 200, '#190f44', .8); dab(c, 1860, 1090, 620, 200, '#190f44', .8); dab(c, 960, 1080, 420, 120, '#37207a', .7);
    dab(c, 945, 928, 190, 62, '#d07a4c', .35 + .35 * beam); if (beam) { dab(c, 960, 930, 440, 95, '#b5545f', .55 * beam); c.save(); c.clip(rr(600, 900, 728, 80, 0)); edge(c, p, 0, 3, '#e8895c', .3 * beam); c.restore(); }
    const lp = (x, y, s) => at(c, x, y, { sx: s }, c => { fill(c, 'M-56,16 C-40,-8 -8,-15 44,-15 C36,-10 32,-6 30,-3 C42,-3 50,1 55,10 Z', '#3d238c'); fill(c, 'M-56,16 C-40,-8 -8,-15 44,-15 C10,-8 -20,0 -56,16 Z', '#4b2ca0'); }); lp(680, 1009, 1); lp(1316, 1029, -1);
  }); c.restore();
}

// ---------------------------------------------------------------- composition. o: sky/gnd/env transforms and state
const grp = (c, g, fn) => { c.save(); c.translate(W / 2, g.ty); c.scale(g.z, g.z); c.translate(-W / 2, 0); fn(c); c.restore(); };
const RAYS = (() => { const R = rng(12), o = []; for (let i = 0; i < 11; i++) o.push([i / 11 * TAU + (R() - .5) * .18, .1 + R() * .075, .26 + R() * .2]); return o; })();
function world(c, T, t, o) {
  const beam = o.beam, lightA = o.light, ex = o.env.x, ey = o.env.y;
  grp(c, o.sky, c => { sky(c, T, t); });
  if (lightA > 0) grp(c, o.esp, c => { const gy = Math.max(-40, ey); dab(c, ex, gy, 860, 600, '#ff9632', (.5 + .2 * o.open) * lightA); dab(c, ex, gy, 520, 330, '#ff9a35', (.3 + .4 * o.open) * lightA); L.rays(c, ex, gy, 980, RAYS.map(([a, w, k], i) => [a + T * .035 + .03 * Math.sin(T * .8 + i), w, k * lightA * (.8 + .6 * o.open)]), '#ff9a38', 'source-over'); });
  grp(c, { z: lerp(o.sky.z, o.gnd.z, .5), ty: lerp(o.sky.ty, o.gnd.ty, .5) }, c => horizon(c, T));
  grp(c, o.gnd, c => {
    bush(c, 763, 932, 1, T, 0); bush(c, 1136, 936, 1.02, T, 2);
    if (beam > 0) {
      const w = beam, tr = [[960 - 164 * w, 330], [960 + 164 * w, 330], [960 + 164 * w, 415], [960 + 372 * w, 985], [960 - 365 * w, 985], [960 - 164 * w, 415]], p = poly(tr);
      shape(c, p, lg(c, 0, 415, 0, 985, [[0, alpha('#ffb845', .84)], [.45, alpha('#ec9650', .68)], [1, alpha('#e87058', .56)]].map(([s, k]) => [s, alpha(k, Math.min(1, w))])), c => {
        for (let i = 0; i < 5; i++) { const x = -.8 + i * .4 + .07 * Math.sin(T * .6 + i * 2), q = .07 + .05 * Math.sin(i * 3 + 1); c.fillStyle = lg(c, 0, 400, 0, 960, [alpha('#ffe28a', .27 * w), alpha('#ffc27a', .04)]); fill(c, poly([[960 + (x - q) * 164, 400], [960 + (x + q) * 164, 400], [960 + (x + q * 1.2) * 372, 985], [960 + (x - q * 1.2) * 372, 985]]), c.fillStyle); }
        dab(c, 960, 420, 190, 130, '#ffe680', .6 * w);
      });
    }
    if (beam > 0) { c.save(); c.globalAlpha = .4 * beam; bush(c, 763, 932, 1, T, 0); bush(c, 1136, 936, 1.02, T, 2); c.restore(); }
    // small neighbours, then the grown house
    for (const h of o.small || []) at(c, h.x, h.y, { s: h.s, r: h.r }, c => house(c, T, { born: h.t, beam, smoke: false, phase: h.x }));
    at(c, 960, 932, c => { c.save(); house(c, T, { pops: o.pops, base: o.base || 1, beam }); c.restore(); });
    hill(c, beam);
    for (const h of o.small || []) dustPuff(c, h.x, h.y - 4, T - h.t - .1, h.x, 62); (o.pops || []).forEach((p, i) => dustPuff(c, 960, 930 - 66 * i, T - p - .08, 9 + i, 128));
    o.coins && o.coins(c);
    if (beam > .5) { const R = rng(44); for (let i = 0; i < 22; i++) { const u = (R() + T * (.05 + R() * .06)) % 1, y = lerp(950, 440, u), hw = lerp(330, 150, u), x = 960 + (R() * 2 - 1) * hw + Math.sin(T + i) * 8, k = Math.max(0, Math.sin(T * (2 + R() * 2.4) + i * 2.1)); sparkle(c, x, y, (7 + R() * 9) * (.5 + .5 * k), '#ffeec2', k * .95 * Math.sin(u * PI), .07); }
      const q = T % 1.3 / 1.3, i = Math.floor(T / 1.3), top = (o.pops || []).filter(p => T > p).length + (o.base || 1) - 1; sparkle(c, 960 + (L.hash(i) - .35) * 100, 760 - top * FH + L.hash(i + 9) * 50, 36 * Math.sin(q * PI), '#ffe3cf', .75 * Math.sin(q * PI), .07); }
  });
  grp(c, o.esp, c => at(c, ex, ey, { r: o.env.r, sx: o.env.sx, sy: o.env.sy }, c => { envelope(c, o.open, T, o.press || 0); o.onEnv && o.onEnv(c); }));
  o.front && grp(c, o.gnd, o.front);
}
const tw = (c, T, pts, col) => { for (const [x, y, r, p = 0] of pts) { const k = Math.max(0, Math.sin(T * 3.2 + p * TAU)); sparkle(c, x, y, r * (.4 + .6 * k), col, k, .06); } };
const BIG = (list, c, T) => { for (const [t0, x, r, vy, g, sd] of list) { const u = T - t0; if (u < 0 || u > 1.6) continue; const y = -190 + vy * u + .5 * g * u * u; if (y > H + 220) continue; bigCoin(c, x + 26 * u + 14 * Math.sin(u * 3 + sd), y, r, .5 + sd + u * 2.3 * (sd % 2 ? 1 : -1), 1 + u * 5 + sd); } };

// ---------------------------------------------------------------- shot 1
const POP = [25.12, 25.9], SMALL = [{ x: 757, y: 949, s: .6, r: -.035, t: 27.2 }, { x: 1168, y: 950, s: .64, r: .03, t: 28.12 }];
const apexY = T => 738 - FH * POP.reduce((s, p) => s + Math.max(0, Math.min(1.1, spring(T - p, 7, 16))), 0);
const ROOF = (T, x) => { const a = apexY(T); return x < 935 ? a + (935 - x) * 1.18 : a + (x - 935) * .86; };
const REST_L = [[394, 1062, 27], [442, 1054, 23], [470, 1024, 20], [505, 1011, 21], [532, 999, 26], [546, 1013, 21], [509, 1036, 18], [494, 1064, 21], [581, 992, 20], [597, 1016, 22], [562, 1030, 20], [600, 1034, 23], [631, 987, 22], [688, 978, 20], [730, 984, 23], [752, 991, 20], [775, 1007, 20], [560, 978, 20], [420, 1036, 20], [520, 978, 20], [360, 1074, 20], [650, 1012, 20], [540, 1052, 21]];
const REST_R = [[1183, 962, 23], [1234, 997, 21], [1271, 988, 21], [1221, 1018, 20], [1270, 1015, 21], [1306, 1001, 20], [1330, 1019, 21], [1320, 1038, 23], [1296, 1030, 19], [1380, 996, 20], [1404, 1010, 20], [1424, 1000, 18], [1412, 1036, 25], [1394, 1054, 22], [1450, 1048, 21], [1470, 1034, 20], [1480, 1066, 22], [1562, 1066, 21], [1590, 1075, 20], [1355, 1060, 20], [1436, 1020, 20], [1246, 976, 18]];
const base = ([x, y, r]) => [(x - 960) / 1.04 + 960, (y + 37.3) / 1.04, r]; // measured at the end of the push -> world units
const [BURST, STREAM] = (() => {
  const R = rng(91), sh = a => { a = a.map(base); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }, l = sh(REST_L), r = sh(REST_R), b = [], s = [];
  for (let i = 0; i < 16; i++) { const left = i % 2 === 0, q = left ? l.shift() : r.shift(); b.push(plan({ t0: 23.5 + i * .021 + R() * .04, x: 960 + (left ? -1 : 1) * (40 + R() * 130), y: 215 - R() * 20, vy: -(430 + R() * 260), rest: q, r: q[2], sd: i + 1 })); }
  for (let i = 0; l.length || r.length; i++) { const left = r.length === 0 || (l.length && R() < .5), q = left ? l.shift() : r.shift(); s.push(plan({ t0: 23.72 + i * .142 + R() * .05, x: 960 + (R() - .5) * 130, y: 385, vy: 40 + R() * 90, roof: { x: 935 + (left ? -1 : 1) * (12 + R() * 62), y: ROOF }, rest: q, r: q[2], sd: 40 + i })); }
  const all = jolts([...b, ...s]); all.sort((p, q) => p.rest[1] - q.rest[1]); return [b, all.filter(k => !b.includes(k))];
})();
const ALL = [...BURST, ...STREAM].sort((p, q) => p.rest[1] - q.rest[1]);
const EY = [[21.62, -330], [21.8, -190, E.lin], [22, 62, E.lin], [22.2, 170, E.lin], [22.4, 206], [22.62, 194], [22.84, 174], [23.1, 183], [23.3, 181], [23.42, 204], [23.5, 172], [23.7, 176], [24.1, 178]];

function draw(c, t, T) {
  const u = t / 8.3, op = T < 23.42 ? 0 : clamp(E.back(clamp((T - 23.42) / .26)), 0, 1.2), bob = inv(23.9, 24.5, T) * Math.sin((T - 23.9) * 1.9) * 5, ar = clamp((T - 21.62) / 1.6), sq = kf(T, [[23.28, 0], [23.41, 1], [23.5, -1.1], [23.64, .5], [23.8, 0]]);
  const st = { z: 1 + .06 * u, ty: -54 * u }, gd = { z: 1 + .04 * u, ty: -37.3 * u };
  const o = {
    sky: st, gnd: gd, esp: { z: 1 + .036 * u, ty: -20 * u }, light: E.sine(inv(21.25, 22.2, T)) * (1 + .06 * Math.sin(T * 2.3)), open: Math.min(op, 1.12), beam: E.out(inv(23.5, 23.8, T)), pops: POP, small: SMALL,
    env: { x: 960 + 20 * (1 - ar) * Math.sin(ar * 9), y: kf(T, EY) + 121 + bob, r: -.055 * Math.exp(-3.2 * Math.max(0, T - 21.9)) * Math.cos((T - 21.9) * 5) + .006 * Math.sin(T * 1.3), sx: (1 + .02 * op) * (1 - .025 * sq), sy: (1 + .02 * op) * (1 + .03 * sq - (T > 22.2 && T < 22.7 ? .03 * Math.sin((T - 22.2) / .5 * PI) : 0)) },
    press: .1 * Math.max(0, sq), coins: c => { for (const k of ALL) if (T >= k.land || !BURST.includes(k)) drawCoin(c, k, T); },
    onEnv: c => { const q = (T - 22.86) / .5; if (q > 0 && q < 1) { clipTo(c, rr(-290, -121, 580, 242, 14), c => { const x = lerp(-420, 420, q); c.fillStyle = lg(c, x - 70, 0, x + 70, 0, ['rgba(255,250,210,0)', 'rgba(255,250,210,.5)', 'rgba(255,250,210,0)']); fill(c, poly([[x - 30, -130], [x + 70, -130], [x + 10, 130], [x - 90, 130]]), c.fillStyle); }); for (const [x, y, p] of [[-190, 6, .1], [-110, -96, .25], [-30, 6, .4], [55, -98, .5], [130, 10, .62], [215, -92, .75], [286, 0, .85]]) { const k = clamp(1 - Math.abs(q - p) / .2); sparkle(c, x, y, 30 * k, '#fffbe0', k, .07); } } },
    front: c => { for (const k of BURST) if (T < k.land) drawCoin(c, k, T); },
  };
  world(c, T, t, o);
  L.textPop(c, '2015', 960, 567, 85, '#fdeccb', T - 21.4, { per: .055, dur: .34, out: 1.42, shadow: 'rgba(20,10,60,.45)' });
  const m = T - 24.26, tx = 1290 + 6 * u; if (m > 0) { L.textPop(c, '$570,000', tx, 628 - 4 * u, 95, '#ffce42', m, { per: .045, dur: .36, align: 'left', out: 3.86, shadow: 'rgba(40,14,60,.55)' }); if (m > .3 && m < 4) tw(c, T, [[tx + 16, 540, 15, 0], [tx + 150, 535, 12, .3], [tx + 440, 520, 17, .55], [tx + 474, 640, 12, .8], [tx + 330, 662, 15, .15], [tx + 90, 668, 12, .7]], '#fff0bd'); }
  BIG([[23.62, 200, 100, 520, 2600, 0], [24.42, 1770, 112, 520, 2600, 1], [25.22, 130, 104, 520, 2600, 2], [26.32, 1840, 96, 420, 2000, 3], [27.42, 262, 92, 420, 2100, 4]], c, T);
}
module.exports = { draw, finish: { grain: .32, vig: .3, vigCol: '#0d0538' }, world, plan, jolts, drawCoin, gold, BIG, tw, spring, FH, hillY, house, envelope };
