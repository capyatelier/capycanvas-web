import math

import numpy as np

from marks import CREAM, hatch, sway, textured
from motion import Scene

TAB = 'blending'
CLIP = 'blending-bristle-blender'
CHIP = 'Bristle Blender'
SHOWS = 'Two broad strokes of paint, one above the other, and quick, uneven hatches up and down across their border, so the bristles drag each colour into the other and mix them like real paint.'
PLAN = {'line': 'BrushedInk', 'width': 230, 'lay': 1000, 'top': '#4b2a7b', 'bottom': '#2fb5ad', 'size': 190, 'speed': 1700, 'pressure': 0.7,
        'fibers': [0.94, 0.6], 'omega': 1400, 'hold': 0.6, 'turn': [18, 28], 'up': [40, 95], 'down': [45, 110], 'spread': 18, 'mix': 'Paint', 'scale': 0.5, 'rate': 30.0, 'pull': 0.85,
        'border': [[500, 435], [600, 435], [700, 445], [800, 439], [900, 438], [1000, 408], [1100, 362], [1200, 369], [1300, 376], [1400, 366]],
        'bursts': [[560, 840, 30, 1, True, False], [860, 1110, 16, 2, False, False], [1080, 800, 24, 3, False, True]]}


def linear(code):
    c = np.array([int(code[i:i + 2], 16) / 255 for i in (1, 3, 5)])
    return [float(v) for v in np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)]


def stroke(level, seed, fade):
    field = textured(level, 0.12, seed, 60)
    return lambda u, x, y: field(u, x, y) * min(0.6 + 0.4 * u / 0.12, 1.0, 0.06 + 0.94 * max(0.0, (1 - u) / (1 - fade)) ** 0.8)


def build(plan, mask):
    s = Scene(**CREAM, mask=mask, omega=plan['omega'])
    w = plan['width']
    top = sway([(330, 375), (630, 330), (930, 320), (1220, 275), (1460, 215)], 14, 1)
    bottom = sway([(470, 590), (760, 560), (1050, 530), (1340, 460), (1630, 420)], 14, 2)
    s.add(plan['line'], w, linear(plan['top']), top, plan['lay'], stroke(0.9, 5, 0.58), 0.15, exit=0.6, **{'contact.fiber_strength': plan['fibers'][0]})
    s.add(plan['line'], w, linear(plan['bottom']), bottom, plan['lay'], stroke(0.88, 6, 0.66), 0.15, exit=0.6, **{'contact.fiber_strength': plan['fibers'][1]})
    border = np.array(plan['border'], dtype=float)
    edge = lambda x: float(np.interp(x, border[:, 0], border[:, 1]))
    s.roll()
    s.wait(s.rolls_s + plan['hold'])
    for start, end, tilt, seed, rise, back in plan['bursts']:
        s.add('BristleBlender', plan['size'], [0, 0, 0], hatch(edge, start, end, seed, tilt=tilt, spread=plan['spread'], up=plan['up'], down=plan['down'], turn=plan['turn'], rise=rise, back=back),
              plan['speed'], textured(plan['pressure'], 0.15, seed, 160), 0.2, **{'wet_mix.mix_space': plan['mix'], 'blender.scale': plan['scale'], 'blender.rate': plan['rate'], 'wet_mix.pull': plan['pull']})
    return s
