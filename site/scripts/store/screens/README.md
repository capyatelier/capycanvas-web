# The captioned store screenshots

Eight screenshots for tablets and the same eight for phones. Each has its own picture,
caption and layout. The owner approved this design on 17 December 2026, with captions
on both sets.

| | Caption | Scene | Picture |
|---|---|---|---|
| 1 | Digital Painting | `paint` | Green Valley in Paint with Oil Paint |
| 2 | Live Watercolor | `watercolor` | The Watercolor drawing in Zen mode, with color bubbles |
| 3 | Artist Gallery | `gallery` | The files in `library.json` and the drawings below |
| 4 | Pencil on Paper | `graphite` | The Graphite drawing |
| 5 | Zen Mode | `zen` | Misty Island |
| 6 | Live Brush Editor | `editor` | The Bristles drawing, painted with Bristle Dab |
| 7 | 57 Artistic Effects | `effects` | Shuttle Launch, half of it in Halftone |
| 8 | Photo Studio | `photo` | Driftwood Riparium with the spot healing brush and Curves |

## Make them

The screens come from the native apps in an Android emulator or an iOS simulator. A
scene reaches every state through the app's own controls, found in its accessibility
tree, and waits for the screen to settle before each shot. Never fake UI: no injected
controls and no edited pixels.

### Android

Use two emulators, both in dark system theme. The capture turns on the status bar's demo
mode, so it shows 9:41 with full signal and battery:

- tablet: 2560 × 1600 at density 320, which is 1280 × 800 dp
- phone: a Pixel 11 Pro screen, 1280 × 2856 at density 480, which is 427 × 952 dp

The phone runs the Android 15 Google APIs image (`system-images;android-35;google_apis;x86_64`),
which allows root, started with `-writable-system`. `pixel/install.sh emulator-5578`
builds an overlay with the screen of a Pixel 9 Pro, from its configuration in Android's
public source: the camera hole, the 157 px corners, the 68 dp status bar and the 70 px
that keeps the status bar's clock and icons clear of the corners. The Pixel 11 Pro has the
same panel. The script installs the overlay in the emulator's system and
restarts it, so the app keeps clear of the hole and follows the corners as it does on
the phone. The overlay targets SDK 28, because Android checks newer system overlays
against the framework's list of resources apps may change, and the screen isn't on it.
Newer images don't work yet: on Android 16 and 17 the emulator's own Vulkan driver crashes
or turns the app away, so the canvas never starts.

On both, run `adb shell settings put secure show_ime_with_hard_keyboard 0`, so the
on-screen keyboard doesn't cover dialogs. The app still asks for the keyboard when a text
field takes focus, so the color steps close it with Back before Use Color. Build the app
under its own ID, because every scene clears the app's data and empties its folder in
Documents, and install it:

```sh
cd ../capycanvas/apps/layer-android
./gradlew :gpu:assembleDebug -PcapyAbi=x86_64 -PcapyApplicationId=art.capycanvas.storecapture -PcapyAppLabel="Capy Canvas"
adb -s emulator-5582 install -r gpu/build/outputs/apk/debug/gpu-debug.apk
```

Then capture each form:

```sh
npm run capture:store:screens -- --serial emulator-5582 --form tablet
npm run capture:store:screens -- --serial emulator-5578 --form phone
```

Each scene clears the app, copies the sample files into `Documents/Artwork` with
modification times in list order, links that folder through the system folder picker,
runs its steps and takes the shot. Name scenes to redo only those:
`npm run capture:store:screens -- --serial emulator-5582 --form tablet effects`. The
screens go to `artifacts/store-screens/screens/` (`--out` chooses another folder). A
scene that fails leaves a picture of the screen and a list of its controls beside the
others.

### iOS

On an Apple Silicon Mac with Xcode, run the same command with `--platform ios`:

```sh
npm run capture:store:screens -- --platform ios --form tablet
```

`ios/capture.sh` builds origin/main for the simulator (`--app-commit` picks another
commit), creates a new simulator for the batch, links the Artwork folder and runs each
scene in a fresh app state. A batch with the `gallery` scene must link the folder, so
the picture shows the import badges; other batches import the files when the link
fails. `ios/README.md` describes it. iOS shots come out at App Store sizes: 2752 × 2064
on the iPad Pro 13-inch and 1320 × 2868 on the iPhone 18 Pro Max.

On iOS, Enter in a text field is typed as a new line, as the on-screen keyboard sends
it, and the color steps hide the keyboard before Use Color. XCUITest can't send
Escape, so a `dismiss` step closes a popup on iOS by tapping empty canvas just outside
it, as a person would; Android presses Escape.

### Linux, Mac and Windows

The desktop shots show the app's window with its own shadow on a transparent
background: 1000 × 700 on Linux, Flathub's largest size, and 1280 × 800 on the Mac and
Windows. They run the tablet scenes. Steps under `desktop` run on all three, and a
desktop taps the folder it opens. Paint, effects and photo use Fill view, so the picture
reaches every edge of the space between the panels. Each runner places the window, reads its controls from
the system's accessibility tree and drives it with the system's own mouse and keyboard
input. Linux and Windows lift the window and its shadow off a black and a white backdrop
placed just behind it; the Mac's window capture keeps the shadow.

Linux runs the app in a private headless Mutter session, so it needs no screen and
starts light whatever the desktop uses. It opens the `linux` drawings, shaped to its
window:

```sh
(cd ../capycanvas && cargo build --locked --release -p layer-linux-gpu)
node site/scripts/store/screens/native.mjs --platform linux --form tablet --binary ../capycanvas/target/release/layer-linux-gpu --app-repo ../capycanvas
```

