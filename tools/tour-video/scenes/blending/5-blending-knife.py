import math

import numpy as np

from marks import linear, noise, srgb, textured
from motion import Scene, catmull

TAB = 'blending'
CLIP = 'blending-knife'
CHIP = 'Blending Knife'
SHOWS = 'Five broad patches of teal, coral, ochre, cream and blue gouache laid side by side, each worked by its own short knife pull in a fresh spot, leaning the same way at different angles and lengths, some curving, so every pull drags one colour into the next.'
PLAN = {'line': 'OpaqueGouache', 'size': 140, 'speed': 1000, 'pressure': 0.8, 'grain': 0.35,
        'patches': [['#0f5e63', 215, [(360, 270), (520, 250), (700, 238)]], ['#e5603f', 225, [(400, 480), (580, 462), (770, 448)]],
                    ['#d9a531', 210, [(800, 330), (960, 312), (1130, 298)]], ['#f1e3c2', 220, [(830, 545), (1000, 530), (1180, 520)]],
                    ['#2a5d9f', 215, [(1200, 410), (1360, 388), (1530, 372)]]],
        'pulls': [[430, 520, 30, 260, 0.0], [600, 300, 20, 240, 0.001], [700, 505, 25, 230, 0.0], [880, 600, 35, 260, -0.001],
                  [1000, 335, 15, 260, 0.0012], [1130, 560, 28, 280, 0.0], [1300, 420, 22, 240, 0.0]],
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
    for k, (colour, width, points) in enumerate(plan['patches']):
        s.add(plan['line'], width, linear(colour), catmull(points, per=20), 700, textured(0.92, 0.3, 60 + k, 40), 0.12, exit=0.4)
    s.roll()
    for k, (x, y, angle, length, bend) in enumerate(plan['pulls']):
        field = noise(20 + k, 34)
        s.add('BlendingKnife', plan['size'], [0, 0, 0], pull(x, y, angle, length, bend), plan['speed'],
              lambda u, x, y, f=field: plan['pressure'] * (0.75 + 0.25 * math.sin(math.pi * min(1, u * 1.3))) * (1 + 0.25 * f(x, y) / 1.5), 0.1, exit=0.3,
              **{'grain.depth': plan['grain'], 'blender.character': 0.0, 'hardness': 1.0, 'blender.rate': 40.0})
    return s
