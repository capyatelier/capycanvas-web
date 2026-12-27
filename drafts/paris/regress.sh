#!/bin/bash
unset CAPY_GPU_ALLOW_DISPLAY
export DRI_PRIME=pci-0000_21_00_0 CAPY_APP=/mnt/localssd/store-native/app-brushes TOUR_VIDEO_BIN=/mnt/localssd/speed/bin PYTHONDONTWRITEBYTECODE=1
cd /mnt/localssd/site-speed
for n in a b; do flock /mnt/localssd/speed/heavy.lock taskset -c 24-31 nice -n 5 timeout 280 python3 tools/tour-video/make.py render ink-smoothing --name same-$n 2>&1 | tail -4 | cut -c1-300; done
taskset -c 24-31 python3 - <<'P'
from PIL import Image
import numpy as np
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
W=Path('/mnt/localssd/tour-video'); L=lambda f: np.asarray(Image.open(f).convert('RGB')).astype(int)
for a,b in (('same-a','same-b'),('ink-smoothing','same-a')):
    A,B=(sorted((W/n/'frames').glob('*.png')) for n in (a,b)); pairs=list(zip(A,B))[::3]
    with ThreadPoolExecutor(6) as p: d=list(p.map(lambda q:(np.abs(L(q[0])-L(q[1])).max(2)>0).sum(), pairs))
    print(a,b,len(A),len(B),'frames; compared',len(pairs),'; frames that differ',sum(x>0 for x in d),'; most pixels different',max(d))
P
