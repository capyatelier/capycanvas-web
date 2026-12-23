# The captioned store screenshots

Eight screenshots for each store, each with its own picture, caption and layout. The
owner approved the design on 17 December 2026 and the current layouts on 22 December.

| | Caption | Scene | Picture |
|---|---|---|---|
| 1 | Digital Paint | `paint` | Green Valley in Paint with Oil Paint |
| 2 | Live Watercolor | `watercolor` | The Watercolor drawing in Zen mode, with color bubbles |
| 3 | Artist Gallery | `gallery` | The files in `library.json` and the drawings below |
| 4 | Pencil on Paper | `graphite` | The Graphite drawing |
| 5 | Zen Mode | `zen` | Misty Island |
| 6 | Live Brush Editor | `editor` | The Bristles drawing, painted with Bristle Dab |
| 7 | 57 Special Effects | `effects` | Shuttle Launch, half of it in Halftone |
| 8 | Photo Studio | `photo` | Driftwood Riparium with the spot healing brush and Curves |

| Store | Platform | Devices | Picture size |
|---|---|---|---|
| Google Play | `android` | `tablet`, `pixel` | 2560 × 1440, 1080 × 1920 |
| App Store | `ios` | `ipad`, `iphone` | 2752 × 2064, 1320 × 2868 |
| Mac App Store | `mac` | `mac` | 2560 × 1600 |
| Microsoft Store | `windows` | `windows` | 1920 × 1080 |
| Our own Flatpak repository | `linux` | `linux` | 1920 × 1200 |

Every store gets the captioned pictures, never plain window shots.

Never fake UI: no injected controls, CSS overrides or replaced pixels. Reach every state
through the app, and wait on the app's state or events, never on fixed delays.

## A round, start to finish

1. **Pick the app commit.** `app.json` names the app commit every platform captures.
   Small pixel changes keep landing on the app's main, so one round uses one commit.
   To move it, write the new full commit there, rebuild `languages.json` (see
   Languages) and rebuild every platform.
2. **Build and capture each platform** as below, each into its own screens folder,
   with `--languages all` for every app language.
   Run one Android emulator at a time on a workstation, and stop it when its batch
   ends: several at once ran the GPU out of memory and crashed the machine.
3. **Compose each platform and language** (see Compose). Each run writes the pictures
   and `<platform>.json`, which lists every picture with its language, caption, size,
   hash and app commit.
4. **Look at every picture at full size**, against the last approved round: the same
   framing and zoom, the painting filling the space it should, no grey bands at an
   edge, no selection outline left on the canvas, no open menus but the ones a scene
   opens, each caption on one line, 9:41 and a full battery in every system status
   bar. The app's own clock on tablets shows the real time, which the owner keeps.
   Show the owner only pictures you have checked yourself.
5. **Hand the pictures to the stores** with the tools in
   [store release content](../../../../store/README.md). They read `<platform>.json`.

## Make them

Build each app from a worktree of the app repository at the commit in `app.json`; the
commands below call it `../capycanvas`:

```sh
git -C ../capycanvas worktree add --detach ../capycanvas-store "$(node -p "require('./site/scripts/store/screens/app.json').commit")"
```

A scene reaches every state through the app's own controls, found in its accessibility
tree, and waits for the screen to settle before each shot. Name scenes after the
command to redo only those. A scene that fails leaves a picture of the screen and a list
of its controls beside the others.

### Android

Two emulators, in dark system theme, with the status bar's demo mode showing 9:41,
full signal and full battery:

- tablet: 2560 × 1600 at density 320, which is 1280 × 800 dp, on port 5582
- phone: a Pixel 11 Pro screen, 1280 × 2856 at density 480, which is 427 × 952 dp, on
  port 5578

Install both Android 35 images once:

```sh
sdkmanager 'system-images;android-35;google_apis_playstore_tablet;x86_64' 'system-images;android-35;google_apis;x86_64'
```

`android/emulator.sh up tablet` creates the emulator on first use, starts it on a
private headless display, waits for it to boot, turns the system theme dark, keeps the
on-screen keyboard from covering dialogs and dismisses the full-screen hint.
`android/emulator.sh down tablet` stops it and its display. `ANDROID_SDK_ROOT` picks the
SDK and `STORE_ANDROID_HOME` where the emulators live, by default
`~/.cache/capy-store-android`.

