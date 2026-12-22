# From an idea to a storyboard

Contents: choose the shape, write the script, find the pictures, narration, storyboard, `film.json`, sound.

Decide these yourself and state them in one short message: length, language, voice, and the one sentence the film says. Ask only when the user's idea could mean two different films. Unless told otherwise, make 30 to 60 seconds, 1920x1080, in the user's language. For a phone short, set 1080x1920 in `film.json`.

## Choose the shape

Write the one sentence the viewer should remember. Everything in the film serves it. Then order the script like this:

1. Hook, one line: a surprising fact, a blunt claim, or a question. No greeting and no "in this video".
2. Setup: who wants what, or how things normally are.
3. Turn: what makes it hard, strange, or bigger than expected. Raise the scale here.
4. Payoff: the answer, shown in the film's biggest picture.
5. Last line: short, warm or cheeky, on a character's face.

Check every number and factual claim against a source before drawing it, and keep the sources for your report.

## Write the script

- Pace: 2.4 words per second including pauses. 30 s is about 70 words, 60 s about 145.
- One thought per sentence, 6 to 14 words. Write for the ear and read it aloud in your head.
- Address the viewer. Compare big numbers with something held in a hand.
- Vary the rhythm: after two long lines, use a line of three to five words.

## Find the pictures

For every line, name a physical thing doing something, not the topic of the line. A picture works when it still tells the point with the sound off. Examples from the film this engine comes from:

- "Keep going until it's good": a girl climbs a mountain of her own failed drawings and holds one up.
- "Please do it the hard way": a king on top of a wall points down at someone very small.
- "The foundation gave them $570,000": a glowing envelope opens over a small house, coins rain, and the house grows floors.
- "It was too expensive": a price tag drops from a string in front of the thing they wanted, and four pairs of shoulders sink.
- "The same people tell her": a giant stamps "you didn't create" over a child's whale.

Patterns to reach for: size contrast (tiny person, huge thing), a cutaway building full of busy rooms, a machine for a process, a creature for an abstract force, a ladder or road for progress, one light in the dark for hope.

Plan recurring pictures. One object that returns changed, such as a second ladder beside the first, ties a film together better than new pictures in every shot. Alternate wide and close, warm and cold, crowded and empty.

## Narration

Use the user's recording when there is one. Otherwise generate one offline from `script.txt`, one line per row:

```bash
uv run SKILL/scripts/voice.py script.txt voice.wav --voice bm_george   # calm British man; ef_dora is a Spanish woman
uv run SKILL/scripts/words.py voice.wav --lang en > words.txt
```

`voice.py` also writes `voice.lines.txt` with the exact start and end of each line; use it for the cuts, and `words.txt` for beats inside a line. Speech recognition places the first word after a silence too early.

`--voices` lists all voices. Put `[pause 0.8]` between rows where a picture needs time to land, and before the last line. Say in your report that the voice is synthetic. A film without a voice also works: time the shots by hand and put the few words that matter on screen with `L.textPop`.

## Storyboard

Write `storyboard.md` before drawing. Give each shot these fields:

- Start and end, from the line times. Cut 0.2 to 0.5 s before the line's first word.
- The line, and the picture in one sentence.
- Beats: what happens on which word, with times.
- Framing and camera: wide, medium, or close, and a push, pull, or drift.
- The light source and the palette from `style.md`.

Shot lengths in the original film run from 1.9 to 9 s, with a median of 3.4 s. Give a shot over 5 s a second event, such as a reveal, a camera jump, or an arrival. Hold the last shot 1 to 2 s after the final word.

Join shots with hard cuts. Keep one special transition, such as an iris closing on a face, for the end.

## film.json

- `width`, `height`, `fps`, `duration` in seconds.
- `shots`: `[[0, "opening"], [3.4, "wall"]]`. Each name is a file in `scenes/`. A missing file shows its name on a plain card, so the whole film can be previewed from the start.
- `audio`: path to the narration or the final mix. `render.js` adds it.
- `reference`: path to a video to compare with, for `still.js ... ref`.

## Sound

Music carries half the mood. If the user supplies a track, mix it under the voice, ducking when someone speaks, and set `audio` to the result:

```bash
ffmpeg -i voice.wav -i music.mp3 -filter_complex "[0:a]aresample=48000,apad,asplit[v][k];[1:a]aresample=48000,volume=0.35[m];[m][k]sidechaincompress=threshold=0.03:ratio=6:attack=80:release=600[d];[v][d]amix=2:duration=shortest:normalize=0,alimiter=0.95" -t DURATION mix.wav
```

Without a track, deliver voice only and say that music is missing. Do not add music whose licence you cannot name.
