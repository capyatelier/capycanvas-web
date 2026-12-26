import math

import numpy as np

from kits.painting import sheet, swelling
from marks import linear
from pens import trace

TAB = 'blending'
CLIP = 'blending-marbling'
CHIP = 'Marbling'
SHOWS = 'Rings of navy, cream, red and amber gouache, combed with the Marbling brush: down and up across the page, then side to side, until the rings run into the veins and curls of marbled paper.'
PLAN = {'centre': [960, 713], 'rings': [[603, 347, '#17324f'], [479, 293, '#e9dcc0'], [358, 238, '#c23b32'], [234, 183, '#e8a33a'], [66, 104, '#17324f'], [117, 110, '#17324f']],
        'down': {'size': 245, 'levels': [-450, 450], 'passes': 6, 'over': 10, 'bow': 12, 'seconds': 2.45, 'gap': 0.16},
        'across': {'size': 320, 'levels': [-520, 330], 'passes': 6, 'over': 60, 'bow': 26, 'seconds': 2.8, 'gap': 0.0}, 'swirl': 1.0, 'grain': 0.4, 'seed': 5}


def disc(cx, cy, reach, turns, first, core):
    points = []
    for u in np.linspace(0, 1, 40):
        out = reach * min(1, core + (1 - core) * u * turns / (turns - 1.05))
        angle = first + 2 * math.pi * turns * u
        points.append((cx + out * math.cos(angle), cy + out * math.sin(angle)))
    return points


def comb(radius, tool, r):
    points = []
    for k, level in enumerate(np.linspace(*tool['levels'], tool['passes'])):
        half = (math.sqrt(radius ** 2 - level ** 2) + tool['over']) * (-1) ** k
        near, far = half * r.uniform(0.93, 1.03), half * r.uniform(0.93, 1.03)
        lean, bow = r.uniform(-14, 14), tool['bow'] * r.uniform(0.6, 1.3)
        points += [(-near + (near + far) * u, level + bow * math.sin(2 * math.pi * u) + lean * (u - 0.5)) for u in (0.02, 0.27, 0.5, 0.73, 0.98)]
    return points


def build(plan, mask):
    s = sheet('cold_press', '#f7f3ea', 90, mask=mask)
    r = np.random.default_rng(plan['seed'])
    cx, cy = plan['centre']
    for k, (radius, pen, colour) in enumerate(plan['rings']):
        reach = radius - pen * 0.36
        turns, core = (1.15, 1) if k == 0 else (1.1 + reach / (pen * 1.5), 0.25)
        path = disc(cx, cy, reach, turns, k, core)
        s.lay('GouacheFlat', pen, linear(colour), trace(path, speed=2400, force=0.98, thin=0.05, lift=0.01, land=0.01), 0.05)
    s.roll()
    s.wait(s.rolls_s + 0.3)
    radius = plan['rings'][0][0]
    blend = {'blender.character': plan['swirl'], 'blender.scale': plan['grain']}
    ways = {'down': lambda along, level: (cx + level, min(cy + along, 1110)), 'across': lambda along, level: (cx + along, cy + level)}
    for k, (name, place) in enumerate(ways.items()):
        tool = plan[name]
        path = [place(*point) for point in comb(radius, tool, r)]
        s.lay('Marbling', tool['size'], [0, 0, 0], trace(path, seconds=tool['seconds'], force=0.95, thin=0.1, pressure=swelling(1.0, 0.2, 3 + k, 160)), tool['gap'], **blend)
    return s
