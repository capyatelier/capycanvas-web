import math

import numpy as np

from marks import linear, noise, srgb, textured
from motion import Scene, catmull

TAB = 'blending'
CLIP = 'blending-knife'
CHIP = 'Blending Knife'
SHOWS = 'A packed mass of teal, coral, cream and ochre dabs, pushed by knife pulls that lean the same way at different angles and lengths, some curving, into one streaked shape sweeping up to the right.'
PLAN = {'line': 'OpaqueGouache', 'size': 150, 'speed': 1050, 'pressure': 0.8, 'grain': 0.35,
        'colours': ['#0f5e63', '#e5603f', '#f1e3c2', '#d9a531'], 'mass': [470, 820, 270, 620], 'dabs': 20,
        'pulls': [[630, 600, 28, 430, 0.0], [670, 520, 22, 560, 0.0016], [610, 450, 35, 380, 0.0], [690, 380, 15, 640, -0.0004],
                  [650, 320, 32, 330, 0.0], [730, 560, 14, 740, 0.001], [750, 430, 30, 520, 0.0]],
        'paper': 'linen', 'tint': '#ece7dc', 'relief': 90}


def pull(x, y, angle, length, bend):
    h = math.radians(-angle)
    pts = [(x, y)]
    for _ in range(10):
        x, y, h = x + length / 10 * math.cos(h), y + length / 10 * math.sin(h), h + bend * length / 10
        pts.append((x, y))
    return catmull(pts, per=10)


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=None, mask=mask)
    r = np.random.default_rng(14)
    left, right, top, bottom = plan['mass']
    for k in range(plan['dabs']):
        x, y = r.uniform(left, right - 80), top + (bottom - top) * (k + r.uniform(0.1, 0.9)) / plan['dabs']
        heading, length = math.radians(r.uniform(-25, 25)), r.uniform(70, 150)
        path = [(x + math.cos(heading) * length * u, y + math.sin(heading) * length * u + 6 * math.sin(math.pi * u)) for u in np.linspace(0, 1, 5)]
        s.add(plan['line'], r.uniform(70, 105), linear(plan['colours'][(k * 3 + k // 4) % len(plan['colours'])]), catmull(path), 500, textured(0.8, 0.2, 60 + k, 40), 0.05, exit=0.3)
    s.roll()
    for k, (x, y, angle, length, bend) in enumerate(plan['pulls']):
        field = noise(20 + k, 34)
        s.add('BlendingKnife', plan['size'], [0, 0, 0], pull(x, y, angle, length, bend), plan['speed'],
              lambda u, x, y, f=field: plan['pressure'] * (0.75 + 0.25 * math.sin(math.pi * min(1, u * 1.3))) * (1 + 0.25 * f(x, y) / 1.5), 0.1, exit=0.3,
              **{'grain.depth': plan['grain']})
    return s
