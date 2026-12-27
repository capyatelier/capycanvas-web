cd /mnt/localssd/speed; export DRI_PRIME=pci-0000_21_00_0
FILM_BIN=/mnt/localssd/tabs/bin/capy-film flock heavy.lock timeout 110 python3 river_check.py river-old-fingers stepped -0.155 fingers 2>&1 | tail -3
flock heavy.lock timeout 110 python3 river_check.py river-new-fingers stepped -0.155 fingers 2>&1 | tail -3
flock heavy.lock timeout 110 python3 river_check.py river-live-fingers live -0.155 fingers 2>&1 | tail -3
