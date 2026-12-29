#!/bin/bash
set -euo pipefail
here=$(dirname "$(realpath "${BASH_SOURCE[0]}")")
if [[ ${1:-} != --session ]]; then
    places=()
    for place in /* /run/*; do
        if [[ -L $place ]]; then places+=(--symlink "$(readlink "$place")" "$place")
        elif [[ ! $place =~ ^/(proc|run|run/media)$ ]]; then places+=(--dev-bind "$place" "$place"); fi
    done
    exec bwrap --die-with-parent --unshare-pid --unshare-net "${places[@]}" --proc /proc -- dbus-run-session -- bash "$here/session.sh" --session "$@"
fi
shift
run=$(mktemp -d "$1/session.XXXXXX")
export TAKE_RUN=$run HOME=$run/home XDG_RUNTIME_DIR=$run/runtime
mkdir -m 700 "$XDG_RUNTIME_DIR"
mkdir -p "$HOME" "$run/schemas" "$run/input" "$run/no-drives"
export XDG_CONFIG_HOME=$HOME/.config XDG_CACHE_HOME=$HOME/.cache XDG_DATA_HOME=$HOME/.local/share XDG_STATE_HOME=$HOME/.local/state
cp /usr/share/glib-2.0/schemas/*.xml "$run/schemas/"
cp "$here/files.gschema.override" "$run/schemas/zz-files.gschema.override"
glib-compile-schemas "$run/schemas" 2>/dev/null
export GVFS_MONITOR_DIR=$run/no-drives GSETTINGS_SCHEMA_DIR=$run/schemas GSETTINGS_BACKEND=memory GDK_BACKEND=wayland ADW_DISABLE_PORTAL=1 GTK_USE_PORTAL=0
declare -A system=([en]=en_US [ja]=ja_JP [zh]=zh_CN [zh-Hant]=zh_TW [ko]=ko_KR [es]=es_ES [pt-BR]=pt_BR [id]=id_ID [fr]=fr_FR [de]=de_DE [ru]=ru_RU [th]=th_TH [vi]=vi_VN [tr]=tr_TR [it]=it_IT)
export LANG=${system[${DEMO_LOCALE:-en}]}.UTF-8
unset LC_ALL LANGUAGE
export WAYLAND_DISPLAY=layer-bench-take LAYER_MOTION_SCALE=1.5 LAYER_NATIVE_INPUT_DIR=$run/input
unset DISPLAY XAUTHORITY WAYLAND_SOCKET
dbus-update-activation-environment --all >/dev/null
mapfile -t pin < <(python3 "$CAPY_APP/tools/performance/gpu_pin.py" bwrap-args "$CAPY_BENCH_GPU" "$run/udev")
bwrap --die-with-parent --dev-bind / / "${pin[@]}" -- mutter --headless --wayland --no-x11 --virtual-monitor=1920x1080@120 --wayland-display="$WAYLAND_DISPLAY" >"$run/mutter.log" 2>&1 & compositor=$!
pipewire >"$run/pipewire.log" 2>&1 & media=$!
for ((i = 0; i < 50; i++)); do [[ -S $XDG_RUNTIME_DIR/pipewire-0 ]] && break; sleep .1; done
wireplumber --profile=video-only >"$run/wireplumber.log" 2>&1 & policy=$!
trap 'kill "$policy" "$media" "$compositor" 2>/dev/null || true' EXIT
for ((i = 0; i < 100; i++)); do [[ -S $XDG_RUNTIME_DIR/$WAYLAND_DISPLAY ]] && break; kill -0 "$compositor" || { cat "$run/mutter.log"; exit 1; }; sleep .1; done
gdbus wait --session --timeout 10 org.gnome.Mutter.DisplayConfig
gjs "$CAPY_APP/tools/performance/display-scale.js" "$LAYER_MOTION_SCALE"
/usr/bin/python3 -B "$here/take.py" "$@"