The phone runs the plain Google APIs image, which allows root, with a writable system.
On its first start `emulator.sh` runs `android/pixel/install.sh`, which builds an
overlay with the screen of a Pixel 9 Pro, from its configuration in Android's public
source: the camera hole, the 157 px corners, the 68 dp status bar and the 70 px that
keeps the status bar's clock and icons clear of the corners. The Pixel 11 Pro has the
same panel. The overlay goes into the emulator's system, so the app keeps clear of the
hole and follows the corners as it does on the phone. It targets SDK 28, because Android
checks newer system overlays against the framework's list of resources apps may change,
and the screen isn't on it. Newer images don't work yet: on Android 16 and 17 the
emulator's own Vulkan driver crashes or turns the app away, so the canvas never starts.

Build the app under its own ID, because every scene clears the app's data and empties
its folder in Documents. Install it and capture:

```sh
(cd ../capycanvas/apps/layer-android && ./gradlew :gpu:assembleDebug -PcapyAbi=x86_64 \
  -PcapyApplicationId=art.capycanvas.storecapture -PcapyAppLabel="Capy Canvas")
site/scripts/store/screens/android/emulator.sh up tablet
adb -s emulator-5582 install -r ../capycanvas/apps/layer-android/gpu/build/outputs/apk/debug/gpu-debug.apk
npm run capture:store:screens -- --serial emulator-5582 --form tablet --out artifacts/store-screens/android
site/scripts/store/screens/android/emulator.sh down tablet
```

The phone is the same with `phone`, `emulator-5578` and `--form phone`, into the same
folder. Each scene clears the app, copies the sample files into `Documents/Artwork`
with modification times in list order, links that folder through the system folder
picker, runs its steps and takes the shot. The harness refuses the real app IDs.

### iOS

On an Apple Silicon Mac with Xcode, from a copy of this repository:

```sh
npm run capture:store:screens -- --platform ios --form tablet --out artifacts/store-screens/ios
npm run capture:store:screens -- --platform ios --form phone --out artifacts/store-screens/ios
```

`ios/capture.sh` builds the commit in `app.json` for the simulator (`--app-commit` picks
another), creates a new simulator for the batch, links the Artwork folder and runs each
scene in a fresh app state. A batch with the `gallery` scene must link the folder, so
the picture shows the import badges; other batches import the files when the link
fails. Shots come out at App Store sizes: 2752 × 2064 on the iPad Pro 13-inch and
1320 × 2868 on the iPhone 18 Pro Max. [`ios/README.md`](ios/README.md) describes the
runner.

On iOS, Enter in a text field is typed as a new line, as the on-screen keyboard sends
it, and the color steps hide the keyboard before Use Color. XCUITest can't send
Escape, so a `dismiss` step closes a popup on iOS by tapping empty canvas just outside
it, as a person would; Android presses Escape. XCUITest waits up to 60 seconds for the
app to go idle before each action, and a selection's moving outline keeps the app busy,
so a scene that leaves one showing takes a minute a step.

### Linux, Mac and Windows

The desktop shots show the app's window with its own shadow on a transparent
background, 1280 × 800 on all three. They run the
tablet scenes. Steps under `desktop` run on all three, and a desktop taps the folder it
opens. Paint, effects and photo use Fill view, so the picture reaches every edge of the
space between the panels. Each runner places the window, reads its controls from the
system's accessibility tree and drives it with the system's own mouse and keyboard
input. Linux and Windows lift the window and its shadow off a black and a white backdrop
placed just behind it; the Mac's window capture keeps the shadow.

The Mac and Windows runs need the signed-in desktop session of that computer. Copy this
repository there, with its drawings, and run from a terminal open on that desktop, not
over ssh.

Linux runs the app in a private headless Mutter session, so it needs no screen and
starts light whatever the desktop uses, on a 2880 × 1800 monitor at 2× with the window
in the middle. It opens the `tablet` drawings, like the Mac. The runner never clicks a
tooltip, so a drag starts on the control the pointer rests on. The photo reader, which
draws imported files' thumbnails, is built beside the app; without it the gallery shows
placeholders for `.procreate` and `.clip` files:

```sh
(cd ../capycanvas && cargo build --locked --release -p layer-linux-gpu && cargo build --locked --release -p layer-linux-common --bin capy-photo-reader)
node site/scripts/store/screens/native.mjs --platform linux --form tablet --binary ../capycanvas/target/release/layer-linux-gpu \
  --app-repo ../capycanvas --out artifacts/store-screens/linux
```

The Mac needs a 1440 × 900 point Retina display, and the terminal that runs the batch
needs Accessibility, Screen Recording and permission to post events. Build the app
under its own ID, because every scene starts it with fresh storage:

```sh
(cd ../capycanvas && cargo build --locked --release -p layer-apple-gpu --bin layer-apple-gpu \
  && sh apps/layer-apple-gpu/bundle.sh macos "$PWD/target/release/layer-apple-gpu" "$PWD/target/store/CapyGPU.app" art.capycanvas.storecapture.mac)
node site/scripts/store/screens/native.mjs --platform mac --form tablet --binary ../capycanvas/target/store/CapyGPU.app --out artifacts/store-screens/mac
```

