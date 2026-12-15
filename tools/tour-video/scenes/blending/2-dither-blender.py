import math

import numpy as np

from marks import linear, passes, srgb, textured
from motion import Scene

TAB = 'blending'
CLIP = 'blending-dither-blender'
CHIP = 'Dither Blender'
SHOWS = 'Hard-edged bands of colour stacked into a lopsided block, like a game backdrop, worked across their borders until each hard step turns into a crisp pixel dither.'
PLAN = {'band': 62, 'top': 262, 'slope': -0.07, 'pen': 24, 'row': 15, 'size': 150, 'speed': 1000, 'pressure': 0.9, 'cell': 14.0, 'reach': 0.25,
        'paper': '#191a2a', 'colours': ['#24266b', '#4d2b8c', '#a5357f', '#e65e4c', '#f49a3b', '#f7d46b'],
        'ends': [[560, 0.35, 1370, -0.2], [500, 0.35, 1440, -0.2], [440, -0.3, 1500, 0.3], [520, -0.3, 1545, 0.3], [470, 0.25, 1470, -0.35], [590, 0.25, 1400, -0.35]],
        'columns': [690, 775, 865, 950, 1040, 1125, 1215, 1300]}


def build(plan, mask):
    s = Scene(paper='none', tint=srgb(plan['paper']), relief=0, paper_seed=None, mask=mask)
    h, pen, slope = plan['band'], plan['pen'], plan['slope']
    level = lambda x, y: y + slope * (x - 960)
    for k, ((left, lean_left, right, lean_right), colour) in enumerate(zip(plan['ends'], plan['colours'])):
        top = plan['top'] + h * k
        for j, y in enumerate(np.linspace(top + pen / 2, top + h - pen / 2, int(np.ceil((h - pen) / plan['row'])) + 1)):
            a, b = left + lean_left * (y - top) + pen / 2, right + lean_right * (y - top) - pen / 2
            ends = (a, b) if j % 2 == 0 else (b, a)
            s.add('Marker', pen, linear(colour), [(ends[0] + (ends[1] - ends[0]) * u / 6, level(ends[0] + (ends[1] - ends[0]) * u / 6, y)) for u in range(7)], 1400,
                  lambda u, x, y, p=k + j: 0.6 * (1 + 0.35 * math.sin(x / 60 + p)), 0.02, flow=1.0, aspect=1.0, mappings=[])
    s.roll()
    bottom = plan['top'] + h * len(plan['colours'])
    columns = [(plan['top'] + 25 + 12 * (k % 3), bottom - 25 - 10 * (k % 2), x) for k, x in enumerate(plan['columns'])]
    path = [(x, level(x, y)) for y, x in passes(columns, 9, wave=18, reach=0.9)]
    s.add('DitherBlender', plan['size'], [0, 0, 0], path, plan['speed'], textured(plan['pressure'], 0.15, 9, 260), 0.1, **{'blender.cell_size': plan['cell'], 'blender.reach': plan['reach']})
    return s
