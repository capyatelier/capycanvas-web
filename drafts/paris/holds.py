import sys, hashlib, json
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw
def load(f): return np.asarray(Image.open(f).convert('RGB').resize((640, 360)))[:, :].astype(np.int16)
def work(folder, out, start=0):
    files = sorted(Path(folder).glob('*.png'))
    with ProcessPoolExecutor(6) as pool: im = list(pool.map(load, files, chunksize=16))
    same = [np.abs(a - b).max() <= 3 for a, b in zip(im, im[1:])]; runs, n = [], 1
    for k, s in enumerate(same + [False]):
        if s: n += 1
        else:
            if n >= 3 and k / 30 > start: runs.append((round((k - n + 1) / 30, 2), n))
            n = 1
    print(folder, len(files), 'frames; holds of 3+ frames (s, frames):', runs)
    changed = [k for k, s in enumerate(same) if not s]; print('last change at', round((changed[-1] + 1) / 30, 2) if changed else None)
    pick = np.linspace(395, len(files) - 1, 16).astype(int); s = Image.new('RGB', (4 * 480, 4 * 272))
    for i, k in enumerate(pick):
        p = Image.open(files[k]).convert('RGB').resize((478, 269)); ImageDraw.Draw(p).text((220, 4), f'{k / 30:.2f}', fill='blue'); s.paste(p, (i % 4 * 480, i // 4 * 272))
    s.save(out, quality=86)
if __name__ == '__main__': work(sys.argv[1], sys.argv[2])
