// Renders the film in parallel chunks and joins them losslessly. Adds film.json's audio when it is set.
//   node render.js out.mp4 [--from 0] [--to end] [--workers cpus] [--height full] [--crf 16]
// A quick draft: node render.js /tmp/draft.mp4 --height 540
const cp = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
const F = require('./film'), { W, H } = require('./lib'), args = process.argv.slice(2);
const opt = (name, def) => { const i = args.indexOf('--' + name); return i < 0 ? def : +args[i + 1]; };
const out = args[0], A = Math.round(opt('from', 0) * F.fps), B = Math.round(opt('to', F.duration) * F.fps), height = opt('height', H), width = Math.round(W * height / H / 2) * 2, crf = opt('crf', 16);

function part() { // child process: frames A..B into one file
  const { createCanvas } = require('@napi-rs/canvas'), cv = createCanvas(W, H), c = cv.getContext('2d');
  const ff = cp.spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${W}x${H}`, '-r', F.fps, '-i', '-', ...(height === H ? [] : ['-vf', `scale=${width}:${height}`]), '-c:v', 'libx264', '-preset', 'medium', '-crf', crf, '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-threads', '2', '-video_track_timescale', '60000', out], { stdio: ['pipe', 'inherit', 'inherit'] });
  ff.on('exit', code => process.exit(code));
  (async () => { for (let i = A; i < B; i++) { c.reset(); F.frameAt(c, i / F.fps); if (!ff.stdin.write(Buffer.from(cv.data()))) await new Promise(r => ff.stdin.once('drain', r)); } ff.stdin.end(); })().catch(e => { console.error(e); process.exit(1); });
}
function main() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'render_')), size = 150, jobs = [], t0 = Date.now(), secs = () => ((Date.now() - t0) / 1000).toFixed(0) + 's';
  for (let i = A; i < B; i += size) jobs.push([i, Math.min(B, i + size)]);
  const files = jobs.map((_, k) => path.join(dir, String(k).padStart(4, '0') + '.mp4')), total = jobs.length; let next = 0, done = 0, failed = false;
  const join = () => {
    fs.writeFileSync(path.join(dir, 'list.txt'), files.map(f => `file '${f}'`).join('\n'));
    const audio = F.audio ? ['-ss', A / F.fps, '-t', (B - A) / F.fps, '-i', path.resolve(__dirname, F.audio), '-map', '0:v', '-map', '1:a', '-c:a', 'aac', '-b:a', '192k'] : [];
    cp.execFileSync('ffmpeg', ['-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', path.join(dir, 'list.txt'), ...audio, '-c:v', 'copy', '-movflags', '+faststart', out], { stdio: 'inherit' });
    fs.rmSync(dir, { recursive: true }); console.log(`done ${out} ${B - A} frames ${(fs.statSync(out).size / 1e6).toFixed(1)} MB ${secs()}`);
  };
  const run = () => {
    if (failed || next >= total) return; const k = next++, [a, b] = jobs[k];
    cp.spawn(process.execPath, [__filename, files[k], '--part', '1', '--from', a / F.fps, '--to', b / F.fps, '--height', height, '--crf', crf], { stdio: 'inherit' }).on('exit', code => {
      if (code) { failed = true; console.error(`frames ${a}-${b} failed (${code})`); process.exitCode = 1; return; }
      console.log(`part ${++done}/${total} ${secs()}`); done === total ? join() : run();
    });
  };
  for (let i = 0; i < Math.min(total, opt('workers', os.cpus().length)); i++) run();
}
if (!out || out.startsWith('--')) console.log(fs.readFileSync(__filename, 'utf8').split('\n').slice(0, 3).join('\n')); else opt('part', 0) ? part() : main();
