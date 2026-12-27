import sys, shutil
sys.path.insert(0, '/mnt/localssd/speed'); sys.dont_write_bytecode = True
from pathlib import Path
from PIL import Image
from fingers import Hands
from kits.bars import typed, bars, on_bar
from kits.photo import middle
kind = sys.argv[1]
app = Hands(scale=2, loop_s=60, **({'side': 200} if kind == 'bar' else {}))
if kind == 'bar': bars(app, tools=True)
app.open('/mnt/localssd/speed/art/paris-quarter.jpg'); app.act('select_brush', id=1); app.layer('new', group=False, clipped=False)
if kind == 'bar': on_bar(app, 'brush/1', ['size'], ['smoothing']); app.show(('navigator', (1470, 650), (420, 400)))
else: app.show(('navigator', (1470, 650), (420, 400)), ('tool_settings', (60, 40), (520, 190)))
app.fit(); app.act('set_zoom', zoom=1920 / 8923)
out = Path(f'/mnt/localssd/speed/ui/{kind}'); shutil.rmtree(out, ignore_errors=True); app.frames = out; app.wait(.2); app.film(hold=True)
field = lambda: next(n for n in app.controls() if n['label'] == 'Edit Brush size'); print(field())
app.tap(middle(field()['rect'])); app.wait(.35); app.film(); typed(app, '100'); app.wait(.05); app.film(); typed(app, '00'); app.wait(.1); app.film(); print(field()['value'])
app.cue(app.t, key={'keysym': 0xff0d, 'text': '\r', 'modifiers': []}); app.wait(.4); app.film(); print(field()['value'])
app.cue(app.t, pen={'phase': 'hover', 'at': app.on(760, 560), 'pressure': 0.0, 'tilt': [0, 0]}); app.wait(.3); app.film(); app.dot_all(out); print(app.shown); app.close()
