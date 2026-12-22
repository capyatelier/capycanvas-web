#!/bin/sh
set -eu
serial=$1
sdk=${ANDROID_HOME:-$HOME/Android/Sdk}
tools=$(ls -d "$sdk"/build-tools/* | sort -V | tail -1)
platform=$(ls -d "$sdk"/platforms/android-* | sort -V | tail -1)
here=$(cd "$(dirname "$0")" && pwd)
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
"$tools/aapt2" compile --dir "$here/res" -o "$work/res.zip"
"$tools/aapt2" link -o "$work/unsigned.apk" --manifest "$here/AndroidManifest.xml" -I "$platform/android.jar" \
  --min-sdk-version 28 --target-sdk-version 28 "$work/res.zip"
"$tools/zipalign" -f 4 "$work/unsigned.apk" "$work/aligned.apk"
keytool -genkeypair -keystore "$work/key.jks" -storepass overlay -alias overlay -keyalg RSA -validity 1 -dname CN=overlay >/dev/null 2>&1
"$tools/apksigner" sign --ks "$work/key.jks" --ks-pass pass:overlay --out "$work/pixel.apk" "$work/aligned.apk" 2>/dev/null

adb() { "$sdk/platform-tools/adb" -s "$serial" "$@"; }
booted() { adb wait-for-device; until [ "$(adb shell getprop sys.boot_completed | tr -d '\r')" = 1 ]; do sleep 2; done; }
writable() { adb root >/dev/null; adb wait-for-device; adb remount 2>&1; }
if writable | grep -q reboot; then adb reboot; booted; writable >/dev/null; fi
adb push "$work/pixel.apk" /product/overlay/StorePixelScreen.apk >/dev/null 2>&1
adb shell chmod 644 /product/overlay/StorePixelScreen.apk
adb reboot
booted
adb shell cmd overlay list android | grep -F art.capycanvas.store.pixel
