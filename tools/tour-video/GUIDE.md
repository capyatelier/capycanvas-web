# Choosing and judging tour videos

The owner set this bar while we made the Watercolor tab, in December 2026. Read
all of it before you propose a tab's clips, and hold every render against it
before anyone else sees it. Their verdicts are logged at the end; add new ones as
they come.

## What a tab shows

- Each brush engine tab has a row of chips, and each chip gets its own clip. The
  first chip's clip is the tab's opening video. Until a visitor clicks
  anything, autoplay shows only that clip and moves on to the next tab. Once
  they click a tab or a chip, it plays every chip's clip in turn from there,
  then the next tab's, and so on. The stage fetches only the clip that plays
  next (or one the mouse rests on), never with Data Saver or on 2G or 3G, so
  keep each clip small: they are not preloaded as a set.
- The chips are a tour of the engine's best brushes and techniques, picked from a
  painter's point of view: what would they want to see it do? They aren't a list
  of settings or every preset in the app. Watercolor started with settings (Wet
  bleed, Dry bleed, Edge darkening, Water load) and the owner swapped them for
  techniques a painter recognises.
- Pick six or seven. Each must show something the others don't, and between them
  they should cover what the engine is best at.
- Before rendering, give the owner the chip list and a one-line idea per clip,
  and get a yes.

Watercolor, for reference:

| Chip | What it proves | Preset |
|---|---|---|
| Wet-in-wet | Paint runs into a wet wash and blooms to its edge | Round Wash, Charger |
| Clear Water | Colour spreads only where the paper is wet | Clear Water, then Charger |
| Broad Wash | A big, soft, mottled wash with no stroke marks | Broad Wash (`Mop`) |
| Glaze | A clear layer over dry paint mixes optically | Round Wash, then Glaze |
| Lifting Brush | Light can be taken back out of a damp wash | Broad Wash, then Lifting Brush |
| Dry Brush | A dry brush skips over the paper grain | Dry Brush |
| Rigger | One long stroke that tapers to a hair | Rigger |

## What each clip must prove

- One capability, obvious within a few seconds at phone size. If it's subtle
  with the defaults, push the brush's own settings until it reads, and keep to
  values a painter could choose. Clear Water's bleed only showed once the paint
  went in slowly with Wet bleed at full and Bleed distance at its maximum.
- Show it happening: paint spreading, a light band opening, a glaze turning
  green. A finished swatch fading in proves nothing.

## The picture

The later verdicts in the log win over this section where they differ. Patterns,
plain shapes and geometric layouts that fill the frame are welcome when they are "not
totally random and slightly geometric and interesting", and a tab that isn't about
brushes can start from a real photo or artwork with a compatible licence. `make.py`
still flags such clips for paint outside the phone crop and under the caption; that's
fine as long as the action stays inside the crop and above the caption.

- **Abstract marks, never things.** People are wary of AI art, and a script
  painting a pear looks like AI art. Drops and a branch passed because painters
  practise them. A pear, a leaf, mountain peaks and water were rejected outright.
- **Not sterile either.** No test-sheet marks: straight parallel drags, perfect
  circles and ovals, even spacing, mirror symmetry. A set of swatches with one
  glaze across them was "too sterile".
- **Loose, lopsided and a little random**, like the drops: an irregular outline,
  one side heavier than the other, edges that wander.
- **Look at the finished poster as a stranger would.** If it reminds you of
  anything, change it. Drafts here slipped into an eye, a face, a beak, a
  flower, a butterfly, a snail shell, an egg yolk, a Venn diagram, a yin-yang,
  a reclining figure, a tadpole, a kidney bean, a salmon fillet, a flag, a coffee bean, a pill, a loaf,
  a pretzel, a horseshoe, an elephant's head, a slinky, the infinity sign, the
  letter X and polka dots. Spirals, a blob inside a ring, two overlapping
  rounds, one pale line splitting an oval, a path that closes on itself, a
  dense blob where a stroke starts, two strokes crossing at a steep angle and a
  pale bloom ringed by a dark edge are the usual culprits.
- **Texture comes from noise, never from a pattern.** Mottling, blots and
  pressure that follow sine waves come out evenly spaced, like polka dots. Use
  `marks.noise` and `textured`, which vary at every scale, and keep them slow
  enough for a hand (see the motion rules).
- **Less is more.** A few deliberate passes read as a painter's intent; many
  scattered touches read as random. Mottle a wash by charging colours into it
  while it is wet, not by dabbing.
- **Different from its neighbours.** The clips play one after another, so vary
  the outline, colours, placement and kind of motion from clip to clip.
- **Big and balanced.** One main mass, filling most of the stage, centred in the
  phone crop (x 240–1680 of 1920). Keep the interest above the caption (y 648);
  quieter paint can run under it. `make.py` flags anything outside the crop, and
  anything with too much paint under the caption.
- **Colour.** One or two transparent colours a clip, on the approved cream paper
  (`marks.CREAM`), each tab's set spread around the colour wheel.

## The motion

The rules in the README's "How a hand moves" apply. The owner added:

- **Long strokes with the pen held down**, travelling back and forth on curved,
  interesting paths, the way a painter lays in a sky. Keep the brush busy for
  most of the six seconds.
- **Nothing straight and nothing evenly repeated.** Vary spacing, angles,
  lengths and speed. A rigger branch with twigs alternating at even steps and one
  angle was "too robotic". Vary the rhythm too: a quick burst of short strokes,
  a lift and a pause, then a long, slow pull. Knife pulls that changed only
  where each started and which way it pointed, at one spacing and one length,
  were robotic.
