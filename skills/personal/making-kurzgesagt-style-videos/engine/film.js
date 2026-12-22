// Reads film.json and draws any frame. Shots are [start seconds, scene name]; a scene is scenes/<name>.js exporting draw(c, t, T).
const fs = require('fs'), path = require('path'), L = require('./lib');
const film = JSON.parse(fs.readFileSync(path.join(__dirname, 'film.json'), 'utf8')), { shots, fps, duration } = film;
// Cuts are compared as frame numbers: a start such as 8.367 is frame 502.02, and comparing seconds would cut one frame late.
const startFrame = shots.map(([s]) => Math.round(s * fps));
const shotAt = T => { const f = Math.round(T * fps); let i = shots.length - 1; while (i > 0 && f < startFrame[i]) i--; return i; };
const endOf = i => (i + 1 < shots.length ? startFrame[i + 1] / fps : duration);
function frameAt(c, T, finish = true) {
  const i = shotAt(T), t0 = startFrame[i] / fps, name = shots[i][1], file = path.join(__dirname, 'scenes', name + '.js');
  c.save();
  if (!fs.existsSync(file)) { c.fillStyle = '#1c1160'; c.fillRect(0, 0, L.W, L.H); L.text(c, name, L.W / 2, L.H / 2, 80, '#fff'); c.restore(); return; } // placeholder, so an unfinished film still previews
  const scene = require(file); scene.draw(c, Math.max(0, T - t0), T); c.restore();
  if (finish) { c.save(); L.finish(c, Math.round(T * fps), scene.finish || {}); c.restore(); }
}
module.exports = { ...film, startFrame, shotAt, endOf, frameAt };
