import math

import numpy as np

from marks import lay_lines, linear, passes, srgb, textured
from motion import Scene

TAB = 'blending'
CLIP = 'blending-grainy-blender'
CHIP = 'Grainy Blender'
SHOWS = 'A slanting band of chalk lines, rose above burnt orange, worked back and forth along the seam until the two melt into one wash that keeps the grain of the paper.'
PLAN = {'line': 'Chalk', 'width': 40, 'gap': 23, 'size': 200, 'speed': 1300, 'pressure': 0.8, 'lean': 0.75,
        'upper': '#c4476a', 'lower': '#e0802c', 'paper': 'cold_press', 'tint': '#f5f0e6', 'relief': 80}


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=None, mask=mask)
    r, lean = np.random.default_rng(31), plan['lean']
    rows = [(390 + lean * (y - 240) + 70 * math.sin(y / 61) + r.uniform(-35, 35), 1170 + lean * (y - 240) + 55 * math.sin(y / 47 + 1) + r.uniform(-35, 35), float(y))
            for y in np.arange(240, 641, plan['gap'])]
    seam = len(rows) * 0.5
    colours = [linear(plan['upper']) if i + 1.5 * math.sin(i * 1.7) < seam else linear(plan['lower']) for i in range(len(rows))]
    lay_lines(s, plan['line'], plan['width'], rows, colours, seed=32, slope=0.04)
    s.roll()
    ys = [365, 410, 455, 500, 545]
    s.add('GrainyBlender', plan['size'], [0, 0, 0], passes([(440 + lean * (y - 240) + 30 * (k % 2), 1000 + lean * (y - 240) + 35 * ((k + 1) % 2), y) for k, y in enumerate(ys)], 6, wave=24, reach=0.9),
          plan['speed'], textured(plan['pressure'], 0.2, 6, 220))
    return s
