import numpy as np

from marks import linear, srgb
from motion import Scene
from pens import paced

TAB = 'ink'
CLIP = 'ink-dry-ink'
CHIP = 'Dry Ink'
SHOWS = 'Two fast strokes cross. The hairs split, and the paper shows through as the ink runs out.'
PLAN = {'brush': 'FlyingWhite', 'scale': 0.93, 'middle': [975, 520], 'to': [985, 500],
        'strokes': [['#121216', 560, [[250, 290], [760, 250], [1260, 420], [1700, 800]], [[0, 350], [0.12, 1000], [0.45, 2500], [0.8, 2900], [1, 2000]], [[0, 0.62], [0.12, 0.74], [0.45, 0.62], [0.75, 0.5], [1, 0.2]], 1, 0.12],
                    ['#a4262f', 420, [[1640, 200], [1240, 400], [800, 720], [330, 880]], [[0, 350], [0.12, 1100], [0.5, 2800], [0.85, 3200], [1, 2200]], [[0, 0.7], [0.15, 0.74], [0.5, 0.6], [0.75, 0.45], [1, 0.12]], 2, 0.0]],
        'paper': 'hot_press', 'tint': '#f3ead8', 'relief': 60, 'loop_s': 5.0}


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=3, loop_s=plan['loop_s'], mask=mask)
    for colour, width, points, pace, press, seed, gap in plan['strokes']:
        path = (np.array(points) - plan['middle']) * plan['scale'] + plan['to']
        s.lay(plan['brush'], width * plan['scale'], linear(colour), paced(path, pace, lambda u, x, y, press=press: np.interp(u, *zip(*press)), seed=seed, land=0.05, lift=0.08), gap)
    return s
