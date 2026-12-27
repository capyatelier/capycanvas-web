#!/bin/bash
unset CAPY_GPU_ALLOW_DISPLAY
export DRI_PRIME=pci-0000_21_00_0 CAPY_APP=/mnt/localssd/store-native/app-brushes TOUR_VIDEO_BIN=${BIN:-/mnt/localssd/speed/bin} PYTHONDONTWRITEBYTECODE=1
cd /mnt/localssd/site-speed
exec flock /mnt/localssd/speed/heavy.lock taskset -c 24-31 nice -n 5 python3 tools/tour-video/make.py render speed-paris "$@"
