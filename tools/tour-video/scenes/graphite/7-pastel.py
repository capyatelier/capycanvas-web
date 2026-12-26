import numpy as np

from marks import linear, srgb, textured
from motion import Scene
from pens import paced

TAB = 'graphite'
CLIP = 'graphite-pastel'
CHIP = 'Pastel'
SHOWS = 'Nine clean bars of soft pastel, one pull each, every one taller than the last.'
PLAN = {'stick': 'PastelBlock', 'size': 140, 'force': 0.92, 'lean': [30, 250], 'colours': ['#3b5fa8', '#3c8fb0', '#58b7a6', '#a9cf7a', '#f6cf5c', '#f2a03f', '#ea6f45', '#d8455a', '#a8387a'],
        'left': 300, 'step': 165, 'floor': 860, 'heights': [116, 80], 'speeds': [700, 900, 1000, 1250, 1300, 1500, 1500, 1750, 1700], 'gaps': [0.14, 0.12, 0.1, 0.14, 0.1, 0.12, 0.16, 0.1, 0],
        'paper': 'sanded_pastel', 'tint': '#1d2033', 'relief': 90}


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=3, mask=mask)
    r = np.random.default_rng(4)
    for k, (colour, speed, gap) in enumerate(zip(plan['colours'], plan['speeds'], plan['gaps'])):
        x, tall = plan['left'] + plan['step'] * k, plan['heights'][0] + plan['heights'][1] * k
        path = [(x + r.normal(0, 3), plan['floor'] + r.normal(0, 4)), (x + 4, plan['floor'] - tall / 2), (x + r.normal(0, 3), plan['floor'] - tall)]
        s.lay(plan['stick'], plan['size'], linear(colour),
              paced(path, [[0, 380], [0.25, speed], [0.8, speed * 1.1], [1, 600]], textured(plan['force'], 0.12, 7 * k, 200), like=(142, 160)[k % 2], seed=k, land=0.05, lean=plan['lean']), gap)
    return s
