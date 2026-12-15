import math

import numpy as np

from marks import linear, srgb, textured
from motion import Scene

TAB = 'blending'
CLIP = 'blending-crystal-blender'
CHIP = 'Crystal Blender'
SHOWS = 'Two sets of thick concentric rings on a dark ground, a large one of gold, coral, magenta, violet and teal and a smaller one beside it, each worked with a quick spiral that stays inside it and breaks the rings into crystal facets, finer on the small one.'
PLAN = {'line': 'OpaqueGouache', 'width': 78, 'speed': 1700, 'pressure': 0.8, 'reach': 0.2, 'paper': 'hot_press', 'tint': '#15161f', 'relief': 30,
        'sets': [{'centre': [650, 352], 'radii': [238, 180, 124, 72, 28], 'colours': ['#f0b84a', '#e5603f', '#c2367f', '#5a3aa8', '#16a3a0'], 'size': 150, 'cell': 0.55, 'swirl': [30, 190, 3.2]},
                 {'centre': [1330, 330], 'radii': [150, 102, 62, 36], 'colours': ['#16a3a0', '#f0b84a', '#c2367f', '#5a3aa8'], 'size': 95, 'cell': 0.28, 'swirl': [18, 118, 3.4]}]}

def ring(cx, cy, radius, seed):
    r = np.random.default_rng(seed)
    a0, turns = r.uniform(0, 2 * math.pi), 1.08 if radius > 60 else 2.2
    waves = [(r.uniform(0.02, 0.05), r.integers(2, 5), r.uniform(0, 2 * math.pi)) for _ in range(2)]
    pts = []
    for u in np.linspace(0, 1, max(60, int(radius * turns * 0.6))):
        a = a0 + 2 * math.pi * turns * u
        g = (1 + sum(w * math.sin(f * a + p) for w, f, p in waves)) * (0.45 + 0.55 * min(1, u * 3) if radius <= 60 else 1)
        pts.append((cx + radius * g * math.cos(a), cy + radius * 0.96 * g * math.sin(a)))
    return pts


def swirl(cx, cy, inner, outer, turns, seed, n=520):
    r = np.random.default_rng(seed)
    a0, k1 = r.uniform(0, 2 * math.pi), r.uniform(0.04, 0.08)
    pts = []
    for u in np.linspace(0, 1, n):
        a = a0 + 2 * math.pi * turns * u
        g = (inner + (outer - inner) * u ** 0.7) * (1 + k1 * math.sin(2 * a + seed))
        pts.append((cx + g * math.cos(a), cy + 0.94 * g * math.sin(a)))
    return pts


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=None, mask=mask)
    for j, rings in enumerate(plan['sets']):
        cx, cy = rings['centre']
        for k, (radius, colour) in enumerate(zip(rings['radii'], rings['colours'])):
            s.add(plan['line'], plan['width'] * (1 + 0.1 * (k % 2)), linear(colour), ring(cx, cy, radius, 40 + 20 * j + k), 1100,
                  lambda u, x, y, n=max(3, round(radius / 45)), p=k, cx=cx, cy=cy: 0.88 * (1 + 0.15 * math.sin(n * math.atan2(y - cy, x - cx) + p)), 0.12, exit=0.3)
    s.roll()
    for j, rings in enumerate(plan['sets']):
        cx, cy = rings['centre']
        inner, outer, turns = rings['swirl']
        s.add('CrystalBlender', rings['size'], [0, 0, 0], swirl(cx, cy, inner, outer, turns, 7 + j), plan['speed'], textured(plan['pressure'], 0.3, 7 + j, 80), 0.15,
              **{'blender.scale': rings['cell'], 'blender.reach': plan['reach']})
    return s