- **Match the owner's sample.** When the owner gives a picture to copy, look at
  it at full size and match its density, lean, line width, tip shape and range
  from heavy to light. Put your finished frame beside it before anyone sees it.
- **Paint the way a painter would**: one gesture per colour, reload, go again.
- **Every line has texture.** A painter presses and eases, speeds up and slows,
  and turns at knots, so a twig or a lift is never one smooth, even pass.
  `make.py` flags a long stroke with fewer than 1.5 swells of pressure or speed
  every 400 px. Twigs use `marks.gnarl` and `knotted`: they bend, kink and swell
  at knots, and taper to a dark, fine tip.
- **Only what a hand can do.** A hand can't press and ease more than a few
  times a second, so texture from pressure must be slow swells, and fine
  texture comes from the paint itself: colours mingling, bristles, paper grain.
  Pressure switched on and off by a noise map lays dabs and dots no hand could
  ("physically impossible"). `make.py` flags a pressure swing deeper than 0.35
  that reverses within 0.1 s, and any stroke faster than 4500 px/s.
- **Every pass speeds up and slows down.** Think how a painter moves a brush
  back and forth: it leaves a turn slowly, gathers speed through the middle of
  the pass and nearly stops before it turns back, and each pass lands at a
  slightly different angle and length. A pass at one even speed is "too
  robotic". A scribble slows at each reversal, however briefly, so its tip can
  be as sharp as a hairpin: "scribble back and forth is a valid motion".
  `marks.hairpins` draws an upright scribble and `marks.sweeps` side-to-side
  passes, both with a brief near-stop at every tip; `marks.zigzag`, `gesture`
  and `work` lay out rounded runs along a line.
- **Lift between runs.** Break back-and-forth work into runs of a few passes.
  Each run lands light, ends in a flick, and the next starts a little further on
  at a new angle (`marks.lifts`). Start and end a run mid-pass, never with a
  hook.
- **Start light and build.** A stroke that starts at full pressure leaves a
  dense blob that reads as a head.
- **A loop traces an outline.** Back-and-forth loops lift or lay paint only
  where the brush travels, so run a pass down the middle too, or the centre
  stays untouched and reads as a slit.

## Tabs that work on paint already laid

Blenders, smudges, liquify and retouching need paint to work on. Lay it before
`s.roll()`: the clip opens with that paint already on the paper and shows only
what follows.

