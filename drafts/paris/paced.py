import math, sys, time, shutil, glob
sys.path.insert(0, '/home/USER/code/capycanvas-web/tools/tour-video'); sys.dont_write_bytecode = True
from pathlib import Path
import film as F
from pens import trace
app = F.Film('/mnt/localssd/tabs/bin/capy-film', '/mnt/localssd/store-native/app-brushes/tools/gpu-pick', scale=2, loop_s=60)
t = time.time(); app.open('/mnt/localssd/speed/art/paris-map.jpg'); print('open', round(time.time() - t, 1), app.state()['canvas'], flush=True)
app.act('select_brush', id=1); app.show(); app.fit(); w, h = app.state()['canvas']; far = 1920 / w; app.act('set_zoom', zoom=far)
app.act('set_brush_size', value=10000); app.color((.85, .45, .32))
out = Path('/mnt/localssd/speed/frames/paced'); shutil.rmtree(out, ignore_errors=True); app.frames = out
app.wait(.2); app.film(hold=True)
def go(name, a, b, seconds):
    first, late, began, steps = app.shown, 0, time.time(), round(seconds * 10)
    for k in range(steps):
        u = lambda q: math.log(a) + (math.log(b) - math.log(a)) * (q * q * (3 - 2 * q))
        app.sweep(lambda v: {'type': 'set_zoom', 'zoom': math.exp(v)}, [(0, u(k / steps)), (.1, u((k + 1) / steps))]); app.film()
        ahead = began + (k + 1) * .1 - time.time(); late = max(late, -ahead); time.sleep(max(0, ahead))
    print(name, 'from frame', first, 'latest by', round(late, 3), 's', flush=True)
go('in', far, 1.0, 3.2); time.sleep(1); go('out', 1.0, far, 3.2); time.sleep(.5); go('in again', far, 1.0, 3.2); time.sleep(1); go('out again', 1.0, far, 3.2)
s = trace([(-100, 500), (500, 260), (1050, 420), (1250, 820), (1700, 560), (2000, 200)], seconds=2.4, force=1)
app.pen(s, gap=.3); n = app.t; t = time.time(); app.film(); print('stroke', round(time.time() - t, 2), 's for', round(n, 2), 's of video', flush=True)
app.close()