The app starts with `-AppleInterfaceStyle Light`, so it is light on a Mac in dark mode.
Clicks and keys go out only while the app's window is in front where they land. The app
takes drags posted by another program as finger touches, which don't paint, so strokes,
lasso traces and drags go out as pen-tablet input. Before app commit 0b1071f33a,
Command-A selected the canvas even in a text field, so fields on the Mac are selected
with End and Shift-Home; once `app.json` is past it, `selectField` in `steps.mjs` can use
Command-A there too.

Windows runs at 150 % display scaling. It opens the `windows` drawings, shaped to its
window. Its runner skips tooltips too: a tooltip is bigger than its button, so a drag
from the largest match would start on the canvas. The driver is compiled with the C#
compiler that comes with Windows. Each scene first picks Light under Color theme in
Preferences, as a painter would, since the app otherwise follows the Windows theme.
The app's build script puts the photo reader, which draws imported files' thumbnails,
and the DXC shader compiler beside the app; without them imported files have no
thumbnails, the histogram fails and brush previews are blank:

```powershell
pwsh -File ..\capycanvas\tools\windows-vm\build.ps1 -RustProfile dev-perf -OutputDirectory "$env:TEMP\capy-store"
node site/scripts/store/screens/native.mjs --platform windows --form tablet --binary "$env:TEMP\capy-store\CapyCanvas.exe" --out artifacts\store-screens\windows
```

### Languages

`--languages all`, or a list such as `--languages ja,de`, shoots each scene in the
app's other languages without replaying it. The runners start the app with
`CAPY_CAPTURE_LANGUAGE_KEY=1`, which Android takes as the `capy_capture_language_key`
launch extra. With it, Ctrl+Alt+Shift+L, or Command-Option-Shift-L on Apple, shows the
next language at once. Once a scene is posed in English, its steps press that key once
for each language in the app's order. After each press they wait for that language's
name for the drawing workspace, the main menu, New drawing or the gallery, then for a
still screen, and take the shot. The last press brings back English for the scene's
own shot. English shots go in the screens folder, and each other language's in a
folder named for its tag, such as `ja/`. The key needs app commit 689ba941ad or later,
and phones need a6ab1510ce or later: before it the app's glyph atlas filled up during
the cycle on a phone's dense screen, and the last languages lost letters.

`languages.json` holds the app's language order and those names in each language. After
moving `app.json`, rebuild it from the app checkout:

```sh
node site/scripts/store/screens/languages.mjs --app-repo ../capycanvas
```

### The steps

- `scenes.mjs` holds each scene as data. Coordinates are in dp of the screens in
  `screens` (1280 × 800 and 411 × 891) and are scaled to other screens. A polygon
  starts on open canvas, away from bars and screen edges: iOS draws it with a finger,
  and a finger that lands near a bar grabs the bar.
- `steps.mjs` holds the shared steps (`command`, `menu`, `dismiss`, `open`, `color`,
  `gallery`) and expands them into primitives every platform runs. Steps under `ios`,
  `android`, `touch` or `desktop` run only there, where the screens differ too much for
  one step to fit all.
- `android/`, `ios/`, `linux/`, `mac/` and `windows/` run the primitives on each
  platform. `native.mjs` picks the scenes and the sample files and hands them to one.

Things the steps rely on:

- Every label must match the app's exactly, case included: iOS matches it as written.
- A bubble drag picks the largest match, because the toolbar has a Brush color button
  of its own.
- On iOS the Hex field needs a still screen after its tap, or Command-A arrives before
  it has focus and the color silently stays the same.
- On Android the app asks for the on-screen keyboard even with a hardware keyboard, so
  the color steps close it with Back before Use Color.
- The Android status bar's demo mode is set twice: the first time after a boot it shows
  two Wi-Fi icons.
- The phone has no Show Histogram, so the phone photo scene opens the Histogram command.
  Its Curves drags press and hold first, since a quick swipe moves the sheet instead.

## The paintings

`drawings/` holds the drawings the scenes open. Green Valley, Misty Island, Shuttle
Launch and Driftwood Riparium are the library pictures saved as `.capy`, so they open
under their own names. Driftwood Riparium is saved from the full-size photograph at
2048 × 1365, so it stays sharp when the phone zooms in to fill its tall screen. The
others are painted:

- `painting/watercolor.py` paints the watercolors from the pen input in
  `painting/strokes.json`.