The Mac needs a 1440 × 900 point Retina display, and the terminal that runs the batch
needs Accessibility, Screen Recording and permission to post events. Build the app
under its own ID, because every scene starts it with fresh storage:

```sh
(cd ../capycanvas && cargo build --locked --release -p layer-apple-gpu --bin layer-apple-gpu \
  && sh apps/layer-apple-gpu/bundle.sh macos "$PWD/target/release/layer-apple-gpu" "$PWD/target/store/CapyGPU.app" art.capycanvas.storecapture.mac)
node site/scripts/store/screens/native.mjs --platform mac --form tablet --binary ../capycanvas/target/store/CapyGPU.app
```

The app starts with `-AppleInterfaceStyle Light`, so it is light on a Mac in dark mode.
Clicks and keys go out only while the app's window is in front where they land. The app
takes drags posted by another program as finger touches, which don't paint, so strokes,
lasso traces and drags go out as pen-tablet input. Command-A is the menu bar's Select
All, so a text field is selected with End and Shift-Home.

Windows runs in the signed-in desktop session at 150 % display scaling, from a terminal
on that desktop rather than over ssh. It opens the `windows` drawings, shaped to its
window. The driver is compiled with the C# compiler that comes with Windows. Each scene
first picks Light under Color theme in Preferences, as a painter would, since the app
otherwise follows the Windows theme. The app's build script puts the photo reader, which
draws imported files' thumbnails, and the DXC shader compiler beside the app:

```powershell
pwsh -File ..\capycanvas\tools\windows-vm\build.ps1 -RustProfile dev-perf -OutputDirectory "$env:TEMP\capy-store"
node site/scripts/store/screens/native.mjs --platform windows --form tablet --binary "$env:TEMP\capy-store\CapyCanvas.exe"
```

### The steps

- `scenes.mjs` holds each scene as data. Coordinates are in dp of the screens in
  `screens` (1280 × 800 and 411 × 891) and are scaled to other screens. A polygon
  starts on open canvas, away from bars and screen edges: iOS draws it with a finger,
  and a finger that lands near a bar grabs the bar.
- `steps.mjs` holds the shared steps (`command`, `menu`, `dismiss`, `open`, `color`, `gallery`)
  and expands them into primitives both platforms run. Steps under `ios` or `android` run
  on that platform only, where the screens differ too much for one step to fit both.
- `android.mjs` runs the primitives over adb.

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
it to `drawings/`, once for each device: `tablet` (Android tablets and the Mac), `ipad`,
`pixel`, `iphone`, `linux` and `windows`. Each drawing has the shape of its device's screen
or window, so a fitted drawing fills it, and each graphite covers it at actual pixels. It needs Chrome with hardware WebGPU and, on Linux, Mutter and
`dbus-run-session`:

```sh
(cd ../capycanvas && bash apps/layer-web-gpu/build.sh /tmp/store-web dev-perf)
CAPTURE_WEB_APP=/tmp/store-web npm run paint:store:screens -- tablet/Graphite ipad/Graphite pixel/Graphite iphone/Graphite linux/Graphite windows/Graphite
```

Wet edges and grain differ a little each time, so keep the approved pictures unless the
design changes.

## Compose

```sh
npm run compose:store:screens
```

`layouts.html` has the captions, colors, and the place and tilt of each device. Tablet
pictures are 2560 × 1440 and phone pictures 1080 × 1920, for Google Play. With
`STORE_PLATFORM=ios` it composes the App Store pictures from the iOS screens instead:
2752 × 2064 for the iPad and 1320 × 2868 for the iPhone. Those pages are taller, so
`appStore` in `layouts.html` moves the iPhones that would otherwise end just short of an
edge or leave an empty band, at the same size as on Google Play. Each device is drawn on its own layer
(`will-change: transform`), because a large shadow on the page otherwise breaks into
visible tiles. The finished pictures go to `artifacts/store-screens/store/`.
`SCREENS_OUTPUT` and `STORE_OUTPUT` choose other folders.

`STORE_PLATFORM=mac`, `windows` or `linux` composes the desktop shots on the tablet
layouts, with the window and its own shadow in place of the tablet. The page finds the
window's edges from its opaque pixels. Zen and Photo Studio show a bare tablet screen, so
`desktop` in `layouts.html` places the window for them. A window given both `top` and
`bottom` is scaled to fit between them as well as across, which keeps all of Photo
Studio's window on the page, down to the tank at the foot of the photo. The Mac pictures
are 2560 × 1600, the Microsoft Store's 1920 × 1080 and Flathub's 1920 × 1200. Microsoft
and Flathub ask for screenshots without added text, and the plain window shots in the
screens folder meet that.

A phone frame has its phone's screen corners and camera cutout: the Pixel's centred hole
on Google Play and the iPhone's island on the App Store. A screenshot never shows the
cutout, because it's part of the hardware, so the frame draws it. The Pixel's corners and
hole come from its configuration, as in the emulator. The iPhone's corners come from the
simulator, and the island is 125 × 37 pt, centred on the status bar clock. Zen, the
phone brush editor and Photo Studio have no frame. The camera is drawn on them too, and
it is cropped with the screen, so Photo Studio, cropped below the status bar, doesn't show
it.

## Before the final set

- **Pencil on Paper:** the owner may replace the Graphite drawing with one of their
  own.
- **Languages:** the captions are new. Translate them into the other 14 languages and
  check that each stays on one line.
- **Credit:** Green Valley, Misty Island and Shuttle Launch are by the Fedora Design
  Team under CC BY-SA 4.0. Add the credit to the store description.
  [`THIRD_PARTY_NOTICES.md`](../../../../THIRD_PARTY_NOTICES.md) covers every picture.
