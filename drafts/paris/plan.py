import sys; sys.path.insert(0, '/mnt/localssd/speed'); sys.dont_write_bytecode = True
from paris import *; from PIL import Image, ImageDraw, ImageChops
import bakes
base = Image.open(ROOT / 'shots/fitmap.png') if (ROOT / 'shots/fitmap.png').exists() else None
if base is None: Image.MAX_IMAGE_PIXELS = None; base = Image.open(ROOT / 'art/city.jpg'); base.draft('RGB', (4461, 3503)); base = base.convert('RGB').resize((1920, 1508), Image.LANCZOS); base.save(ROOT / 'shots/fitmap.png')
move = lambda path, dx, dy=0: [(x + dx, y + dy) for x, y in path]
R, G, O = WASHES['rose'], WASHES['green'], WASHES['ochre']
opts = {'seine': tuple(SEINE[k][2] for k in ('rose', 'green', 'ochre'))}
s = Image.new('RGB', (1920, 1082))
for i, (n, paths) in enumerate(opts.items()):
    im = base
    for (c, size, _, sec), path in zip((R, G, O), paths):
        coat = Image.new('RGB', base.size, 'white'); g = ImageDraw.Draw(coat); f = tuple(round(255 * v) for v in c); r = size / Q / 2
        for x, y in laid((c, size, path, sec))[2][::2]: g.ellipse([x / Q - r, y / Q - r, x / Q + r, y / Q + r], fill=f)
        im = ImageChops.multiply(im, coat)
    d = ImageDraw.Draw(im); d.rectangle([985 - 52, 628 - 29, 985 + 52, 628 + 29], outline='red', width=3); s.paste(im.crop((0, 89, 1920, 1169)).resize((1920, 1080)), (0, 0))
s.save(ROOT / 'shots/plan.png')
