import math

import numpy as np

from kits.painting import gray, pull, scrub, sheet
from marks import linear

TAB = 'paint'
CLIP = 'paint-glazing'
CHIP = 'Glazing'
SHOWS = 'Three spheres painted in gray. A thin gold film goes over one, then gold and red over the next, and the light and shadow still show through.'
PLAN = {'spheres': [482, 960, 1438], 'y': 470, 'radius': 218, 'glaze': 223, 'width': 122, 'gold': ['#b06a08', 0.62], 'red': ['#7d0c12', 0.62], 'seconds': 1.75, 'gap': 0.16}


def dab(s, x, y, dx, dy, reach, width, value, bow=0.0):
    pull(s, 'AcrylicRound', width, gray(value), [(x - dx * reach, y - dy * reach), (x - dy * bow, y + dx * bow), (x + dx * reach, y + dy * reach)], 0.08, 0.03,
         lambda u, a, b: 0.95 - 0.35 * u, settings={'wet_mix.pull': 0.55}, thin=0.0, force=1.0, land=0.001, lift=0.001)


def sphere(s, r, cx, cy, radius):
    light = np.array([-0.52, -0.62, 0.59])
    spots = []
    for _ in range(9000):
        a, d = r.uniform(0, 2 * math.pi), math.sqrt(r.uniform(0, 1)) * 0.97
        x, y = d * math.cos(a), d * math.sin(a)
        if all((x - p) ** 2 + (y - q) ** 2 > 0.088 ** 2 for p, q in spots):
            spots.append((x, y))
    for x, y in sorted(spots, key=lambda p: p[0] * light[0] + p[1] * light[1]):
        z = math.sqrt(max(0, 1 - x * x - y * y))
        lit = max(0, x * light[0] + y * light[1] + z * light[2])
        rim = 0.16 * max(0, x * x + y * y - 0.6) if x > 0 and y > 0 else 0
        value = 0.09 + 0.82 * lit ** 1.1 + rim + r.normal(0, 0.018)
        d = math.hypot(x, y) or 1
        dab(s, cx + radius * x, cy + radius * y, -y / d, x / d, radius * 0.105, radius * 0.17, value, radius * 0.01)
    dab(s, cx - radius * 0.40, cy - radius * 0.46, 0.7, -0.5, radius * 0.06, radius * 0.13, 0.97)


def build(plan, mask):
    s = sheet('gesso_panel', gray(0.4), 60, seed=2)
    r = np.random.default_rng(5)
    y, width = plan['y'], plan['width']
    scrub(s, 'Spotter', 420, gray(0.30), (960, 300), -3, 2400, 720, 7, 3, bend=0.02)
    scrub(s, 'Spotter', 420, gray(0.52), (960, 880), 2, 2400, 480, 7, 7, bend=0.02)
    for k, x in enumerate(plan['spheres']):
        scrub(s, 'Spotter', 66, gray(0.14), (x + 72, y + plan['radius'] + 4), 2, 390, 56, 7, 3 + k * 3, bend=0.02)
    for x in plan['spheres']:
        sphere(s, r, x, y, plan['radius'])
    s.roll()

    def film(x, colour, strength):
        outer = plan['glaze'] - width * 0.46
        turns = outer / (width * 0.40)
        angles, radii = np.linspace(-2.2, -2.2 + 2 * math.pi * turns, 90), np.linspace(outer, width * 0.08, 90)
        pull(s, 'OilGlaze', width, colour, [(x + q * math.cos(a), y + q * math.sin(a)) for a, q in zip(angles, radii)], plan['seconds'], plan['gap'],
             settings={'opacity': strength, 'wet_mix.pull': 0.1}, thin=0.0, force=1.0, land=0.01, lift=0.02)

    film(plan['spheres'][1], *plan['gold'])
    film(plan['spheres'][2], *plan['gold'])
    film(plan['spheres'][2], *plan['red'])
    return s
