# /// script
# requires-python = ">=3.10,<3.14"
# dependencies = ["kokoro-onnx", "soundfile", "numpy"]
# ///
"""Turn a script into a narration track, offline (Kokoro, Apache 2.0). Downloads 120 MB of model on first use.

  uv run voice.py script.txt voice.wav [--voice bm_george] [--speed 1.0] [--gap 0.45]
  uv run voice.py --voices

script.txt has one narration line per row. "[pause 1.2]" on its own row adds silence; rows starting with # are notes.
Prints the start and end of every line and writes them to voice.lines.txt beside the .wav.
The first letter of the voice is its language: a US English, b UK English, e Spanish, f French, h Hindi, i Italian, p Brazilian Portuguese.
"""
import argparse, pathlib, re, sys, urllib.request
import numpy as np, soundfile as sf

LANG = {"a": "en-us", "b": "en-gb", "e": "es", "f": "fr-fr", "h": "hi", "i": "it", "p": "pt-br"}
URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
a.add_argument("script", nargs="?"); a.add_argument("out", nargs="?"); a.add_argument("--voice", default="bm_george")
a.add_argument("--speed", type=float, default=1.0); a.add_argument("--gap", type=float, default=.45, help="silence between lines, seconds"); a.add_argument("--voices", action="store_true")
o = a.parse_args()
cache = pathlib.Path.home() / ".cache/kokoro-onnx"; cache.mkdir(parents=True, exist_ok=True)
for f in ("kokoro-v1.0.int8.onnx", "voices-v1.0.bin"):
    if not (cache / f).exists():
        print("downloading", f, file=sys.stderr); urllib.request.urlretrieve(URL + f, cache / (f + ".part")); (cache / (f + ".part")).rename(cache / f)
from kokoro_onnx import Kokoro
k = Kokoro(str(cache / "kokoro-v1.0.int8.onnx"), str(cache / "voices-v1.0.bin"))
names = sorted(v for v in k.get_voices() if v[0] in LANG)
if o.voices: sys.exit(" ".join(names))
if not o.script or not o.out: a.error("give a script file and an output .wav")
if o.voice not in names: a.error(f"unknown voice {o.voice}; choose from: {' '.join(names)}")
sr, parts, at, log = 24000, [], 0.0, []
def add(x):
    global at
    parts.append(x.astype(np.float32)); at += len(x) / sr
for row in pathlib.Path(o.script).read_text().splitlines():
    row = row.strip()
    if not row or row.startswith("#"): continue
    if p := re.fullmatch(r"\[pause ([\d.]+)\]", row): add(np.zeros(int(float(p[1]) * sr))); continue
    x, _ = k.create(row, voice=o.voice, speed=o.speed, lang=LANG[o.voice[0]])
    log.append(f"{at:.2f}-{at + len(x) / sr:.2f} {row}"); add(x); add(np.zeros(int(o.gap * sr)))
sf.write(o.out, np.concatenate(parts), sr)
pathlib.Path(o.out).with_suffix(".lines.txt").write_text("\n".join(log) + "\n")
print("\n".join(log)); print(f"{o.out} {at:.2f} s")
