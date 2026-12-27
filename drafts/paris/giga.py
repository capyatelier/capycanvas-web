import sys, time
sys.path.insert(0, '/home/USER/code/capycanvas-web/tools/tour-video')
sys.dont_write_bytecode = True
from pathlib import Path
import film as F
from pens import trace
APP = '/mnt/localssd/store-native/app-brushes/tools/gpu-pick'
import os
picker = APP if os.path.isfile(APP) else APP + '/gpu-pick'
app = F.Film('/mnt/localssd/tabs/bin/capy-film', picker, scale=2)
t = time.time(); app.open(sys.argv[1]); print('open', round(time.time() - t, 1), app.state()['canvas'], flush=True)
frames = Path('/mnt/localssd/speed/shots/giga'); frames.mkdir(parents=True, exist_ok=True)
app.frames = frames
app.act('select_brush', id=int(sys.argv[2])); app.show(); app.fit()
w, h = app.state()['canvas']; fit = max(1920 / w, 1080 / h)
app.camera = None
app.act('set_zoom', zoom=fit); 
t = time.time(); app.wait(0.2); app.film(hold=True); print('first', round(time.time() - t, 1), app.state()['camera'], flush=True)
app.color((0.93, 0.35, 0.18))
for size in (1000, 5000, 10000):
    app.act('set_brush_size', value=size)
    s = trace([(300, 300), (900, 700), (1600, 350)], seconds=1.0, force=1)
    for file in (None, frames):
        app.frames = file
        app.pen(s, gap=0.05); n = app.t * 30
        t = time.time(); (app.film if file else app.run)(); d = time.time() - t
        print('brush', size, 'frames' if file else 'plain', round(d, 2), 's for', round(n), 'video frames', flush=True)
app.close()
