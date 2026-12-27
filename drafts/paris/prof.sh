where=$1; size=$2; cd /mnt/localssd/speed
CAPY_GPU_ALLOW_DISPLAY=1 timeout 170 python3 -B stroke.py $where $size > prof/$where-$size.log 2>&1 & S=$!
sleep 3; P=""; while [ -z "$P" ]; do P=$(pgrep -P $(pgrep -P $S python3 2>/dev/null || echo 1) 2>/dev/null | head -1); C=$(pgrep -f "^/mnt/localssd/tabs/bin/capy-film 972" | tail -1); P=$C; sleep .5; done
until grep -q "still picture" prof/$where-$size.log; do kill -0 $S 2>/dev/null || exit; sleep .1; done
: > prof/$where-$size.stacks
for i in $(seq 1 90); do kill -0 $P 2>/dev/null || break; echo "== $(date +%s.%N | cut -c1-14) util $(nvidia-smi --query-gpu=utilization.gpu --format=csv,noheader,nounits | tr '\n' ' ')" >> prof/$where-$size.stacks; T=$(for t in /proc/$P/task/*; do [ "$(cat $t/comm)" = "$(cat /proc/$P/task/*/comm | grep ctk-ste | head -1)" ] && basename $t; done | head -1); eu-stack -1 -p $T 2>/dev/null | c++filt | head -24 | cut -c1-170 >> prof/$where-$size.stacks; sleep .1; done
kill $S 2>/dev/null; pkill -P $S 2>/dev/null
