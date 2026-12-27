import math, sys, time, shutil
sys.path.insert(0, '/home/USER/code/capycanvas-web/tools/tour-video'); sys.dont_write_bytecode = True
from pathlib import Path
import film as F
from pens import trace
app = F.Film('/mnt/localssd/tabs/bin/capy-film', '/mnt/localssd/store-native/app-brushes/tools/gpu-pick', scale=2, loop_s=20)
t = time.time(); app.open('/mnt/localssd/speed/art/starry-night.jpg'); print('open', round(time.time() - t, 1), app.state()['canvas'], flush=True)
app.act('select_brush', id=1); app.show(); app.fit(); w, h = app.state()['canvas']; far = 1920 / w; app.act('set_zoom', zoom=far)
app.layer('add_drawing_layer') if '--layer' in sys.argv else None
app.act('set_brush_size', value=10000); app.color((.96, .56, .54))
out = Path('/mnt/localssd/speed/frames/real'); shutil.rmtree(out, ignore_errors=True); app.frames = out
app.wait(.2); app.film(hold=True)
for name, a, b in (('in', far, 1.0), ('out', 1.0, far), ('in again', far, 1.0), ('out again', 1.0, far)):
    app.sweep(lambda v: {'type': 'set_zoom', 'zoom': math.exp(v)}, [(0, math.log(a)), (2.5, math.log(b))]); n = app.t * 30; first = app.shown
    t = time.time(); app.film(); print('zoom', name, 'from frame', first, round(time.time() - t, 2), 's for', round(n / 30, 2), 's of video', flush=True)
app.pen(trace([(-100, 500), (500, 260), (1050, 420), (1250, 820), (1700, 560), (2000, 200)], seconds=2.4, force=1), gap=.5); n = app.t * 30; first = app.shown
t = time.time(); app.film(); print('stroke', round(time.time() - t, 2), 's for', round(n / 30, 2), 's of video', flush=True)
app.close()
