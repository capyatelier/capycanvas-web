# Reproduce the editor screenshots

Run from the website repository root. Documentation and homepage screenshots are
Capy Canvas renders from the web editor, captured in a 1920 × 1080 window at twice
the pixel density, in both light and dark appearances and in every site language,
with the editor showing that language. Most images are cropped to the panel, bar,
menu or dialog a section describes; the workspace overviews show the whole window.

## Prepare and capture

Requirements: Node 24, the product's Rust/Wasm build dependencies, Chrome with
hardware WebGPU, and (on Linux) Mutter and `dbus-run-session`. Install website
dependencies with `npm ci`.

```sh
# Build the app revision in an isolated copy of the app repository.
APP_REPO=../capycanvas APP_REVISION=origin/main npm run capture:prepare
npm run capture
npm run check
```

`capture:prepare` archives the selected tracked revision into ignored
`artifacts/capture-app/<revision>/`, builds there, and records the prepared package
in `artifacts/capture-app.json`. It never changes the product checkout.
`CAPTURE_APP_DIR` and `CAPTURE_TARGET_DIR` select other staging and Cargo-cache
directories.

On Linux, `capture` launches **headed Chrome** on private headless Wayland
displays, which keeps the WebGPU surface on NVIDIA. It opens no window on the
desktop. Each chapter runs in its own fresh browser on its own display;
`CAPTURE_JOBS` (default 6) sets how many run together. Lower concurrency keeps
private displays and browsers within the host's file-watcher limits. `CHROME` selects
another executable; `CAPTURE_BROWSER_MODE=native` uses Chrome's own headless mode
where it renders WebGPU correctly.

## Recipes

`docs/index.mjs` lists one recipe per chapter. The illustration chapter draws
the tutorial study with real pen input and saves the downloadable examples;
other chapters get them with `example(name)`, which waits for that chapter.
The `toolExamples` chapter draws colored bands and applies Bristle Blender,
Dither Blender, Marbling, Liquify Edge, and Liquify Reconstruct. These images
show the original paint at the left and the result at the right.
`showcase.mjs` takes the picture that link previews show, from the Paint scene in
`showcase-scenes.mjs`. The [software center screenshots](../store/README.md) share
those scenes.

- `editor.mjs` drives the editor through its own actions, commands, clicks and
  pen events. The browser file picker is replaced with an in-memory store so
  saving and opening never block on an OS dialog; the app still writes and reads
  its real `.capy` and image bytes.
- `shoot.mjs` captures each shot once per theme and language as WebP, at quality
  70 for manual images and 90 for the link preview, cropped to the
  union of CSS selectors, document rectangles or window rectangles. A recipe opens
  menus and dialogs in `setup` and closes them in `teardown`, because the
  appearance switch can close them; both run once per theme with the editor in
  English, and `ready` waits for a state such as the canvas bar being shown. The
  shot then switches the editor language in place for each site language, which
  keeps the drawing, selection, open menus and dialogs, and measures the crop and
  callouts again, because labels change length. Selector targets are found once in
  English and the same elements are measured in every language. `target` may be a
  function, and `variant`, `check` and `release` run in every language, for
  anything measured from the layout, typed in the artist's language, or held
  during the shot.
