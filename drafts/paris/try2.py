import sys, shutil
sys.path.insert(0, '/mnt/localssd/speed'); sys.dont_write_bytecode = True
from pathlib import Path
from fingers import Hands
from kits.bars import typed, tapped, bars, on_bar
from kits.photo import middle
from pens import trace
app = Hands(scale=2, loop_s=60, side=200); bars(app, tools=True); app.open('/mnt/localssd/speed/art/paris-quarter.jpg'); app.act('select_brush', id=1)
app.layer('new', group=False, clipped=False); app.color((.94, .55, .42)); on_bar(app, 'brush/1', ['size'], ['smoothing'])
app.show(('navigator', (1470, 650), (420, 400))); app.fit(); app.act('set_zoom', zoom=1920 / 8923)
out = Path('/mnt/localssd/speed/ui/c'); shutil.rmtree(out, ignore_errors=True); app.frames = out
app.wait(.3); app.film(hold=True)
for n in app.controls():
    if n['rect'][1] < 140 and n['rect'][2] > 0 and n['rect'][1] > 40: print(n['role'], '|', n['label'], '|', n.get('value'), [round(v) for v in n['rect']])
size = next(n for n in app.controls() if n['label'].startswith('Edit') and 'mooth' not in n['label']); print(size)
app.tap(middle(size['rect'])); app.wait(.3); app.film(); typed(app, '10000'); app.film()
app.cue(app.t, key={'keysym': 0xff0d, 'text': '\r', 'modifiers': []}); app.wait(.4); app.film()
print(next(n for n in app.controls() if n['label'].startswith('Edit') and 'mooth' not in n['label'])['value'], app.shown)
app.act('set_brush_size', value=2500)
app.pen(trace([(-150, 480), (420, 420), (900, 640), (1200, 1150)], seconds=1.6, force=1), gap=.3); app.film(); app.dot_all(out); print(app.shown); app.close()
