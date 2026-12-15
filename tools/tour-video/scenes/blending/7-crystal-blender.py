import math

import numpy as np

from marks import linear, passes, srgb, textured
from motion import Scene

TAB = 'blending'
CLIP = 'blending-crystal-blender'
CHIP = 'Crystal Blender'
SHOWS = 'Two sets of thick concentric rings, a large one of gold, coral, magenta, violet and teal and a smaller one beside it, on a dark ground, swept with diagonal passes where they meet that break the rings into crystal facets.'
PLAN = {'line': 'OpaqueGouache', 'centre': [760, 365], 'radii': [250, 190, 132, 78, 30], 'width': 82, 'second': [1340, 300], 'second_radii': [175, 115, 62, 30],
        'second_colours': ['#16a3a0', '#f0b84a', '#c2367f', '#5a3aa8'], 'size': 190, 'speed': 1400, 'pressure': 0.8, 'slant': -0.4, 'cell': 0.55, 'reach': 0.2,
        'colours': ['#f0b84a', '#e5603f', '#c2367f', '#5a3aa8', '#16a3a0'], 'columns': [880, 965, 1050, 1135, 1220, 1300], 'paper': 'hot_press', 'tint': '#15161f', 'relief': 30}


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
    cx, cy = plan['centre']
    for k, (radius, colour) in enumerate(zip(plan['radii'], plan['colours'])):
        s.add(plan['line'], plan['width'] * (1 + 0.1 * (k % 2)), linear(colour), ring(cx, cy, radius, 40 + k), 1100,
              lambda u, x, y, n=max(3, round(radius / 45)), p=k: 0.88 * (1 + 0.15 * math.sin(n * math.atan2(y - cy, x - cx) + p)), 0.12, exit=0.3)
    sx, sy = plan['second']
    for k, (radius, colour) in enumerate(zip(plan['second_radii'], plan['second_colours'])):
        s.add(plan['line'], plan['width'] * (1 + 0.1 * (k % 2)), linear(colour), ring(sx, sy, radius, 60 + k), 1100,
              lambda u, x, y, n=max(3, round(radius / 45)), p=k: 0.88 * (1 + 0.15 * math.sin(n * math.atan2(y - sy, x - sx) + p)), 0.12, exit=0.3)
    s.roll()
    columns = [(cy - 250 + 25 * (k % 2), cy + 235 - 20 * (k % 3), x) for k, x in enumerate(plan['columns'])]
    path = [(x + plan['slant'] * (y - cy), y) for y, x in passes(columns, 3, wave=20, reach=1.0)]
    s.add('CrystalBlender', plan['size'], [0, 0, 0], path, plan['speed'], textured(plan['pressure'], 0.2, 7, 220), **{'blender.scale': plan['cell'], 'blender.reach': plan['reach']})
    return s
