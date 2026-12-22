#!/bin/bash
# new-film.sh dir [--examples]: creates a film project: the engine, its fonts, node_modules, an empty scenes/ folder.
# --examples also installs the ten example scenes and their character rigs, with a film.json that shows one every 4 s.
[ -n "$1" ] && [ "$1" != --help ] || { sed -n '2,3p' "$0"; exit 1; }
set -e; skill=$(cd "$(dirname "$0")/.." && pwd); mkdir -p "$1"; cd "$1"
[ -e film.json ] && { echo "$1 already holds a film; choose another folder"; exit 1; }
for tool in node npm ffmpeg uv; do command -v $tool >/dev/null || { echo "missing $tool: install it first"; exit 1; }; done
cp "$skill"/engine/* .; mkdir -p scenes rigs
if [ "$2" = --examples ]; then
  cp "$skill"/examples/{monster,girl,whale}.js rigs/; shots=; n=0
  for f in "$skill"/examples/scene-*.js; do s=$(basename "$f" .js); s=${s#scene-}; cp "$f" "scenes/$s.js"; shots="$shots${shots:+, }[$((n * 4)), \"$s\"]"; n=$((n + 1)); done
  sed -i.bak -e "s/\"duration\": 4/\"duration\": $((n * 4))/" -e "s/\"shots\": .*/\"shots\": [$shots]/" film.json; rm film.json.bak
fi
npm install --silent --no-audit --no-fund; uv run -q "$skill/scripts/fonts.py" . $([ "$2" = --examples ] && echo all)
chmod -R u+w . # an installed skill may be read-only
echo "ready: $(pwd)"; ls
