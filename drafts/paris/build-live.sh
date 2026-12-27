#!/bin/bash
cd /mnt/localssd/store-native/app-brushes
export CARGO_BUILD_JOBS=8 CARGO_PROFILE_RELEASE_LTO=off CARGO_PROFILE_RELEASE_CODEGEN_UNITS=64 CARGO_PROFILE_RELEASE_INCREMENTAL=true CARGO_PROFILE_RELEASE_DEBUG=0
exec flock /mnt/localssd/speed/heavy.lock taskset -c 24-31 nice -n 10 "$@"
