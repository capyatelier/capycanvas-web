# The captioned store screenshots

Eight screenshots for tablets and the same eight for phones. Each has its own picture,
caption and layout. The owner approved this design on 17 December 2026, with captions
on both sets.

| | Caption | Scene | Picture |
|---|---|---|---|
| 1 | Digital Painting | `paint` | Green Valley in Paint with Loaded Oil |
| 2 | Live Watercolor | `watercolor` | `painting/watercolor-*.webp` in Zen mode |
| 3 | Artist Gallery | `gallery` | The files in `library.json` |
| 4 | Graphite Simulation | `graphite` | The owner's drawing, `painting/graphite.capy` |
| 5 | Zen Mode | `zen` | Misty Island |
| 6 | Live Brush Editor | `editor` | `painting/bristles.json`, painted with Bristle Paintbrush |
| 7 | 57 Live GPU Effects | `effects` | Shuttle Launch, half of it in Halftone |
| 8 | Photo Studio | `photo` | Driftwood Riparium with Curves |

## Make them

You need Chrome with hardware WebGPU and, on Linux, Mutter and `dbus-run-session`.
Build the web app from the release commit, then capture and compose:

```sh
git -C ../capycanvas worktree add --detach /tmp/store-app RELEASE_COMMIT
(cd /tmp/store-app && bash apps/layer-web-gpu/build.sh /tmp/store-web dev-perf)
CAPTURE_WEB_APP=/tmp/store-web npm run capture:store:screens
npm run compose:store:screens
```

The screens go to `artifacts/store-screens/screens/` and the finished pictures to
`artifacts/store-screens/store/`. `SCREENS_OUTPUT` and `STORE_OUTPUT` choose other
folders. To redo only some, name them:
`npm run capture:store:screens -- tablet-effects phone-effects`. A screen that fails
leaves a picture of the window and a list of its controls beside the others.

- `scenes.mjs` has the steps for each screen, and the window sizes: 16:10 for tablets
  and 19.5:9 for phones. Keep those shapes, because others make the devices look wrong.
  Width and height times the scale must come to whole pixels: at 412 × 893 and 2.625,
  the app sometimes stayed on its launch screen.
- `layouts.html` has the captions, colors, and the place and tilt of each device.
  Tablet pictures are 2560 × 1440 and phone pictures 1080 × 1920, for Google Play.
- `editor.mjs` opens the app with the sample files in its gallery and works it through
  its own controls, with mouse, touch and pen input. Run one capture at a time on a
  display: Chrome stops drawing a window that another one covers.

## The paintings

`painting/watercolor.py` paints the two watercolors with the app's paint engine from
the pen input in `painting/strokes.json`, then lifts the paint off the paper. The
capture drops that paint into a Cold press drawing. Painted live in the browser, the
paper soaks up the water between brush changes and the swirls come out weaker. Wet
edges differ a little each time, so keep the approved files unless the design changes.

```sh
(cd ../capycanvas && cargo build --locked --release -p layer-bench --bin gpu-bench)
python3 site/scripts/store/screens/painting/watercolor.py ../capycanvas/target/release/gpu-bench /tmp/watercolor
```

## Before the final set

- **Graphite Simulation:** save the owner's drawing as `painting/graphite.capy`. Both
  captures skip this scene until it's there. Then set the zoom in the two `graphite`
  scenes so the paper grain shows.
- **57 Live GPU Effects and Photo Studio:** capture them again after the new effects
  and curves design lands. Their steps will need changes.
- **Native apps:** these captures come from the web app, so the gallery says "In this
  browser". The published set has to come from the Android and iPad apps.
- **Names:** imported pictures open as "Untitled". Save them under their own names
  first.
- **App Store:** add layouts at 1320 × 2868 for iPhone and 2752 × 2064 for iPad.
- **Languages:** the captions are new. Translate them into the other 14 languages and
  check that each stays on one line.
- **Credit:** Green Valley, Misty Island and Shuttle Launch are by the Fedora Design
  Team under CC BY-SA 4.0. Add the credit to the store description.
  [`THIRD_PARTY_NOTICES.md`](../../../../THIRD_PARTY_NOTICES.md) covers every picture.
