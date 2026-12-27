import sys, subprocess, json; sys.path.insert(0, '/mnt/localssd/speed')
from pathlib import Path
from PIL import Image
import numpy as np
ROOT = Path('/mnt/localssd/speed'); T, OUT = ROOT / 'takes', ROOT / 'page/v'
CUTS = {'paris': (['n1', 'n2', 'n3', 'n4'], []), 'script-1': (['1a', 'green', 'ochre', '1e'], [.2, 2.9, 4.9, 7.9, 12.0, 15.6, 18.6]), 'script-2': (['2a', '2b', '2c'], [.8, 4.2, 7.6, 10.2, 12.6, 15.2, 18.2]), 'script-3': (['3a', 'green', 'ochre', 'river', '3d'], [.9, 2.8, 6.0, 8.2, 11.0, 14.0, 17.5])}
SKIP = {'n1': range(399, 411)}
def frames(name): return [f for take in CUTS[name][0] for k, f in enumerate(sorted((T / take).glob('*.png'))) if k not in SKIP.get(take, ())]
def cut(name, fade=.5):
    files = frames(name); n = len(files); size = (1280, 720); first = np.asarray(Image.open(files[0]).convert('RGB').resize(size, Image.LANCZOS), np.float32); k = round(fade * 30)
    enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1280x720', '-r', '30', '-i', '-', '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuv420p', '-crf', '41', '-b:v', '2800k', '-row-mt', '1', '-cpu-used', '4', '-threads', '4', str(OUT / f'{name}.webm')], stdin=subprocess.PIPE)
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(4) as p:
        for i, im in enumerate(p.map(lambda f: np.asarray(Image.open(f).convert('RGB').resize(size, Image.LANCZOS)), files)):
            u = max(0, (i - (n - k)) / k); enc.stdin.write((im if u == 0 else np.uint8(im * (1 - u) + first * u)).tobytes())
    enc.stdin.close(); enc.wait(); print(name, n, 'frames', round(n / 30, 1), 's', (OUT / f'{name}.webm').stat().st_size // 1024, 'KB', [(t, sum(1 for _ in (T / t).glob('*.png'))) for t in CUTS[name][0]], flush=True)
def sheet(name, every=.8):
    files = frames(name); step = round(every * 30); picks = files[::step]; rows = -(-len(picks) // 6); s = Image.new('RGB', (1920, rows * 200))
    for i, f in enumerate(picks): s.paste(Image.open(f).convert('RGB').resize((318, 179)), ((i % 6) * 320, (i // 6) * 200)); __import__('PIL.ImageDraw').ImageDraw.Draw(s).text(((i % 6) * 320 + 6, (i // 6) * 200 + 182), f'{i * every:.1f}s', fill='white')
    s.save(ROOT / f'shots/{name}.png')
if __name__ == '__main__':
    for name in sys.argv[2:]: {'cut': cut, 'sheet': sheet}[sys.argv[1]](name)
