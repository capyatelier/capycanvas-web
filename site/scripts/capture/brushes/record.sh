#!/bin/bash
set -euo pipefail
here=$(dirname "$(realpath "${BASH_SOURCE[0]}")")
: "${CAPY_APP:?the app repository, with layer-linux-gpu built for release}" "${CAPY_BENCH_GPU:?a graphics card without a display, such as 21:00.0}"
out=$(realpath -m "${1:-$here/../../../../artifacts/brushes-demo}")
mkdir -p "$out"
python3 -B "$here/picture.py" "$out/strokes.json"
for pass in rehearsal film; do
    [[ $pass == rehearsal && -d $out/shaders ]] && continue
    (cd "$CAPY_APP" && flock ${CAPTURE_LOCK:-$out/lock} timeout -k 5 90 tools/gpu-pick run test --gpu "$CAPY_BENCH_GPU" --timeout 60 -- "$here/session.sh" "$out" "$pass") >"$out/$pass.log" 2>&1 || { tail -20 "$out/$pass.log"; exit 1; }
    grep '^recorded' "$out/$pass.log"
done
python3 -B "$here/finish.py" "$out"
