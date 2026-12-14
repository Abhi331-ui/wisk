#!/usr/bin/env bash
# Study a reference video: contact sheets every 0.5 s (with timestamps), scene-change times, one full frame per time.
# Usage: extract_ref.sh <video> <outdir> [t1 t2 ...]   (times in seconds -> outdir/ref_<t>.png at full resolution)
set -euo pipefail
V="$1"; O="$2"; shift 2; mkdir -p "$O"
F=$(fc-list | grep -m1 -i "DejaVuSans-Bold" | cut -d: -f1); F=${F:-/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf}
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$V"); echo "duration ${DUR}s"
ffprobe -v error -show_entries stream=width,height,r_frame_rate -of compact "$V" | head -2
n=0; t=0
while (( $(echo "$t < $DUR" | bc -l) )); do
  ffmpeg -v error -y -ss $t -t 8 -i "$V" -vf "fps=2,scale=300:-2,drawtext=fontfile=$F:text='%{pts\:hms\:$t}':x=6:y=6:fontsize=18:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=4x4" -frames:v 1 "$O/sheet_$(printf %02d $n).png"
  n=$((n+1)); t=$(echo "$t + 8" | bc)
done
echo "scene cuts (s):"; ffmpeg -v error -i "$V" -vf "select='gt(scene,0.3)',showinfo" -vsync vfr -f null - 2>&1 | grep -o "pts_time:[0-9.]*" | cut -d: -f2 | tr '\n' ' '; echo
for tt in "$@"; do ffmpeg -v error -y -ss "$tt" -i "$V" -frames:v 1 "$O/ref_${tt}.png"; echo "frame -> $O/ref_${tt}.png"; done
