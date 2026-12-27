#!/bin/bash
cd /mnt/localssd/store-native/app-brushes || exit 1
for i in $(seq 170); do git fetch -q origin; git diff --quiet HEAD origin/main -- crates/ctk-headless/src/clock.rs || break; sleep 10; done
git diff --quiet HEAD origin/main -- crates/ctk-headless/src/clock.rs && { echo "clock fix not on main yet"; exit 3; }
test -z "$(git status --short)" || { echo "worktree not clean"; exit 1; }
git rebase -q origin/main && git log --oneline -1 && git log --oneline -1 -- crates/ctk-headless/src/clock.rs
/mnt/localssd/speed/build-film.sh > /mnt/localssd/speed/baseline-build.log 2>&1 || { tail -5 /mnt/localssd/speed/baseline-build.log; exit 1; }
timeout 900 /mnt/localssd/speed/render-live.sh --name main-clock-fixed --set size=10000 --set rehearsals=2 > /mnt/localssd/speed/baseline.log 2>&1
echo "take exit $?"; tail -c 600 /mnt/localssd/speed/baseline.log; head -60 /mnt/localssd/tour-video/main-clock-fixed/check.txt
