# The engine

Contents: files, a complete scene, time and easing, paths, paint, caching, camera and finish, effects, text, performance, example scenes.

`lib.js` is 240 lines with a comment on every function; read it once before the first scene. This file says how the parts fit and where they surprise.

## Files in a film project

- `film.json`: size, fps, duration, audio, reference, shots. `film.js` turns it into frames.
- `scenes/<name>.js`: one shot each. `rigs/<name>.js`: characters and sets used by two or more shots. `people.js`: small full-body people.
- `still.js`, `check.js`, `render.js`: run each with `--help`.

## A complete scene

```js
const L = require('../lib');
const { W, H, kf, E, inv, blink, wob, at, fill, shape, softEdge, edge, dab, glow, blob, ell, lg, layer } = L;
const sky = c => { c.fillStyle = lg(c, 0, 0, 0, H + 160, ['#070a52', '#4a1484', '#ee4a96']); c.fillRect(0, 0, W + 160, H + 160); };
exports.finish = { vig: .35 };
exports.draw = (c, t, T) => {
  L.cam(c, { x: W / 2 + t * 4, y: H / 2, z: 1.01 + t * .008 }, c => {
    layer(c, 'opening:sky', sky, -80, -80, W + 160, H + 160); // drawn once per process, larger than the frame
    L.stars(c, t, { n: 50, h: 600 });
    const y = kf(t, [[0, H + 220], [.5, H * .5, E.back]]); // rises and overshoots
    at(c, W / 2, y, { r: wob(t, 2) * .03 }, c => {
      shape(c, ell(0, 0, 200, 190), '#fbab22', (c, p) => { softEdge(c, p, -24, -20, '#d9522f', .7); edge(c, p, 5, 4, '#ffe9b0', .8); });
      for (const s of [-1, 1]) fill(c, ell(s * 62, -10, 16, 24 * Math.max(.1, blink(t, [1.4, 3.1]))), '#1b1657');
    });
    L.textPop(c, 'hello', W / 2, H * .83, 80, '#fff6dc', t - .9);
    L.dust(c, t, { n: 16 });
  });
};
```

`t` is seconds since the shot began, `T` seconds since the film began. Units are pixels of the final frame.

## Time

- `kf(t, [[time, value, ease], ...])`: keyframes. The ease belongs to the segment that ends at that key; the default is a soft sine. Values may be numbers or equal-length arrays, not colours. Blend colours with `mix(a, b, k)`.
- `inv(a, b, t)`: progress from a to b, clamped to 0..1. `E.in`, `out`, `io`, `sine`, `back`, `elastic`, `bounce` shape it: `E.back(inv(.2, .6, t))`.
- `blink(t, [times], length)`: 1 open, 0 closed. `wob(t, seed)`: smooth noise in -1..1. `hash(i)` and `rng(seed)`: repeatable random numbers. Create the `rng` inside `draw` so every frame starts from the same state.
- For two or more moods, write one keyframe list per feature (look, lids, brows, mouth) with slightly different times. Features that change on the same frame look mechanical.

## Paths

- `blob(points)`: closed organic outline. `[x, y]` is smooth, `[x, y, 0]` a sharp corner, and `.3` in between. Put points where the curve turns, 8 to 20 per form, and spread evenly; two points close together make a spike.
- `curve(points)`: open line. Three points make one clean arc through the middle one.
- `tube(points, w0, w1)`: tapered limb. Widths are full widths. For tight elbows use `hose(points, w)`, which keeps one width.
- `ik(shoulder, hand, l1, l2, bend)`: returns `[elbow, hand]`; the hand is pulled in if the target is out of reach. Make l1 + l2 only 2 to 5 percent longer than the straight pose, or knees and elbows look bent all the time.
- `rpoly(points, r)`: polygon with rounded corners, for stones, papers, and boards. `poly`, `ell`, `rr`, and `P('M0,0 L...')` for SVG path strings.

