import math

import numpy as np

from marks import gesture, lifts, linear, srgb, sweeps, textured, zigzag
from motion import Scene

TAB = 'blending'
CLIP = 'blending-painterly-blender'
CHIP = 'Painterly Blender'
SHOWS = 'An unblended sky inked in hard bands of blue down to a warm horizon, with a few misshapen white blobs, blended top to bottom in easy side-to-side passes that slow briefly at each end and lift between runs, into a smooth, soft sky with fluffy clouds.'
PLAN = {'line': 'GPen', 'pen': 54, 'row': 34, 'size': 260, 'speed': 2600, 'pressure': 0.8,
        'bands': ['#2d5ea8', '#4a82c4', '#77a9d9', '#a9cdea', '#e8dccb'], 'top': 140, 'band': 92, 'left': 360, 'right': 1580,
        'blobs': [[720, 295, 105, 48, -0.15], [1230, 405, 120, 58, 0.2], [530, 505, 70, 40, 0.35], [1440, 270, 62, 36, -0.3]],
        'white': '#fbf8f2', 'runs': [[168, 250, 960, [800, 900], 0.2], [268, 388, 985, [820, 920], 0.25], [398, 520, 950, [780, 880], 0.2]],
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
    pen = plan['pen']
    for k, colour in enumerate(plan['bands']):
        top = plan['top'] + plan['band'] * k
        mid = (plan['left'] + plan['right']) / 2 + r.uniform(-90, 90)
        line = [(mid, top + 6), (mid, top + plan['band'] + 22)]
        tips = zigzag(line, (400, 470), (0, 4), 70 + k, tip=(32, 38), first=1 if k % 2 else -1, lean=(-3, 3))
        for j, group in enumerate(lifts(tips, (3, 3), 70 + k)):
            path, rev = gesture(group, 18, 100 + 10 * k + j, bow=(0.005, 0.02), arch=(0.0, -1.0))
            s.add(plan['line'], pen, linear(colour), path, 1000, textured(0.85, 0.22, 80 + 10 * k + j, 34), 0.05, exit=0.3, reversals=rev)
    for k, (cx, cy, rx, ry, turn) in enumerate(plan['blobs']):
        s.add(plan['line'], ry * 1.25, linear(plan['white']), blob(cx, cy, rx, ry, turn, 40 + k), 650, textured(0.85, 0.18, 120 + k, 30), 0.05)
        core = [(cx + rx * 0.45 * v * math.cos(turn), cy + rx * 0.45 * v * math.sin(turn)) for v in np.linspace(-1, 1, 24)]
        s.add(plan['line'], ry * 1.5, linear(plan['white']), core, 650, textured(0.85, 0.15, 130 + k, 30), 0.05)
    s.roll()
    for k, (y0, y1, centre, length, gap) in enumerate(plan['runs']):
        path, rev = sweeps(y0, y1, centre, length, (44, 60), 3 + k, lean=(-3, 3), bow=(0.01, 0.03), back=0.0, ease=(0.12, 0.22))
        s.add('PainterlyBlender', plan['size'], [0, 0, 0], path, plan['speed'], textured(plan['pressure'], 0.22, 3 + k, 50), gap, exit=0.4, reversals=rev)
    return s
