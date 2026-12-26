import numpy as np

from kits.graphite import lay_marks, store_drops
from marks import circling, srgb, textured
from motion import Scene
from pens import paced

TAB = 'graphite'
CLIP = 'graphite-tissue'
CHIP = 'Tissue'
SHOWS = 'A tissue rubs half of a loosely shaded pencil ball to a smooth gradient, and the other half keeps its grain.'
PLAN = {'ball': 1, 'from': [1790, 560], 'to': [905, 480], 'zoom': 1.7, 'radius': 366, 'force': 0.85, 'size': 300, 'pace': 1500,
        'rubs': [[0.28, -0.5, 0.24, 2.2, 3], [0.52, -0.12, 0.27, 2.3, 1], [0.46, 0.26, 0.28, 2.3, 6], [0.2, 0.5, 0.25, 2.1, 15], [0.24, 0.08, 0.27, 2.2, 12]],
        'tissue': {'blender.rate': 6.0, 'wet_mix.pull': 0.7}, 'gap': 0.06, 'seconds': 1.08, 'paper': 'cold_press', 'tint': '#f4f0e6', 'relief': 60}


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=3, mask=mask)
    lay_marks(s, [m for m in store_drops() if m['drop'] == plan['ball'] and m['tool'] != 'BlendingStump'], plan['zoom'], (np.array(plan['from']), np.array(plan['to'])), points=20)
    s.roll()
    for dx, dy, reach, turns, seed in plan['rubs']:
        r = plan['radius']
        path = circling(plan['to'][0] + dx * r, plan['to'][1] + dy * r, reach * r, turns, seed)
        s.lay('Tissue', plan['size'], [0, 0, 0], paced(path, [[0, 900], [0.2, plan['pace']], [0.85, plan['pace']], [1, 900]], textured(plan['force'], 0.15, seed, 60), seconds=plan['seconds'],
                                                       corner=60, seed=seed, land=0.05, lift=0.06, lean=[60, 230]), plan['gap'], **plan['tissue'])
    return s