- `languages.mjs` switches languages as the browser does (`navigator.languages`
  and `languagechange`, with the editor's language left on System). The editor
  keeps default layer, palette and swatch names (*Paper*, *Layer 7*, *Curves*,
  *Ocean Study*) in the language they were created in, so a shot renames the
  ones visible in its crop to the editor's own names for each language and
  restores them afterwards. Layer names are restored with Undo; the capture fails
  if the Redo this leaves would be visible in a later image. Names the recipes
  type (*Ribbon*, *Line art*) and text the editor always shows in English stay as
  they are. `message(key, locale)` reads an editor string for text a recipe types
  in the artist's language.
- `annotations.mjs` draws numbered outlines over measured controls for images with
  callouts. Numbers match the image caption in the page.
- `docs/illustration.mjs` defines the original abstract study (a teal ribbon, an
  ochre disc and a terracotta block) and the tutorial's four stages.
- `photo/terrarium.jpg` is a photograph supplied by Capy Atelier for the photo
  tutorial and photo features, resized with its metadata removed.
- `showcase/spring.png` (an ink drawing), `showcase/house.png` (an oil painting)
  and `showcase/NDF_4717.jpg` (the terrarium photograph at full size) are supplied
  by Capy Atelier for the Sketch, Paint and Photo scenes.
- `files/` holds the sample files for the home page's Files video: drawings,
  paintings and photographs saved in other apps' layered formats. `files.json` sets
  each gallery folder's name, its files' titles and their order. The first file is
  the folder's cover, and `opens` names the file the video imports.
  The Credits page (`site/src/data/credits.mjs`) credits every picture.

Never fake UI: no injected controls, CSS overrides or replaced pixels. Reach every
state through the app. Wait on app state or events, never on fixed delays.

Before the first chapter, the capture checks that Japanese, Chinese, Korean and
Thai interface text renders with real glyphs (Noto Sans CJK and Noto Sans Thai on
Linux).

## Develop one chapter

`CAPTURE_ONLY` runs selected chapters; `CAPTURE_OUTPUT` and `CAPTURE_REVIEW` keep
the results out of the published assets, so several chapters can be developed at
once:

```sh
CAPTURE_ONLY=layers CAPTURE_OUTPUT=/tmp/capture/layers CAPTURE_REVIEW=/tmp/capture/layers-review npm run capture
```

`CAPTURE_EXAMPLES` can point to freshly generated tutorial projects when testing a
chapter against an app revision that cannot open the committed example format.
The full run creates its own current-format examples in the illustration chapter.

A failed chapter does not stop the others and is retried once in a fresh
browser, except the illustration chapter, which the others depend on. The review
directory holds a screenshot, the editor state and browser errors for each failed
attempt, and `timings.json` with the time of each chapter and the retries. A partial run is marked `partial`
and must not be published; run every chapter with `npm run capture` before
committing.

## Outputs and provenance

Commit the recipes and these public assets:

- `public/assets/docs/<locale>/<chapter>/<name>-{light,dark}.webp`: every manual
  image, per site language (`en`, `ja`, `zh`, … `it`).
- `public/assets/showcase/<locale>/paint-light.webp`: the link preview. The app's web
  page uses the English one too.
- `<area>/shared/…`: an image that came out identical in every language, such as
  a crop of the canvas alone, stored once.

A run keeps a committed image when the new capture has the same size, quality
and callouts and its pixels match within a small tolerance (no channel off by
more than 32, mean difference under 1). Only images that really changed are
rewritten, so a recapture doesn't add every image to the repository again.
- `public/assets/examples/`: the four tutorial projects and the exported study.
- `public/assets/capture.json`: for each image its shot, theme, languages and app
  revision; the source hashes and browser version for each revision, recipe
  hashes, image sizes and hashes, callout bounds, and example hashes. The site
  looks up each page's images here (`src/lib/captures.mjs`).

The manual's images all come from one app revision. The link preview can
come from a newer one: prepare that revision and run
`CAPTURE_ONLY=showcase npm run capture`. The other images are kept as long as
their files are unchanged; otherwise the run is marked `partial`. After each language
switch the capture leaves Paint and comes back, which lays the panels out as a fresh
start in that language does. Panel heights can otherwise depend on the languages shown
before.

Reproduction means the same source, actions, artwork and composition. GPU, fonts,
Chrome versions and input timing can change individual bytes, so review new
images rather than expecting identical output.

## Sketch, Paint and Photo demonstrations

Sketch, Paint and Photo are real 1920 × 1080 editor recordings at 24 fps, with a filled
circular pointer over trusted browser input. No page plays them, so the finished videos
aren't in `public/assets/`; commit 250b2938 has the last complete set. The recipes stay
because the app README's animated WebP comes from Photo.

Sketch: `demo/motion.mjs` defines the paths, timing and short reading pauses in
`capture-demo.mjs`. The color wheel is Medium; the sequence selects leaf green
and Blotty Ink, then shows the live tip during a hardness adjustment.

Paint: `capture-paint-demo.mjs` opens `showcase/house.png` with Loaded Oil,
switches to Blend, sets Painterly Blender to about 592 px and Crystal Blender to
about 411 px with the Tool panel slider, and replays recorded pen strokes over
the blue and pink sky. `demo/paint-strokes.json` holds those strokes in document
coordinates with their timing, calibrated pressure and tilt, so they replay at
any zoom; `demo/paint-motion.mjs` defines the travel between them. Hide cursor when
painting is turned off so the brush outline stays visible during strokes. The
finger then swipes the Tool Set column closed, opens Filters beside Layers, raises
that panel, searches for Posterize, Crosshatch and Glass, taps Distortion to double
it, and swipes Posterize away in Layers. Controls use mouse input, the Tool Set
scroll and layer swipe use touch (rows only swipe for direct contact), and
strokes use pen input. Filters without animation keep the loop small.

Photo: `capture-photo-demo.mjs` opens `showcase/NDF_4717.jpg` and, before
recording, saves the terrarium as a Subject selection layer from a tonal range
plus the polygons in `demo/photo-journey.mjs` and `demo/photo-outline.json`.
`photo-journey.mjs` then holds Alt to set the Clone Stamp source and paints one
stroke over the logo, masks the photo with Subject, picks two sage colors on the
wheel for a radial Gradient on a new layer, shrinks the photo with Transform, adds
Film Grain (45 %, 5 px, not animated), Vignette, Split Tone and Clarity, and builds
the shadow: a skewed Pine Shadow fill set to Multiply at 42 %, a feathered contact
ellipse, and two Gaussian Blur filters added from the selection bar's Adjust menu
over feathered rectangles, so the shadow stays crisp at the base. Sliders are
dragged, never typed. It ends on the Move tool and holds 3 seconds. Record it with
an app revision whose Film Grain inserts without animation and whose Gaussian Blur
starts at 20 px (capycanvas dda0ac1ea or later). `DEMO_THROUGH=color-matched` stops
3 seconds after Clarity without the closing dissolve, for the app README's
animated WebP; its results go to `artifacts/photo-demos/<locale>-<theme>-through-color-matched/`.

Install FFmpeg with VP9 support as well as the capture requirements above.
To put them back on the site, capture each site locale and both themes, then review and
publish the complete set:

```sh
DEMO_LOCALE=ja DEMO_THEME=dark npm run capture:demo
DEMO_LOCALE=ja DEMO_THEME=dark npm run capture:demo:paint
DEMO_LOCALE=ja DEMO_THEME=dark npm run capture:demo:photo
npm run capture:demo:publish
npm run check
```

`DEMO_LOCALE` defaults to `en` and `DEMO_THEME` to `light`. Results go to
`artifacts/sketch-demos/<locale>-<theme>/`, `artifacts/paint-demos/<locale>-<theme>/` and
`artifacts/photo-demos/<locale>-<theme>/`;
`DEMO_OUTPUT` selects another path. Raw PNG frames are removed after encoding
unless `DEMO_KEEP_FRAMES=1`. Sketch uses VP9 quality 24, Paint and Photo quality 30
with a 1.4 Mbit/s cap, all with a long keyframe interval to keep static artwork
small and a short dissolve back to the original hero at the loop end.
The publisher requires every locale/theme pair of every demo, checks the codec,
absence of audio, dimensions, frame rate, duration and size with FFprobe, then
writes `public/assets/demos/` and its source/hash manifest. The manifest also
records where each demo's opening ends: after the pink sky in Paint, after leaf
green in Sketch and after Clarity in Photo.
`SKETCH_DEMO_DIRECTORY`, `PAINT_DEMO_DIRECTORY` and `PHOTO_DEMO_DIRECTORY` select
other capture sets, so one demo can be republished with the others' approved captures. Keep homepage
and store stills free of tool bubbles.

## Files demonstration

`capture-files-demo.mjs` records the home page's Files video in the real web app's
gallery: it opens the three sample folders, imports Green Valley and ends on the
open picture. `files/gallery.mjs` copies the sample files into the app's
browser storage. Build the web app from any app revision with the gallery, then
record:

```sh
git -C ../capycanvas worktree add --detach /tmp/files-video-app origin/main
(cd /tmp/files-video-app && bash apps/layer-web-gpu/build.sh "$PWD/../files-video-web" dev-perf)
CAPTURE_WEB_APP=/tmp/files-video-web npm run capture:demo:files
cp artifacts/files-demos/dark/files-dark.webm site/public/assets/landing/files.webm
cp artifacts/files-demos/dark/files-dark.webp site/public/assets/landing/files.webp
```

`DEMO_THEME=light` records the light version; the home page shows the dark one in
both themes. `DEMO_OUTPUT` and `DEMO_KEEP_FRAMES` work as they do for the other
demonstrations, and `capture.json` gives the time of each step. The published
video came from the development branch of app commit 3e8782055c. Use that commit
or a later one: earlier revisions flash a dark line across the picture as it opens.

To change the video, edit the steps between `stage('gallery')` and `finished`. Each
`hold` is a pause in seconds and each `move` gives the circle's target and travel
time. `load` waits for a folder's thumbnails and cuts that wait out of the video.
When a build shows the opened picture small before it grows to its full size, the script
cuts that wait too. `length` is the video's length in seconds, and the recording must last at
least that long. `data-seconds` on the compatibility tabs in `Home.astro` follows it
and times the slides without a video.

`DEMO_LOCALE=ja` records it in Japanese, with the folders and drawings named in Japanese
too, into `artifacts/files-demos/ja/`. Set `CAPY_APP` to the source of the web app, for its
text. See "Other languages" below.

## Brushes demonstration

`brushes/record.sh` records the home page's Brushes video on Linux: three brush files
dragged from the real file manager into the app, then one stroke with seven of the nine
brushes they hold. Everything on screen is the real app and the real GNOME Files. The
only thing added afterwards is the round touch dot, drawn where the pointer was.

It needs GNOME Files, Mutter, PipeWire, WirePlumber, GStreamer, `bwrap` and `gjs`, and a
graphics card without a display on it. Build the Linux app, then record:

```sh
(cd ../capycanvas && cargo build --locked --release -p layer-linux-gpu)
CAPY_APP=$PWD/../capycanvas CAPY_BENCH_GPU=21:00.0 site/scripts/capture/brushes/record.sh artifacts/brushes-demo
cp artifacts/brushes-demo/brushes.webm artifacts/brushes-demo/brushes.webp site/public/assets/landing/
```

Then put the length it prints into `site/src/data/clips.json`.

- The desktop is a sealed session of its own: a throwaway home folder, no network, no
  access to your screen, pointer or settings. The folder path in the video reads
  "Home / My favorite brushes". `session.sh` hides the computer's drives and phones,
  which Files would list in its sidebar: look for any before you publish a take.
- Files keeps its default size, text and icons. `files.gschema.override` only asks for the
  dark style. Before filming, `take.py` moves the window left by its header so that the
  drop lands on the open canvas.
- It runs twice. The first run fills the app's cache for these brushes, so the filmed one
  never waits for a brush to load. A run takes about 35 seconds.
- `take.py` has the steps in order, with positions in window units (1280 × 720).
  `picture.py` has the seven strokes. Each brush paints at the size saved in its pack, so
  change a stroke's width in `packs/make.py`. `workspace/` is the app's storage as the
  video opens it: the dark drawing, the two panels and the palette.
- `packs/` holds the three brush files. They are our own: `packs/make.py` builds them from
  generated textures and the app's brush tips.
- `CAPTURE_LOCK` names a lock file to share the graphics card with other jobs.
- `DEMO_LOCALE=ja` runs the whole desktop in Japanese, so Files and the app both follow it.
  `speak.py` renames the folder, the drawing and the palette. The brush files keep their
  names. The positions in `take.py` hold in every language.

The published video shows the app at commit 31a3d6efb7. Record with that commit or a later
one: some earlier versions open an "Importing" window for a moment after the drop, which
darkens the picture.

## Workspace demonstrations

`capture-workspace-demo.mjs` records the six videos on the home page's workspace
tabs in the real web app. `workspace/scenes.mjs` holds one scene per tab: its stage
size, theme, background, devices, the files it seeds, its setup and its recorded
steps. `workspace/studio.mjs` lays the devices out on a stage page, draws the touch
circle and sends each touch to the device under it. Build the web app, then record:

```sh
git -C ../capycanvas worktree add --detach /tmp/workspace-video-app f94526f50f
(cd /tmp/workspace-video-app && bash apps/layer-web-gpu/build.sh "$PWD/../workspace-video-web" dev-perf)
CAPTURE_WEB_APP=/tmp/workspace-video-web npm run capture:demo:workspace
node site/scripts/capture/workspace/publish.mjs artifacts/workspace-demos/{zen,devices,toolbars,workspaces,hotkeys,gallery}
```

`DEMO_SCENES=zen,gallery` records only those scenes. `DEMO_OUTPUT` and
`DEMO_KEEP_FRAMES` work as they do for the other demonstrations, and `capture.json`
gives the time of each step. The published videos came from app commit f94526f50f, except
Zen mode, which came from 3412811b42 for its Sumi Brush.

Zen mode's ensō plays the approved Sumi Brush clip's own pen path from
`workspace/enso.json`: its speed, pressure and tilt along with its shape. After that
clip's scene changes, write the path again:

```sh
python3 tools/tour-video/make.py trace ink-sumi-brush site/scripts/capture/workspace/enso.json
```

Each take also writes `sheet.png`, sixteen frames with their times, and `marks/`, one
full-size frame at each `mark()` in the scene's steps, so a take can be checked without
playing it. `DEMO_DRAFT=1` encodes the video several times faster at the same size and
keeps the take's frames. Once a draft is right, encode it at full quality from those
frames instead of recording it again:

```sh
node site/scripts/capture/workspace/finish.mjs artifacts/workspace-demos/devices
```

`DEMO_LOCALE=ja` records the scenes in Japanese into `artifacts/workspace-demos/ja/`. Set
`CAPY_APP` to the source of the web app, for its text. The first run of a new build has to
be in English, because it converts the imported drawings (below).

### Other languages

`words.mjs` turns the English labels in the scenes into the ones the app shows, using the
app's text files and the names in `tools/tour-video/names.json`. An English recording
looks for the smallest file that still looks right and saves the quality it chose in
`quality.json`. The other languages use that quality. When the takes look right, copy them into the
site:

```sh
node site/scripts/capture/publish-languages.mjs artifacts/files-demos/{ja,de} artifacts/workspace-demos/{ja,de}/{zen,devices,toolbars,workspaces,hotkeys,gallery}
```

### Working on a scene

`DEMO_EXPLORE=<scene>` sets one scene up and keeps it open, so each try costs seconds
rather than a whole take:

```sh
CAPTURE_WEB_APP=/tmp/workspace-video-web DEMO_EXPLORE=devices DEMO_DEVICES=phone npm run capture:demo:workspace
node site/scripts/capture/workspace/ask.mjs 'await phone.command("Paint"); return shot("paint", "phone")'
node site/scripts/capture/workspace/ask.mjs 'return controls("phone")'
node site/scripts/capture/workspace/ask.mjs 'return restart()'
```

`ask.mjs` sends its argument, or standard input, to the open scene as the body of an
async function. It can reach each device by its id, `fingers`, `studio`, `wait` and
`hold`, and:

- `shot(name, device)` saves a screenshot of the stage, or of a device in its own
  browser, under `explore/` in the scene's output folder.
- `controls(device)` lists the controls the app shows, with their roles and bounds.
- `prepare()` runs the scene's setup again; `record()` records a take from the
  current state, with its sheet and marks.
- `report()` writes a hang report (below) without stopping.
- `restart()` reads `scenes.mjs` again and sets the scene up from the start;
  `quit()` closes it.

`DEMO_DEVICES=phone` sets up only the devices named. `DEMO_PREPARE=0` stops before the
scene's setup. A `replay` device runs live while exploring. `DEMO_PORT` changes the
port from 7790.

### Imported drawings

A scene names a `.procreate` or `.clip` sample with `imported(file, title)` from
`workspace/fixtures.mjs`. The first run with a new web build imports it in the app and
keeps the `.capy` the app saved in `artifacts/workspace-fixtures/`, in a folder named
for a hash of the build. Every later run with that build seeds the `.capy` instead, so
a scene opens its drawing at once and never waits on an import.

### When the app stalls

When a step fails, the take writes `hang/`, or `rehearsal-hang/` for the first take:
a screenshot of the stage and of each device in its own browser, the controls each
device shows, and a three-second performance trace of each browser that runs the app.
Send that folder with a stall report: the trace shows whether the app was still
asking for frames.

Two copies of the app running at once in one capture session stall now and then, so
a scene with two devices is recorded in two takes. A device marked `replay` is first
recorded alone in its own browser. In the second take its screen plays back from that
recording while the other device runs live. Each `at(t)` in a scene's steps is a
fixed beat, and the second take waits for the times the first take actually reached,
so the two line up. `handoff` passes files from the first take to the second: that is
how the computer in On the go gets the drawing the phone saved.

The web app counts Chrome on Linux as a desktop, which turns one-finger drawing off,
so On the go sets One-finger drag to Draw on the phone. The recorder dissolves each
video's last `dissolve` seconds into its first ones so it loops while a visitor stays
on its tab. When the home page moves on to the next tab by itself, it leaves the
video just before that dissolve. `publish.mjs` copies the video and its poster into the
site and records its length and dissolve in `site/src/data/clips.json`, which the page
reads for every video it plays in turn.

Only the web app has a Full Screen button in its title bar, so each scene takes it out
of every workspace it shows with `hideFullScreen`, which goes through Customize Title
Bar. Opening Customize shows hidden tiles such as Clock and Battery, so the bar shifts
and only its rightmost tile stays where it was. The helper drags tiles off the right
end until Full Screen is in the tray, then drags the others back to the end. A finger's `stroke(points, { seconds, pressure, tilt, ease })` paints with pen
input, so a brush gets pressure even where one-finger drawing is off. `pressure` and
`tilt` are functions of the stroke's time from 0 to 1, and `ease` can be one too. The
app's default pressure curve is steep: a force of 0.1 already paints at 40% of the
brush's width and 0.25 at 65%. Zen's ensō picks each force with `inked(width)`, the
inverse of that curve.

The workspace, Files and Brushes takes are cut to 1280 pixels wide by
`tools/tour-video/shrink.py`, which finds the smallest file that still looks like the take
(see "File size" in [its README](../../../tools/tour-video/README.md)).

The workspace, Files and Paint demo encoders write VP9 in 4:2:0 (`-pix_fmt yuv420p`).
iPads can't play 4:4:4 VP9, and ffmpeg encodes 4:4:4 after an `xfade` unless it's told
otherwise. The Sketch and Photo demos are still 4:4:4 and no page plays them: add the
flag to their recipes and recapture them before a page does.

## Scenes at the top of the home page

`capture-hero-demo.mjs` records the six top scenes that have words in them: Flower,
Hare, Jellyfish, Capybara, Riparium and Rocket. `hero/scenes.mjs` holds each scene's
setup and recorded steps, `hero/hand.mjs` moves the touch circle, and
`hero/strokes.json` holds the real pen strokes that Flower, Hare, Jellyfish and the
Controllers demonstration follow.
Watercolor and Paint have no words, so every language plays the same file.

```sh
git -C ../capycanvas worktree add --detach /tmp/hero-video-app ac3687f48e
(cd /tmp/hero-video-app && CAPY_WEB_FEATURES=capture bash apps/layer-web-gpu/build.sh "$PWD/../hero-video-web" dev-perf)
export CAPTURE_WEB_APP=/tmp/hero-video-web CAPY_APP=/tmp/hero-video-app
DEMO_LOCALE=all DEMO_SCENES=capybara npm run capture:demo:hero
node site/scripts/capture/publish-languages.mjs artifacts/hero-demos/ja/capybara
```

A scene is set up once in English, then the app changes language before each take, so
fourteen languages take little longer than the recording itself. Capybara and Riparium
show their file name, so they start again in each language with a translated one.
`take.json` lists the slider values each take ended on. They must match the English
take's, but a take can end on them and still be wrong: on a busy computer a touch can
arrive late, and the picture can lag behind the finger. After encoding, compare every take
with the English clip on the site, and film again whatever isn't "fine":

```sh
python3 site/scripts/capture/hero/check.py artifacts/hero-demos capybara
```

`DEMO_STEPS=film` or `encode` runs one half, so takes can be encoded while others are
being filmed. `DEMO_EXPLORE=capybara` opens a scene and runs the JavaScript sent to
`DEMO_PORT` against it.

This version of the app sometimes waits for a key or a touch after it opens a picture, so
`opened()` presses Escape until the app is idle. It can also leave a placed picture half
drawn until the picture moves, so Capybara nudges it before recording. Both are fixed in
the app since 28 December 2026.

## Videos in the app's README

The README on GitHub shows three animated WebPs, all 16:10. Sketch is the workspace scene
`together`. Paint is five of the home page's brush tab clips followed by the hero scene
`mandala`, and Photo is the hero scene `gallery`. They were filmed with app 9be15e06f3.
Prepare the app and set `CAPTURE_WEB_APP` as for the top scenes, then film each scene and
turn its frames into one file:

```sh
DEMO_STEPS=film DEMO_SCENES=together npm run capture:demo:workspace
DEMO_STEPS=film DEMO_SCENES=mandala,gallery npm run capture:demo:hero
mkdir -p artifacts/readme-takes
for take in workspace-demos/together hero-demos/en/mandala hero-demos/en/gallery; do
  ffmpeg -f concat -safe 0 -i "artifacts/$take/frames.ffconcat" \
    -vf 'fps=60,scale=1920:1200:flags=lanczos:in_range=full:out_range=tv:out_color_matrix=bt709,format=yuv420p' \
    -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv \
    -c:v libx264 -crf 5 -bf 0 "artifacts/readme-takes/$(basename "$take").mp4"
done
python3 site/scripts/capture/readme/encode.py artifacts/readme-takes ../capycanvas/docs/assets
```

`encode.py` needs numpy and Pillow. It rounds the corners, dissolves the end into the
start, and saves the still that people who turn off animation see. Add `sketch`, `paint` or
`photo` to make only that one. It prints how far the result is from the take: `corner`
should be 0 and the mean error under 2.5. The times of the cuts and stills are at the top
of the script, so check them after filming again.

## Controllers demonstration

`hero/quick-menus.mjs` is the home page's Controllers video, recorded by the same script as
the top scenes, in one shot: the settings give the pencil a double-tap and show that a
squeeze opens Essentials, then the double-tap opens the color wheel and the squeeze opens
Essentials. It needs a web app built with `hero/capture-bridge.patch`, which lets the script
send the two pencil gestures and shows the Apple Pencil settings that an iPad has:

```sh
git -C ../capycanvas worktree add --detach /tmp/pen-video-app d117de0c68
git -C /tmp/pen-video-app apply "$PWD/site/scripts/capture/hero/capture-bridge.patch"
(cd /tmp/pen-video-app && CAPY_WEB_FEATURES=capture bash apps/layer-web-gpu/build.sh "$PWD/../pen-video-web")
export CAPTURE_WEB_APP=/tmp/pen-video-web CAPY_APP=/tmp/pen-video-app
DEMO_LOCALE=all DEMO_SCENES=quick-menus npm run capture:demo:hero
```

- Setup drags Sumi Ink into Essentials as its first button, sets Flint's spacing to 22% in
  Edit Brush and takes away the pencil's double-tap, so one tap in the settings gives it back.
- The video has no cuts and no hidden changes. Every change of tool, color or menu has a tap
  in the picture, settings open through Main Menu and close again, and the dot goes to a
  place before anything happens there. The orange and violet strokes are painted before it
  starts. Flint's marks depend on how many strokes came before, so an extra stroke in the
  setup changes how the picture looks, and each language starts the app again (`alone`).
  It starts in that language, because the app names Essentials once, when it first starts.
- The video is 26 s, and every settings page is on screen long enough to read. That time is
  the dot waiting before it moves (`look` in `press()`), never a slower hand.
- `pencil.mjs` draws the pencil. A gesture happens on the pencil itself, so the screen can't
  show it. The shape copies the picture in the app's settings (`paint_pencil_double_tap` and
  `paint_pencil_squeeze` in `panel_drawings.rs`).
