# Characters

Contents: design a cast, faces, hands, big creatures, close-up people, small people, acting.

## Design a new cast

- Start from one large simple shape per character, such as a dome, a bean, an egg, or a brick, and make the shapes differ between characters. Each must be recognisable as a solid silhouette.
- Give each one main colour that contrasts with the backgrounds it appears on, one accent, and one object or feature that identifies it, such as a crown, a scarf, or a chipped tooth.
- Heads are large: a third to a half of the body in a child or creature, a quarter in small crowd people.
- Things can be characters. A planet, a cell, or a coin needs only eyes, a mouth, and a tilt.
- Put the character in `rigs/<name>.js` as one function, `hero(c, x, y, o)`, with the pose and the face as options, and draw a sheet of five expressions before using it in a shot. Edit the rig, never a copy of it inside a scene.

## Faces

- Eyes carry the acting. Use cream whites `#fde6b8`, large dark navy pupils `#1b1657`, and one small highlight. Pupils are ovals or tall pills and fill about half the eye. Move them with a `look: [x, y]` option in -1..1.
- Draw lids by clipping the eye along a line that tilts: down toward the nose is angry, up is worried, half shut is smug or tired. Fill the eye with the lid colour first and the white after it, or a pale fringe shows round the lid.
- Below about 20 percent open, swap the eye for a single curved line.
- Brows are thick, short, rounded strokes that move more than seems right. Inner ends up read as worried, inner ends down as angry, and the rotation has the opposite sign on each side: check the first sheet for a sad face that came out furious.
- Mouth: a dark shape with a tongue or a few teeth when open, one stroke when closed. To let any mouth turn into any other, define each with the same number of points on the upper and lower lip, as `M` and `mouthAt()` in `examples/monster.js` do.
- When a character speaks or shouts, change the mouth on the syllables in `words.txt`, 5 to 8 changes per second, and return to a resting mouth in pauses.
- The nose is one short stroke or a small bump. Cheeks are two soft red dabs.

## Hands

- Large hands are mittens: a palm `blob` and three or four short thick `tube` fingers, with one curved line for a fold.
- Draw the fingers of an open hand behind the palm, and those of a fist in front of it.
- A hand that holds something is drawn in two layers, with the object between fingers and palm.
- Look at every hand at full size. Hands are where most redraws happened.

## Big creatures

`examples/monster.js` has a face with eyes, lids, brows, and blending mouths, plus `skin()`, which applies the standard shading. The pattern for a new creature: a body `blob`, a belly `blob` in a lighter, warmer colour, far limbs in a darker tone drawn first, near limbs last, and a dark base shape behind the joins so no background shows between them.

Squash and stretch the body around its base: `at(c, x, base, { sx: 1 + b * .0008, sy: 1 - b * .002 }, ...)`.

## Close-up people

`examples/girl.js` has a head in three-quarter view, `head34`, with brows, tears, sweat, and light from below, a front view, `headFront`, and `limb` and `cloth` for shaded skin and fabric. Lessons in it:

- Order: back hair, neck, body, far arm, head, near arm. The top of the neck goes up behind the head and is shaded there, or the head looks pinned on.
- Hair is one or two confident masses with two or three cut notches, not strands. It lags the head by a few units.
- Three-quarter view: the far eye is smaller and lower contrast, the nose sits between the eyes and the far cheek, the ear is on the near side.
- A light from below, such as a screen, is a large pale `dab` on the lower face and a coloured `softEdge` on the hair.

## Small people

`people.js` draws anyone up to about a quarter of the frame height, 200 units tall at scale 1, with the origin on the ground between the feet:

```js
const { person, walk } = require('../people');
person(c, 600, 900, { s: 1.2, dir: 1, style: 'curly', hair: '#5a2a44', skin: '#c9704f', top: '#35a8b4', pants: '#2c1c5c',
  lean: .1, head: -.1, handF: [60, -110], handB: [20, -60], light: '#ffb060', smile: true });
person(c, x, 900, { ...walk(t * 1.4), top: '#f0562c' }); // move x by about 95 units per cycle, or the feet slide
```

- `handF`, `handB`, `footF`, and `footB` are targets in the character's units, solved with two-bone limbs. `hip` moves the pelvis. `front: (c, hand) => {...}` draws an object in the hand.
- Hair styles: short, crop, curly, bun, pony, long, afro, puffs. `view: 'back'` shows the back of the head.
- Mix skin, hair, and clothes across a crowd, and give each person a different job and phase.

## Acting

- Each shot has one change of mind: calm to startled, proud to unsure. Plan it as look, then lids and brows, then mouth, then body, 0.05 to 0.15 s apart.
- Pose the whole body for the feeling. Sad is a curved back, low head, and slow blinks; proud is a chest forward and heavy lids.
- A round head turns by sliding the whole face across it, 20 to 30 percent of the radius, with the look. Keep arms and markings clear of where the cheeks end up.
- Give background characters smaller, slower motions than the one speaking.
