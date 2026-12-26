import math

import numpy as np

from marks import linear, srgb
from motion import Scene
from pens import paced

TAB = 'graphite'
CLIP = 'graphite-crayon'
CHIP = 'Crayon'
SHOWS = 'Thick wax scribbles swung from the elbow: blue, then red, each drifting across the page, and yellow loops on top.'
PLAN = {'stick': 'Crayon', 'lean': [40, 250], 'elbow': 900, 'wax': {'flow': 0.85, 'opacity': 0.93},
        'blue': ['#1f5fd0', 56, [345, 635], [1190, 550], -105, -70, 660, 14, 5], 'red': ['#e5332a', 56, [1000, 225], [1450, 800], 60, -14, 620, 10, 11],
        'yellow': ['#f7b715', 58, [650, 750], [1300, 420], -60, [140, 176], 4.7, 4], 'seconds': [2.75, 2.6], 'gap': 0.2,
        'paper': 'drawing_paper', 'tint': '#fbf8f0', 'relief': 70}


def bowed(start, end, bow):
    a, d = np.array(start, dtype=float), np.array(end, dtype=float) - start
    side = np.array([-d[1], d[0]]) / np.hypot(*d)
    return lambda u: a + d * u + side * bow * 4 * u * (1 - u)


def forearm(start, end, bow, lean, reach, passes, seed, elbow):
    r = np.random.default_rng(seed)
    drift, tips, points = bowed(start, end, bow), [], []
    for i in range(passes + 1):
        u = float(np.clip((i + r.normal(0, 0.13)) / passes, 0, 1))
        arm = reach / 2 * r.uniform(0.84, 1.1) * (0.75 + 0.25 * math.sin(math.pi * min(1, 0.15 + u * 0.9)))
        a = math.radians(lean + r.normal(0, 2.4))
        tips.append(drift(u) + np.array([math.cos(a), math.sin(a)]) * arm * (1 if i % 2 else -1))
    for i, (a, b) in enumerate(zip(tips, tips[1:])):
        length = np.hypot(*(b - a))
        across = np.array([a[1] - b[1], b[0] - a[0]]) / length * (1 if i % 2 else -1)
        points += [a + (b - a) * f + across * length ** 2 / (8 * elbow) * 4 * f * (1 - f) for f in np.linspace(0, 1, 9)[:-1]]
    return np.array(points + [tips[-1]])


def coil(start, end, bow, size, turns, seed):
    r = np.random.default_rng(seed)
    drift, n = bowed(start, end, bow), int(turns * 44)
    knots = np.linspace(0, 1, int(turns * 2) + 2)
    wide, tall, along = (np.interp(np.linspace(0, 1, n), knots, r.normal(0, spread, len(knots))) for spread in (0.13, 0.15, 0.05))
    turned = 2 * math.pi * turns * np.linspace(0, 1, n) + 0.7 * math.pi
    return np.array([drift(u + 0.4 * d) + (size[0] * (1 + w) * math.cos(a), size[1] * (1 + h) * math.sin(a)) for u, a, w, h, d in zip(np.linspace(0, 1, n), turned, wide, tall, along)])


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=3, mask=mask)

    def scribble(colour, size, path, seconds, seed, gap, **wax):
        pace = [[0, 1500], [0.08, 2100], [0.45, 2500], [0.9, 2200], [1, 1500]]
        s.lay(plan['stick'], size, linear(colour), paced(path, pace, lambda u, x, y: 0.97, seconds=seconds, corner=90, seed=seed, quicken=0.22, land=0.01, lift=0.01, lean=plan['lean']), gap, **wax)

    swung = lambda colour, size, start, end, bow, lean, reach, passes, seed: (colour, size, forearm(start, end, bow, lean, reach, passes, seed, plan['elbow']))
    for _ in range(2):
        scribble(*swung(*plan['blue']), None, 5, 0.1)
    s.roll()
    scribble(*swung(*plan['red']), plan['seconds'][0], 11, plan['gap'], **plan['wax'])
    colour, size, start, end, bow, reach, turns, seed = plan['yellow']
    scribble(colour, size, coil(start, end, bow, reach, turns, seed), plan['seconds'][1], seed, 0, **plan['wax'])
    return s
