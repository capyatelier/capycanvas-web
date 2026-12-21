# The captioned store screenshots

Eight screenshots for tablets and the same eight for phones. Each has its own picture,
caption and layout. The owner approved this design on 17 December 2026, with captions
on both sets.

| | Caption | Scene | Picture |
|---|---|---|---|
| 1 | Digital Painting | `paint` | Green Valley in Paint with Oil Paint |
| 2 | Live Watercolor | `watercolor` | The Watercolor drawing in Zen mode, with color bubbles |
| 3 | Artist Gallery | `gallery` | The files in `library.json` and the drawings below |
| 4 | Graphite Simulation | `graphite` | The Graphite drawing |
| 5 | Zen Mode | `zen` | Misty Island |
| 6 | Live Brush Editor | `editor` | The Bristles drawing, painted with Bristle Dab |
| 7 | 57 Live GPU Effects | `effects` | Shuttle Launch, half of it in Halftone |
| 8 | Photo Studio | `photo` | Driftwood Riparium with Curves |

## Make them

The screens come from the native apps in an Android emulator or an iOS simulator. A
scene reaches every state through the app's own controls, found in its accessibility
tree, and waits for the screen to settle before each shot. Never fake UI: no injected
controls and no edited pixels.

### Android

Use two emulators, both in dark system theme with the demo-mode status bar:

- tablet: 2560 × 1600 at density 320, which is 1280 × 800 dp
- phone: 1080 × 2340 at density 420, which is 411 × 891 dp

On both, run `adb shell settings put secure show_ime_with_hard_keyboard 0`, so the
on-screen keyboard doesn't cover dialogs. Build the app under its own ID, because every
scene clears the app's data, and install it:

```sh
cd ../capycanvas/apps/layer-android
./gradlew :gpu:assembleDebug -PcapyAbi=x86_64 -PcapyApplicationId=art.capycanvas.storecapture -PcapyAppLabel="Capy Canvas"
adb -s emulator-5582 install -r gpu/build/outputs/apk/debug/gpu-debug.apk
```

Then capture each form:

```sh
npm run capture:store:screens -- --serial emulator-5582 --form tablet
npm run capture:store:screens -- --serial emulator-5580 --form phone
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
on the iPad Pro 13-inch and 1320 × 2868 on the iPhone 17 Pro Max.

On iOS, Enter in a text field is typed as a new line, as the on-screen keyboard sends
it, and the color steps hide the keyboard before Use Color. XCUITest can't send
Escape, so a `dismiss` step closes a popup on iOS by tapping empty canvas just outside
it, as a person would; Android presses Escape.

### The steps

- `scenes.mjs` holds each scene as data. Coordinates are in dp of the screens in
  `screens` (1280 × 800 and 411 × 891) and are scaled to other screens. A polygon
  starts on open canvas, away from bars and screen edges: iOS draws it with a finger,
  and a finger that lands near a bar grabs the bar.
- `steps.mjs` holds the shared steps (`command`, `menu`, `dismiss`, `open`, `color`, `gallery`)
  and expands them into primitives both platforms run.
- `android.mjs` runs the primitives over adb.

## The paintings

`drawings/` holds the drawings the scenes open. Green Valley, Misty Island, Shuttle
Launch and Driftwood Riparium are the library pictures saved as `.capy`, so they open
under their own names. The others are painted:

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
it to `drawings/`. It needs Chrome with hardware WebGPU and, on Linux, Mutter and
`dbus-run-session`:

```sh
(cd ../capycanvas && bash apps/layer-web-gpu/build.sh /tmp/store-web dev-perf)
CAPTURE_WEB_APP=/tmp/store-web npm run paint:store:screens -- tablet/Graphite phone/Graphite
```

Wet edges and grain differ a little each time, so keep the approved pictures unless the
design changes.

## Compose

```sh
npm run compose:store:screens
```

`layouts.html` has the captions, colors, and the place and tilt of each device. Tablet
pictures are 2560 × 1440 and phone pictures 1080 × 1920, for Google Play. The finished
pictures go to `artifacts/store-screens/store/`. `SCREENS_OUTPUT` and `STORE_OUTPUT`
choose other folders.

## Before the final set

- **Graphite Simulation:** the owner may replace the Graphite drawing with one of their
  own.
- **App Store:** add layouts at 1320 × 2868 for iPhone and 2752 × 2064 for iPad.
- **Languages:** the captions are new. Translate them into the other 14 languages and
  check that each stays on one line.
- **Credit:** Green Valley, Misty Island and Shuttle Launch are by the Fedora Design
  Team under CC BY-SA 4.0. Add the credit to the store description.
  [`THIRD_PARTY_NOTICES.md`](../../../../THIRD_PARTY_NOTICES.md) covers every picture.
