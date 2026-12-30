import json
import subprocess
import sys
from pathlib import Path

import numpy as np

ASSETS = Path(__file__).parents[3] / 'public/assets'
PICTURE = {'riparium': (20, 115, 8, 120), 'rocket': (22, 100, 80, 158), 'capybara': (40, 86, 60, 132)}
EVERYTHING = (12, 100, 12, 124)
LAG = {'capybara': 1, 'flower': 1, 'jellyfish': 2, 'quick-menus': 1.5}
BRIGHTER = {'jellyfish': .05}


def decode(video, size, *seek):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-threads', '4', *seek, '-i', str(video), '-vf', f'fps=30,scale={size[0]}:{size[1]}', '-pix_fmt', 'gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, size[1], size[0]).astype(float)


def changes(video, scene):
    top, bottom, left, right = PICTURE.get(scene, EVERYTHING)
    clip = decode(video, (160, 120))[:, top:bottom, left:right]
    return np.array([i / 30 for i in range(1, len(clip)) if np.abs(clip[i] - clip[i - 1]).mean() > .35])


def longest_lag(approved, take):
    return max((np.abs(take - time).min() if len(take) else np.inf for time in approved), default=0)


def brighter(approved, take):
    middle = approved[130:440, 130:520]
    shift = min(range(-30, 31), key=lambda right: np.abs(take[130:440, 130 + right:520 + right] - middle).mean())
    return take[130:440, 130 + shift:520 + shift].mean() / middle.mean() - 1


takes, scene = Path(sys.argv[1]), sys.argv[2]
approved = next(ASSETS.glob(f'*/{scene}.webm'))
approved_changes, approved_end = changes(approved, scene), decode(approved, (800, 600), '-sseof', '-0.4')[-1]
for video in sorted(takes.glob(f'*/{scene}/{scene}.webm')):
    take = json.loads(video.with_name('take.json').read_text())
    lag = longest_lag(approved_changes, changes(video, scene))
    end = brighter(approved_end, decode(video, (800, 600), '-sseof', '-0.4')[-1])
    notes = [note for note, wrong in (('pauses', take['longest'] > .45), ('lags', lag > LAG.get(scene, .35)), ('ends differently', abs(end) > BRIGHTER.get(scene, .03))) if wrong]
    print(f"{take['locale']:8} {take['seconds']:5.2f} s  pause {take['longest']:.2f} s  lag {lag:.2f} s  end {end:+.1%}  {take['readings']}  {', '.join(notes) or 'fine'}")
