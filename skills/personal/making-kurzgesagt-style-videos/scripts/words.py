# /// script
# requires-python = ">=3.10,<3.14"
# dependencies = ["faster-whisper", "numpy"]
# ///
"""List when every word of a narration is spoken, from any audio or video file.

  uv run words.py voice.wav [--lang en] > words.txt

Each row is [start-end] word@start word@start ... Times are good to about 0.1 s. Spelling is a guess: names and numbers
come out wrong, so trust the script for words and this file for times.
"""
import argparse, subprocess
import numpy as np
from faster_whisper import WhisperModel

a = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
a.add_argument("audio"); a.add_argument("--lang", default="en", help="two-letter code, such as en or es"); o = a.parse_args()
# decode with ffmpeg: faster-whisper's own decoder fails with some versions of its av package
pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", o.audio, "-vn", "-ac", "1", "-ar", "16000", "-f", "s16le", "-"], check=True, stdout=subprocess.PIPE).stdout
audio = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768
model = WhisperModel("small.en" if o.lang == "en" else "small", device="cpu", compute_type="int8")
for s in model.transcribe(audio, language=o.lang, word_timestamps=True)[0]:
    print(f"[{s.start:.2f}-{s.end:.2f}]", " ".join(f"{w.word.strip()}@{w.start:.2f}" for w in s.words))
