---
name: making-kurzgesagt-style-videos
description: "Makes animated videos in a Kurzgesagt-like style (flat vector shapes, airbrushed light, saturated violet and orange, expressive characters), with every frame drawn in code. Starts from an idea, prompt, script, or article, or redraws a reference video. Includes a drawing engine, character rigs, example scenes, offline narration, and a parallel renderer. Use for animated explainers, story shorts, motion graphics, or adding and changing shots in such a film. Not for UI animation, slides, or editing filmed footage."
---

# Making Kurzgesagt-style videos

A film here is a Node project that draws every frame with canvas paths and renders it to MP4. A scene is a function of time, `draw(c, t, T)`, so any frame can be drawn alone and frames render in parallel. The engine, rigs, and rules come from a finished 93.5 s, 22-shot film.

## Start

`SKILL` below is this skill's directory. The project needs Node, ffmpeg, and uv.

```bash
bash SKILL/scripts/new-film.sh my-film            # engine, fonts, empty scenes/
bash SKILL/scripts/new-film.sh examples --examples # ten example scenes, to look at and take from
```

`examples/moon/` is a complete 13 s film made from one sentence with this workflow: script, storyboard, `film.json`, an original cast, and three shots. Read its storyboard and one of its scenes to see how the parts fit. To render it, copy its files into a new film project and make `voice.wav` from its `script.txt`.

Then follow the path that fits:

- From an idea, prompt, article, or script: read `reference/story.md` first. It covers the script, narration, storyboard, and timing.
- From a reference video to redraw: read `reference/replicating.md` first.
- Before drawing the first scene, on either path: read `reference/style.md` and `reference/engine.md`, and render the example scene closest to what you need.
- Before drawing anyone with a face or hands: read `reference/characters.md`.

## Workflow

1. Fix the timing. Get the narration and its word times, then write the storyboard and `film.json`. Drawing before the timing is fixed means drawing twice.
2. Draw one key shot to final quality: the one with the main character in it. Settle palette, proportions, and light there, and put anything two shots share in `rigs/<name>.js`.
3. Draw the other shots, one file each in `scenes/`. With more than six shots, give subagents two to four scene files each, after step 2. Tell each one to read this skill's style, engine, and characters files and the finished key shot, and to edit only its own scene files.
4. Look at every shot twice: as a motion sheet (`node still.js 3.35..6.25/12 /tmp/a.jpg 4`) for acting and timing, and at full size (`node still.js 4.8 /tmp/b.jpg`) for faces, hands, and edges. Fix what you see and look again.
5. Run `node check.js`. It must report 0 problems. Run `node check.js <shot> pops` on every shot with a character or text. Blinks, looks, and mouth changes show up as jumps of a few blocks; look at the frames around any jump of 8 blocks or more.
6. Render with `node render.js out.mp4`. It uses every CPU, takes about 4 seconds per second of 1080p60 film on 4 cores, and adds the audio named in `film.json`.
7. Check the finished file: `ffprobe` for length, size, and audio, `bash SKILL/scripts/cuts.sh out.mp4` for the cuts, and a contact sheet with frames from both sides of every cut.
8. Make a small copy with `bash SKILL/scripts/share.sh out.mp4 small.mp4` for chat and phones, because the grain makes the full file about 95 MB per minute.

## Rules that make it look right

- Light first. Every shot has one named light source, and everything in the shot is lit from it: a light side, a soft shadow side, and usually a thin rim.
- Shadows go to navy or purple. Never use black, grey, or outlines around forms.
- One shot shows one idea, and the viewer can name it from a thumbnail.
- Nothing holds still. The camera creeps, characters breathe and blink, hair and cloth lag, dust drifts. Arrivals overshoot.
- Actions land on words. The coin falls on "money"; the stamp hits on "didn't".
- Draw every shape in code. Use no generated images, stock art, traced bitmaps, or frames of a reference.
- Borrow the style, not the brand. In a new film, design a new cast and leave out Kurzgesagt's name, logo, birds, and characters. The monster, girl, and whale in `examples/` are redrawn from someone else's video (see `NOTICE`): use them to learn construction, and change silhouette, features, and colours before anything of theirs appears in new work.

## Mistakes already made once

- `draw` must depend only on `t` and `T`. State, `Math.random`, or the clock makes frames flicker, because parallel workers draw them out of order. Use `L.rng(seed)`, `L.hash(i)`, and `L.wob(t, seed)`.
- Backgrounds must be larger than the frame. A camera push, shake, or roll otherwise shows bare canvas at an edge.
- `tube()` breaks into a polygon when an elbow folds tightly. Use `L.hose()` for that arm.
- A pose that switches on or off in one frame snaps. Fade walks, waves, and tilts in and out over 0.2 to 0.3 s with a 0..1 amount.
- Use `L.text` and `L.textPop` for words, not `fillText`, which snaps letters to whole pixels and makes them tremble under a moving camera.
- Thumbnails hide faults. A floor that stopped short and an eyelid with a pale fringe passed every contact sheet and showed only at full size.
- Canvas draws lazily, so a timer around `draw` reads 5 ms for a 100 ms frame. Trust the numbers from `check.js`.
- Speech recognition misspells names and numbers. Take words from the script and only times from `words.txt`.
- An image tool may limit uploads. Write previews as .jpg, put several frames in one sheet, and view a sheet only after a real batch of changes.

## Report

Embed the small copy and a few stills. Say what is not drawn by you (narration voice, fonts, any supplied music), and say whether you judged motion only from still frames, since nobody has then watched it play with sound.
