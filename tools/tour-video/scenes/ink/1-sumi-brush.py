import math

import numpy as np

from marks import linear, srgb
from motion import Scene
from pens import paced

TAB = 'ink'
CLIP = 'ink-sumi-brush'
CHIP = 'Sumi Brush'
SHOWS = 'One ring in one stroke: the brush lands with a blob of ink, swings round and runs out in streaks.'
PLAN = {'size': 154, 'fill': 1.6, 'seed': 1, 'ink': '#121214', 'at': [955, 490], 'reach': [402, 396], 'from': 125, 'round': 340,
        'lumps': [0.02, 0.0, -0.02, 0.015, 0.03, 0.01, 0.03, 0.0, 0.02, 0.035, 0.05],
        'pace': [[0, 150], [0.05, 300], [0.14, 460], [0.35, 680], [0.7, 1500], [0.93, 2300], [1, 1500]],
        'press': [[0, 0.95], [0.03, 0.95], [0.08, 1.0], [0.15, 0.95], [0.35, 0.74], [0.6, 0.58], [0.8, 0.66], [0.93, 0.82], [1, 0.3]],
        'paper': 'washi', 'tint': '#f3ecdd', 'relief': 40, 'loop_s': 6.5}


def ring(at, reach, start, turn, lumps):
    angles = np.radians(np.linspace(start, start + turn, len(lumps)))
    return [(at[0] + reach[0] * (1 + g) * math.cos(a), at[1] + reach[1] * (1 + g) * math.sin(a)) for a, g in zip(angles, lumps)]


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=3, loop_s=plan['loop_s'], mask=mask)
    shares, levels = zip(*plan['press'])
    path = ring(plan['at'], plan['reach'], plan['from'], plan['round'], plan['lumps'])
    s.lay('Sumi', plan['size'], linear(plan['ink']), paced(path, plan['pace'], lambda u, x, y: np.interp(u, shares, levels), lift=0.02, seed=plan['seed']), **{'grain.contact_fill': plan['fill']})
    return s
