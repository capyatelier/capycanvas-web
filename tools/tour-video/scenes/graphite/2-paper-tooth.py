import numpy as np

from kits.graphite import side_by_side
from marks import linear, srgb, textured
from motion import Scene
from pens import paced

TAB = 'graphite'
CLIP = 'graphite-paper-tooth'
CHIP = 'Paper tooth'
SHOWS = 'The same strokes cross laid, cold-press, torchon and canvas paper, and each paper shows its own grain.'
PLAN = {'papers': ['ingres', 'cold_press', 'torchon', 'canvas'], 'edges': [600, 960, 1320], 'stick': 'PastelBlock', 'size': 205, 'graphite': '#2f2f33', 'lean': [30, 250],
        'top': 158, 'step': 150, 'force': [0.82, 0.105], 'seconds': [0.98, 0.9, 0.92, 0.82, 0.86, 0.78], 'gap': 0.05, 'tint': '#f3ece0', 'relief': 100, 'paper_seed': 4}


def film(app, plan):
    side_by_side(app, [strokes_on(paper, plan) for paper in plan['papers']], plan['edges'])


def strokes_on(paper, plan):
    s = Scene(paper=paper, tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=plan['paper_seed'])
    s.roll()
    r = np.random.default_rng(6)
    for k, seconds in enumerate(plan['seconds']):
        y, force = plan['top'] + plan['step'] * k, plan['force'][0] - plan['force'][1] * k
        path = [(190 + r.uniform(0, 30), y + 8), (720, y - 6), (1220, y + 7), (1735 - r.uniform(0, 40), y - 5)][::-1 if k % 2 else 1]
        s.lay(plan['stick'], plan['size'], linear(plan['graphite']), paced(path, [[0, 900], [0.15, 1800], [0.85, 2100], [1, 1200]], textured(force, 0.1, k, 300), seconds=seconds,
                                                                          like=(142, 160)[k % 2], seed=k, land=0.02, lift=0.04, lean=plan['lean']), plan['gap'])
    return s
