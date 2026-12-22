#!/bin/bash
set -euo pipefail

usage() { echo "usage: $0 up|down tablet|phone" >&2; exit 2; }
[ $# -eq 2 ] || usage
action=$1 form=$2
sdk=${ANDROID_SDK_ROOT:-${ANDROID_HOME:-$HOME/Android/Sdk}}
state=${STORE_ANDROID_HOME:-$HOME/.cache/capy-store-android}
here=$(cd "$(dirname "$0")" && pwd)

case $form in
  tablet) port=5582 image=google_apis_playstore_tablet tag=google_apis_playstore tags=google_apis_playstore,tablet
          lcd=(2560 1600 320) orientation=landscape extra=() ;;
  phone)  port=5578 image=google_apis tag=google_apis tags=google_apis
          lcd=(1280 2856 480) orientation=portrait extra=(-writable-system) ;;
  *) usage ;;
esac
serial=emulator-$port avd=store-$form
adb() { "$sdk/platform-tools/adb" -s "$serial" "$@"; }
export ANDROID_SDK_ROOT=$sdk ANDROID_HOME=$sdk ANDROID_AVD_HOME=$state/avd ANDROID_EMULATOR_HOME=$state/home \
  ANDROID_USER_HOME=$state/home XDG_RUNTIME_DIR=$state/run TMPDIR=$state/tmp

create() {
  local dir=$ANDROID_AVD_HOME/$avd.avd system=system-images/android-35/$image/x86_64/
  [ -d "$sdk/$system" ] || { echo "Install it first: sdkmanager 'system-images;android-35;$image;x86_64'" >&2; exit 1; }
  mkdir -p "$dir"
  printf 'avd.ini.encoding=UTF-8\npath=%s\ntarget=android-35\n' "$dir" > "$ANDROID_AVD_HOME/$avd.ini"
  cat > "$dir/config.ini" <<EOF
AvdId=$avd
avd.ini.displayname=$avd
abi.type=x86_64
hw.cpu.arch=x86_64
image.sysdir.1=$system
tag.id=$tag
tag.ids=$tags
PlayStore.enabled=$([ "$form" = tablet ] && echo true || echo false)
hw.lcd.width=${lcd[0]}
hw.lcd.height=${lcd[1]}
hw.lcd.density=${lcd[2]}
hw.initialOrientation=$orientation
hw.keyboard=yes
hw.mainKeys=no
hw.battery=yes
hw.cpu.ncore=4
hw.audioInput=no
hw.camera.back=none
hw.camera.front=none
hw.sdCard=no
hw.gpu.enabled=yes
hw.gpu.mode=host
hw.ramSize=4096
disk.dataPartition.size=6G
skin.dynamic=yes
EOF
}

up() {
  if adb get-state >/dev/null 2>&1; then echo "$serial is already running" >&2; exit 1; fi
  mkdir -p "$ANDROID_AVD_HOME" "$ANDROID_EMULATOR_HOME" "$TMPDIR" && mkdir -p -m 700 "$XDG_RUNTIME_DIR"
  [ -f "$ANDROID_AVD_HOME/$avd.ini" ] || create
  local display=97 wayland=capy-store-$form
  while [ -e /tmp/.X11-unix/X$display ] || [ -e /tmp/.X$display-lock ]; do display=$((display + 1)); done
  nohup mutter --headless --wayland --no-x11 --virtual-monitor 1280x1024 --wayland-display=$wayland \
    > "$state/$form-mutter.log" 2>&1 < /dev/null &
  echo $! > "$state/$form.pids"
  for _ in $(seq 60); do [ -e "$XDG_RUNTIME_DIR/$wayland" ] && break; sleep .5; done
  WAYLAND_DISPLAY=$wayland nohup Xwayland :$display -noreset -nolisten tcp > "$state/$form-xwayland.log" 2>&1 < /dev/null &
  echo $! >> "$state/$form.pids"
  for _ in $(seq 60); do [ -e /tmp/.X11-unix/X$display ] && break; sleep .5; done
  DISPLAY=:$display WAYLAND_DISPLAY=$wayland nohup "$sdk/emulator/emulator" -avd "$avd" "${extra[@]}" -no-window -no-snapshot \
    -no-audio -no-boot-anim -no-metrics -port $port -gpu host > "$state/$form-emulator.log" 2>&1 < /dev/null &
  adb wait-for-device
  until [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ]; do sleep 2; done
  until adb shell 'mkdir -p /sdcard/Documents && touch /sdcard/Documents/.ready && rm /sdcard/Documents/.ready' 2>/dev/null; do sleep 2; done
  adb shell settings put secure show_ime_with_hard_keyboard 0
  adb shell settings put secure immersive_mode_confirmations confirmed
  adb shell cmd uimode night yes >/dev/null
  if [ "$form" = phone ] && ! adb shell cmd overlay list android | grep -qF art.capycanvas.store.pixel; then
    ANDROID_HOME=$sdk "$here/pixel/install.sh" "$serial"
  fi
  echo "$serial is ready"
}

down() {
  adb emu kill >/dev/null 2>&1 || true
  for _ in $(seq 60); do adb get-state >/dev/null 2>&1 || break; sleep 1; done
  if [ -f "$state/$form.pids" ]; then
    while read -r pid; do kill "$pid" 2>/dev/null || true; done < "$state/$form.pids"
    rm "$state/$form.pids"
  fi
  echo "$serial is stopped"
}

case $action in up) up ;; down) down ;; *) usage ;; esac
