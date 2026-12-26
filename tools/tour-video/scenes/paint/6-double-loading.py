import math

import numpy as np

from kits.painting import pull, second, sheet
from motion import catmull

TAB = 'paint'
CLIP = 'paint-double-loading'
CHIP = 'Double loading'
SHOWS = 'Short, overlapping strokes build a rope. The brush carries a light and a dark color side by side, so every strand comes out shaded in one stroke.'
PLAN = {'ground': '#16302f', 'width': 128, 'long': 250, 'step': 118, 'lean': 0.62, 'seconds': 0.29,
        'laid': [[235, '#fbe9c8', '#c98a2e'], [850, '#d5eadf', '#2f7f7c']], 'painted': [545, '#f7d5c6', '#b64a3e'], 'ready': 2}
STRAND = [(-0.62, -0.40), (-0.34, -0.42), (0, 0), (0.34, 0.42), (0.62, 0.40)]


def build(plan, mask):
    s = sheet('hot_press', plan['ground'], 30, seed=4)

    def strands(y, light, dark):
        path = np.array(catmull([(-120, y + 20), (480, y - 24), (960, y + 6), (1440, y + 26), (2040, y - 16)]))
        along = np.concatenate([[0], np.cumsum(np.hypot(*np.diff(path, axis=0).T))])
        point = lambda at: np.array([np.interp(at, along, path[:, 0]), np.interp(at, along, path[:, 1])])
        r = np.random.default_rng(y + 20)
        at = 0
        while at < along[-1]:
            way = point(min(at + 6, along[-1])) - point(max(at - 6, 0))
            way = way / np.hypot(*way)
            side = np.array([-way[1], way[0]])
            points = [tuple(point(at) + way * plan['long'] * u + side * plan['long'] * plan['lean'] * v + r.normal(0, 2, 2)) for u, v in STRAND]
            yield points, light, dark
            at += plan['step'] * r.uniform(0.96, 1.04)

    def lay(points, light, dark, k):
        pull(s, 'DoubleLoadedAcrylicFlat', plan['width'], light, points, plan['seconds'] * (1 + 0.12 * math.sin(k * 2.3)), 0.03,
             lambda u, x, y: 0.55 + 0.45 * math.sin(math.pi * min(1, max(0, u))) ** 0.6, settings=second(dark), thin=0.05, force=1.0, land=0.02, lift=0.03)

    for rope in plan['laid']:
        for k, strand in enumerate(strands(*rope)):
            lay(*strand, k)
    for k, strand in enumerate(strands(*plan['painted'])):
        if k == plan['ready']:
            s.roll()
        lay(*strand, k)
    return s
