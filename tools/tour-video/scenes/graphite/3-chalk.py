import numpy as np

from marks import linear, srgb, textured
from motion import Scene
from pens import paced

TAB = 'graphite'
CLIP = 'graphite-chalk'
CHIP = 'Chalk'
SHOWS = 'Thick white chalk writes 1 + 1 =, waits, and answers with a big yellow 3.'
ONE = [[0.25, 0.25], [0.55, 0], [0.55, 0.5], [0.53, 1]]
PLAN = {'stick': 'Chalk', 'size': 78, 'force': 0.95, 'lean': [46, 250], 'white': '#f4f1e4', 'yellow': '#f3cf58', 'height': 360, 'width': 330, 'top': 300,
        'white_marks': [[185, ONE, 0.7, 0.12], [423, [[0.12, 0.5], [0.5, 0.5], [0.88, 0.48]], 0.34, 0.13], [423, [[0.5, 0.15], [0.51, 0.5], [0.5, 0.85]], 0.32, 0.18],
                        [741, ONE, 0.62, 0.15], [975, [[0.1, 0.36], [0.5, 0.37], [0.9, 0.34]], 0.34, 0.12], [975, [[0.1, 0.64], [0.5, 0.65], [0.9, 0.62]], 0.36, 0.0]],
        'pause': 0.8, 'answer': [1318, [[0.1, 0.14], [0.45, -0.03], [0.84, 0.2], [0.44, 0.47], [0.93, 0.74], [0.5, 1.05], [0.02, 0.88]], 1.4, 88], 'seed': 6,
        'paper': 'chalkboard', 'tint': '#26332f', 'relief': 80}


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=3, mask=mask)
    r = np.random.default_rng(plan['seed'])

    def write(x, shape, seconds, size, colour, seed, scale=1.0):
        spot = [x, plan['top'] - plan['height'] * (scale - 1) / 2]
        path = [(spot[0] + plan['width'] * px * scale + r.normal(0, 5), spot[1] + plan['height'] * py * scale + r.normal(0, 5)) for px, py in shape]
        pace = [[0, 260], [0.2, 800], [0.75, 920], [1, 420]]
        s.lay(plan['stick'], size, linear(colour), paced(path, pace, textured(plan['force'], 0.1, seed, 90), seconds=seconds, corner=70, seed=seed, land=0.04, lift=0.12, lean=plan['lean']))

    for k, (x, shape, seconds, gap) in enumerate(plan['white_marks']):
        write(x, shape, seconds, plan['size'], plan['white'], k)
        s.t += gap
    s.t += plan['pause']
    x, shape, seconds, size = plan['answer']
    write(x, shape, seconds, size, plan['yellow'], 9, scale=1.07)
    return s
