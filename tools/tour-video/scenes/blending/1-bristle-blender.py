import math

import numpy as np

from marks import hatch, sway, textured
from motion import Scene

TAB = 'blending'
CLIP = 'blending-bristle-blender'
CHIP = 'Bristle Blender'
SHOWS = 'Two broad strokes of paint, one above the other, and quick, uneven hatches up and down across their border, so the bristles drag each colour into the other and mix them like real paint.'
PLAN = {'line': 'OpaqueGouache', 'width': 270, 'drop': 35, 'lay': 1000, 'top': '#4b2a7b', 'bottom': '#2fb5ad', 'size': 190, 'speed': 1700, 'pressure': 0.7,
        'paper': 'canvas', 'tint': '#c9b793', 'relief': 100, 'omega': 1400, 'hold': 0.6, 'turn': [18, 28], 'up': [35, 80], 'down': [45, 110], 'spread': 18, 'mix': 'Paint', 'grain': 0.35, 'scale': 0.5, 'rate': 30.0, 'pull': 0.85,
        'border': [[500, 472], [600, 466], [700, 459], [800, 448], [900, 450], [1000, 430], [1100, 392], [1200, 384], [1300, 376], [1400, 355]],
        'bursts': [[480, 860, 30, 1, True, False], [1180, 880, 20, 4, False, True], [1150, 1420, 24, 3, True, False]]}


def linear(code):
    c = np.array([int(code[i:i + 2], 16) / 255 for i in (1, 3, 5)])
    return [float(v) for v in np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)]


def stroke(level, seed, fade):
    field = textured(level, 0.12, seed, 60)
    return lambda u, x, y: field(u, x, y) * min(0.6 + 0.4 * u / 0.12, 1.0, 0.06 + 0.94 * max(0.0, (1 - u) / (1 - fade)) ** 0.8)


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=[int(plan['tint'][i:i + 2], 16) / 255 for i in (1, 3, 5)], relief=plan['relief'], paper_seed=None, mask=mask, omega=plan['omega'])
    w = plan['width']
    top = sway([(x, y + plan['drop']) for x, y in [(352, 375), (630, 330), (930, 320), (1220, 285), (1460, 245)]], 14, 1)
    bottom = sway([(470, 590), (760, 560), (1050, 530), (1340, 455), (1605, 410)], 14, 2)
    s.add(plan['line'], w, linear(plan['top']), top, plan['lay'], stroke(0.9, 5, 0.58), 0.15, exit=0.6)
    s.add(plan['line'], w, linear(plan['bottom']), bottom, plan['lay'], stroke(0.88, 6, 0.66), 0.15, exit=0.6)
    border = np.array(plan['border'], dtype=float)
    edge = lambda x: float(np.interp(x, border[:, 0], border[:, 1]))
    s.roll()
    s.wait(s.rolls_s + plan['hold'])
    for start, end, tilt, seed, rise, back in plan['bursts']:
        s.add('BristleBlender', plan['size'], [0, 0, 0], hatch(edge, start, end, seed, tilt=tilt, spread=plan['spread'], up=plan['up'], down=plan['down'], turn=plan['turn'], rise=rise, back=back),
              plan['speed'], textured(plan['pressure'], 0.15, seed, 160), 0.2, **{'wet_mix.mix_space': plan['mix'], 'blender.scale': plan['scale'], 'blender.rate': plan['rate'], 'wet_mix.pull': plan['pull'], 'grain.depth': plan['grain']})
    return s
