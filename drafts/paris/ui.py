import sys, json
sys.path.insert(0, '/home/USER/code/capycanvas-web/tools/tour-video'); sys.dont_write_bytecode = True
import film as F
app = F.Film('/mnt/localssd/tabs/bin/capy-film', '/mnt/localssd/store-native/app-brushes/tools/gpu-pick', scale=2, loop_s=30)
app.open('/mnt/localssd/speed/art/paris-quarter.jpg'); app.act('select_brush', id=1)
app.show(('navigator', (1440, 60), (440, 380)), ('sizes', (60, 60)), ('tool_settings', (60, 480))); app.fit()
app.wait(.3); app.film()
s = app.state(); print(s['canvas'], s['camera'], list(s))
for n in app.controls():
    if n['label'] and n['rect'][2] > 0: print(n['role'], '|', n['label'], '|', n.get('value'), [round(v) for v in n['rect']])
app.ask('shot', file='/mnt/localssd/speed/ui/first.png') if False else None
import shutil
from pathlib import Path
out = Path('/mnt/localssd/speed/ui/a'); shutil.rmtree(out, ignore_errors=True); app.frames = out; app.wait(.3); app.film(hold=True)
app.close()
