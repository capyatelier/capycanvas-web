# Tour videos

Each chip of a brush engine tab on the home page plays a 7-second loop of the
app's own engine painting at human speed. A scene script generates the pen input,
the app replays it (`gpu-bench --replay`) and `make.py` checks the motion and
framing, cuts the loop and builds review pages.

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
2. `python3 tools/tour-video/make.py render tools/tour-video/scenes/watercolor/*.py --note "what changed"`
   renders each scene into `$TOUR_VIDEO_WORK/<CLIP>`, about 30 seconds each when
   a GPU is free. Try a value with `--set relief=80`, and keep a variant apart
   with `--name`. Fix every `CHECK` line.
3. `make.py peek <scene> [<scene> …]` renders only each scene's first and
   finished frames into `peek.png`, with its checks, for trying ideas quickly.
4. `make.py contact <clip> [<clip> …]` stacks a row per clip: the finished frame
   with the phone crop and caption lines, then the painting at 20, 40, 60 and 80%.
   Check each against GUIDE.md before anyone else sees it.
5. `make.py tour watercolor` writes a page with every clip of the tab in chip
   order, marked approved or draft. Publish that folder for the owner.
   `make.py review <clip> [<variant> …]` shows one clip on the landing stage
   with its variants beside it.
6. Once the owner approves, `make.py install <clip> [<clip> …]` copies each WebM
   and poster into `site/public/assets/landing/` and records its pen input in
   `approved.json`. Wire new clips into `Home.astro`, then run the site checks in
   the main README. A clip starts on its starting picture, blank paper or a
   blending clip's laid paint, and paints at once. It then holds its finished
   painting and fades back to its starting picture over its last `FADE_S`
   (0.35 s), so it loops seamlessly and the next chip starts without a still.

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
