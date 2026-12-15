import math

import numpy as np

from marks import scribble, scrub, srgb, textured
from motion import Scene

TAB = 'blending'
CLIP = 'blending-tissue'
CHIP = 'Tissue'
SHOWS = 'A scribble of graphite from a tilted pencil, heavy and near-black on one side and paler towards the other, with a thin loop from the upright point, rubbed with tissue into a soft grey haze that keeps the grain of the paper.'
PLAN = {'line': 'ShadingPencil', 'width': 84, 'graphite': [0.014, 0.013, 0.012], 'tilted': 16, 'upright': 72, 'size': 260, 'speed': 1100, 'pressure': 0.9, 'rub': {'blender.rate': 7.0, 'wet_mix.pull': 0.8}, 'step': 52, 'lean': 0.12,
        'scribbles': [[470, 700, 0.95], [690, 925, 0.72], [915, 1150, 0.5], [1140, 1380, 0.32], [1370, 1490, 0.2]],
        'paper': 'cold_press', 'tint': '#f4f1e8', 'relief': 100}


def zigzag(x0, x1, step, lean, seed):
    r = np.random.default_rng(seed)
    xs = [x0 + i * step + r.uniform(-8, 8) for i in range(int((x1 - x0) // step) + 1)]
    pts, down = [], True
    for i, x in enumerate(xs):
        a, b = (215 + r.uniform(-20, 70), 580 - r.uniform(-15, 90)) if down else (580 - r.uniform(-15, 90), 215 + r.uniform(-20, 70))
        pts += [(x, y) for y in np.linspace(pts[-1][1] if pts else a, b, 48)]
        if i < len(xs) - 1:
            half, side = (xs[i + 1] - x) / 2, 1 if down else -1
            pts += [(x + half - half * math.cos(t), b + side * half * math.sin(t)) for t in np.linspace(0, math.pi, 30)[1:-1]]
        down = not down
    return [(x + lean * (y - 400), y) for x, y in pts]


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=None, mask=mask)
    s.hand.tilt = (plan['upright'], 262.0)
    s.add(plan['line'], plan['width'] * 0.6, plan['graphite'], scribble(520, 215, 95, 60, 1.15, (60, -20), 3, n=120), 900, textured(0.9, 0.2, 2, 80), 0.15, exit=0.4)
    s.hand.tilt = (plan['tilted'], 262.0)
    for k, (x0, x1, level) in enumerate(plan['scribbles']):
        s.add(plan['line'], plan['width'], plan['graphite'], zigzag(x0, x1, plan['step'], plan['lean'], 10 + k), 900, textured(level, 0.35, 20 + k, 40), 0.12, exit=0.4)
    s.roll()
    s.add('Tissue', plan['size'], [0, 0, 0], scrub((860, 320), (1430, 330), 120, 0.85, 3.2, 4, bow=40), plan['speed'], textured(plan['pressure'], 0.3, 2, 50), 0.12, **plan['rub'])
    s.add('Tissue', plan['size'], [0, 0, 0], scrub((1420, 500), (800, 480), 125, 0.75, 3.0, 9, bow=-30), plan['speed'], textured(plan['pressure'], 0.3, 6, 40), **plan['rub'])
    return s
