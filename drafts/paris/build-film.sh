#!/bin/bash
set -e
/mnt/localssd/speed/build-live.sh cargo build --locked --release -p layer-ui-driver --bin capy-film 2>&1 | tee /mnt/localssd/speed/build.log | tail -25
test "${PIPESTATUS[0]}" = 0
cp /mnt/localssd/store-native/app-brushes/target/release/capy-film /mnt/localssd/speed/bin/capy-film
ln -sf /mnt/localssd/tabs/bin/gpu-bench /mnt/localssd/speed/bin/gpu-bench
echo built
