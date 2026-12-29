import json
import os
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

sys.path.insert(0, str(Path(__file__).resolve().parents[4] / 'tools/tour-video'))
from film import dotted  # noqa: E402
from shrink import alike, shrink  # noqa: E402

OUT = Path(sys.argv[1])
WIDTH, HEIGHT, FPS, FADE_S = 1920, 1080, 30, .5
SHOWN = (1280, 720)
SHOWN_LATE_S, STILL_S, JUMP_S = .026, .06, .1
notes = json.loads((OUT / 'notes.json').read_text())
raw = np.memmap(OUT / 'frames.rgb', np.uint8, 'r').reshape(-1, HEIGHT, WIDTH, 3)
taken, dots = np.array(notes['frames'][:len(raw)]), notes['dots']
moved = np.array([dot[0] for dot in dots])
count = int((notes['end'] - notes['start']) * FPS)


def picture(k):
    at = notes['start'] + k / FPS
    i = max(0, int(np.searchsorted(taken, at, 'right')) - 1)
    if i + 1 < len(taken) and taken[i + 1] - taken[i] < STILL_S:
        at = taken[i]
    image = raw[i].astype(np.float32)
    j = int(np.searchsorted(moved, at - SHOWN_LATE_S, 'right')) - 1
    if j >= 0 and dots[j][3]:
        (since, a, down, _), after = dots[j], dots[min(j + 1, len(dots) - 1)]
        glides = after[3] and 0 < after[0] - since <= JUMP_S
        u, b = ((at - SHOWN_LATE_S - since) / (after[0] - since), after[1]) if glides else (0, a)
        dotted(image, [(p + (q - p) * u) * notes['scale'] for p, q in zip(a, b)], down)
    return image


opening, fade = picture(0), round(FADE_S * FPS)
film = subprocess.Popen(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{WIDTH}x{HEIGHT}', '-r', str(FPS), '-i', '-',
                         '-c:v', 'ffv1', '-level', '3', '-slices', '16', '-g', '1', '-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=range=tv:colorspace=bt709', '-an', OUT / 'take.mkv'], stdin=subprocess.PIPE)
for k in range(count):
    a = max(0, k + 1 + fade - count) / fade
    a = a * a * (3 - 2 * a)
    film.stdin.write((picture(k) * (1 - a) + opening * a).round().astype(np.uint8).tobytes())
film.stdin.close()
if film.wait():
    raise SystemExit('ffmpeg failed')
qualities = Path(__file__).resolve().parents[1] / 'quality.json'
known = json.loads(qualities.read_text())
if os.environ.get('DEMO_LOCALE', 'en') == 'en':
    known['brushes'], _ = shrink(OUT / 'take.mkv', OUT / 'brushes.webm', SHOWN)
    qualities.write_text(json.dumps(dict(sorted(known.items())), indent=1) + '\n')
else:
    alike(OUT / 'take.mkv', OUT / 'brushes.webm', known['brushes'], SHOWN)
(OUT / 'take.mkv').unlink()
Image.fromarray(opening.astype(np.uint8)).resize(SHOWN, Image.Resampling.LANCZOS).save(OUT / 'brushes.webp', quality=84, method=6)
clips = Path(__file__).resolve().parents[3] / 'src/data/clips.json'
print(f'{OUT}/brushes.webm and brushes.webp; in {clips.name}: "landing/brushes": {{"seconds": {round(count / FPS, 3)}, "fade": {FADE_S}}}')
print('slowest gap between recorded frames', round(float(np.diff(taken).max()), 3), 's')
