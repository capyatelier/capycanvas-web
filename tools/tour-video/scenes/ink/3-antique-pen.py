import math

import numpy as np

from marks import linear, srgb, textured
from motion import Scene
from pens import paced

TAB = 'ink'
CLIP = 'ink-antique-pen'
CHIP = 'Antique Pen'
SHOWS = 'Dark sepia and then rust ink loop across each other on tan paper, the edge crisp while the ink inside runs thick and thin.'
PLAN = {'pen': 'AntiquePen', 'edge_roughness': 0.05, 'scale': 0.92, 'middle': [1055, 545], 'to': [955, 520], 'press': 0.68,
        'lines': [['#2b2118', 104, 540, 350, 420, 0.0, 5, 142, [[0, 700], [0.12, 2000], [0.6, 2500], [0.9, 2300], [1, 1500]], 2.85],
                  ['#8a3b22', 84, 560, 290, 520, 1.7, 6, 160, [[0, 600], [0.15, 1900], [0.7, 2450], [1, 2900]], 2.4]], 'gap': 0.22,
        'paper': 'hot_press', 'tint': '#d9b98a', 'relief': 60}


def loops(cy, amp, x0, phase, across=1000, count=3, squash=0.85):
    t = np.linspace(0, 1, 90)
    a = 2 * math.pi * count * t + phase
    return np.stack([x0 + across * t + amp * 1.05 * np.sin(a), cy + amp * np.cos(a) * (squash + (1 - squash) * np.sin(2 * math.pi * t + phase))], axis=1)


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=3, mask=mask)
    for colour, width, cy, amp, x0, phase, seed, like, pace, seconds in plan['lines']:
        path = (loops(cy, amp, x0, phase) - plan['middle']) * plan['scale'] + plan['to']
        s.lay(plan['pen'], width * plan['scale'], linear(colour), paced(path, pace, textured(plan['press'], 0.5, seed, 260), seconds=seconds, like=like, seed=seed, lift=0.05), plan['gap'],
              edge_roughness=plan['edge_roughness'])
    return s