## Paint

- `shape(c, path, colour, (c, p) => {...})`: fill, then paint clipped inside. `softEdge`, `edge`, and `dab` go in there. See the recipe in `style.md`.
- `dab(c, x, y, rx, ry, colour, alpha)`: soft airbrush spot. `glow(...)`: the same, added as light. Several strong glows burn out to white; keep the sum of their alphas under about 1.
- `lg(c, x0, y0, x1, y1, stops)` and `rg(c, x, y, r, stops)`: gradients. Stops are colours, or `[position, colour]` pairs.
- `at(c, x, y, { r, s, sx, sy, a }, c => {...})`: move, rotate, scale, and fade a group. Overlapping parts show through each other when faded with `a`; fade such a group by drawing it to a `cached` canvas first.
- Draw shapes made of overlapping pieces, such as `stratus`, `bars`, and arms over bodies, in solid colours. With an alpha colour the overlaps show.
- `alpha`, `mix`, `light`, `dark`: colour helpers. `dark` goes toward navy.
- `blurFill` and `c.filter`: slow. Use them only inside cached layers.

## Caching

- `layer(c, 'shot:part', fn, x, y, w, h)`: static full-frame art, drawn once per process. The canvas starts at 0,0, so to draw past the frame give it a size larger than the frame and a negative x and y, as in the scene above.
- `cached('shot:part', w, h, fn)`: a canvas to `drawImage`, for repeated sprites. Draw it 1.5 to 2 times larger when the camera zooms in.
- Keys are global across scenes, so begin each with the shot's name. A cached drawing must not depend on `t`.

## Camera and finish

- `cam(c, { x, y, z, r }, c => {...})`: x, y is the point that sits at the centre of the screen.
- For parallax, draw far layers with a smaller share of the same movement.
- Anything drawn after `cam` stays fixed to the screen, such as captions and an iris.

## Effects

`rays` with `spin` for rotating sun rays, `neon` for tubes of light, `stars`, `twinkles`, `sparkle`, `dust`, `steam`, `stones`, `brushy`. Draw particles with a closed formula from their birth time, inside a loop over a fixed count, as `rain()` in `examples/scene-hoard.js` does.

## Text

`text(c, string, x, y, size, colour)` and `textPop(c, string, x, y, size, colour, secondsSinceStart, { per, align, out, outline })`. The baseline is at y. Both place letters between pixels, so words glide with the camera. `KMont900` is the default font and covers Latin and Cyrillic letters. For other scripts run `uv run SKILL/scripts/fonts.py my-film kr` and pass the family. `textPop` splits text into single characters, so use `text` for Arabic and Hindi, whose letters join.

## Performance

Aim for 120 ms or less per frame; `check.js` measures it. The usual causes of slow frames are `softEdge` on hundreds of small forms, blur outside a cached layer, and a wall or crowd redrawn every frame.

## Example scenes

Installed with `new-film.sh dir --examples`; the code is in `examples/`.

- `scene-hoard.js`: large creature acting, piles and rain of coins, lights coming up from darkness, caption.
- `scene-stamp.js`: wind-up, impact, camera shake, squash, ink and dust.
- `scene-purse.js`: close acting under a lamp, props, a moth and a spider with their own timing, a jump in the camera.
- `scene-whale.js`: small girl, dark to light, a glowing thing born from a spark.
- `scene-laptop.js`: neon ladder, cold light falling on a face.
- `scene-megaphone.js`: planet, night sky, wall, mouth moving to speech.
- `scene-tower1.js`: sunset, clouds, tower, ladder that lights up.
- `scene-envelope.js`: coins with planned bounces, a house that grows, light rays.
- `scene-languages.js`: people from behind, a wall of tiles in perspective, letters of six scripts.
- `scene-workshop.js`: a crowd of small people at work, wooden scaffolds, a canvas that paints itself.