- `painting/graphite.py` draws the graphite water drops stroke by stroke, the way a
  right-handed artist moves a stylus, with pressure, tilt and timing a hand can make.
- `painting/bristles.py` paints the Bristle Dab sweeps the same way.

Each one is rendered by the app's paint engine and lifted off the paper into a picture:

```sh
(cd ../capycanvas && cargo build --locked --release -p layer-bench --bin gpu-bench)
python3 site/scripts/store/screens/painting/watercolor.py ../capycanvas/target/release/gpu-bench site/scripts/store/screens/painting
python3 site/scripts/store/screens/painting/lift.py ../capycanvas/target/release/gpu-bench site/scripts/store/screens/painting/graphite.py site/scripts/store/screens/painting
python3 site/scripts/store/screens/painting/lift.py ../capycanvas/target/release/gpu-bench site/scripts/store/screens/painting/bristles.py site/scripts/store/screens/painting
```

`paint.mjs` drops each picture into a new drawing on its paper in the web app and saves
it to `drawings/`, once for each device: `tablet` (Android tablets, the Mac and Linux),
`ipad`, `pixel`, `iphone` and `windows`. Each drawing has the shape of its device's
screen or window, so a fitted drawing fills it. The watercolor is painted in the
tablet, iPad, Pixel and iPhone shapes, spreading the same strokes down the taller
screens, and each graphite covers its drawing at actual pixels. It needs Chrome with hardware WebGPU
and, on Linux, Mutter and `dbus-run-session`:

```sh
(cd ../capycanvas && bash apps/layer-web-gpu/build.sh /tmp/store-web dev-perf)
CAPTURE_WEB_APP=/tmp/store-web npm run paint:store:screens -- tablet/Graphite ipad/Graphite pixel/Graphite iphone/Graphite windows/Graphite
```

Wet edges and grain differ a little each time, so keep the approved pictures unless the
design changes, and repaint only the devices that change with `--device`, such as
`--device ipad --device iphone`.

## Compose

```sh
STORE_PLATFORM=android SCREENS_OUTPUT=artifacts/store-screens/android STORE_OUTPUT=artifacts/store-pictures/android npm run compose:store:screens
```

Compose each language into the same `STORE_OUTPUT`, with `STORE_LANGUAGE` set to the app
language and `SCREENS_OUTPUT` to its folder:

```sh
for language in ja zh-Hans zh-Hant ko es pt-BR id fr de ru th vi tr it; do
  STORE_PLATFORM=android STORE_LANGUAGE=$language SCREENS_OUTPUT=artifacts/store-screens/android/$language \
    STORE_OUTPUT=artifacts/store-pictures/android npm run compose:store:screens
done
```

`STORE_PLATFORM` is `android`, `ios`, `mac`, `windows` or `linux`. Each language's
captions come from `store/description.json`. Pictures go in a folder per language, and
`<platform>.json` keeps the other languages' entries when one is composed again; it
refuses pictures from another app commit or layout. `layouts.html` has the English
captions, colors, and the place and tilt of each device. The App Store pages are taller,
so `appStore` in `layouts.html` moves the iPhones that would otherwise end just short of
an edge or leave an empty band, at the same size as on Google Play. Each device is drawn
on its own layer (`will-change: transform`), because a large shadow on the page
otherwise breaks into visible tiles. The pictures and `<platform>.json` go to
`STORE_OUTPUT`, by default `artifacts/store-screens/store/`.

The desktops use the tablet layouts, with the window and its own shadow in place of the
tablet. The page finds the window's edges from its opaque pixels. Zen and Photo Studio
show a bare tablet screen, so `desktop` in `layouts.html` places the window for them. A
window given both `top` and `bottom` is scaled to fit between them as well as across,
which keeps all of Photo Studio's window on the page, down to the tank at the foot of
the photo.

A phone frame has its phone's screen corners and camera cutout: the Pixel's centred hole
on Google Play and the iPhone's island on the App Store. A screenshot never shows the
cutout, because it's part of the hardware, so the frame draws it. The Pixel's corners and
hole come from its configuration, as in the emulator. The iPhone's corners come from the
simulator, and the island is 125 × 37 pt, centred on the status bar clock. Zen, the
phone brush editor and Photo Studio have no frame. The camera is drawn on them too, and
it is cropped with the screen, so Photo Studio, cropped below the status bar, doesn't show
it.

## Before the final set

- **Credit:** the pictures show artwork by the Fedora Design Team, David Revoy and
  others. The Credits page lists every one (`site/src/data/credits.mjs`), and each
  store description ends with a credit line pointing to it. A new picture by someone
  else goes on that page, with a 480-pixel-wide WebP of the original in
  `site/public/assets/credits/`, before it goes in a screenshot.
