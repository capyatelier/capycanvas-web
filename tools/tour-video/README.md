# Tour videos

Each chip of a tab on the home page plays a 7-second loop made by the app itself.
There are two kinds of scene, and `make.py` renders, checks, cuts and reviews
both the same way:

- An **engine scene** has `build(plan, mask)`. It returns pen strokes, and the
  app's engine paints them (`gpu-bench --replay`). Use it for brushes on paper.
- An **app scene** has `film(app, plan)`. It drives the real app off screen
  (`capy-film`): layers, filters, tools, panels and sliders. Use it for
  everything else.

Both run on the app's stepped clock, so a render takes seconds and never drops a
frame.

Read [GUIDE.md](GUIDE.md) first: it covers which brushes a tab shows, the bar for
the picture and the motion, how to check your own renders and the owner's
verdicts so far.

## Make one

You need a Capy Canvas checkout (`CAPY_APP`, default `~/code/capycanvas`), Python 3
with numpy and Pillow, and ffmpeg with libvpx-vp9. Work files go to
`TOUR_VIDEO_WORK` (default `/mnt/localssd/tour-video`).

1. Each tab has a folder of scenes, one per chip, numbered in chip order:
   `scenes/watercolor/3-broad-wash.py`. Copy the nearest one. A scene sets `TAB`
   (the tab's key in `site/src/data/landing-content.mjs`), `CLIP` (the file name
   the site plays), `CHIP` (the brush or technique), `SHOWS` (one sentence on
   what the clip proves, shown to the owner), `PLAN` (every value you'll tune) and
   `build(plan, mask)`, which returns a `Scene`. `surveys/` holds scenes that put
   many presets side by side on the same start, for choosing a tab's chips;
   they are never installed.
2. `python3 tools/tour-video/make.py render watercolor ink-smoothing --note "what changed"`
   takes tabs, clips or scene files and renders each scene into
   `$TOUR_VIDEO_WORK/<CLIP>`, about 10 seconds each and six at a time (`--jobs`). `make.py` first builds both programs from `CAPY_APP`
   with quick link settings; set `TOUR_VIDEO_BIN` to a folder that already holds
   `gpu-bench` and `capy-film` to skip that. Try a value with `--set relief=80`, and keep a variant apart
   with `--name`. Fix every `CHECK` line.
3. `make.py peek <tab or clip> […]` renders only each scene's first and
   finished frames into `peek.png`, with its checks, for trying ideas quickly.
4. `make.py contact <clip> [<clip> …]` stacks a row per clip: the finished frame
   with the phone crop and caption lines, then the painting at 20, 40, 60 and 80%.
   Check each against GUIDE.md before anyone else sees it.
5. `make.py tour` writes one page with every clip on the site in chip order, from
   your renders where you have them and the installed clips otherwise. Name tabs to
   show only those, add lines above the clips with `--intro`, and mark clips with
   `--tag "Not released yet" --tagged <clip> […]`. Publish that folder for the owner.
   `make.py review <clip> [<variant> …]` shows one clip on the landing stage
   with its variants beside it.
6. Once the owner approves, `make.py install <clip> [<clip> …]` copies each WebM
   and poster into `site/public/assets/landing/`, records its pen input in
   `approved.json` and its length and closing fade in `site/src/data/clips.json`.
   The page reads that file to move on just before a clip fades. Wire new clips into `Home.astro`, then run the site checks in
   the main README. A clip starts on its starting picture, blank paper or a
   blending clip's laid paint, and paints at once. It then holds its finished
   painting and fades back to its starting picture over its last `FADE_S`
   (0.35 s), so it loops seamlessly and the next chip starts without a still.

## Live takes

A stepped clock can't show how fast the app is, because it waits for every frame. Set
`LIVE = True` in an app scene to film the app in real time instead: it runs on its own
threads, the input arrives at its time, and each frame records what the screen shows at
that moment. A stepped take shows strokes faster than the app may paint them.

- Queue the whole clip before `app.film()`, because reading the app's state between two
  filmed parts leaves a gap. `app.run()` takes setup steps in real time too.
- `render` adds a `CHECK` line wherever the picture held still while a finger or pen was
  moving. Two held frames at the start of a slow move are harmless; look at the rest.
  `pace.jsonl` beside the frames has the app's picture count at every frame.
- Film with nothing else running on the card. Go over the route once first, as a painter
  who has the drawing open would have.

### The Paris map

`speed/1-paris.py` is the video beside "Accelerated for desktop and mobile GPUs". It
paints on a map with a billion pixels, which `assets/speed/paris.py` downloads
and brightens the first time you render it. It is a stepped take, so its strokes are sped
up. The owner chose that in December 2026 and kept the text beside it.

- `rehearsals` flies the whole route off camera first, so the map's tiles are loaded.
- `'refresh': 240` in `WINDOW` runs the app at 240 steps a second and films at 30. At 120
  the fastest zooms showed blurry patches.
- `settle_s` lets the app finish each stroke off camera before the next one starts.
- `app.still` picks the frame used as the still picture.
- `MOST = 2_000_000` limits it to that many bits a second (see "File size").

A take passes when `check.txt` has no `CHECK` line, all three strokes reach the ends of
their paths, no blurry patches show at the edges and the loop closes on Notre-Dame.

## File size

`shrink.py` writes every home page video, so a new clip or a new language comes out as
small as the rest. `make.py`, the workspace takes, the Files demo and the Brushes video
all hand it a lossless take. It tries VP9 in one pass and in two, because simple clips
come out far smaller in one pass and busy paintings in two. For each it keeps the highest
`-crf` from 28 to 42 with a mean VMAF of 91.5 and 88 for the worst tenth of the frames
that also keeps 80% of the faint texture, then writes the smaller one. VMAF alone let paper
grain, canvas weave and small stars disappear. Clips that still need more than 800 kbit/s may go to 48.
Past that, stripes get ghost edges and flat colors shift, even when the score stays high.

```sh
python3 -P tools/tour-video/shrink.py take.mkv clip.webm --size 1280x720
```

- Always start from a lossless take. Encoding a published clip again costs 2 to 3 points.
- There is one file for each clip, 1280 pixels wide. The brush tabs are drawn about 900
  screen pixels wide on a monitor, up to 1,440 on Windows laptops and phones, and 1,900 on
  a MacBook, where 1280 is slightly soft. The owner chose that in December 2026. The workspace tabs,
  Files, Brushes and Paris are drawn about two thirds as wide. At 960, Paris loses its
  fine hatching on a MacBook.
- `SHOWN = 1920, 1080` in a scene keeps a clip at full size. VHS and Dither Blender have
  it, because their pixel-sized texture is the point. The top-of-page clips are drawn larger and
  stay at 1920x1440.
- A clip can miss the marks at any size. Pass lower ones with `--quality`, `--worst` and
  `--grain`, and compare the result with the take by eye.
- `--most 2000000`, or `MOST = 2_000_000` in a scene, limits a clip whose whole frame keeps
  moving to that many bits a second. Live halftone, Pencil, Pixel Mosaic and Paris need it.
- VHS and Dither Blender keep the files they had before `shrink.py`.
- VMAF only looks at brightness. Compare colors by eye too, on flat areas and labels.
- Stills stay at quality 84. Paper grain is gone from the watercolor stills at 78.

## HDR takes

Set `HDR = True` in an app scene and `render` films it twice: once for normal
screens, and once with the app showing its HDR output. The second film's frames are
half-float arrays in which 1.0 is normal white, so dots, bars and edits work the
same in both. It is cut to `<CLIP>-hdr.webm`, 10-bit VP9 in BT.2020 PQ with normal
white at 203 nits and brighter light eased off to fit a 1,000-nit screen, the way
the app fits it. `install` copies it and marks the clip in `clips.json`. The page
then plays it on a screen with extra brightness in a browser that can show it, and
the normal video everywhere else.

## Languages

The home page plays each clip in the language of the page. A clip with words in it has
its own file for each language in `site/public/assets/landing/<language>/`. The rest have
one file for everyone. Film an app clip in every language, or only in some:

```sh
python3 tools/tour-video/make.py translate comic photo-dehaze --look --languages de ja
python3 tools/tour-video/make.py translate comic photo-dehaze
node site/scripts/capture/publish-languages.mjs /mnt/localssd/tour-video/languages/photo-dehaze/*
```

`translate` films the approved clip again with the app set to each language, at the
quality in `approved.json`, into `$TOUR_VIDEO_WORK/languages/<CLIP>/<language>/`.
`--look` stops at the contact sheet. `publish-languages.mjs` copies the files into the
site and records a clip's length where it differs from the English one. After you change
a clip with words in it, film it in every language too, or those pages keep the old one.

- Write scenes with the app's English labels. `words.py` finds each label in the app's own
  text files and gives the scene the translated one, so `CAPY_APP` has to be the source of
  the build in `TOUR_VIDEO_BIN`. `app.words.shown(label)` lists what a label can read, and
  `app.words.begins(label, start)` tests the start of one.
- `names.json` has the names an artist would make up: layers, swatches, folders and the
  titles of the drawings. Pass each through `app.words.called(name)`. Its `search:` entries
  are what a scene types into the tool search, chosen so the same tools come up first.
- Look at the longest languages first, German, French, Russian and Vietnamese. Bars grow
  with their labels and have to stay between x 240 and 1680. Where one doesn't fit, give
  that language a smaller scale in `WINDOWS`, as in `effects/6-vhs.py`. End a list there
  too, as in `hdr/7-hdr-file-formats.py`. A panel can gain or lose a row, so line it up by the
  control the clip shows, as in `hdr/5-hdr-curves.py`.
- `CAPTURE_LOCK` names a lock file to take for each clip, to share the graphics card with
  other jobs.

## Scenes

- `Scene(paper, tint, relief, paper_seed, loop_s=7.0)`: a 1920 × 1080 sheet.
- `s.add(preset, diameter, colour, path, speed, pressure, gap, exit=None, **settings)`:
  one pen-down stroke. `preset` is a `DefaultBrushPreset` name; `settings` are the
  app's own brush settings by full path (`wet_mix.amount_of_paint`) or unique name
  (`capacity`). `pressure(u, x, y)` gives the base pressure along the stroke;
  `colour` is linear RGB.
- `s.wait(seconds)` holds the brush until that time, as a painter waits for a
  wash before glazing over it.
- `s.roll(gap=0.3)` starts the clip: strokes before it are already on the paper
  when the clip opens, for brushes that work on paint already laid.
- `marks.py` has the approved paper (`CREAM`), bleed settings, path shapes
  (`scrub` loops, back-and-forth `passes`, `spiral`, `scribble`, and `gnarl` for
  knotted twigs) and pressure shapes: `noise` and `textured` for irregular
  texture, `blots` for colour that comes and goes slowly along a pass,
  `knotted` for twigs, `lively` and `steady`. Keep their scale large enough for
  a hand to follow at the stroke's speed; `make.py` flags anything faster.
- `s.painted()` returns the paint laid so far as a mask, or `None` on the first pass.
  `make.py` then renders the strokes before that point and builds the scene again.
  `follow_edge(mask, centre, points, inset)` moves points onto the painted edge.

## Pen strokes

`pens.py` puts a painter's recorded pen timing, pressure and tilt on any path.
Both kinds of scene take its strokes: `s.lay(preset, diameter, colour, samples,
gap)` in an engine scene and `app.pen(samples, gap)` in an app scene. Prefer it to
`s.add`, which generates its timing.

- `trace(points, speed=1100, seconds=None, like=142, thin=0.3, force=0.9, pressure=None)`
  draws a smooth line through a few points. It slows into bends and lifts while
  still moving. `like` picks the recorded stroke whose rhythm it follows, `thin`
  is how much speed thins the line, and `pressure(share, x, y)` shapes the force.
- `replay(number, start, end)` puts a recorded stroke between two points.
- `fit(number, at, size, turn=0)` puts a recorded stroke at a place and size.
- `knead(at, degrees, long, wide, passes)` scrubs back and forth the way the
  painter kneaded wet paint.
- `RECORDED` holds all 170 strokes, from `assets/pen/strokes.json.gz`.

## App scenes

`film(app, plan)` gets a running app with every bar hidden. Coordinates are stage
pixels, 1920 × 1080, and the canvas covers the stage. A module can set
`WINDOW = {'scale': 2, 'theme': 'light', 'loop_s': 7.0}`; `scale` is how large the
interface looks. `side`, `above` and `below` make the window larger than the stage,
in window points, so a panel can stand outside the picture.

Set up first. These calls act at once and aren't filmed:

- `app.open(file)`, `app.canvas(width, height)` and `app.place(file)` open a
  picture, start a drawing and add an image as a layer. Use a picture with a bleed
  when a tool drags its edges into view.
- `app.show(('color', (60, 90)), ('layers', (1200, 60), (480, 620)))` shows only
  these panels, floating at a stage position and optional size. `app.show()`
  hides them all. `app.fit()` puts the canvas on the stage.
- `app.act(type, **fields)` sends any app action as JSON, `app.invoke(command)` a
  command, `app.layer(op, …)` and `app.effect(op, …)` layer and filter actions,
  and `app.color('#…' as srgb)` the brush color. `app.press(type, …)` presses a
  control that is on screen, for actions the app takes only from a control.
- `app.state()` returns layers, the filter's properties, tool settings, camera and
  layout. `app.find('Smoothing', 'Slider')` returns a control's place on screen
  and `app.controls()` lists them all.
- `app.run()` plays the strokes queued so far without filming them.

Then queue what the clip shows. Each call moves `app.t` on:

- `app.pen(samples, gap)` draws, `app.hold(at, seconds)` presses in one spot.
- `app.touch([(0, [x, y]), (1.2, [x2, y2])])` drags a finger along window points
  from `app.find`, and `app.tap(point)` taps. A dot shows the finger.
- `app.fingers([(0, x, y, apart), (1.2, x2, y2, apart2)], turn)` moves two fingers around a
  point of the stage, `apart` pixels from each other and turned by `turn` degrees.
- `app.sweep(lambda v: {…action…}, [(0, 6), (2, 40)])` changes a value over time.
- `app.later(type, …)` sends one action at the current time, `app.wait(seconds)`
  waits.
- `app.film()` films what is queued and carries on, so a scene can read the state
  between two filmed parts. `make.py` films the rest and holds the finish.
  `app.film(hold=True)` waits for every frame to finish drawing; use it for heavy
  filters, not for drawing.

A refused action stops the render and names the action.

Setup that several scenes of a tab share lives in `kits/`, one file per tab: a
floating panel, a filter's mask, a lasso along a shape. Look there before you write
a new step.

`kits/bars.py` shows the app's controls being used, for any tab:

- `bars(app, actions=False, tools=False)` before the picture opens switches to the
  layout where filters and tools have a bar at the top of the canvas. `actions` adds
  the bar for selected paths, points and guides, and `tools` the tool's own bar. The
  bar only stands inside the picture with `'side': 200` in `WINDOW`.
- `trial(app, 'posterize', levels=40)` tries a filter, which opens its bar, and
  `dragged(app, 'Levels', (2, 256), stops)` drags a slider in it, in the slider's
  own units. `on_bar(app, 'filter/halftone', shown, hidden)` chooses its settings.
  A bar must fit in 1440 stage pixels, the width phones show.
- `tapped` taps a control by its label. `chosen` films up to now first, for a control
  that a tap has only just opened. `press` taps without filming.
- `searched(app, 'flat', 'Flat All Areas')` types into command search and picks a
  command. `tool_drawer(app, 'Fill', 'Lasso fill')` picks a tool from the toolbar.
- `palette(app, name, colours)` adds a palette, so colors can be tapped in the
  Palettes panel. `named(app, *names)` names the layers, top first.
- `finger_edits(app)` lets a finger work on the canvas, for fills and handles.
- A finger that rests on the canvas picks up its color, so start moving at once.

`kits/navigate.py` moves around a picture with two fingers. `Hand(app)` keeps the current
view, `hand.go(view, seconds)` pinches and drags to a view given as the picture's point in
the middle of the stage and its zoom, and `hand.on_stage(points)` turns points of the
picture into stage points for the pen. `entered(app, 'Brush size', 10000)` types a value
into a panel's field, and `placed` puts a panel against an edge of the stage.

`art.py` draws the patterns that clips start from, so they need no image files:
`picture(stripes, bleed=240)` returns a file. Photos and artwork live in
`assets/`, each with its author, source and licence in
[assets/SOURCES.md](assets/SOURCES.md).

## Recorded scenes

A painter can record the clip by hand in the app instead. Open a 1920 × 1080
drawing and paint the starting picture. Then choose **Diagnostics → Start stroke
recording**, paint the motion, choose **Stop stroke recording** and save the
`.capystrokes` file. Undo, new layers and selections made during a take don't
replay; to retry, undo back to the starting picture and record again.

- `Recording(path, lead_s=0.4, loop_s=None)`: returned by `build(plan, mask)` in
  place of a `Scene`. The clip opens on the picture captured at Start and plays
  the recorded input through the engine as it arrived, `lead_s` after the clip
  starts. The loop stretches past 7 seconds when the take is longer.
- The app must be a build that records format 5 (`CAPYPEN5`). Older recordings
  have no starting picture.
- `make.py` skips the motion checks for recorded scenes, but still checks the
  framing.

## How a hand moves

The owner rejected anything that looked drawn by a machine. `Hand.stroke` builds
most of this in; keep the rest in mind when you write paths.

- Paint in real time. One colour on one object is one stroke: get points and
  tips from pressure within that stroke, never from a separate one.
- A natural motion comes from speed, never from wobble: start from rest, slow into
  turns, and let each movement reach its own top speed. Don't add jitter to a path.
- Slow down to change direction. A scribble or a back-and-forth pass nearly
  stops at each reversal, so its tip can be as sharp as a hairpin; a corner
  taken at speed is an arc. `make.py` flags turns faster than 1800° a second or
  sharper than 110° within 30 px, except where the pen has slowed below a
  quarter of its top speed.
- Keep pressure and speed alive along a stroke. `make.py` flags a stroke of 300 px
  or more with fewer than 1.5 swells of pressure or speed every 400 px of its
  middle.
- Stay within what a hand can do. `make.py` flags a pressure swing deeper than
  0.35 that reverses within 0.1 s, and any stroke faster than 4500 px/s.
- Keep shapes a little imperfect, and never let two objects repeat each other's motion.
- Paint the objects side by side, one colour at a time, with a short pause
  (0.1–0.2 s) between strokes, as a painter reloads the brush.
- Finish by 6 seconds into a 7-second loop, so the finished painting holds for a
  moment; `make.py` refuses a painting that runs later.

## Engine facts

- Pressure sets the diameter (0.15 + 0.85 × pressure), and a wash under about 0.5
  pressure lays little paint.
- Lifting slowly out of wet paint leaves a pale bloom; pass `exit` so the brush
  leaves the paper still moving.
- Wet paint spreads past a stroke's outline, so follow the painted edge, not the
  shape you planned.
- Two renders of one scene differ slightly along wet edges, so a scene that
  follows painted edges can give a slightly different pen input each time. The
  installed files are the reference; `approved.json` records the scene, its pen
  input's hash and the app build behind them, and `render` notes when either
  differs.
- Render on a desktop GPU: a slower one lowers the wet detail, as the app would.
