import sys
from pathlib import Path
from PIL import Image
rows = [Path(p) for p in sys.argv[2:]]; w, h = 380, 214
s = Image.new('RGB', (5 * w, len(rows) * h))
for r, d in enumerate(rows):
    f = sorted(d.glob('*.png')) or sorted(d.glob('*.jpg'))
    for i, u in enumerate((.12, .3, .5, .72, 1)):
        im = Image.open(f[min(len(f) - 1, round(u * (len(f) - 1)))]).convert('RGB'); im.thumbnail((w - 4, h - 4)); s.paste(im, (i * w, r * h))
s.save(sys.argv[1])
