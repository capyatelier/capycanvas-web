import math

import numpy as np

from marks import circling, linear, srgb, textured
from motion import Scene

TAB = 'blending'
CLIP = 'blending-crystal-blender'
CHIP = 'Crystal Blender'
SHOWS = 'Two sets of thick concentric rings on a dark ground, a large one of gold, coral, magenta, violet and teal and a smaller one lower down to its right, each worked with quick loops that wander, change size, speed up and slow and lift once, staying inside the rings and breaking them into crystal facets, finer on the small one.'
PLAN = {'line': 'OpaqueGouache', 'width': 92, 'speed': 1500, 'pressure': 0.8, 'reach': 0.2, 'paper': 'hot_press', 'tint': '#15161f', 'relief': 30,
        'sets': [{'centre': [700, 322], 'radii': [238, 180, 124, 72, 28], 'colours': ['#f0b84a', '#e5603f', '#c2367f', '#5a3aa8', '#16a3a0'], 'size': 150, 'cell': 0.55, 'swirl': [205, 3.0]},
                 {'centre': [1310, 455], 'radii': [150, 102, 62, 36], 'colours': ['#16a3a0', '#f0b84a', '#c2367f', '#5a3aa8'], 'size': 95, 'cell': 0.28, 'swirl': [132, 3.4]}]}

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


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=None, mask=mask)
    for j, rings in enumerate(plan['sets']):
        cx, cy = rings['centre']
        for k, (radius, colour) in enumerate(zip(rings['radii'], rings['colours'])):
            s.add(plan['line'], plan['width'] * (1 + 0.1 * (k % 2)), linear(colour), ring(cx, cy, radius, 40 + 20 * j + k), 1100,
                  textured(0.88, 0.22, 140 + 10 * j + k, 32), 0.12, exit=0.3)
    s.roll()
    for j, rings in enumerate(plan['sets']):
        cx, cy = rings['centre']
        reach, turns = rings['swirl']
        path = circling(cx, cy, reach, turns, 7 + j, wander=0.1, inner=0.5)
        r = np.random.default_rng(17 + j)
        cut = int(len(path) * r.uniform(0.45, 0.6))
        for k, part in enumerate((path[:cut + 1], path[cut:])):
            count = max(2, int(turns * len(part) / len(path) * 2.5))
            reversals = sorted(((i + r.uniform(0.2, 0.8)) / count, r.uniform(0.35, 0.7)) for i in range(count))
            s.add('CrystalBlender', rings['size'], [0, 0, 0], part, plan['speed'] * r.uniform(0.9, 1.1), textured(plan['pressure'], 0.25, 7 + 3 * j + k, 48), 0.18,
                  exit=r.uniform(0.3, 0.6), reversals=reversals, **{'blender.scale': rings['cell'], 'blender.reach': plan['reach']})
    return s
