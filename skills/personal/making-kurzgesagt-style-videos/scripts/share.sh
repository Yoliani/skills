#!/bin/bash
# share.sh in.mp4 out.mp4 [kbps] [height]: small copy for chat and phones. The film's grain makes full-quality files large
# (about 95 MB a minute), so this removes the grain before encoding in two passes. Defaults: 1400 kbps, 720 lines.
[ -f "$1" ] && [ -n "$2" ] || { sed -n '2,3p' "$0"; exit 1; }
set -e; k=${3:-1400}; log=$(mktemp -u); vf="hqdn3d=2:1.5:4:4,scale=-2:${4:-720}:flags=lanczos"
ffmpeg -v error -y -i "$1" -an -vf "$vf" -c:v libx264 -preset medium -b:v ${k}k -pass 1 -passlogfile "$log" -f null /dev/null
ffmpeg -v error -y -i "$1" -vf "$vf" -c:v libx264 -preset slow -b:v ${k}k -maxrate $((k * 3))k -bufsize $((k * 4))k -pass 2 -passlogfile "$log" -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart "$2"
rm -f "$log"*; ls -la "$2"
