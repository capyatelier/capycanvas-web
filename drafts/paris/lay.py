import sys
from pathlib import Path
from PIL import Image, ImageDraw
folder, out, every = Path(sys.argv[1]), sys.argv[2], int(sys.argv[3]); lo, hi = (int(v) for v in (sys.argv[4:6] or (0, 10**6)))
files = sorted(folder.glob('*.png'))[lo:hi:every]; cols = 6; w, h = 430, 242
s = Image.new('RGB', (cols * w, -(-len(files) // cols) * h))
for i, f in enumerate(files):
    im = Image.open(f).convert('RGB').resize((w - 4, h - 4)); ImageDraw.Draw(im).text((180, 4), f'{int(f.stem) / 30:.2f}', fill='red'); s.paste(im, (i % cols * w, i // cols * h))
s.save(out, quality=88)
