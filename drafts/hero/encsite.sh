#!/bin/sh
cd /mnt/localssd/hero-redo
src=$1; out=$2; crf=$3
vf="fps=30,fillborders=right=1:mode=smear,scale=1920:1440:flags=lanczos:out_color_matrix=bt709:out_range=tv,format=yuv420p"
for pass in 1 2; do
  ffmpeg -y -v error -f concat -safe 0 -i clips/$src/trim.txt -vf "$vf" -c:v libvpx-vp9 -profile:v 0 -crf $crf -b:v 0 -deadline good -cpu-used $((pass == 1 ? 4 : 2)) -row-mt 1 -threads 4 -tile-columns 2 -g 240 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -an -pass $pass -passlogfile site/$out $([ $pass = 1 ] && echo "-f null /dev/null" || echo "site/$out.webm")
done
rm -f site/$out-0.log
ffmpeg -y -v error -sseof -0.2 -i site/$out.webm -frames:v 1 site/$out-end.png
echo $out $(ffprobe -v error -select_streams v -show_entries stream=profile,width,height,color_range,color_space:format=duration,size -of csv=p=0 site/$out.webm | tr '\n' ' ')
