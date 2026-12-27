import sys, shutil, time
sys.path.insert(0, '/mnt/localssd/speed'); sys.dont_write_bytecode = True
from pathlib import Path
from fingers import Hands
from kits.bars import typed, tapped
app = Hands(scale=2, loop_s=60); app.open('/mnt/localssd/speed/art/paris-quarter.jpg'); app.act('select_brush', id=1)
app.layer('new', group=False, clipped=False); app.color((.94, .55, .42))
app.show(('navigator', (1440, 60)), ('tool_settings', (60, 60))); app.fit(); app.act('set_zoom', zoom=1920 / 8923)
out = Path('/mnt/localssd/speed/ui/b'); shutil.rmtree(out, ignore_errors=True); app.frames = out
app.wait(.3); app.film(hold=True); print(app.state()['camera'])
app.pinch([(0, 960, 540, 190), (1.0, 960, 560, 820)]); app.film(); print(app.state()['camera']['zoom'])
app.pinch([(0, 700, 700, 420), (1.0, 1200, 380, 420)]); app.film(); print(app.state()['camera'])
app.tap([214, 337]); app.wait(.25); typed(app, '10000'); app.cue(app.t, key={'keysym': 0xff0d, 'text': '\r', 'modifiers': []}); app.wait(.5); app.film()
print([n for n in app.controls() if 'Brush size' in n['label']])
app.dot_all(out); print(app.shown); app.close()
