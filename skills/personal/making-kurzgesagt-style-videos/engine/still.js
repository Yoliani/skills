// Contact sheet of film frames, for looking at the work.
//   node still.js 1.5,2,3.2 /tmp/a.jpg [columns] [ref]     exact times
//   node still.js 3.35..6.25/12 /tmp/a.jpg [columns] [ref] 12 times spread over a range (a motion sheet)
// "ref" puts the reference video's frame to the left of each of ours. Use .jpg: it uploads faster than .png.
const { createCanvas, loadImage } = require('@napi-rs/canvas'), cp = require('child_process'), fs = require('fs'), path = require('path');
const F = require('./film'), { W, H } = require('./lib');
(async () => {
  const [, , spec, out = '/tmp/still.jpg', colArg, refArg] = process.argv;
  if (!spec || spec === '--help') { console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(0, 5).join('\n')); return; }
  const m = spec.match(/^([\d.]+?)\.\.([\d.]+)\/(\d+)$/), times = m ? Array.from({ length: +m[3] }, (_, i) => +m[1] + (m[2] - m[1]) * (i + .5) / m[3]) : spec.split(',').map(Number);
  const ref = refArg === 'ref'; if (ref && !F.reference) throw new Error('film.json has no "reference" video to compare with');
  const n = times.length * (ref ? 2 : 1), cols = Math.min(n, (+colArg || Math.ceil(Math.sqrt(times.length))) * (ref ? 2 : 1)), w = Math.floor(1920 / cols), h = Math.round(w * H / W), sheet = createCanvas(w * cols, h * Math.ceil(n / cols)), x = sheet.getContext('2d');
  let i = 0; const cell = () => { const p = [(i % cols) * w, Math.floor(i / cols) * h]; i++; return p; };
  for (const t of times) {
    if (ref) { const png = cp.execFileSync('ffmpeg', ['-v', 'error', '-ss', t.toFixed(4), '-i', path.resolve(__dirname, F.reference), '-frames:v', '1', '-f', 'image2pipe', '-c:v', 'png', '-'], { maxBuffer: 1e8 }); x.drawImage(await loadImage(png), ...cell(), w, h); }
    const cv = createCanvas(W, H); F.frameAt(cv.getContext('2d'), t); const [X, Y] = cell(); x.drawImage(cv, X, Y, w, h);
    if (n > 1) { x.fillStyle = 'rgba(0,0,0,.6)'; x.fillRect(X, Y, 74, 22); x.fillStyle = '#fff'; x.font = '16px KMont800'; x.fillText(t.toFixed(2), X + 6, Y + 17); }
  }
  fs.writeFileSync(out, /\.png$/.test(out) ? sheet.toBuffer('image/png') : sheet.toBuffer('image/jpeg', 88)); console.log(`${out} ${sheet.width}x${sheet.height}, ${times.length} frames`);
})().catch(e => { console.error(e); process.exit(1); });
