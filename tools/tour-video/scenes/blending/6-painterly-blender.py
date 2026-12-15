import math

import numpy as np

from marks import linear, passes, srgb, textured
from motion import Scene

TAB = 'blending'
CLIP = 'blending-painterly-blender'
CHIP = 'Painterly Blender'
SHOWS = 'An unblended sky inked in hard bands of blue down to a warm horizon, with a few misshapen white blobs, swept side to side in long arcs into a smooth, soft sky with fluffy clouds.'
PLAN = {'line': 'GPen', 'pen': 46, 'row': 34, 'size': 260, 'speed': 1550, 'pressure': 0.8, 'bow': 45,
        'bands': ['#2d5ea8', '#4a82c4', '#77a9d9', '#a9cdea', '#e8dccb'], 'top': 160, 'band': 92, 'left': 360, 'right': 1580,
        'blobs': [[720, 295, 105, 48, -0.15], [1230, 405, 120, 58, 0.2], [530, 505, 70, 40, 0.35], [1440, 270, 62, 36, -0.3]],
        'white': '#fbf8f2', 'rows': [240, 330, 420, 510, 595], 'sweep': [390, 1560],
        'paper': 'drawing_paper', 'tint': '#f6f4ee', 'relief': 40}


def blob(cx, cy, rx, ry, turn, seed, turns=1.5, r0=0.7, n=240):
    r = np.random.default_rng(seed)
    lumps = [(r.uniform(0.08, 0.15), f, r.uniform(0, 2 * math.pi)) for f in (2, 3)]
    pts = []
    for k in range(n + 1):
        u = k / n
        a = 2 * math.pi * turns * u
        g = (r0 + (1 - r0) * u ** 0.8) * (1 + sum(amp * math.sin(f * a + p) for amp, f, p in lumps))
        x, y = rx * g * math.cos(a), ry * g * math.sin(a)
        pts.append((cx + x * math.cos(turn) - y * math.sin(turn), cy + x * math.sin(turn) + y * math.cos(turn)))
    return pts


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=None, mask=mask)
    r = np.random.default_rng(5)
    pen, j = plan['pen'], 0
    for k, colour in enumerate(plan['bands']):
        top = plan['top'] + plan['band'] * k
        for y in np.arange(top + pen / 2, top + plan['band'] + 1, plan['row']):
            a, b = plan['left'] + r.uniform(0, 70), plan['right'] - r.uniform(0, 70)
            ends = (a, b) if j % 2 == 0 else (b, a)
            path = [(ends[0] + (ends[1] - ends[0]) * u, y + 6 * math.sin(u * 5 + j)) for u in np.linspace(0, 1, 8)]
            s.add(plan['line'], pen, linear(colour), path, 1500, lambda u, x, y, p=j: 0.85 * (1 + 0.15 * math.sin(x / 48 + p)), 0.02, exit=0.2)
            j += 1
    for k, (cx, cy, rx, ry, turn) in enumerate(plan['blobs']):
        s.add(plan['line'], ry * 1.25, linear(plan['white']), blob(cx, cy, rx, ry, turn, 40 + k), 650, lambda u, x, y, p=k: 0.85 * (1 + 0.18 * math.sin(u * 7 * math.pi + p)), 0.05)
        core = [(cx + rx * 0.45 * v * math.cos(turn), cy + rx * 0.45 * v * math.sin(turn)) for v in np.linspace(-1, 1, 24)]
        s.add(plan['line'], ry * 1.5, linear(plan['white']), core, 650, lambda u, x, y, p=k: 0.85 * (1 + 0.15 * math.sin(u * 2 * math.pi + p)), 0.05)
    s.roll()
    lo, hi = plan['sweep']
    dome = lambda x: -plan['bow'] * math.sin(math.pi * min(1.0, max(0.0, (x - lo) / (hi - lo))))
    rows = [(lo + 25 * (k % 2), hi - 30 * (k % 3), y) for k, y in enumerate(plan['rows'])]
    path = [(x, y + dome(x)) for x, y in passes(rows, 4, wave=0, reach=0.9)]
    s.add('PainterlyBlender', plan['size'], [0, 0, 0], path, plan['speed'], textured(plan['pressure'], 0.35, 8, 60))
    return s
