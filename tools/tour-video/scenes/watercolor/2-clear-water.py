import math

import numpy as np

from marks import CREAM, passes, scribble, steady
from motion import Scene, catmull

TAB = 'watercolor'
CLIP = 'watercolor-clear-water'
CHIP = 'Clear Water'
SHOWS = 'Clear water goes down first, invisible. One rose stroke stays crisp on dry paper, feathers out where it meets the water, and is crisp again as it leaves.'
PLAN = {'rose': [0.55, 0.03, 0.08], 'water': 300, 'size': 120, 'speed': 760}
CHARGED = {'water_load': 1.0, 'wet_mix.amount_of_paint': 1.0, 'transport.wet_flow': 1.0, 'transport.distance': 96.0}


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    s.add('ClearWater', plan['water'], plan['rose'], passes([(800, 1200, 300), (660, 1280, 420), (720, 1240, 540)], 11), 2700, lambda u, x, y: 0.82 + 0.12 * math.sin(x / 70 + y / 50), 0.15,
          water_load=1.0, capacity=3.0)
    loops = scribble(970, 420, 170, 120, 1.3, (110, -30), 3, 140, start=1.1 * math.pi)
    x, y = loops[-1]
    exit = [(x + 420 * u, y - 150 * u + 60 * math.sin(math.pi * u)) for u in np.linspace(0, 1, 6)[1:]]
    path = catmull([(420, 620), (600, 540)] + loops[::7] + exit)
    s.add('Charger', plan['size'], plan['rose'], path, plan['speed'], steady(0.8), **CHARGED)
    return s
