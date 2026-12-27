cd /mnt/localssd/speed
FILM_BIN=/mnt/localssd/tabs/bin/capy-film flock heavy.lock timeout 110 python3 river_check.py river-old-tight stepped -0.155 2>&1 | tail -3
flock heavy.lock timeout 110 python3 river_check.py river-new-tight stepped -0.155 2>&1 | tail -3
flock heavy.lock timeout 110 python3 river_check.py river-live-tight live -0.155 2>&1 | tail -3
