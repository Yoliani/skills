#!/bin/bash
# cuts.sh video [threshold]: prints the time of every hard cut. Run it on the reference and on the render and compare the two lists.
[ -f "$1" ] || { sed -n 2p "$0"; exit 1; }
ffmpeg -hide_banner -i "$1" -an -vf "scale=320:-1,select='gt(scene,${2:-0.15})',showinfo" -f null - 2>&1 | grep -oE 'pts_time:[0-9.]+' | cut -d: -f2 | awk '{printf "%.3f ", $1} END {print ""}'
