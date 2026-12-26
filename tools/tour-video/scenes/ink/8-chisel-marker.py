import numpy as np

from marks import linear, srgb, textured
from motion import Scene
from pens import paced

TAB = 'ink'
CLIP = 'ink-chisel-marker'
CHIP = 'Chisel Marker'
SHOWS = 'Seven see-through marker strokes, woven, and every crossing makes a new color.'
PLAN = {'pen': 'Chisel', 'size': 210, 'scale': 0.92, 'middle': [950, 540], 'to': [960, 525], 'press': 0.95,
        'strokes': [['#f0b429', [[250, 250], [900, 230], [1660, 260]], 1900, 0.1], ['#e8573f', [[1660, 470], [1000, 500], [260, 450]], 2100, 0.12],
                    ['#2f8f9d', [[250, 700], [900, 690], [1660, 720]], 1800, 0.24], ['#e8573f', [[480, 120], [500, 540], [470, 960]], 1700, 0.1],
                    ['#2f8f9d', [[820, 960], [850, 540], [830, 120]], 1550, 0.1], ['#f0b429', [[1180, 120], [1160, 540], [1190, 960]], 1800, 0.12],
                    ['#33427f', [[1500, 960], [1520, 540], [1490, 120]], 1500, 0.0]],
        'paper': 'bristol', 'tint': '#fbf8f1', 'relief': 40}


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=3, mask=mask)
    for k, (colour, points, speed, gap) in enumerate(plan['strokes']):
        path = (np.array(points) - plan['middle']) * plan['scale'] + plan['to']
        s.lay(plan['pen'], plan['size'] * plan['scale'], linear(colour),
              paced(path, [[0, 600], [0.12, speed], [0.8, speed * 1.15], [1, 900]], textured(plan['press'], 0.06, k, 300), like=(142, 160)[k % 2], seed=k), gap)
    return s
