cd /mnt/localssd/speed
one() { CAPY_GPU_ALLOW_DISPLAY=1 timeout 150 python3 -B takes.py $1 > takes-$1.log 2>&1; }
(one 2a; one green; one 3a) & (one 1a; one 2b; one ochre) & (one 1e; one 3d; one 2c) & wait; echo all done
