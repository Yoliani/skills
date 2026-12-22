# /// script
# requires-python = ">=3.10"
# dependencies = ["fonttools", "brotli"]
# ///
"""Download the film's fonts (all under the SIL Open Font License) into <film>/fonts.

  uv run fonts.py <film dir> [deva arab kr jp jua | all]

Montserrat Black and ExtraBold (KMont900, KMont800) are always installed. They cover Latin and Cyrillic letters.
Add a script when the film shows its letters: deva=KDeva (Hindi), arab=KArab, kr=KKR (Korean), jp=KJP (Japanese), jua=KJua (rounded Korean).
"""
import io, pathlib, sys, urllib.parse, urllib.request
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

BASE = "https://github.com/google/fonts/raw/main/ofl/"
FONTS = {  # family: (file, variable axes to freeze)
    "KMont900": ("montserrat/Montserrat[wght].ttf", {"wght": 900}),
    "KMont800": ("montserrat/Montserrat[wght].ttf", {"wght": 800}),
    "KDeva": ("notosansdevanagari/NotoSansDevanagari[wdth,wght].ttf", {"wght": 800, "wdth": 100}),
    "KArab": ("notosansarabic/NotoSansArabic[wdth,wght].ttf", {"wght": 800, "wdth": 100}),
    "KKR": ("notosanskr/NotoSansKR[wght].ttf", {"wght": 900}),
    "KJP": ("mplusrounded1c/MPLUSRounded1c-ExtraBold.ttf", {}),
    "KJua": ("jua/Jua-Regular.ttf", {}),
}
if len(sys.argv) < 2 or sys.argv[1] in ("-h", "--help"):
    sys.exit(__doc__)
extra = [a.lower() for a in sys.argv[2:]]
wanted = [f for f in FONTS if f.startswith("KMont") or "all" in extra or f[1:].lower() in extra]
unknown = [a for a in extra if a != "all" and a not in {f[1:].lower() for f in FONTS}]
if unknown:
    sys.exit(f"unknown font {unknown}; choose from deva arab kr jp jua all")
out = pathlib.Path(sys.argv[1]) / "fonts"
out.mkdir(parents=True, exist_ok=True)
got = {}
for family in wanted:
    target = out / f"{family}.ttf"
    if target.exists():
        continue
    file, axes = FONTS[family]
    if file not in got:
        got[file] = urllib.request.urlopen(BASE + urllib.parse.quote(file), timeout=120).read()
    font = TTFont(io.BytesIO(got[file]))
    if axes:  # canvas cannot pick a weight inside a variable font, so freeze it
        font = instancer.instantiateVariableFont(font, axes)
    for r in font["name"].names:  # one family name per file, so the two Montserrat weights stay apart
        if r.nameID in (1, 4, 6, 16):
            r.string = family
        if r.nameID in (2, 17):
            r.string = "Regular"
    font["OS/2"].usWeightClass = 400
    font.save(target)
    print("installed", target)
