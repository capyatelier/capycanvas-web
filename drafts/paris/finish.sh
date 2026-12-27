cd /mnt/localssd/speed
bash queue.sh n1; grep -h "^out" takes-n1.log
flock heavy.lock taskset -c 24-31 nice -n 10 python3 -P -B bakes.py seine-rose seine-two seine-three
bash queue.sh n2 n3 n4; grep -h "^home" takes-n4.log
flock heavy.lock taskset -c 24-31 nice -n 10 python3 -P -B cut.py sheet paris
flock heavy.lock taskset -c 24-31 nice -n 10 python3 -P -B cut.py cut paris
