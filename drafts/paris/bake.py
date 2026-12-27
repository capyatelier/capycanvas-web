import sys, math, json
sys.path.insert(0, '/mnt/localssd/speed'); sys.dont_write_bytecode = True
import numpy as np
from PIL import Image, ImageDraw, ImageChops
from pathlib import Path
Image.MAX_IMAGE_PIXELS = None
ART = Path('/mnt/localssd/speed/art')
def bright():
    im = Image.open(ART / 'paris/paris.bmp')
    ramp = [v for paper in (251, 245, 231) for v in (round(34 + (paper - 34) * min(1, max(0, (k - 52) / 150)) ** .92) for k in range(256))]
    im = im.point(ramp); im.save(ART / 'city.bmp'); im.save(ART / 'city.jpg', quality=90, subsampling=0)
def washed(name, strokes, source='city.bmp', keep=False):
    im = Image.open(ART / source).convert('RGB'); w, h = im.size; coat = Image.new('RGB', ((w + 3) // 4, (h + 3) // 4), 'white'); g = ImageDraw.Draw(coat)
    for colour, size, points in strokes:
        if size == 10000 or tuple(colour) == (.60, .80, .92): below = coat; coat = Image.new('RGB', below.size, 'white'); g = ImageDraw.Draw(coat)
        c = tuple(round(255 * v) for v in colour); r = size / 8
        for (x0, y0), (x1, y1) in zip(points, points[1:]):
            n = max(1, math.ceil(math.hypot(x1 - x0, y1 - y0) / max(size * .02, 3)))
            for k in range(n + 1): x, y = (x0 + (x1 - x0) * k / n) / 4, (y0 + (y1 - y0) * k / n) / 4; g.ellipse([x - r, y - r, x + r, y + r], fill=c)
        if size == 10000 or tuple(colour) == (.60, .80, .92): coat = ImageChops.multiply(below, coat) if tuple(colour) in ((.99, .86, .56), (.60, .80, .92)) else Image.composite(below, coat, ImageChops.invert(ImageChops.subtract(Image.new('L', coat.size, 255), coat.convert('L'))).point(lambda v: 255 if v == 255 else 0)); g = ImageDraw.Draw(coat)
    out = np.asarray(im).copy(); coat = np.asarray(coat)
    def band(y):
        rows = slice(y, min(h, y + 512)); m = np.repeat(np.repeat(coat[y // 4:(rows.stop + 3) // 4], 4, 0), 4, 1)[:rows.stop - y, :w]
        out[rows] = (out[rows].astype(np.uint16) * m + 127) // 255
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(8) as p: list(p.map(band, range(0, h, 512)))
    Image.fromarray(out).save(ART / f'{name}.jpg', quality=90, subsampling=0); print(name, flush=True)
