# The look

Contents: shading recipe, light and palettes, composition, depth, texture, motion, text, props.

Colours and numbers here come from the finished film's code. Start from them and adjust by eye.

## Shading recipe

Every large form is built the same way: a flat, confident silhouette, then airbrushed light clipped inside it.

```js
shape(c, blob([[960, 300], [1120, 380], [1160, 560], [960, 660], [760, 560], [800, 380]]), '#ae1f88', (c, p) => {
  softEdge(c, p, -26, -20, '#7d1a6e', .75); // shadow side: a soft crescent on the lower right
  dab(c, 880, 400, 160, 110, '#e0368c', .5); // where the light lands
  edge(c, p, 5, 4, '#ffb060', .9);           // thin rim on the upper left, facing the light
});
```

- Offsets push the shape's copy, so the crescent appears on the side opposite to the offset. `softEdge(c, p, -26, -20, ...)` darkens the lower right; `edge(c, p, 5, 4, ...)` lights the upper left. Check one form at full size before shading the rest.
- Shadow offset is about 5 to 10 percent of the form's width. Shadow colour is the base colour moved toward navy or purple, never toward black: `L.dark(col, .3)`.
- Rims are 2 to 6 px on a character, in the light's colour, on the side facing the light.
- Three tones and a rim are enough. If a form looks busy, remove detail before adding any.
- Small things, such as background people and coins, get one shadow and no dabs.

## Light and palettes

Pick one per shot and name its light source. Lists are gradient stops from top to bottom.

- Night with a pink horizon, for openings and wide outdoor shots: sky `#070a52, #1c0f66 .35, #4a1484 .62, #a02a92 .82, #ee4a96`. Clouds `#451a86` lit with `#6a2ca0`. Stone `#2a1267` with highlights `#57309a` and shadows `#120845`.
- Sunset, for triumph and scale: radial from the sun `#ffb544, #f99a49 .17, #ef5c61 .3, #d1397c .43, #97218d .62, #561884 .79, #2c147a`. Clouds `#ff9a5a` over `#e8506a`.
- Dark room with one warm lamp, for close acting: room `#260c72, #2f0f7c, #2a0d70`. Beam `#ff9a4a` to `#c9503c` at low alpha, added with `lighter`. Table top `#8f3c42` with a `#f0853c` pool of light. Background objects one step off the wall colour, `#210b62`.
- Dark room with one cold light, for wonder and screens: room `#1c0a66, #2a0e80, #260c78, #180a56`. Light `#1c5cff, #2f9dff, #7fd4ff`, core `#eafcff`.
- Warm interior, for company and comfort: walls `#e8812f, #f0902f, #d9692f`, shadows toward `#7a2f3c`, and one teal or purple garment per person.
- Gold against night, for money and greed: background `#070a4a, #0d0c55, #2a1368, #4a1a6a`, gold `#fdc02f`, its thickness `#e87a14`, its shine `#ffdf66`.

Accents that work on all of them: orange `#f0562c`, yellow `#fbab22`, teal `#17908e` and `#35a8b4`, red `#ea4a3c`, violet `#8d2fc4`, cream `#fde6b8`. Cream stands in for white; text and sparkles are the only pure white.

The subject carries the strongest contrast of hue against its background: orange on violet, cyan on navy, magenta on gold. Everything else stays within one family of colour.

## Composition

- Give the subject 30 to 70 percent of the frame's height in medium and close shots. In a scale shot, make the small thing really small, 5 to 10 percent.
- Put light behind or beside the subject so the silhouette reads. Rays, a glow, or a bright patch of sky do this.
- Tilt walls, tables, and boards a few degrees, and make buildings crooked. True verticals look stiff.
- Leave the space where text will pop empty from the first frame.
- Crowds are many people each doing one clear job, in different colours, sizes, and phases.

## Depth

Layer from back to front: gradient, stars or texture, soft far shapes in the background's own hue, the lit middle, the subject, one dark or blurred thing cut off by the frame's edge, dust. Far shapes lose contrast and shift to the sky's colour. When the camera moves, move far layers less.

## Texture and finish

`film.js` adds mottling, grain, and a vignette to every shot. Keep grain at 0.36 and vignette at 0.3 to 0.45; override with `exports.finish = { vig: .4 }` in a scene. Large flat areas look better with `L.brushy()` inside a cached layer.

## Motion

- Camera: always creeping, `z: 1.01 + t * .008`, and up to `.018` for a tense push. Fast camera moves are rare and land with an overshoot.
- Idle: breathing `Math.sin(t * 2.5) * 3` px, a blink of 0.16 to 0.2 s every 2 to 4 s, eyes that move before the head, `wob()` on head tilt and hands.
- Action in four parts: a small move the other way for 0.1 to 0.2 s, the fast move in 0.12 to 0.3 s, an overshoot with `E.back`, then settle. The stamp in `examples/scene-stamp.js` is the model.
- Impact: shake the camera for 0.3 s with a decaying cosine, squash the thing that hit, throw dust and bits, and let nearby objects hop.
- Arrivals in groups are staggered by 0.05 to 0.12 s.
- Falling things follow gravity with a closed formula, `y0 + v * u + g * u * u / 2`, with g near 1600 to 2100 px/s², and spin at different speeds.
- Reveals grow from the thing that causes them. A whale born from a spark starts inside the spark.

## Text on screen

Montserrat Black (`KMont900`), lower case, 60 to 90 px, cream, yellow, or white, popping in letter by letter with `L.textPop` on the spoken word. Show two to five words, only when they are a number, a name, or a punchline. Keep a dark area or gradient behind them.

## Props to reuse

`L.coin`, `L.cloud`, `L.puff`, `L.stratus`, `L.stones`, `L.steam`, `L.rays`, `L.stars`, `L.sparkle`, and `L.neon` are in the engine. In the examples: a rotary phone, purse, desk lamp, and cobweb in `scene-purse.js`, a house and envelope in `scene-envelope.js`, a stone tower and ladder in `scene-tower1.js`, a planet in `scene-megaphone.js`, scaffolds and paint cans in `scene-workshop.js`.
