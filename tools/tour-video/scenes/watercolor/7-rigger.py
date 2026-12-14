import math

import numpy as np

from marks import CREAM, gnarl, knotted, noise
from motion import Scene

TAB = 'watercolor'
CLIP = 'watercolor-rigger'
CHIP = 'Rigger'
SHOWS = 'A gnarled branch and its twigs, each one long stroke that swells at every knot, turns there and tapers to a hair-fine point.'
PLAN = {'sepia': [0.06, 0.025, 0.01], 'size': 48, 'twig': 36, 'speed': 1530, 'seed': 31, 'reach': 1350, 'capacity': 2.5, 'twig_capacity': 0.5, 'twig_fibers': 0.25, 'twig_drag': 1.0, 'exit': 0.05}
TWIGS = [(0.09, -1, 0.3), (0.2, 1, 0.24), (0.31, -1, 0.42), (0.37, 1, 0.34), (0.53, 1, 0.38), (0.6, -1, 0.22), (0.72, 1, 0.26), (0.86, -1, 0.16)]


def grainy(pressure, seed):
    field = noise(seed, 22)
    return lambda u, x, y: pressure(u, x, y) * (1 + 0.25 * max(-1.0, min(1.0, field(x, y) / 1.5)))


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    r = np.random.default_rng(plan['seed'])
    main, knots = gnarl(1490, 150, 163, plan['reach'], 0.0006, 1, kink=(5, 16), segment=(70, 150))
    s.add('Rigger', plan['size'], plan['sepia'], main, plan['speed'], knotted(1.0, knots), 0.14, exit=plan['exit'], capacity=plan['capacity'])
    for k, (f, side, share) in enumerate(TWIGS):
        x, y = knots[min(int(f * len(knots)), len(knots) - 1)]
        i = min(range(len(main) - 2), key=lambda j: (main[j][0] - x) ** 2 + (main[j][1] - y) ** 2)
        heading = math.degrees(math.atan2(main[i + 2][1] - main[i][1], main[i + 2][0] - main[i][0])) + side * r.uniform(24, 42 if side > 0 else 64)
        twig, twig_knots = gnarl(x, y, heading, plan['reach'] * share * (1 - f * 0.4), r.uniform(0.003, 0.007) + (0.014 if k == 0 else 0.0), 10 + k, kink=(6, 16), segment=(40, 90))
        s.add('Rigger', plan['twig'] * r.uniform(0.8, 1.1), plan['sepia'], twig, plan['speed'] * r.uniform(0.85, 1.2), grainy(knotted(r.uniform(0.7, 0.9), twig_knots), 40 + k),
              r.uniform(0.04, 0.11), exit=plan['exit'], capacity=plan['twig_capacity'], fiber_strength=plan['twig_fibers'], hair_drag=plan['twig_drag'])
        if share > 0.35:
            gx, gy = twig_knots[len(twig_knots) // 2] if twig_knots else twig[len(twig) // 2]
            spur, spur_knots = gnarl(gx, gy, heading - side * r.uniform(25, 50), plan['reach'] * share * r.uniform(0.25, 0.4), -side * 0.004, 20 + k, kink=(5, 14), segment=(30, 70))
            s.add('Rigger', plan['twig'] * 0.75, plan['sepia'], spur, plan['speed'] * 1.05, grainy(knotted(0.65, spur_knots), 60 + k), r.uniform(0.05, 0.12), exit=plan['exit'],
                  capacity=plan['twig_capacity'], fiber_strength=plan['twig_fibers'], hair_drag=plan['twig_drag'])
    return s
