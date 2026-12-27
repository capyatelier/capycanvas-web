#!/bin/bash
# usage: start.sh files.json
cd /home/USER/code/capycanvas-web
: > /mnt/localssd/hero-redo/explore.log
CAPTURE_WEB_APP=${APP:-/mnt/localssd/workspace-videos/web-capture} HERO_FILES=$1 setsid nohup bash /mnt/localssd/hero-redo/private43.sh /mnt/localssd/hero-redo/explore43.mjs > /mnt/localssd/hero-redo/explore.log 2>&1 &
for i in $(seq 100); do grep -q "ready on\|triggerUncaught\|never reached" /mnt/localssd/hero-redo/explore.log && break; sleep .5; done
tail -1 /mnt/localssd/hero-redo/explore.log | cut -c1-200
cd /mnt/localssd/hero-redo && for f in helpers h3 h4 h5 h6 h8 h9 h10 h11 h12 h13 h14 h15; do ./ask.sh < $f.js > /dev/null; done
for f in h16 h17 h18 h19 h20 h21 h22 hand b1 film43; do ./ask.sh < $f.js > /dev/null; done
