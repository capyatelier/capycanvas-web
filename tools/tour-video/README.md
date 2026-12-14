# Tour videos

Each brush engine tab on the home page can play a 7-second loop of the app's own
engine painting at human speed. A scene script generates the pen input, the app
replays it (`gpu-bench --replay`) and `make.py` checks the motion, cuts the loop
and builds a review page.

## Make one

You need a Capy Canvas checkout (`CAPY_APP`, default `~/code/capycanvas`), Python 3
with numpy and Pillow, and ffmpeg with libvpx-vp9. Work files go to
`TOUR_VIDEO_WORK` (default `/mnt/localssd/tour-video`).

1. Copy `scenes/watercolor.py` to `scenes/<tab>.py`. `TAB` is the tab's key in
   `site/src/data/landing-content.mjs`, `PLAN` holds every value you'll tune, and
   `build(plan, mask)` returns a `Scene`.
2. `python3 tools/tour-video/make.py render tools/tour-video/scenes/<tab>.py --name v1 --note "what changed"`
   takes about 30 seconds. Try a value with `--set relief=80`. Fix every `CHECK` line.
3. `make.py review v1 [v1b v1c]` writes a page with the first video on the landing
   stage and the others as options. Publish that folder for the owner.
4. Once the owner approves, `make.py install v1` copies the WebM and poster into
   `site/public/assets/landing/` and records the scene in `approved.json`. Wire a new
   tab into `clips` in `Home.astro`, then run the site checks in the main README.

## Scenes

- `Scene(paper, tint, relief, paper_seed, loop_s=7.0)`: a 1920 × 1080 sheet.
- `s.add(preset, diameter, colour, path, speed, pressure, gap, exit=None, **settings)`:
  one pen-down stroke. `preset` is a `DefaultBrushPreset` name; `settings` are the
  app's own brush settings by full path (`wet_mix.amount_of_paint`) or unique name
  (`capacity`). `pressure(u, x, y)` gives the base pressure along the stroke;
  `colour` is linear RGB.
- `s.painted()` returns the paint laid so far as a mask, or `None` on the first pass.
  `make.py` then renders the strokes before that point and builds the scene again.
  `follow_edge(mask, centre, points, inset)` moves points onto the painted edge.

## How a hand moves

The owner rejected anything that looked drawn by a machine. `Hand.stroke` builds
most of this in; keep the rest in mind when you write paths.

- Paint in real time. One colour on one object is one stroke: get points and
  tips from pressure within that stroke, never from a separate one.
- A natural motion comes from speed, never from wobble: start from rest, slow into
  turns, and let each movement reach its own top speed. Don't add jitter to a path.
- Change direction smoothly. Turn reversals into arcs. `make.py` flags turns faster
  than 1800° a second or sharper than 110° within 30 px.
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
- Two renders of one scene differ slightly along wet edges. The installed files
  are the reference, and `approved.json` records the scene and app revision behind
  them.
- Render on a desktop GPU: a slower one lowers the wet detail, as the app would.