- `paced()` in `hand.mjs` keeps a drawn path and gives it the timing and pressure of a
  recorded stroke, turn by turn. The violet hatching (painted before the video starts)
  follows recorded hatching (137) and the loops follow recorded loops (108). Match tight
  turns with tight turns, or the pen slows in the wrong place.
- A real hand takes about 0.15 s for one hatching line, 0.6 s for an ink loop, and 0.5 to
  0.7 s to reach a button (`hand.reach()`). When a scene runs long, take a step out of it.
  Don't make the hand faster.
- The violet's place on the color disc also gives a clear blue, so `turn()` picks it with
  one drag around the ring. `hues` holds the angles.
- It is filmed at normal speed, so it needs a computer with nothing else to do. The take
  comes from a quiet Mac: copy `site/scripts`, `site/src`, `package.json`, the web app and,
  for the other languages, `tools/tour-video/{words.py,names.json}` and the app's
  `assets/locales` and `crates/layer-ui/src/localization_languages.rs` there and run the
  command above with `CAPTURE_BROWSER_MODE=headless DEMO_STEPS=film` and `CHROME` set to
  Chrome's path. Then copy the take back and encode it here. Chrome's recorder also drops up
  to a quarter of a second when the movement jumps from one part of the screen to another,
  so `film()` lays an invisible sheet over the page that changes in every frame.

