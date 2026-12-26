import math

import numpy as np

from kits.painting import sheet
from marks import linear, textured
from motion import catmull
from pens import fit

TAB = 'blending'
CLIP = 'blending-watercolor-blender'
CHIP = 'Watercolor Blender'
SHOWS = 'Five flat bands of gouache on rough paper. The Watercolor Blender dabs along each seam in turn, and the colors bloom into each other with soft, puffy edges.'
PLAN = {'bands': ['#e8637f', '#f5b9b3', '#f7e3c0', '#6fbfc0', '#1f4f86'], 'rows': [170, 345, 520, 695, 870], 'width': 220,
        'size': [235, 300], 'loop': [150, 195], 'loops': [107, 102, 90, 106, 107], 'pace': 0.76, 'gap': 0.03, 'between': 0.08, 'seed': 5, 'press': [0.2, 0.98],
        'seams': [[785, [540, 790, 1060, 1350, 1610]], [612, [1530, 1180, 850, 540]], [438, [620, 930, 1290, 1590]], [262, [1460, 1160, 830, 520]], [962, [620, 1030, 1400]]]}


def wave(x, y):
    return y + 40 * math.sin(x / 300 + y / 170)


def build(plan, mask):
    s = sheet('cold_press', '#f8f3e8', 90, mask=mask)
    for k, colour in enumerate(plan['bands']):
        line = [(x, wave(x, plan['rows'][k])) for x in np.linspace(230, 1690, 9)][::-1 if k % 2 else 1]
        s.add('SoftLayeredGouache', plan['width'], linear(colour), catmull(line), 1700, textured(0.97, 0.03, k, 100), 0.03, exit=0.6)
    s.roll()
    s.wait(s.rolls_s + 0.25)
    r, loops = np.random.default_rng(plan['seed']), plan['loops']
    for k, (y, stops) in enumerate(plan['seams']):
        for j, x in enumerate(stops):
            at = [x + r.normal(0, 14), wave(x, y) + r.normal(0, 18)]
            dab = fit(loops[(k * 4 + j) % len(loops)], at, r.uniform(*plan['loop']), turn=r.uniform(0, 360), flip=bool(r.integers(2)), stretch=plan['pace'], press=plan['press'])
            s.lay('WatercolorBlender', r.uniform(*plan['size']), [0, 0, 0], dab, plan['between'] if j == len(stops) - 1 else plan['gap'])
    return s
