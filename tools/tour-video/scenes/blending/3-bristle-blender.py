import math

import numpy as np

from marks import CREAM, lay_lines, passes, textured
from motion import Scene

TAB = 'blending'
CLIP = 'blending-bristle-blender'
CHIP = 'Bristle Blender'
SHOWS = 'Plum and gold laid edge to edge, worked with short strokes back and forth across the border, so bristle streaks pull each colour into the other without turning to mud.'
PLAN = {'line': 'MixingBrush', 'width': 40, 'gap': 26, 'size': 170, 'speed': 800, 'pressure': 0.9, 'reach': 120, 'pitch': 56,
        'scale': 0.8, 'left': [[0.107, 0.0116, 0.0612], [0.1878, 0.0212, 0.107]], 'right': [[0.807, 0.6584, 0.1878], [0.9047, 0.7305, 0.2623]]}
BURSTS = [(262, 390, 3), (430, 625, 8)]


def seam(y):
    return 930 + 0.28 * (y - 450) + 40 * math.sin((y - 250) / 120)


def across(top, bottom, reach, pitch, seed):
    r = np.random.default_rng(seed)
    rows, y = [], top
    while y <= bottom:
        rows.append((seam(y) - reach * r.uniform(0.6, 1.15), seam(y) + reach * r.uniform(0.6, 1.15), y))
        y += pitch * r.uniform(0.85, 1.2)
    return passes(rows, seed, wave=8, reach=1.3)


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    ys = list(range(250, 650, plan['gap']))
    left = [(470 + 40 * math.sin(y / 37), seam(y) + 10, y) for y in ys]
    right = [(seam(y) - 10, 1440 - 50 * math.sin(y / 53 + 1), y) for y in ys]
    lay_lines(s, plan['line'], plan['width'], left, [plan['left'][i % 3 == 1] for i in range(len(left))], seed=3, bow=6)
    lay_lines(s, plan['line'], plan['width'], right, [plan['right'][i % 3 == 2] for i in range(len(right))], seed=4, bow=6)
    s.roll()
    for top, bottom, seed in BURSTS:
        s.add('BristleBlender', plan['size'], [0, 0, 0], across(top, bottom, plan['reach'], plan['pitch'], seed), plan['speed'], textured(plan['pressure'], 0.2, seed, 240), 0.2, **{'blender.scale': plan['scale']})
    return s
