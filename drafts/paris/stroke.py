import sys, time, shutil
sys.path.insert(0, '/home/USER/code/capycanvas-web/tools/tour-video'); sys.dont_write_bytecode = True
from pathlib import Path
import film as F
from pens import trace
where, *sizes = sys.argv[1:]
app = F.Film('/mnt/localssd/tabs/bin/capy-film', '/mnt/localssd/store-native/app-brushes/tools/gpu-pick', scale=2, loop_s=60)
if where != 'dry': app.open('/mnt/localssd/speed/art/paris-map.jpg')
app.act('select_brush', id=1); app.show(); app.fit(); w, h = app.state()['canvas']; app.act('set_zoom', zoom=1920 / w)
if where != 'photo': app.layer('new', group=False, clipped=False)
app.color((.85, .45, .32))
out = Path(f'/mnt/localssd/speed/frames/stroke-{where}-{sizes[-1]}'); shutil.rmtree(out, ignore_errors=True); app.frames = out
app.wait(.2); app.film(hold=True); t = time.time(); app.wait(2.7); app.film(); print(where, 'still picture', round(time.time() - t, 2), 's for 2.7 s', flush=True)
for n, size in enumerate(map(int, sizes)):
    app.act('set_brush_size', value=size); y = 60 * n
    app.pen(trace([(-100, 500 + y), (500, 260 + y), (1050, 420 + y), (1250, 820 - y), (1700, 560), (2000, 200 + y)], seconds=2.4, force=1), gap=.3)
    first = app.shown; t = time.time(); app.film(); print(where, size, 'px', round(time.time() - t, 2), 's for 2.7 s, from frame', first, flush=True)
app.close()
