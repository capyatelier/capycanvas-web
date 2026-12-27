import json, sys, time
sys.path.insert(0, '/home/USER/code/capycanvas-web/tools/tour-video'); sys.dont_write_bytecode = True
from pathlib import Path
import film as F
from pens import trace
file, preset, size, hold = sys.argv[1], sys.argv[2], float(sys.argv[3]), sys.argv[4] == 'hold'
side = int(sys.argv[5]) if len(sys.argv) > 5 else 0
app = F.Film('/mnt/localssd/tabs/bin/capy-film', '/mnt/localssd/store-native/app-brushes/tools/gpu-pick', scale=2, below=0)
app.canvas(side, side) if side else app.open(file)
app.act('select_brush', id=int(preset)); app.show(); app.fit()
w, h = app.state()['canvas']; app.act('set_zoom', zoom=max(1920 / w, 1080 / h))
app.act('set_brush_size', value=size); app.color((0.93, 0.35, 0.18))
name = f"{preset}-{int(size)}-{'hold' if hold else 'free'}-{w}"
out = Path('/mnt/localssd/speed/shots/probe') / name; out.mkdir(parents=True, exist_ok=True)
app.frames = out
app.wait(0.1); app.film(hold=True)
app.pen(trace([(300, 300), (900, 700), (1600, 350)], seconds=1.0, force=1), gap=0.4); frames = round(app.t * 30)
t = time.time(); app.film(hold); took = time.time() - t
app.crop[1] = app.window[1] * 2 - 1080 if hasattr(app, "window") else 0; app.wait(0.1); app.film(hold=True)
print(name, 'set', app.state()['brush'].get('diameter'), round(took, 2), 's for', frames, 'frames', flush=True)
app.close()
