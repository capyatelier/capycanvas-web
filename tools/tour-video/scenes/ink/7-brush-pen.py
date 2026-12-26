import math

import numpy as np

from marks import linear, srgb
from motion import Scene
from pens import paced

TAB = 'ink'
CLIP = 'ink-brush-pen'
CHIP = 'Brush Pen'
SHOWS = 'Cream and black strokes march across a red page, each swelling and thinning all the way down.'
PLAN = {'pen': 'Fude', 'size': 112, 'inks': ['#16161a', '#f6ead2'], 'count': 12, 'laid': 4, 'speeds': [2100, 1900, 2300, 1800, 2200, 1950, 2400, 1850], 'gaps': [0.1, 0.07, 0.16, 0.08, 0.06, 0.14, 0.08, 0.1],
        'paper': 'hot_press', 'tint': '#c8402c', 'relief': 50}


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=3, mask=mask)
    for k in range(plan['count']):
        if k == plan['laid']:
            s.roll()
        x, speed = 130 + 150 * k, plan['speeds'][k % len(plan['speeds'])]
        path = [(x + 70 * math.sin(t * 5.2 + k * 0.42), 90 + 900 * t) for t in np.linspace(0, 1, 9)][::-1 if k % 2 else 1]
        swell = lambda u, px, py, k=k: 0.12 + 0.86 * abs(math.sin(math.pi * (py / 540 + k * 0.16))) ** 1.4
        s.lay(plan['pen'], plan['size'], linear(plan['inks'][1 if k % 3 else 0]),
              paced(path, [[0, 700], [0.15, speed], [0.85, speed * 1.1], [1, 1100]], swell, like=(142, 160, 137)[k % 3], seed=k, land=0.02, lift=0.1), plan['gaps'][k % len(plan['gaps'])])
    return s
