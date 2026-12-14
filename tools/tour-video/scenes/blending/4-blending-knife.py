import math

import numpy as np

from marks import CREAM, lay_lines, lens, noise
from motion import Scene, catmull

TAB = 'blending'
CLIP = 'blending-knife'
CHIP = 'Blending Knife'
SHOWS = 'Thin stripes of deep teal, aqua and sand with two lines of rust, cut by knife pulls that lean the same way at different angles and lengths, with a few arcs, into a pattern of kinks and planes.'
PLAN = {'line': 'MixingBrush', 'width': 24, 'gap': 24, 'size': 140, 'speed': 1000, 'pressure': 0.6, 'pull': 0.5, 'count': 13,
        'teal': [0.0024, 0.0612, 0.0844], 'aqua': [0.0612, 0.3515, 0.3916], 'sand': [0.8388, 0.6724, 0.402], 'rust': [0.402, 0.0612, 0.013]}
STRIPES = ['teal', 'sand', 'aqua', 'sand', 'teal', 'aqua', 'sand', 'rust', 'sand', 'aqua', 'teal', 'sand', 'aqua', 'rust', 'sand', 'teal', 'aqua']


def pull(origin, angle, length, bend):
    h = math.radians(-angle)
    pts, (x, y) = [origin], origin
    for _ in range(8):
        x, y, h = x + length / 8 * math.cos(h), y + length / 8 * math.sin(h), h + bend * length / 8
        pts.append((x, y))
    return catmull(pts, per=10)


def pulls(count, seed):
    r = np.random.default_rng(seed)
    out = []
    for k in range(count):
        x = 520 + 860 * (k + r.uniform(0.1, 0.9)) / count
        y = r.uniform(300, 620)
        angle = r.uniform(25, 70) + (180 if r.random() < 0.45 else 0)
        arc = r.random() < 0.3
        dy = -math.sin(math.radians(angle))
        room = ((300 - y) / dy if dy < 0 else (630 - y) / dy) if abs(dy) > 0.05 else 400
        out.append(((x, y), angle, max(90, min(room, r.uniform(100, 280) * (1.3 if arc else 1))), r.choice([-1, 1]) * r.uniform(0.003, 0.006) if arc else r.normal(0, 0.0006)))
    return out


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    rows = lens(450, 1490, 240, 650, plan['gap'], lean=90, seed=11, ragged=40)
    lay_lines(s, plan['line'], plan['width'], rows, [plan[STRIPES[i % len(STRIPES)]] for i in range(len(rows))], seed=12, slope=0.05)
    s.roll()
    for k, (origin, angle, length, bend) in enumerate(pulls(plan['count'], 5)):
        field = noise(30 + k, 40)
        s.add('BlendingKnife', plan['size'], [0, 0, 0], pull(origin, angle, length, bend), plan['speed'],
              lambda u, x, y, f=field: plan['pressure'] * (0.7 + 0.45 * math.sin(math.pi * min(1, u * 1.3)) ** 2) * (1 + 0.16 * f(x, y) / 1.5), 0.08, exit=0.3,
              **{'wet_mix.pull': plan['pull']})
    return s
