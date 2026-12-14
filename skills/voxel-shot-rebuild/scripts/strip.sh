#!/usr/bin/env bash
# Frame-by-frame strip around a transition: strip.sh <video> <start_s> <dur_s> <fps> <out.png>
F=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf
ffmpeg -v error -y -ss "$2" -t "$3" -i "$1" -vf "fps=$4,scale=220:-2,drawtext=fontfile=$F:text='%{pts\:hms\:$2}':x=4:y=4:fontsize=15:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=6x2" -frames:v 1 "$5"
