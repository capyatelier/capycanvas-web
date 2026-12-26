import math

from marks import linear, srgb
from motion import Scene
from pens import paced

TAB = 'ink'
CLIP = 'ink-blotty-ink'
CHIP = 'Blotty Ink'
SHOWS = 'Three moving strokes with torn edges that swell where the pen presses and thin to a hair where it lifts.'
PLAN = {'pen': 'BlottyInkFlooded', 'scale': 0.94, 'gap': 0.2,
        'strokes': [['#a4262f', 200, [[1690, 250], [1330, 330], [900, 220], [540, 290], [240, 230]], [0.3, 0.21, 0.88], [[0, 420], [0.3, 800], [0.6, 1400], [1, 1500]], 142],
                    ['#121216', 260, [[230, 530], [620, 610], [1000, 510], [1400, 630], [1690, 550]], [0.42, 0.26, 0.95], [[0, 400], [0.35, 800], [0.7, 1200], [1, 1500]], 137],
                    ['#1d3b66', 170, [[1640, 860], [1250, 800], [880, 890], [540, 830], [280, 880]], [0.2, 0.2, 0.88], [[0, 360], [0.25, 700], [0.6, 1500], [1, 1700]], 160]],
        'paper': 'unryu', 'tint': '#efe6d4', 'relief': 90}


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=3, mask=mask)
    for k, (colour, width, points, (peak, reach, top), pace, like) in enumerate(plan['strokes']):
        path = [(960 + (x - 960) * plan['scale'], 540 + (y - 565) * plan['scale']) for x, y in points]
        swell = lambda u, x, y, peak=peak, reach=reach, top=top: 0.08 + top * math.exp(-((u - peak) / reach) ** 2)
        s.lay(plan['pen'], width * plan['scale'], linear(colour), paced(path, pace, swell, like=like, seed=k, lift=0.02), plan['gap'])
    return s
