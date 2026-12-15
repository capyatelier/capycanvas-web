import math

import numpy as np

from marks import passes, srgb, textured
from motion import Scene

TAB = 'blending'
CLIP = 'blending-tissue'
CHIP = 'Tissue'
SHOWS = 'A pencil scribble that mixes heavy and light, thick and thin: near-black broad strokes from a tilted pencil on the left, mid-grey broad zigzags through the middle and thin, light upright scribbles over it all, wiped back and forth with a large tissue into a soft grey haze.'
PLAN = {'line': 'ShadingPencil', 'graphite': [0.014, 0.013, 0.012], 'size': 400, 'speed': 1250, 'pressure': 0.85, 'rub': {'blender.rate': 7.0, 'wet_mix.pull': 0.8},
        'marks': [[16, 96, 1.0, 430, 650, 52, [140, 200], [420, 520], 750, 0.35],
                  [16, 84, 0.66, 560, 1000, 50, [190, 300], [460, 580], 850, 0.35],
                  [16, 84, 0.45, 880, 1200, 56, [230, 330], [430, 540], 850, 0.35],
                  [82, 20, 0.65, 380, 620, 44, [150, 260], [440, 570], 700, 0.17],
                  [82, 20, 0.55, 420, 1520, 44, [120, 320], [400, 610], 900, 0.22],
                  [82, 18, 0.42, 600, 1480, 50, [200, 340], [460, 615], 900, 0.22]],
        'lean': -0.18, 'wipes': [[760, 1500, 300], [800, 1470, 390], [770, 1500, 480], [820, 1440, 560]],
        'paper': 'cold_press', 'tint': '#f4f1e8', 'relief': 100}


def zigzag(x0, x1, step, top, bottom, lean, seed):
    r = np.random.default_rng(seed)
    xs, x = [], x0
    while x <= x1:
        xs.append(x)
        x += step * r.uniform(0.85, 1.3)
    pts, down = [], True
    for i, x in enumerate(xs):
        hi, lo = r.uniform(*top), r.uniform(*bottom)
        a, b = (hi, lo) if down else (lo, hi)
        pts += [(x, y) for y in np.linspace(pts[-1][1] if pts else a, b, 48)]
        if i < len(xs) - 1:
            half, side = (xs[i + 1] - x) / 2, 1 if down else -1
            pts += [(x + half - half * math.cos(t), b + side * half * math.sin(t)) for t in np.linspace(0, math.pi, 30)[1:-1]]
        down = not down
    return [(x + lean * (y - 400), y) for x, y in pts]


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=None, mask=mask)
    for k, (tilt, width, level, x0, x1, step, top, bottom, speed, swell) in enumerate(plan['marks']):
        s.hand.tilt = (tilt, 262.0)
        s.add(plan['line'], width, plan['graphite'], zigzag(x0, x1, step, top, bottom, plan['lean'], 10 + k), speed, textured(level, 0.35, 39 + k, 40), 0.12, exit=0.4)
    s.roll()
    s.add('Tissue', plan['size'], [0, 0, 0], passes(plan['wipes'], 4, wave=18, reach=0.9), plan['speed'], textured(plan['pressure'], 0.3, 2, 50), 0.12, **plan['rub'])
    return s
