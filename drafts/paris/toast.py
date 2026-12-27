import sys
sys.path.insert(0, '/home/USER/code/capycanvas-web/tools/tour-video'); sys.dont_write_bytecode = True
import film as F
from pens import trace
app = F.Film('/mnt/localssd/tabs/bin/capy-film', '/mnt/localssd/store-native/app-brushes/tools/gpu-pick', scale=2)
app.open(sys.argv[1]); app.act('select_brush', id=int(sys.argv[2])); app.show(); app.fit()
w, h = app.state()['canvas']; app.act('set_zoom', zoom=max(1920 / w, 1080 / h))
app.act('set_brush_size', value=float(sys.argv[3])); app.color((0.93, 0.35, 0.18))
app.pen(trace([(300, 300), (900, 700), (1600, 350)], seconds=1.0, force=1)); app.run(hold=len(sys.argv) > 4)
print([n['label'] for n in app.controls() if n['label'] and n['rect'][1] > 500][-8:])
s = app.state(); print({k: s[k] for k in s if k in ('notice', 'message', 'toast', 'status')}, list(s)[:40])
app.close()
