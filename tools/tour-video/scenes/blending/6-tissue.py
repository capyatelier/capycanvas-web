import math

import numpy as np

from marks import CREAM, scrub, textured
from motion import Scene, catmull

TAB = 'blending'
CLIP = 'blending-tissue'
CHIP = 'Tissue'
SHOWS = 'A lopsided patch of rose pastel hatching crossed by lilac hatching, buffed in small circles into a soft, velvety tone that still shows the pastel grain, with the hatching left crisp at both ends.'
PLAN = {'line': 'PastelBlock', 'width': 32, 'size': 190, 'speed': 1100, 'pressure': 0.7,
        'rose': [0.6172, 0.107, 0.162], 'lilac': [0.2307, 0.162, 0.4793]}


def hatch(s, preset, width, colour, centre, angle, count, spread, seed):
    r = np.random.default_rng(seed)
    a = math.radians(angle)
    along, across = (math.cos(a), math.sin(a)), (-math.sin(a), math.cos(a))
    for i in range(count):
        offset = (i - count / 2) * spread + r.uniform(-5, 5)
        length = r.uniform(260, 420)
        mid = (centre[0] + across[0] * offset + along[0] * r.uniform(-60, 60), centre[1] + across[1] * offset + along[1] * r.uniform(-60, 60))
        ends = [(mid[0] + along[0] * length * t + across[0] * r.uniform(-4, 4), mid[1] + along[1] * length * t + across[1] * r.uniform(-4, 4)) for t in (-0.5, -0.15, 0.2, 0.5)]
        s.add(preset, width * r.uniform(0.85, 1.1), colour, catmull(ends if i % 2 else ends[::-1]), 800, textured(0.78, 0.2, seed + i, 22), 0.04)


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    hatch(s, plan['line'], plan['width'], plan['rose'], (840, 440), -32, 22, 25, 3)
    hatch(s, plan['line'], plan['width'], plan['lilac'], (1090, 420), 58, 21, 25, 9)
    s.roll()
    s.add('Tissue', plan['size'], [0, 0, 0], scrub((780, 330), (1160, 540), 70, 0.85, 7.0, 5, bow=60), plan['speed'], textured(plan['pressure'], 0.2, 4, 200), 0.15)
    return s
