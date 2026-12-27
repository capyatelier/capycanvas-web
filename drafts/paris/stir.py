import shoot, shutil, sys, math
from pathlib import Path
import numpy as np
import film as F
from kits.liquify import glide, liquify
from pens import trace
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
src = Path('/mnt/localssd/speed/art/view/jupiter.png')
im = Image.open(next(Path('/mnt/localssd/speed/art/jupiter').glob('*.jpg'))).convert('RGB').crop((330, 470, 2474, 1676)).resize((2400, 1350), Image.LANCZOS)
im = Image.eval(im, lambda v: round(255 * min(1, max(0, (v / 255 - .5) * 1.18 + .5)))); im.save(src)
app = F.Film('/mnt/localssd/tabs/bin/capy-film', '/mnt/localssd/store-native/app-brushes/tools/gpu-pick', scale=2, loop_s=8.0)
out = Path('/mnt/localssd/speed/frames/stir'); shutil.rmtree(out, ignore_errors=True); app.frames = out
app.open(src); app.fit(zoom=.8)
liquify(app, 12, 640, spacing=.01)
app.fit(zoom=.8)
app.wait(.3)
pens = []
def go(points, seconds):
    s = trace(points, seconds=seconds, force=1, thin=.05)
    pens.append([app.t + .12, [p[:4] for p in s], 640 * .8]); glide(app, s, gap=.12)
go([(300, 330), (720, 250), (1120, 380), (1200, 640), (980, 800), (760, 690), (800, 500), (1000, 470)], 2.2)
go([(1240, 830), (1560, 760), (1720, 520), (1540, 330), (1330, 430), (1420, 610)], 1.7)
go([(240, 820), (560, 900), (900, 850), (1250, 930)], 1.0)
end = app.finish(); app.close()
import json; (out / 'pen.json').write_text(json.dumps(pens)); print('stir', app.shown, end)
