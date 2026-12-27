# Video drafts

Scripts from making two home page videos, kept so the work can be picked up again.
They are one-off steps, not tools: paths point at a working folder on one machine,
with `/home/USER` where the home folder was, and nothing here is tested. This branch
isn't meant to be merged.

The maintained tools are in `tools/tour-video` on main.

- `paris/`: the first drafts of the speed section's video. `scripts.json` has the three
  storyboards beat by beat: "Explore, then paint", which was approved, "From a rowboat
  to a city" and "Paint first, then fly". `takes.py` and `paris.py` film them frame by
  frame, `bake.py` and `bakes.py` paint the maps they start from, `cut.py` joins the
  parts, and `page2.py` builds the review page. `mock.py` drew the earlier picture ideas.
  `holds.py FOLDER SHEET.jpg` lists where a filmed take stood still, which also works on
  a take that stopped early.
- `hero/`: the eight scenes of the hero video. `start.sh` opens the web app and loads the
  helper steps in order, and `ask.sh < STEP.js` runs one more step in it. `encsite.sh NAME
  OUT 34` makes the clip and still for the site. The art, the pen recordings and the lists
  of files to import aren't here.
