cd /mnt/localssd/speed
building() { for p in $(pgrep -x cargo) $(pgrep -x rustc); do case "$(readlink /proc/$p/cwd)" in *app-bigbrush*) return 0;; esac; done; return 1; }
exec 9>heavy.lock
for name in "$@"; do
  while :; do flock 9; building || break; flock -u 9; sleep 5; done
  CAPY_GPU_ALLOW_DISPLAY=1 timeout 480 taskset -c 24-31 nice -n 10 python3 -B takes.py $name > takes-$name.log 2>&1 9>&-
  flock -u 9; grep -h "frames {" takes-$name.log | cut -c1-240 || echo "$name failed"; sleep 4
done
echo queue done
