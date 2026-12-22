#!/bin/bash
# study.sh video film-dir: prepares a reference video for redrawing. Writes film-dir/ref/: video.mp4, cuts.txt, words.txt and
# contact sheets at 2 frames per second (sheet-01.jpg covers the first 10 s), and prints the facts film.json needs.
[ -f "$1" ] && [ -d "$2" ] || { sed -n '2,3p' "$0"; exit 1; }
set -e; here=$(cd "$(dirname "$0")" && pwd); R="$2/ref"; mkdir -p "$R"; cp "$1" "$R/video.mp4"
ffprobe -v error -show_entries stream=codec_type,width,height,r_frame_rate,nb_frames,duration -of csv=p=0 "$R/video.mp4"
bash "$here/cuts.sh" "$R/video.mp4" | tee "$R/cuts.txt"
ffmpeg -v error -y -i "$R/video.mp4" -vf "fps=2,scale=480:-1,drawtext=text='%{pts\:flt}':fontsize=20:fontcolor=white:box=1:boxcolor=black@.6:x=4:y=4,tile=4x5" -q:v 3 "$R/sheet-%02d.jpg"
if ffprobe -v error -select_streams a -show_entries stream=index -of csv=p=0 "$R/video.mp4" | grep -q .; then uv run -q "$here/words.py" "$R/video.mp4" ${3:+--lang $3} | tee "$R/words.txt"; else echo "no audio track"; fi
ls "$R"
