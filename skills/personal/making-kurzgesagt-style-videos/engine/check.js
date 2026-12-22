// Finds faults that stills hide. Run it before every full render.
//   node check.js            every shot: undrawn canvas, frames that change between renders, ms per frame
//   node check.js name       one shot
//   node check.js name pops  also draws every frame of that shot and lists sudden one-frame jumps (about 0.1 s per frame)
const { createCanvas } = require('@napi-rs/canvas'), fs = require('fs'), F = require('./film'), { W, H } = require('./lib');
const [, , only, pops] = process.argv; if (only === '--help') { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(0, 4).join('\n')); process.exit(); }
const cv = createCanvas(W, H), c = cv.getContext('2d'), draw = (t, finish) => { c.reset(); F.frameAt(c, t, finish); return cv.data(); };
let bad = 0, cpu = 0; const warn = s => { bad++; console.log('  PROBLEM ' + s); };
if (only && !F.shots.some(s => s[1] === only)) { console.error(`no shot "${only}"; film.json has: ${F.shots.map(s => s[1]).join(', ')}`); process.exit(1); }
F.shots.forEach(([, name], i) => {
  if (only && name !== only) return; const a = F.startFrame[i] / F.fps, b = F.endOf(i), at = k => Math.min(b - 1 / F.fps, a + (b - a) * k / 10);
  const first = Buffer.from(draw(at(5), false)); let hole = 0, when = 0; const t0 = Date.now();
  for (let k = 0; k <= 10; k++) { const d = draw(at(k), true); void d; }
  const ms = (Date.now() - t0) / 11; cpu += ms * (b - a) * F.fps / 1000;
  for (let k = 0; k <= 10; k++) { const d = draw(at(k), false); let n = 0; for (let p = 3; p < d.length; p += 28) if (d[p] < 255) n++; if (n > hole) { hole = n; when = at(k); } }
  console.log(`${name.padEnd(16)} ${a.toFixed(2)}-${b.toFixed(2)}  ${ms.toFixed(0)} ms/frame`);
  if (hole) warn(`undrawn canvas at ${when.toFixed(2)} (${hole} samples): the camera sees past the background, so draw it larger than the frame`);
  if (!first.equals(Buffer.from(draw(at(5), false)))) warn(`frame ${at(5).toFixed(2)} differs when drawn again: the scene keeps state or uses Math.random or the clock`);
  if (ms > 200) warn('slow: move static art into L.layer or L.cached, and blurFill with it');
  if (pops) { // a block that changes far more in one frame than in the frames around it
    const w = 480, h = Math.round(480 * H / W), s = createCanvas(w, h), x = s.getContext('2d'), gw = w >> 3, gh = Math.ceil(h / 8), D = []; let prev = null;
    for (let f = F.startFrame[i]; f < Math.round(b * F.fps); f++) { draw(f / F.fps, false); x.drawImage(cv, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data; if (prev) { const o = new Float32Array(gw * gh); for (let j = 0; j < h; j++) for (let q = 0; q < w; q++) { const p = (j * w + q) * 4; o[(j >> 3) * gw + (q >> 3)] += (Math.abs(d[p] - prev[p]) + Math.abs(d[p + 1] - prev[p + 1]) + Math.abs(d[p + 2] - prev[p + 2])) / 64; } D.push(o); } prev = Uint8Array.from(d); }
    for (let f = 2; f < D.length - 2; f++) { const hits = []; for (let k = 0; k < gw * gh; k++) { const v = D[f][k], n = Math.max(D[f - 2][k], D[f - 1][k], D[f + 1][k], D[f + 2][k]); if (v > 14 && v > n * 2.6) hits.push(`${(k % gw) * 8 * W / w | 0},${Math.floor(k / gw) * 8 * W / w | 0}`); } if (hits.length) console.log(`  jump at ${((F.startFrame[i] + f + 1) / F.fps).toFixed(3)}: ${hits.length} blocks, first at x,y ${hits.slice(0, 4).join(' ')}`); }
  }
});
console.log(`${bad} problem(s); full render needs about ${cpu.toFixed(0)} CPU seconds plus encoding`); process.exitCode = bad ? 1 : 0;
