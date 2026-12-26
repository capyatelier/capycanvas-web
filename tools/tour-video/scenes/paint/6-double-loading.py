import math

import numpy as np

from kits.painting import pull, second, sheet
from motion import catmull

TAB = 'paint'
CLIP = 'paint-double-loading'
CHIP = 'Double loading'
SHOWS = 'Short, overlapping strokes build a rope. The brush carries a light and a dark color side by side, so every strand comes out shaded in one stroke.'
PLAN = {'ground': '#16302f', 'long': 250, 'step': 116, 'lean': 0.62, 'seconds': 0.29,
        'laid': [[[214, 186, 226, 236, 196], 118, ['#fbe9c8', '#f7dcae', '#fdf1da'], ['#c98a2e', '#b87722', '#d79c42'], 21],
                 [[880, 862, 836, 868, 896], 134, ['#d5eadf', '#c3e0d6', '#e6f3ea'], ['#2f7f7c', '#266c6e', '#3f918a'], 9]],
        'painted': [[528, 552, 524, 552, 530], 126, ['#f7d5c6', '#f3c3b0', '#fbe4d8'], ['#b64a3e', '#a23c36', '#c65c4a'], 34], 'ready': 2}
STRAND = [(-0.62, -0.40), (-0.34, -0.42), (0, 0), (0.34, 0.42), (0.62, 0.40)]


def build(plan, mask):
    s = sheet('hot_press', plan['ground'], 30, seed=4)

    def strands(rows, width, lights, darks, seed):
        path = np.array(catmull(list(zip((-140, 470, 930, 1460, 2060), rows))))
        along = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(path, axis=0).T))])
        point = lambda at: np.array([np.interp(at, along, path[:, 0]), np.interp(at, along, path[:, 1])])
        r = np.random.default_rng(seed)
        at, grip = 0, 0.0
        while at < along[-1]:
            way = point(min(at + 6, along[-1])) - point(max(at - 6, 0))
            way = way / np.hypot(*way)
            side = np.array([-way[1], way[0]])
            grip = 0.7 * grip + r.normal(0, 0.055)
            size = 1 + grip + r.normal(0, 0.03)
            long, lean, bow = plan['long'] * size * r.uniform(0.94, 1.08), plan['lean'] * r.uniform(0.88, 1.14), r.normal(0, 0.05)
            shift = r.normal(0, 4, 2)
            points = [tuple(point(at) + shift + way * long * (u + bow * v) + side * long * lean * (v - bow * math.cos(3 * u)) + r.normal(0, 3.5, 2)) for u, v in STRAND]
            yield points, width * size * r.uniform(0.92, 1.08), r.choice(lights), r.choice(darks), r.uniform(0.85, 1.2), r.uniform(0.3, 0.52)
            at += plan['step'] * size * r.uniform(0.88, 1.08)

    def lay(points, width, light, dark, pace, press):
        pull(s, 'DoubleLoadedAcrylicFlat', width, light, points, plan['seconds'] * pace, 0.03,
             lambda u, x, y: press + (1 - press) * math.sin(math.pi * min(1, max(0, u))) ** 0.6, settings=second(dark), thin=0.05, force=1.0, land=0.02, lift=0.03)

    for rope in plan['laid']:
        for strand in strands(*rope):
            lay(*strand)
    for k, strand in enumerate(strands(*plan['painted'])):
        if k == plan['ready']:
            s.roll()
        lay(*strand)
    return s
