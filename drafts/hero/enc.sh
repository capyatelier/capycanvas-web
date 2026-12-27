#!/bin/sh
n=$1; shift
cd /mnt/localssd/hero-redo/clips
ffmpeg -y -v error -f concat -safe 0 -i $n/list.txt -vf "fps=30,scale=1280:720:flags=lanczos,format=yuv420p" -c:v libvpx-vp9 -crf 27 -b:v 0 -cpu-used 3 -row-mt 1 -threads 8 -tile-columns 2 "$@" $n.webm
D=$(ffprobe -v error -show_entries format=duration -of csv=p=0 $n.webm)
ffmpeg -y -v error -i $n.webm -vf "fps=16/$D,scale=480:-1,tile=4x4" -frames:v 1 ../shots/sheet-$n.png
ffprobe -v error -show_entries format=duration,size -of csv=p=0 $n.webm
