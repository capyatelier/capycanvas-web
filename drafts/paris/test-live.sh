#!/bin/bash
B=/mnt/localssd/speed/build-live.sh; cd /mnt/localssd/store-native/app-brushes
$B cargo clippy --locked --release -p ctk-headless -p layer-ui-driver --all-targets 2>&1 | grep -E "^(warning|error)|-->|Finished" | head -30
$B tools/gpu-pick run test -- cargo test --locked --release -p ctk-headless --lib 2>&1 | grep -E "^test |test result|error" | tail -30
$B tools/gpu-pick run test -- cargo test --locked --release -p layer-ui-driver --test capy_film 2>&1 | grep -E "^test |test result|error|panicked" | tail -30
