# Redrawing a reference video

The goal is the same composition, action, colours, and timing, redrawn from nothing in code. The reference is for looking and measuring only; none of its pixels go into the output.

## Study it

```bash
bash SKILL/scripts/study.sh video.mp4 my-film        # add es, fr, ... as a third argument for the narration's language
```

This writes `my-film/ref/`: the video, `cuts.txt`, `words.txt`, and contact sheets at 2 frames per second. Set `film.json` from it: size, fps, duration, `"reference": "ref/video.mp4"`, and one shot per cut.

- Every time in `cuts.txt` is either a shot start or a jump inside a shot, such as a camera jump or a flash. Look at the frames on both sides and write down which. Missed ones cost the first film a second full render.
- Sudden light, such as an explosion, also shows up as a cut, and a slow fade does not.
- Keep the source's audio only when the user is redrawing that same video. Set `"audio": "ref/video.mp4"`, and say in the report that the sound is the original.

## Measure each shot before drawing it

- Extract the clearest frame at full size: `ffmpeg -v error -y -ss 59 -i ref/video.mp4 -frames:v 1 /tmp/r.png`. The canvas has the same size, so read coordinates straight off it.
- Read 10 to 20 outline points per form for `blob()`, starting with the largest form.
- Sample colours from the picture instead of guessing: `magick /tmp/r.png -crop 9x9+X+Y -resize 1x1 txt:-`. Sample the light side, the shadow side, and the rim of each big form.
- Make a motion sheet of the reference for the same seconds: `ffmpeg -v error -y -ss 57.25 -t 5.35 -i ref/video.mp4 -vf "fps=3,scale=640:-1,tile=3x6" -frames:v 1 /tmp/s.jpg`. List the beats with times: blinks, looks, mouth changes, arrivals, camera moves.
- For a fast action, extract every second frame of it. Guessed easing looks wrong next to the original.

## Compare

- Pair frames with `node still.js 57.5,59,61 /tmp/x.jpg 1 ref`. The reference is on the left.
- Correct in this order: size and position of the big forms, light and colour, pose and expression, detail.
- After rendering, run `bash SKILL/scripts/cuts.sh` on both files. The lists should match to one frame.
- Look at 30 evenly spaced frames of both films in one sheet. Differences in brightness or framing that are invisible in one shot show up there.
- Report the differences you chose or could not close.
