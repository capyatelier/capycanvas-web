import math

import numpy as np

from kits.painting import sheet, swelling
from marks import linear
from motion import catmull
from pens import trace

TAB = 'blending'
CLIP = 'blending-crystal-blender'
CHIP = 'Crystal Blender'
SHOWS = 'Big arcs of color on black. The Crystal Blender sweeps along them in long curved passes, one ring further out each time, and the smooth bands break into glassy facets all the way to the outer edge.'
PLAN = {'centre': [340, 1010], 'band': 178,
        'rings': [[1290, '#16305f'], [1160, '#16a3a0'], [1030, '#bfe6c8'], [900, '#f0b84a'], [770, '#e5603f'], [640, '#c2367f'], [510, '#5a3aa8'], [380, '#2467c9'], [250, '#16a3a0'], [120, '#f7e3a0']],
        'size': 280, 'scale': 0.5, 'reach': 0.22,
        'passes': [[[700, 790, 720, 800, 740], 68, 3, 1.0, 0.1], [[900, 850, 935, 870, 930], -4, 66, 1.05, 0.12], [[1040, 1000, 1075, 1010, 1060], 62, -4, 1.05, 0.1],
                   [[1190, 1150, 1210, 1140, 1190], -3, 60, 1.0, 0.12], [[1300, 1340, 1280, 1345, 1300], 52, -3, 0.95, 0.0]]}


def build(plan, mask):
    s = sheet('hot_press', '#15161f', 30, mask=mask)
    cx, cy = plan['centre']
    for k, (radius, colour) in enumerate(plan['rings']):
        ring = [(cx + radius * math.cos(a) * (1 + 0.02 * math.sin(4 * a + k)), cy - radius * math.sin(a)) for a in np.linspace(-0.12, math.pi * 0.98, 24)][::-1 if k % 2 else 1]
        s.add('OpaqueGouache', plan['band'], linear(colour), catmull(ring), 3200, lambda u, x, y: 0.95, 0.04, exit=0.6)
    s.roll()
    s.wait(s.rolls_s + 0.3)
    for k, (radii, start, stop, seconds, gap) in enumerate(plan['passes']):
        sweep = [(cx + radius * math.cos(a), cy - radius * math.sin(a)) for radius, a in zip(radii, np.radians(np.linspace(start, stop, len(radii))))]
        s.lay('CrystalBlender', plan['size'], [0, 0, 0], trace(sweep, seconds=seconds, force=0.98, thin=0.2, pressure=swelling(1.0, 0.25, 11 + k, 70)), gap,
              **{'blender.scale': plan['scale'], 'blender.reach': plan['reach']})
    return s
