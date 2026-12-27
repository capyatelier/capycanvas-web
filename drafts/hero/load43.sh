#!/bin/sh
cd /mnt/localssd/hero-redo; for f in motion paced base pulls gone repro/open open extra43; do timeout 20 ./ask.sh < $f.js | head -c 60; done
