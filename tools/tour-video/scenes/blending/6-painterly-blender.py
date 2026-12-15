import math

import numpy as np

from marks import linear, passes, spiral, srgb, textured
from motion import Scene

TAB = 'blending'
CLIP = 'blending-painterly-blender'
CHIP = 'Painterly Blender'
SHOWS = 'An unblended sky inked in hard bands of blue down to a warm horizon, with a few flat cloud blobs, swept side to side in long arcs into a smooth, soft sky with fluffy clouds.'
PLAN = {'line': 'GPen', 'pen': 46, 'row': 34, 'size': 260, 'speed': 1550, 'pressure': 0.8, 'bow': 45,
        'bands': ['#2d5ea8', '#4a82c4', '#77a9d9', '#a9cdea', '#e8dccb'], 'top': 160, 'band': 92, 'left': 360, 'right': 1580,
        'clouds': [[650, 300, 46], [725, 280, 60], [800, 302, 44], [1110, 420, 50], [1195, 398, 66], [1285, 418, 52], [1360, 432, 38], [500, 505, 36], [560, 495, 44]],
        'white': '#fbf8f2', 'shade': '#c7c3d4', 'rows': [240, 330, 420, 510, 595], 'sweep': [390, 1560],
        'paper': 'drawing_paper', 'tint': '#f6f4ee', 'relief': 40}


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
    for k, (cx, cy, radius) in enumerate(plan['clouds']):
        s.add(plan['line'], radius * 1.2, linear(plan['shade']), spiral(cx + 6, cy + radius * 0.35, radius * 0.9, radius * 0.75, 1.2, 30 + k, r0=0.62), 650, lambda u, x, y, p=k: 0.85 * (1 + 0.18 * math.sin(u * 6 * math.pi + p)), 0.05)
    for k, (cx, cy, radius) in enumerate(plan['clouds']):
        s.add(plan['line'], radius * 1.3, linear(plan['white']), spiral(cx, cy, radius * 0.85, radius * 0.75, 1.4, 40 + k, r0=0.62), 650, lambda u, x, y, p=k: 0.85 * (1 + 0.18 * math.sin(u * 7 * math.pi + p)), 0.05)
    s.roll()
    lo, hi = plan['sweep']
    dome = lambda x: -plan['bow'] * math.sin(math.pi * min(1.0, max(0.0, (x - lo) / (hi - lo))))
    rows = [(lo + 25 * (k % 2), hi - 30 * (k % 3), y) for k, y in enumerate(plan['rows'])]
    path = [(x, y + dome(x)) for x, y in passes(rows, 4, wave=0, reach=0.9)]
    s.add('PainterlyBlender', plan['size'], [0, 0, 0], path, plan['speed'], textured(plan['pressure'], 0.35, 8, 60))
    return s
