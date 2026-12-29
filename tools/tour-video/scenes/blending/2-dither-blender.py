import math

import numpy as np

from marks import circling, hairpins, linear, srgb, textured
from motion import Scene, catmull

TAB = 'blending'
CLIP = 'blending-dither-blender'
SHOWN = 1920, 1080
CHIP = 'Dither Blender'
SHOWS = 'Hard-edged bands of colour stacked into a lopsided block, like a game backdrop, worked with the Dither Blender in a quick up-and-down scrub, a long diagonal sweep, a small circling scrub, a few short dabs and a wavy pass along one border, until those hard steps turn into crisp pixel dithers while the right end stays solid.'
PLAN = {'band': 62, 'top': 262, 'slope': -0.07, 'pen': 24, 'row': 15, 'size': 150, 'speed': 820, 'pressure': 0.9, 'cell': 14.0, 'reach': 0.25,
        'paper': '#191a2a', 'colours': ['#24266b', '#4d2b8c', '#a5357f', '#e65e4c', '#f49a3b', '#f7d46b'],
        'ends': [[560, 0.35, 1370, -0.2], [500, 0.35, 1440, -0.2], [440, -0.3, 1500, 0.3], [520, -0.3, 1545, 0.3], [470, 0.25, 1470, -0.35], [590, 0.25, 1400, -0.35]],
        'scrub': [600, 730, 408, [130, 180], [24, 40], 1100, 0.35], 'sweep': [[[760, 300], [860, 400], [960, 470], [1080, 590]], 1300, 0.15],
        'circle': [1150, 487, 58, 2.1, 1000, 0.3], 'dabs': [[[900, 330], [912, 362], [928, 395]], [[985, 318], [994, 350], [1004, 380]], [[1062, 300], [1075, 336], [1092, 370]]],
        'wave': [560, 900, 515, 24, 130, 1200], 'back': [[[1010, 318], [900, 345], [790, 352], [700, 340]], 1250, 0.32]}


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
    blend = {'blender.cell_size': plan['cell'], 'blender.reach': plan['reach']}
    size, pressure = plan['size'], plan['pressure']
    x0, x1, y, height, step, speed, gap = plan['scrub']
    path, rev = hairpins(x0, x1, lambda x: level(x, y), height, step, 9, lean=(-6, 6), bow=(0.02, 0.06), back=0.0)
    s.add('DitherBlender', size, [0, 0, 0], path, speed, textured(pressure, 0.2, 9, 40), gap, exit=0.4, reversals=rev, **blend)
    points, speed, gap = plan['sweep']
    s.add('DitherBlender', size, [0, 0, 0], catmull(points, per=30), speed, textured(pressure, 0.2, 10, 40), gap, exit=0.6, **blend)
    cx, cy, radius, turns, speed, gap = plan['circle']
    s.add('DitherBlender', size, [0, 0, 0], circling(cx, cy, radius, turns, 11, wander=0.12, inner=0.5), speed, textured(pressure, 0.3, 13, 26), gap, exit=0.4, **blend)
    for k, points in enumerate(plan['dabs']):
        s.add('DitherBlender', size, [0, 0, 0], catmull(points, per=12), 900, textured(pressure * 0.9, 0.15, 12 + k, 40), 0.08 + 0.05 * k, exit=0.5, **blend)
    a, b, y, amp, wave, speed = plan['wave']
    s.add('DitherBlender', size, [0, 0, 0], [(x, level(x, y) + amp * math.sin(2 * math.pi * (x - a) / wave)) for x in np.linspace(a, b, 90)], speed,
          textured(pressure, 0.2, 16, 40), plan['back'][2], exit=0.5, **blend)
    points, speed, gap = plan['back']
    s.add('DitherBlender', size, [0, 0, 0], catmull(points, per=24), speed, textured(pressure, 0.3, 18, 26), 0.0, exit=0.6, **blend)
    return s
