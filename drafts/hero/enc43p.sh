#!/bin/sh
cd /mnt/localssd/hero-redo/clips
V="fps=30,fillborders=right=1:mode=smear,scale=1280:960:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p,setsar=1,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709"
O=/mnt/localssd/hero-redo/page4/clip/$2
ffmpeg -y -v error -f concat -safe 0 -i $1/list.txt -vf "$V" -an -c:v libvpx-vp9 -profile:v 0 -crf 28 -b:v 3M -cpu-used 3 -row-mt 1 -threads 6 -g 120 $O.webm
ffmpeg -y -v error -f concat -safe 0 -i $1/list.txt -vf "$V" -an -c:v h264_nvenc -preset p7 -tune hq -profile:v high -rc vbr -cq 23 -b:v 0 -maxrate 6M -bufsize 9M -g 60 -bf 2 -movflags +faststart $O.mp4
for k in webm mp4; do echo "$2.$k $(stat -c %s $O.$k) $(ffprobe -v error -select_streams v -show_entries stream=codec_name,profile,pix_fmt,color_range,color_space:format=duration -of csv=p=0 $O.$k | tr '\n' ' ')"; done
