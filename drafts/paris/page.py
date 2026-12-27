import html, json, shutil
from pathlib import Path
HERE = Path('/mnt/localssd/speed'); OUT = HERE / 'page'
IDEAS = [
 ('paris', 'Every roof in Paris', 'Your gigapixel idea, with a 1739 map', [1, 2],
  'Boats and rooftops by the Seine shrink away until the city fills the screen. One enormous coral stroke colors half the city, a blue one follows the river, a green one takes the other bank. Then we drop back to the same rooftops, now in color.',
  'People really did color engraved maps by hand, so a wash over fine lines is a normal job and not a stunt. The map is an exact match for the caption: one gigapixel, with a brush 10,000 pixels wide.',
  'The giant brush isn’t fast enough for this yet. See “Before we film” below.', True),
 ('lace', 'Under the lace', 'Astra', [1, 2],
  'We start close enough to see every thread. As the lace pulls back to a huge sheet, one coral stroke slides underneath it and not a single thread is lost.',
  'It is one gesture and two colors, so it reads instantly at phone size. Painting color under finished line work is something artists do every day.',
  'Repeated flowers can look like a stamped pattern, and the fine mesh may shimmer when the video is small.', True),
 ('growth', 'Hairline to giant', 'Neon and me', [1],
  'Each line is several times wider than the one before, all at the same brisk pace. The last brush is so big that one pass clears the whole screen, and the loop starts again.',
  'You see the size grow, so nobody has to know what 10,000 pixels means. The ending makes its own clean loop.',
  'It says nothing about big pictures or phones. It also sits right under a stage full of brush clips.', False),
 ('screens', 'Same paint, two screens', 'Your phone and computer idea', [3],
  'The phone starts, the computer joins in, and each paints its own ribbon in the same wet watercolor. The colors run into each other on both.',
  'Nobody is racing. The phone simply does the same difficult thing at the same time, which is the whole point.',
  'If both strokes match, it looks like screen mirroring, so each device needs its own gesture. On the phone the brush should stay small to medium.', False),
 ('scroll', 'A scroll in your pocket', 'Neon and me', [2, 3],
  'A thumb flicks along a painted scroll, on and on, until a bridge arrives. Two fingers open it up to single faces in the crowd, and one stroke colors the roofs.',
  'Scrolls were made to be looked at a stretch at a time, so a phone suits them. The brush mark at the end shows this is a drawing you can work on.',
  'Without that brush mark it looks like a photo viewer. The phone also has to hold a very large file.', False),
 ('charcoal', 'Light out of charcoal', 'Astra', [1],
  'A page is black with charcoal. One huge eraser sweeps through and leaves a clean, bright curve.',
  'Lifting light out of charcoal is a classic exercise, and the contrast is as strong as it gets.',
  'It shows a big eraser more than speed, and charcoal already has its own clips on the stage above.', False),
 ('flourish', 'Catch the turn', 'Astra', [1],
  'A pen whips through a tight flourish. The ink stays right at the tip through every turn.',
  'Lag shows up in fast turns, and every artist knows the feeling of a line that trails behind.',
  'A video can’t prove how something feels in the hand, and it looks like an ink clip.', False),
 ('stir', 'Stir Jupiter', 'Astra and Neon, with my picture', [4],
  'A NASA photo map of Jupiter’s cloud bands. A big Liquify brush drags the storms into new swirls, and the picture follows without a pause.',
  'The clouds look stirred already, so stirring them further feels natural. It is the most beautiful of the ten in motion.',
  'It repeats the Liquify tab, and both reviewers thought it could pass for poured paint or marble.', False),
 ('light', 'Dusk to noon', 'Neon and Astra', [4],
  'One finger slides across a mountain photo, and the light changes from dusk to noon under it.',
  'There is no before and after and no progress bar. The whole photo simply follows the finger.',
  'Every photo app shows this, and the Photo tab already has clips like it.', False),
 ('ribbon', 'Three screens at once', 'Mine', [3],
  'A phone, a tablet and a computer each paint their own picture to the same beat. No screen falls behind.',
  'It is the quickest way to say “on everything you own”.',
  'Both reviewers found it contrived. It is close to an advert, and the workspace section right below shows the same three devices.', False),
]
POINTS = {1: ('Your hand never waits', 'The paint stays under the pen, however big the brush.'),
          2: ('Huge pictures feel light', 'Zoom from a whole city to one window and it is sharp all the way.'),
          3: ('Your phone runs the real thing', 'The same brushes, wet paint included.'),
          4: ('Big changes happen as you make them', 'You see the result while you drag, with no progress bar.')}
DESK = ['Mac mini', 'NVIDIA RTX PRO', 'AMD Radeon 780M', 'Intel Iris Xe', 'Surface Pro', 'Wacom Cintiq Pro']
MOBILE = ['iPad Pro', 'Samsung Galaxy Tab S7', 'Wacom MovinkPad Pro 14', 'Huion Kamvas Pad 12', 'XP-Pen Magic Note Pad', 'TCL NXTPAPER 14', 'Lenovo Idea Tab', 'RubensTab T8', 'iPhone 11', 'iPad Air', 'Wacom MovinkPad 11', 'TCL NXTPAPER 11', 'Samsung Galaxy Note10']
esc = html.escape
for name, *_ in IDEAS:
    for end in ('.webm', '.webp', '-strip.webp'): shutil.copy2(HERE / 'mock' / (name + end), OUT / 'v' / (name + end))
clip = lambda n, extra='': f'<video {extra} muted loop playsinline preload="none" poster="v/{n}.webp" src="v/{n}.webm" width="1280" height="720"></video>'
picks = ''.join(f'<button type="button" data-pick="{n}" aria-pressed="{"true" if n == "paris" else "false"}"><img src="v/{n}.webp" alt="" width="1280" height="720" loading="lazy"><span>{esc(title)}</span></button>' for n, title, *_ in IDEAS)
cards = ''.join(f'''
<article class="idea" id="{n}">
  <div class="show"><div class="frame">{clip(n, f'aria-label="Mock-up: {esc(title)}"')}</div><img class="strip" src="v/{n}-strip.webp" alt="Four moments from the mock-up" width="1920" height="270" loading="lazy"></div>
  <div class="say"><h3>{esc(title)}</h3><p class="from">From: {esc(who)}</p><p>{esc(what)}</p>
  <dl><dt>What it shows</dt><dd>{esc('. '.join(POINTS[p][0] for p in proves))}.</dd><dt>Why it isn’t contrived</dt><dd>{esc(why)}</dd><dt>Watch out for</dt><dd>{esc(risk)}</dd></dl></div>
</article>''' for n, title, who, proves, what, why, risk, _ in IDEAS)
chips = lambda items: ''.join(f'<li>{i}</li>' for i in items)
page = (HERE / 'page.html').read_text()
for key, value in dict(PICKS=picks, CARDS=cards, HERO=clip('paris', 'id="hero" aria-label="The chosen idea playing in the section"'), DESK=chips(DESK), MOBILE=chips(MOBILE), PARIS=clip('paris', 'aria-label="Mock-up: Every roof in Paris"'), SCREENS=clip('screens', 'aria-label="Mock-up: Same paint, two screens"'),
    POINTS=''.join(f'<li><strong>{a}.</strong> {b}</li>' for a, b in POINTS.values()), TRUE=json.dumps([n for n, *_, ok in IDEAS if ok])).items(): page = page.replace('{{' + key + '}}', value)
assert '{{' not in page
(OUT / 'index.html').write_text(page); print(len(page), sum(f.stat().st_size for f in OUT.rglob('*') if f.is_file()) // 1024, 'KB')