- The starting paint is laid on purpose, the way a painter sets up what they
  are about to blend. Most often that is a gradient or shape built from visible
  line strokes, which the blender smooths while keeping some of their texture;
  or two colours meeting along a seam, hatching to be smoothed into a tone,
  bands of colour to be swirled. Pick that set-up first, the way each Watercolor clip had one
  intended shape. Random crossing strokes have no intent ("random lines is not
  going to cut it").
- It passes the same bar as any picture: loose, abstract and lopsided, in
  colours chosen to look good together and to mix well (see the engine notes).
- Make it crisp, textured and high in contrast, so the change reads. Soft,
  fuzzy paint looks blended already and the blender seems to do nothing.
- Leave part of it untouched, so before and after sit side by side.
- The blender moves the way a painter blends that set-up: back and forth along
  a seam, small circles over hatching, one firm pull of a knife. It works where
  the blend is needed, not all over.
- Pick blenders that each do something different. Four smudgers that all smear
  were "basically all the same".

## How to work

1. Survey the engine before choosing. Put every preset of the tab on the same
   start, side by side, and look at which ones really stand out: the survey
   scenes in `surveys/` do this (`surveys/blenders.py` puts four blenders on
   each frame; run `make.py peek surveys/blenders.py --set group=N`, and the
   last path it prints is the finished frame at full size). Try two motions, as
   one motion can be unfair to some presets. Show the owner the survey with the
   proposed chips and a one-line idea per clip, and get a yes.
2. Draft straight in the engine with `make.py render`. Don't mock clips up as
   sketches: they never look like the engine's paint, and paint is what the
   owner judges.
3. Try ideas quickly with `make.py peek <clips>`: it renders only the first
   and finished frames, side by side with the checks, in a fraction of the time.
4. Check every render yourself before showing it:
   - fix every `CHECK` line;
   - run `make.py contact <clips>` and look at each row: the finished frame with
     the crop and caption guides, then the painting at 20, 40, 60 and 80%;
   - look at each poster as a stranger would, then hold it against the bar above
     and the verdicts below.
5. Show the whole tab at once: `make.py tour <tab>`, or every tab with
   `make.py tour`, publish that folder, and ask
   which clips are approved and what to change in the rest. Redo only what they
   rejected, and log their verdicts here.
6. Redo the rejected clips, then brief Astra (or another reviewer) with the
   owner's notes, word for word, and the finished frames, progress sheets and
   contact sheet. Ask whether each note is visibly addressed, what each picture
   could be mistaken for, and for a pass or one fix per clip. Don't send this
   guide; the reviewer judges what they see. Repeat until every clip passes.
7. Install the clips with `make.py install`, wire them into the tab, run the
   site checks, and push to main.

## Engine notes

- Look at a brush's own stroke at full size before you pick it. Our textured
  flats and the loaded oil show a dotted grid. An imported dry bristle brush
  run in Wet, with charge 0.55 and no dilution, lays broken paint: bristle
  ridges with paper between them and ragged ends. Full charge fills it in
  solid, and 0.3 is too dry to read as paint. The same brush in Smudge, with no
  paint, `mix_space` Paint, pull 0.95 and spacing 0.05, drags those ridges of
  one colour into the next: a stamp blender with the paint's own texture.
  Bristle Blender over that paint smears it into soft flames instead.
- Paint spreads only while a stroke is moving, never after the pen lifts. To
  show a bleed, move slowly through the wet area.
- Broad Wash (`Mop`) melts back-and-forth passes into one soft, mottled patch.
  Round Wash leaves rows, and Wet-in-Wet Round pools dark where strokes end.
- Clear Water is invisible. Charger with `BLEED` (`marks.py`) and full paint,
  moving at about 300–760 px/s, feathers out clearly inside it.
- Glaze over a dry wash layers like real glazing: light blue over yellow comes out
  olive.
- One pass of Lifting Brush is faint. At 300 px and pressure 0.3–0.45 it lifts a
  broad, soft band, but strips everything it crosses almost to the paper, so
  overlapping passes merge into one even, hard-edged pill whatever the pressure.
  At `capacity` 0.12 the brush fills as it goes and lifts a graded, streaky light
  like a real one.
- Dry Brush breaks up over the paper grain, more as the pressure drops.
- Every stroke fades its pressure over its last 0.06–0.12 s. At rigger speed that
  tail is 60–120 px long, and the Rigger lays pale, broken dashes there. End
  twigs slowly (`exit` about 0.05) so the tail is only a few pixels.
- A Rigger twig at the preset's settings is an even, slick line whatever its
  pressure or `capacity`. Stronger bristles (`fiber_strength` 0.25, up from
  0.15), more `hair_drag` (1.0) and pressure that dips with `noise` give it
  grain, pinches and skips where the paper shows through.
- Waiting for a wash to dry doesn't change how a glaze or Clear Water takes in
  this engine; `s.wait()` is only for pacing.
- Blending, from the blender survey in December 2026 (a gradient of chalk
  lines, each blender across and along the bands): Tissue smooths the colour
  but keeps the chalk grain; Grainy Blender gives a smooth blend with paper
  grain, like a wash; Texture-Keeping Blender keeps the line texture under the
  blended colour, subtle at phone size; Blending Knife scrapes strokes flat into
  oil with ridges, best in long pulls; Bristle Blender pulls colours together
  in bristle streaks; Marbling curls them into swirls; Crystal Blender breaks
  them into facets; Dither Blender turns them into an ordered pixel dither.
  Soft Blender, Blur and Natural Blender all give the same clean gradient;
  Smudge and Blending Stump the same streaky one. Color Mixer turns everything
  into one flat colour, Wet Blender only mixes wet paint (it does nothing on
  chalk), and Comb Blender, Sharpen and Hue Blender show little on a gradient.
  On wet paint (`surveys/paint-mixing.py`), Mixing Brush at a light touch mixes
  the strokes into new colours as real paint does, with brush marks; Natural
  Blender gives the same mixes smoothly; Color Mixer flattens them to mud.
- Painting Knife carries the paint it touches first all the way along the pull, in bands
  across the blade, and picks up almost nothing it crosses later. To mix, dab several
  colours side by side where the pull starts, thinner and more ragged than the blade is
  wide (`Spotter` dabs do well), and drag them all off in one pull at `wet_mix.pull`
  0.93. At the preset's 0.7 the slab reads as the loaded colour.
- With `wet_mix.mix_space` Paint (`surveys/paint-mix-blenders.py`, yellow
  gouache over blue), Natural Blender, Soft Blender and Blending Stump mix the
  seam into a smooth green band and Smudge into streaky green swirls; Wet and
  Painterly Blender leave a thin dark line, Color Mixer olive mud, and Blending
  Knife pushes one colour over the other. Soft Blender at 210 px in loose
  circles opens the widest green.
- Dither Blender at its own `reach` only roughens the borders. At
  `blender.reach` 0.25 and `blender.cell_size` 14 it pulls each neighbouring
  band's colour into a pixel dither that reads at phone size. Crystal Blender
  at its own `scale` and `reach` only roughens edges; at `blender.scale` 0.55
  and `blender.reach` 0.2 it breaks paint into stained-glass facets.
- Blending Knife at its own `character` and `rate` leaves a soft smear. At
  `blender.character` 0, `hardness` 1.0 and `blender.rate` 40 it scrapes crisp,
  flat planes with sharp edges. Paint laid with Palette Knife is a soft, fuzzy
  patch, no use as a ground for it.
- A tilted pencil is `s.hand.tilt = (16, 262)` before the strokes: Shading
  Pencil at 84 px then lays broad, grainy graphite. Tissue at 260 px with
  `blender.rate` 7 and `wet_mix.pull` 0.8 melts it into a soft grey haze that
  keeps the grain.
- Any stamp brush blends with its own stamp: `execution` Smudge,
  `wet_mix.amount_of_paint` 0 and `wet_mix.mix_space` Paint. The smudge
  averages the grain away, so the mixed band comes out smooth. To keep the
  grain while colours mix, run the brush `execution` Wet with
  `wet_mix.charge` 0.35, `wet_mix.pull` 0.9 and `grain.placement`
  CanvasFixed, loaded with the colour on the side each pass starts from. With
  `wet_mix.charge` 0 a Wet pass does nothing.
- A textured stamp brush shows its grain only with `execution` Wet and
  `grain.depth` 1.0. Dry execution softens it to a faint wash.
- A spiral or ring stroke that keeps its speed needs its tightest radius above
  about 16 px to pass the 110° within 30 px rule. Fill a ring's hole with a straight dab across it,
  not a tighter spiral.
- Imported brushes that point at stock shape and grain images from the app they
  came from don't carry those images, so they import with a stand-in tip and
  grain and can't preview their real look.
  Soft Blender's rounding of a form only reads with `blender.rate` near 12.
- Paint brushes: Mixing Brush picks up the colour it crosses (crimson through
  yellow turns orange) and blends under a light touch; Bristle Paintbrush lays
  dark streaks inside its colour, which the owner found ugly; Loaded Oil lays
  soft-edged paint. Opaque Gouache lays broad, opaque strokes with ragged, blunt
  ends and mixes in `Paint`, the app's pigment mixing. Its stroke edge softens as
  it grows: above about 250 px the edge is about 13 px wide. Other blenders and
  wet brushes mix in Oklab unless `wet_mix.mix_space` is `Paint`; pick colour
  pairs that mix to something clean.
- Paper texture shows only in `render`'s frames: `peek` snapshots leave out the
  paper's lighting, so judge a texture such as `canvas` in a render. At
  `relief` 100 the canvas weave reads at display size, on the bare paper and
  through the paint. Over `canvas`, a blender at its preset paper grain (depth
  1.0) leaves rows of single-pixel specks along the weave in the blend; set
  `grain.depth` to 0.35.
- Brushed Ink lays a bold stroke with dry bristle tracks, and its width follows the
  pressure. Ease the pressure to almost nothing over the last third and lift while
  still moving (`exit`) for a dry, pointed end; a stroke that ends at full pressure
  ends in a round blob. Its band is about 1.2 times its diameter, so measure where two
  strokes meet from a peek's first frame rather than planning it.
- Scattered Gouache with `execution` Smudge, `wet_mix.amount_of_paint` 0,
  `wet_mix.mix_space` Paint and `wet_mix.pull` 0.94, in loose loops of 75–105 px at
  165–225 px along a seam, blooms two flat colours into each other with soft, puffy
  edges like a wet wash. No preset does this yet; Textured Blender is the nearest,
  and its edges are grainy.
- Darker Pencil (`Woodless`) held at a tilt of 30, 66 px wide at pressure 0.36–0.5,
  over the `leaf` paper brings up whole leaves, like a rubbing. `concrete` gives a
  starry sky and `weathered_wood` a knot. Higher pressure fills the pattern in.
- Bristle Blender across upright stripes, in short sideways passes 170–270 px long
  at 120 px, frays the seams like ikat cloth.
- Dry Scumble and Pastel Pencil show an obvious grid or dot pattern at these sizes.
- Bristle Blender drags the colour each run starts in through the whole run, so start
  runs on both sides of a border or one colour wins. Short, quick hatches
  (`marks.hatch`) centred on the measured border show its streaks; at 150 px and
  pressure 0.7 the streaks are fine and the seam stays in place, while full pressure
  or a lower `blender.rate` pushes soft tongues that read as flames.

## The owner's verdicts

Watercolor, December 2026:

- Settings as chips: replaced by a tour of the top brushes and techniques, judged
  by what a painter wants to see, with the hero clip first.
- Storyboard with a pear, a leaf, peaks and water: rejected; stay abstract.
  Drops and a branch are fine.
- Test-sheet swatches and drags: "too sterile". Make the marks random and
  interesting like the drops, with more motion.
- Wanted a nicely blotted wash: that's Broad Wash.
- Broad Wash: bigger, more space, the brush going back and forth like a sky.
  Later: not mottled enough. Blots from sine waves came out as polka dots;
  noise gave blooms of every size. Later still: "more humanlike motion, maybe
  less water, less randomness, and the final dabs/dots are physically
  impossible". The blots were pressure flicking on and off dozens of times a
  second at 5000 px/s. Redone as a variegated wash: sage passes at 2500 px/s,
  then one indigo pass along the top and one sienna pass along the bottom,
  charged in wet, at water load 0.7.
- Glaze: not straight lines. Later: OK.
- Lifting Brush: softer. Later: a larger lifting brush, softer overall, and a
  natural brush pattern for the lift itself, not a row of stamped loops.
- Clear Water: the bleed must be obvious. Later: OK.
- Dry Brush: three straight drags "looks terrible"; later "too boring". What
  passed: a scumble held down over overlapping rows, its pressure easing and
  catching again so the paint breaks up and returns, then one sienna sweep.
  Later: the sweep a bit larger, so more of it overlaps the scumble.
- Order: Clear Water moved up to follow Wet-in-wet.
- The chips: the selected chip must have the same shape as the others, and
  chips need proper hover and press transitions. Autoplay: tabs first, then
  every chip once a visitor clicks; load clips in priority order as the
  visitor moves, never all at once, "especially on phone connection".
- Rigger: twigs at even steps and angles: "too robotic". Later: each twig must
  vary its pressure, direction and speed so it has texture and is never smooth
  and straight, "and ensure our rules catch this going forward": that is the
  swells check. What passed: drier twigs with bristle grain and skips (see the
  engine notes).
- Every clip: more motion, strokes held down going back and forth, interesting
  paths, and nothing a hand couldn't do.
- Process: render in the real engine and check the look yourself before asking.

Blending, December 2026:

- First drafts (Paint mixing, Soft Blender, Smudge, Blending Knife, Bristle
  Blender, Blending Stump, each over crossing Bristle Paintbrush or Chalk
  strokes): rejected. "The original strokes are ugly", the two-tone Bristle
  Paintbrush strokes with dark streaks are ugly, the colours were poor, and there
  was "lack of intention": be mindful of the starting strokes and of what you
  are trying to blend, pick an intentional shape for each clip as for
  Watercolor, and think about what motion blending follows. The blenders were
  "poor and unimpressive" and "basically all the same". Start from scratch.
- Then: blending usually starts from a gradient or shape already built with
  line strokes, smoothed into a gradient while keeping some texture. Show some
  traditional blenders that carry the stamp texture, watercolor-like textured
  blenders (like Clip Studio's textured blending), some of the physical paint
  blenders, and some of the exotic effect blenders: Dither is the most
  impressive, Crystal is also cool. Start by finding the set of blenders that
  really stand out. At least one clip must show real paint mixing, and its chip
  name must say so.
- On the wet-paint survey: Mixing Brush at a light touch "looks ugly", and the
  survey colours were rejected for every blender: pick colours suited to what
  each clip shows. To show real paint mixing, mix yellow and blue, "which
  everyone knows"; that clip waits for pigment mixing in the app, since Oklab
  mixes yellow and blue to grey. Natural Blender is the subtle gradient: a fade
  to white or light grey, worked in circles, the way a hand works. Bristle
  Blender works in short back-and-forth strokes across a border between
  distinct colours, so its texture shows and the colours don't blend into mush.
  Blending Knife pulls diagonals that lean the same way at very different
  angles and lengths, with some arcs, for a pattern. Loaded Oil squiggles:
  each stroke travels roughly with the grain of the strokes under it and swings
  across it.
- Bristle Blender, later: it goes first, on its own, until it passes. "Two
  interesting looking strokes of different color one over the other, slightly
  irregular as if they were human drawn", then quick, jittered, diagonal-ish hatches
  up and down, short, that "turn the clean border into a textured one where the brush
  shows through". It will use paint mixing, now in the app. Coral with pale bristle
  tracks read as a salmon fillet, and blue over yellow as a flag.
- Bristle Blender in Prussian blue over vermilion (and lilac): yes to the motion,
  but longer hatches and a bigger brush so the blend is more obvious, and "colors
  that are less ugly". Redone at 190 px with longer hatches, in violet over
  turquoise, which mix to blue at the seam.
- Bristle Blender in violet over turquoise, laid with Brushed Ink: better, but
  the laid strokes want a nicer paint brush. A gouache "looks best": broad,
  opaque bodies with ragged, blunt ends. The app's Opaque Gouache was redrawn as
  our own stamp brush with that look, and the clip lays its strokes with it on
  "a canvas texture with canvas color paper". The owner added: "make sure the
  blend goes across most of the seam". The hatches now run along nearly all of
  it, with one run going back through the middle.
- Bristle Blender in Opaque Gouache on toned canvas, blended along the seam:
  approved, and installed on its own as the Blending tab's only chip until the
  rest of the tab's clips pass.
- The rest of the tab: Bristle Blender, Dither Blender, Paint mixing, Natural
  Blender, Blending Knife, Grainy Blender and Crystal Blender, in that order;
  Tissue and Loaded Oil are dropped. Crystal or Dither goes early. Pick colours,
  shapes and paper suited to each example: Paint mixing in yellow and blue that
  come out green, with both colours already on the page before they're mixed;
  Blending Knife pushing paint into some interesting shape; Crystal Blender over
  abstract fluid shapes; Dither Blender over straighter, hard-edged shapes and
  forms, as in video game art. Paint mixing doesn't wait for new features.
- First drafts of the rest of the tab: Dither Blender approved, and installed
  after Bristle Blender. Crystal Blender: maybe concentric thick coloured
  circles, to be more interesting. Paint mixing "looks terrible": both its laid
  strokes and its blender are flat, uninteresting brushes. It wants a textured
  stamp paint brush for the strokes and a stamp-based blender with the same
  texture. As a demo, redo Bristle Blender and Paint mixing with two imported
  textured stamp paint brushes, one for each. Natural Blender is a paint mixer,
  not for dry media: replaced by Tissue over a greyscale scribble from a tilted
  pencil at various pressures. The owner's sample has broad, grainy graphite
  strokes from near-black to pale grey and a thin loop from the upright point,
  with Tissue melting part of it into a soft grey haze that keeps the grain.
  Blending Knife only made one smear: start with larger paint and don't keep
  moving the same smear. Grainy Blender "is terrible": replaced by Painterly
  Blender, starting from an unblended sky with a few cloud blobs in G-Pen and
  turning it into a smooth, fluffy sky with side-to-side arcs. The order is now
  Bristle Blender, Dither Blender, Paint mixing, Tissue, Blending Knife,
  Painterly Blender, Crystal Blender.
- Second drafts: Paint mixing still looks bad, because the paint brush is
  wrong. Find a downloaded brush with better texture for the demo. Tissue's
  pencil is too uniform. The owner's before and after samples mix heavy and
  light, thick and thin marks: near-black broad strokes, mid-grey broad strokes
  and thin, light, loopy scribbles over them all. The tissue is large and wipes
  back and forth. Painterly Blender is good, but its starting clouds shouldn't
  try to look like clouds: just misshapen white blobs, with no shadow. Blending
  Knife is better, but its paint has the same bad brush as Paint mixing. Crystal
  Blender works two circles of different sizes, each with a quick spiral or
  circular motion that stays mostly inside it, with smaller cells on the
  smaller circle.
- Third drafts were "too robotic, and doesn't match my instructions". Check
  every draft yourself before asking for a review. Paint mixing, Blending Knife
  and Bristle Blender need a better brush, one that actually looks like a brush
  when you pick it. Revise all the motion to be non-robotic, the approved clips
  included. Painterly Blender's motion is constant: think how a painter moves a
  brush back and forth in real life, with the speed and angle that takes,
  acceleration curves and lifts.
- Fourth drafts: Tissue was still "straight lines with perfectly circular
  curves" and had to mimic the sample. Painterly Blender looked like a mess: its
  back-and-forth strokes should be easy, not going in weird directions. Blending
  Knife was robotic, with the same spacing and distance between strokes. Crystal
  Blender is OK. Dither Blender wants more strokes and more interest than one
  constant motion. Now that Bristle Blender mixes paint, it merges with Paint
  mixing as Pigment Mixing: yellow and blue, a larger Bristle Blender, a much
  larger blending region with deeper strokes, fast back and forth with a lift
  after each mini stroke of slightly varying length and some pauses (blend one
  area quickly, lift and pause, continue), then at the end put the brush down,
  swirl a bit and flick along the seam. Mix aggressively, so the original seam
  is no longer visible. Marbling takes the free chip: larger overlapping,
  slightly imperfect hand-drawn shapes, then the Marbling brush used
  aggressively, with intent and slightly erratic timing, moving around like the
  watercolor drops; iterate until it looks cool. The turn check was wrong to
  flag a scribble: a hand slows, however briefly, where it changes direction.
- Fifth drafts: the owner judged every generated motion still bad ("your motion
  is terrible") and records the Blending clips by hand: they draw the starting
  picture, start the app's stroke recording, paint the motion and send the
  recording, and the video plays that recording through the engine.
- Stage handoffs: the owner saw a still at every chip change in Watercolor ("it
  is showing the still"). Each clip opened on 0.5 s of its finished painting,
  which looked like the poster. Clips now start on their starting picture and
  paint at once, and the finished hold and its fade come at the end.
- Stage handoffs, again: "on broad wash to glaze transition, it flashed the blue
  watercolor droplets". A screen capture showed the still for one frame at every
  chip change. The incoming clip had not drawn yet when the outgoing one was
  hidden. The stage now raises the next clip over the one on screen, and hides
  nothing until a clip confirmed one handoff earlier lies above it. A tab change
  keeps the last picture as a backdrop until the new tab has painted. Check any
  stage change with a screencast of a full tour, not with the decoded frame.

All the brush tabs, December 2026:

- A plan of 37 chips named after features, with three or four per tab and
  Watercolor cut to four: sent back. Watercolor "was already fine with 7, and
  should be considered the gold standard". Plan every tab like it: about seven
  chips, each one brush or technique with its own motif.
- "If you plan to draw anything stick to abstract shapes since AI art is looked
  down upon, but shapes, patterns, scribbles" and the shaded sphere are fine. The
  home page's top videos are examples of what is acceptable.
- Tab order: Watercolor, Paint, Ink, Graphite, Blending, Comic, Vector, Liquify,
  Special effects, Photo, HDR.
- Ink and Comic are separate tabs. Ink shows the ink engine, Sumi Brush, the
  more interesting pens and the live inks. Comic shows the tools for 2D art:
  flat fills, lines, masking and layers.
- Blending: the live Bristle Blender clip is "underwhelming". Open with live
  pigment mixing in one of the textured wet brushes, like the paint video at the
  top of the home page. Then Dither, Marbling, a watercolor blender with puffy
  edges, Painterly, Bristle and Crystal, each with a good motif.
- Graphite: lead with the shaded shapes from the store pictures. Then paper grain
  with something nicer looking, chalk on a chalkboard with math scribbles,
  colored pencil with tilt shading, a graphite blender such as Tissue, crayon and
  pastel.
- The second plan, eleven tabs of about seven chips, came back with notes on nearly
  every tab. Across all of them: use the words professionals use, "not some watered
  down make up language", and lead each tab with the thing that makes the app stand
  out.
- Paint: the first picture should be like the paint scene at the top of the home
  page. The pictures did "zero mixing", and "the whole point" is mixing "and the
  interesting interactions and patterns that result". Pigment mixing belongs here,
  not in Blending.
- Ink: the old Dry Ink was "terrible", and Mapping Pen can't be done in seven
  seconds and didn't say what it showed. Show the smoothing plainly. Flooded Reed
  Pen's edge "looks like sawtooth/pencil not ink": find a real pen with some grit.
  Keep Blotty Ink, but without blots that grow while the pen rests.
- Graphite: use papers artists really use; the leaf texture "is a toy". Chalk is
  thick and writes one simple sum, such as 1 + 1 = 3. Colored pencil works because
  it shows pressure and mixing: use simple shapes and do more of it. Scribbles shade
  a form by hand, like the store sphere, never "awkward bezier curves". Crayon looks
  like a three-year-old's scribble, thick and waxy. Pastel is clean lines growing
  from left to right, and "will bring order to this set".
- Blending: Marbling goes first. Replace pigment mixing with a more unusual blender
  on paint like the top video's. The rest is fine. The Watercolor Blender preset was
  made for this tab.
- Comic: Lasso fill stands out, Close gaps doesn't.
- Vector: one feature that stands out, then proof that the basics are covered. Show
  only what is in the app.
- Liquify: several layers at once goes first, with things that are "obviously on
  different layers". "Restore one area" is a bad title.
- Special effects: Domain Warp is what the top video's jellyfish uses, so don't
  repeat it. Crosshatch is too close to halftone. Better ones: Pencil, Posterize,
  pixels and VHS.
- Photo: Frequency separation goes first. Photographers are advanced users, so show
  the tools they pay for in plug-ins, such as selecting by tone for HDR landscapes.
  Every change has to be big enough to see. Black and white "is not compelling".
- HDR: start from scratch. The old chips were "just describing HDR". Show painting
  directly in HDR, the HDR color wheel, the single control for global and local
  contrast, color spaces, bit depths and the algorithms. "SDR preview" and "Check
  the print" are weak names for strong features, and Glow is "terrible and
  non-inspiring".
- The third plan: Watercolor, Liquify, Special effects, Photo and HDR are approved.
  Photo is the bar for the rest: "a good example of you doing proper industry
  research to find relevant terms". Look up the words artists in that field use,
  then work backwards from them to the topics. A title that talks down, such as "Two
  colors, one brush", "is insulting".
- Paint: the pictures "all look too similar". Make the tab a tour of different
  styles and brushes, with colors that go well together inside each picture and
  variety between pictures. The first one has to match the paint scene in the top
  video. That scene is painted with Spott, very large for the ground and about half
  and a quarter of that on top, scrubbed back and forth in short strokes.
- Ink: most of it looks good. Smoothing should be one wobbly stroke with the
  Smoothing slider moving in real time. Update last stroke does this on the canvas.
- Graphite: mostly good. A crayon scribble goes back and forth "like an arm rotating
  at the elbow and moving over the paper", mixed with a few loops.
- Blending: mostly good. Every clip is "done deliberately with a pattern, alignment,
  direction, not just scribbles", over colors that line up. Smearing was random and
  "terrible". Drop Canvas smear.
- Comic: "Flatting" is too generic, so say what's special about it. "Color holds" is
  the wrong term. Tell a story about layers and masks, in the words comic and manga
  artists use.
- Vector: start from the terms people care about, the same way.
- HDR: the last chip should show the HDR file formats the app opens and saves.
- Symmetry ruler is the feature the owner meant for Comic. The site can use CC0
  photos: Poly Haven's landscapes and the Art Institute of Chicago's marble head.
- The fourth plan: Gouache and Scumbling are "the quality bar we want - not totally
  random and slightly geometric and interesting". Alla prima, Glazing, Comic, Vector,
  Liquify, Special effects and the rest of Ink, Graphite and Blending are approved.
- Paint: Impasto was "a bit unrealistic", with too many ridges. The recipe pushed the
  Painting Knife too far, and the brush itself leaves slanted bands on wet paint.
  Broken color "doesn't show off any of our unique brush capabilities". Double
  loading "looks like poorly designed strokes with bad colors", so start from
  something the technique is really used for.
- Ink: pick colors "that don't clash" for Antique Pen, and vary the backgrounds "to
  break up the pattern of too much white".
- Graphite: Tissue's pencil lines looked printed by a "laserjet printer with exactly
  perfect motion". Use loose marks like the store picture's.
- Blending: the smears were "exactly the same". They need more variety, "but not too
  much more since we want some order".
- Photo and HDR: every chip needs its own subject, from photos with a compatible
  license. Paint directly in HDR should be an illustration, such as HDR tentacles on
  the approved jellyfish with a similar brush.
- The fifth plan: every chip is approved except Impasto, which "should show more
  paint mixing. try a new pattern". The herringbone of clean slabs is out. The new
  pattern is a row of fans: nine dabs in four colors, one pull of the knife, then a
  bristle brush flicked outward through the bands. The knife alone leaves separate
  stripes; it takes a second brush across them to show paint mixing. The clips
  were made from this plan without another round, from recipes and source pictures
  kept in the repository.
- The first full set of clips: Impasto's ink, pink, teal and apricot "clash too much,
  pick a better palette". It now has blues with butter yellow. Double loading's
  strokes were "too perfect and uniform, keep the same pattern but make it less
  perfect, more natural", and Impasto's fans too. Give every strand and fan its own
  size, lean, pace and paint, and keep the rows.
- Smoothing: "just the 1 black stroke is enough", with no second one to compare.
- Comic "should also show the UI actions that are happening, or else it looks like
  magic ... this is also like a tutorial". Show the panel, menu or bar, and the tap in
  it. A change nobody touched a control for is a fault, colors included.
- Vector, Special effects and Photo "should show the action bar and settings being
  changed in realtime", because the tabs from Comic on "are less about the brushes
  themselves and more about the capabilities of our interface". Use a filter's bar
  rather than its panel wherever it has one, "since it looks nicer".
- Color spaces was a picture made from several recordings, and the owner couldn't see
  "how Color spaces is done through the UI". From Comic on, prefer one unbroken
  recording of the app to an edit.
- The second full set: a clip has to hand over to the next one before its own closing
  fade, or people see it fade to its first frame and then fade again. The page reads
  each clip's length and fade from `site/src/data/clips.json`, which `install` writes.
- Several layers at once needed "more interesting motion" than one slow push. It now
  has four quick pulls outward and a twirl, which end in a pinwheel.
- Frequency separation: put "a big red ugly pimple on the statue" before the
  recording, "then show how frequency separation removes the pimple". A repair needs
  something plainly wrong to fix. Match the stone's own tones when you paint it out,
  because a single flat color leaves a pale patch.
- When a brush's engine changes, film its clip on the old and new builds side by side.
  Painterly Blender now drags paint much further, so its clip was made again with more
  Stretch and the same bands and shapes.
- Pastel: "make the lines slightly imperfect and varying". Nine bars with one tilt,
  spacing and outline look stamped. Give each its own lean, bow, ends and grip on the
  stick, and check that wide and narrow don't alternate.
- Zen mode's ensō is painted with Sumi Brush, "in the middle of the sky". Its first
  path looked unreal, "not just the landing, but the whole path". When a video repeats
  something an approved clip already does well, play that clip's own pen path
  (`make.py trace`) instead of drawing a new one.
- Titles: "Algorithmic blending", "From line art to illustration", "Native vector
  brushes", "Ink that feels like ink", "Physical graphite simulation", and "One layout
  for sketching, another for finishing". Name what the tab is, in few words. A list of
  effects ("pools, splits and runs dry") was replaced.
- The first HDR chip is "Paint with HDR pigment", not "Paint directly in HDR".
- HDR clips should really be HDR "on compatible screens". An `HDR = True` scene is
  filmed twice, and its bright take is checked for what the normal one hides: in
  32-bit float the white line between the halves was exposed with the picture and
  shone through the filter bar.
- The owner asked for the HDR color wheel again once the app's controls could shine
  brighter than white. In the first bright take the neon glowed and the wheel stayed at
  plain white, and nobody had measured it. Measure the light of the control a clip is
  about, not only of the picture. When the app changes how a control looks, film every
  clip that shows it again: the round Proof dial meant a new Tone mapping.
- Several Special effects and Photo clips had "a fine grey line" on the top or left: one
  row of the app's backdrop, because the app had centred the picture a pixel off the
  frame. `fit` now keeps the frame inside the picture. Look at all four edges.
- Frequency separation again: the pimple moved from the brow to the cheek, "more easily
  visible". Put the flaw in the middle of an open area, clear of the panels and of the
  frame's edges, and crop the photo to suit.
- And again: the pimple looked "too unrealistic", "a bit too large relative to the face
  and too close to the eye". Now there are two, made by image generation on a close-up of
  the cheek: one whitehead about a twelfth of the face wide, halfway down the cheek, and a
  smaller spot below it. Judge a flaw at the size it has on a real face. An even pink disc
  with a raised point in the middle reads as a nipple, so ask for blotchy redness without
  an edge and a cream head off centre.
  Lift the whitehead with a healing dab on High before you paint Low: its fine detail
  lives in High and stays behind as a white bead. Near the plain backdrop such a dab can
  borrow a flat patch. Keep the radius small, or some redness stays in High. Start it at
  0 so the clip opens sharp.
- The first Ink chip is "Sumi Ink", not "Sumi Brush", and so is the brush in the app.
- The section first shows one clip from each tab. When it comes around again, it plays
  every clip of every tab in turn.

Speed section, December 2026 (one loop beside "Accelerated for desktop and mobile
GPUs", not a tab):

- Picked from the ideas: "move around the image showing incredible detail", then paint
  with a giant brush. "Explore, then paint" was approved over two scripts that painted
  first or painted at every stop.
- Show the controls that prove it: "the ui where we actually input the brush size as well
  as the navigator as we zoom around". Move with "the two finger pinch and zoom and pan".
- "It should start and end on the Notre-Dame so that the crossfade loop is seamless." A
  long loop closes best on the same view, changed by what was painted in between.
- "Don't zoom into the same place twice in a loop." Each stop is a new landmark, and the
  loop may run longer to fit one more. It is 23 seconds.
- "We will want to draw in realtime" came first. Then: "you can do the Paris video with the
  sped up strokes". The app keeps getting faster before the release, and the website
  doesn't wait for it. The strokes are filmed frame by frame, so they don't show the app's
  real speed.
- "The approved text is already on the website." Leave it as it is.

Files video, December 2026 (a recording of the app, not an engine clip; see
[the capture guide](../../site/scripts/capture/README.md#files-demonstration)):

- The first cut was "unrealistically cramped": use a window about as roomy as a
  tablet's, with four pictures across.
- It went back to the top folder before opening each one. Click the next folder
  straight in the sidebar instead.
- Give the import box "much more time" so people can read it: 3.8 seconds.
- Keep the length comparable with the carousel. The compatibility slides now last
  12 seconds, the same as the video.
- A seamless loop back to the gallery was approved, then dropped: the carousel moves
  on when a video ends, so end on the open picture. The time went to the first two
  folders, about two seconds each.

Brushes video, December 2026 (a recording of the app and the desktop's file manager; see
[the capture guide](../../site/scripts/capture/README.md#brushes-demonstration)):

- The story is "how we can import brushes from other programs": "bringing your favorite
  brushes from other platforms and creators". Packs by other people were ruled out. We
  made our own three.
- "My favorite brushes should be unique and special." Charcoal, gouache and pastel sets
  were "ugly and uninspiring". Three sumi sets were better but not "diverse". Broken
  color, print textures and torn ink were approved.
- Strokes that end in straight cuts look like "all rectangles". Each brush needs a ragged
  start and end of its own.
- "Don't start with a white background", and make a picture that is "not totally random but
  also not perfectly robotic, some pattern but with human like imperfections". "Flowing
  bands with 7 strokes is approved": one stroke for each of seven brushes.
- "Ideally use a recording with a real file manager", and "take your time on these steps as
  the import process is the highlight".
- "Make sure the file manager path doesn't contain any personal info." The sidebar counts
  too: it lists real drives and phones.
- The first version ran Files with large text, no sidebar and a picture on each file, to
  be readable on a phone. "The file browser seems a bit unnatural": "make it look natural
  and default". Another program appears exactly as it does on a fresh computer.
- "The initial lines are too thin, and we should better fill the space with the strokes."
  The first two brushes now paint about twice as wide, and the bands reach the top left
  and bottom right corners.
- Files closes right after the drop so that it never covers the result.

Video sizes, December 2026:

- "Try to minimize total video size at the limit of quality", and "ideally we can just have
  one set of files". So there are no separate phone copies.
- A first round kept the brush tabs 1920 wide for the sharpest screens. "Did you account
  for the resolution? The stuff in the brushes section, Paris video, and further down get
  shown at smaller size on the screen." Size a video for the screens people really use.
- 1280 wide was approved for the brush tabs and everything below them.
- After seeing the site with the smaller files, the owner asked for every clip with words
  in it in all 15 languages. Clips without words stay one file.
