#!/bin/bash
set -euo pipefail
if [[ ${1:-} != --session ]]; then
    exec dbus-run-session -- bash "$(realpath "${BASH_SOURCE[0]}")" --session "$@"
fi
shift
here=$(dirname "$(realpath "${BASH_SOURCE[0]}")")
: "${APP_REPO:?Set APP_REPO to the app checkout}"
: "${STORE_JOB:?Set STORE_JOB to the job file}"
run=$(mktemp -d "${TMPDIR:-/tmp}/store-linux.XXXXXX")
export XDG_RUNTIME_DIR=$run/runtime
mkdir -m 700 "$XDG_RUNTIME_DIR"
schemas=$run/schemas
mkdir "$schemas"
cp /usr/share/glib-2.0/schemas/*.xml "$schemas/"
cat >"$schemas/zz-store.gschema.override" <<'EOF'
[org.gnome.mutter]
auto-maximize=false
center-new-windows=true

[org.gnome.desktop.wm.keybindings]
activate-window-menu=[]

[org.gnome.desktop.interface]
toolkit-accessibility=true
color-scheme='default'
EOF
glib-compile-schemas "$schemas" 2>/dev/null
export GSETTINGS_SCHEMA_DIR=$schemas GSETTINGS_BACKEND=memory
export WAYLAND_DISPLAY=layer-bench-store
dbus-update-activation-environment XDG_RUNTIME_DIR GSETTINGS_SCHEMA_DIR GSETTINGS_BACKEND WAYLAND_DISPLAY
export LAYER_NATIVE_INPUT_DIR=$run/input LAYER_NATIVE_CAPTURE_DIR=$run/captures
export LAYER_MOTION_SCALE=${STORE_SCALE:-2} LAYER_NATIVE_EVENT_MS=${STORE_EVENT_MS:-8}
export LAYER_NATIVE_TEST_TIMEOUT_MS=${STORE_TIMEOUT_MS:-3600000}
export STORE_RUN=$run STORE_NODE=${STORE_NODE:-$(command -v node)}
mkdir "$LAYER_NATIVE_INPUT_DIR" "$LAYER_NATIVE_CAPTURE_DIR"
unset DISPLAY
mutter --headless --wayland --no-x11 --virtual-monitor="${STORE_MONITOR:-2400x1800}@60" \
    --wayland-display="$WAYLAND_DISPLAY" >"$run/mutter.log" 2>&1 &
compositor=$!
pipewire >"$run/pipewire.log" 2>&1 &
media=$!
wireplumber --profile=video-only >"$run/wireplumber.log" 2>&1 &
policy=$!
/usr/libexec/at-spi-bus-launcher --launch-immediately >"$run/atspi.log" 2>&1 &
a11y=$!
registry=
trap 'kill $registry "$a11y" "$policy" "$media" "$compositor" 2>/dev/null || true' EXIT
for ((attempt = 0; attempt < 100; attempt++)); do
    [[ -S $XDG_RUNTIME_DIR/$WAYLAND_DISPLAY ]] && break
    kill -0 "$compositor" 2>/dev/null || { cat "$run/mutter.log"; exit 1; }
    sleep .1
done
[[ -S $XDG_RUNTIME_DIR/$WAYLAND_DISPLAY ]]
gdbus wait --session --timeout 10 org.gnome.Mutter.DisplayConfig
gdbus wait --session --timeout 10 org.a11y.Bus
for property in IsEnabled ScreenReaderEnabled; do
    gdbus call --session --dest org.a11y.Bus --object-path /org/a11y/bus \
        --method org.freedesktop.DBus.Properties.Set org.a11y.Status "$property" '<true>' >/dev/null
done
AT_SPI_BUS_ADDRESS=$(gdbus call --session --dest org.a11y.Bus --object-path /org/a11y/bus --method org.a11y.Bus.GetAddress | sed -E "s/^\('(.*)',\)$/\1/")
export AT_SPI_BUS_ADDRESS
/usr/libexec/at-spi2-registryd >"$run/registry.log" 2>&1 &
registry=$!
gdbus wait --address "$AT_SPI_BUS_ADDRESS" --timeout 10 org.a11y.atspi.Registry
cd "$APP_REPO"
gjs tools/performance/display-scale.js "$LAYER_MOTION_SCALE"
echo "Store session: $run"
LAYER_NATIVE_TEST_EXECUTABLE=$here/driver.sh gjs apps/layer-linux-gpu/bench/native-input.js --native-test=store_capture