## Release visual

After preparing the app, run `RELEASE_VERSION=1.0.13 npm run capture:release`.
The script draws Charcoal on Unryu, Pointy Pencil on Handmade, Pastel Block on
Sanded, and Crayon on Linen through real pen input with varying pressure and
tilt. It exports each sample through the editor and arranges the PNGs with tool
and paper labels. The paper colors are set in the editor. It adds no paper
texture or marks after export.

`release-visual.mjs` defines the composition; `dry-media.mjs` defines the strokes
and materials. Working PNGs and editable projects go to
`artifacts/release/visual/`. The final WebP and source manifest go to
`site/public/assets/releases/<version>/`; `RELEASE_VISUAL_OUTPUT` selects another
destination. Inspect the composite at release-note width before publishing.

The four pictures in the 1.2 notes have their own steps in
[release-1.2.0](release-1.2.0/README.md).

The published 1.0.13 visual uses native canvas captures to retain paper lighting.
Build a clean native app checkout using the
[native capture guide](../store/README.md), then render the saved projects and
compose their paper crops:

```sh
NATIVE_APP_REPO=/path/to/clean/app NATIVE_EXECUTABLE=/path/to/native/test-executable npm run capture:release:native
RELEASE_VISUAL_SAMPLES=artifacts/release/native-visual node site/scripts/release-visual.mjs
```

The native script uses the app's capture helper, crops only the paper using the
recorded camera and window bounds, and verifies the project and image hashes.
It runs one sample at a time by default; `NATIVE_VISUAL_JOBS` changes
concurrency. The second command can also be used to iterate on the composition
without drawing or capturing the samples again.
