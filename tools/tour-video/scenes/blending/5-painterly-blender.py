import math

import numpy as np

from kits.blending import swaying
from kits.painting import sheet, swelling
from marks import linear
from pens import trace

TAB = 'blending'
CLIP = 'blending-painterly-blender'
CHIP = 'Painterly Blender'
SHOWS = 'Hard-edged stripes from deep blue to raspberry, with big white blobs over them. A few easy side-to-side passes sway down the sheet, dragging the white out into the color, and every blob turns into a soft, brushy cloud.'
PLAN = {'pen': 92, 'bands': ['#1f4f9c', '#4a82c4', '#a9cdea', '#f3c9a8', '#ee8f6e', '#c4476a'], 'top': 58, 'band': 158, 'left': 130, 'right': 1790, 'ragged': 46,
        'white': '#fbf8f2', 'blobs': [[505, 322, 240, 134, -0.15], [1262, 512, 262, 146, 0.18], [606, 744, 226, 102, 0.26], [1420, 192, 166, 82, -0.22], [1160, 850, 190, 82, 0.1]],
        'size': 360, 'reach': 0.42, 'passes': [[[120, 160], [1790, 190], [170, 340], 1.75, 0.16], [[1800, 480], [130, 500], [1760, 670], 1.75, 0.16], [[110, 830], [1800, 840], [190, 980], 1.65, 0.0]], 'sway': 60, 'waves': 2, 'rate': 6.0, 'stretch': 0.6, 'strength': 0.8}


def band(plan, index, r):
    top, deep, half = plan['top'] + plan['band'] * index, plan['band'], plan['pen'] / 2
    points = []
    for k, y in enumerate(np.linspace(top + half, top + deep + 14 - half, 3)):
        ends = [plan['left'] + r.uniform(0, plan['ragged']) + half, plan['right'] - r.uniform(0, plan['ragged']) - half][::-1 if (k + index) % 2 else 1]
        points += [(ends[0] + (ends[1] - ends[0]) * u, y + (r.normal(0, 5) if 0 < u < 1 else 0)) for u in (0, 0.25, 0.5, 0.75, 1)]
    return points


def blob(cx, cy, rx, ry, turn, seed, turns=2.6, core=0.12, n=40):
    r = np.random.default_rng(seed)
    lumps = [(r.uniform(0.08, 0.15), f, r.uniform(0, 2 * math.pi)) for f in (2, 3)]
    points = []
    for u in np.linspace(0, 1, n):
        a = 2 * math.pi * turns * u
        g = (core + (1 - core) * min(1, u * turns / (turns - 1.1))) * (1 + sum(size * math.sin(f * a + p) for size, f, p in lumps))
        x, y = rx * g * math.cos(a), ry * g * math.sin(a)
        points.append((cx + x * math.cos(turn) - y * math.sin(turn), cy + x * math.sin(turn) + y * math.cos(turn)))
    return points


def build(plan, mask):
    s = sheet('drawing_paper', '#f6f4ee', 40, seed=None, mask=mask)
    r = np.random.default_rng(5)
    firm = {'force': 0.98, 'thin': 0.06, 'lift': 0.004, 'land': 0.004}
    for k, colour in enumerate(plan['bands']):
        s.lay('GPen', plan['pen'], linear(colour), trace(band(plan, k, r), speed=3000, **firm), 0.05)
    for k, (cx, cy, rx, ry, turn) in enumerate(plan['blobs']):
        pen = ry * 1.1
        s.lay('GPen', pen, linear(plan['white']), trace(blob(cx, cy, rx - pen * 0.36, ry - pen * 0.3, turn, 40 + k), speed=1500, **firm), 0.05)
    s.roll()
    s.wait(s.rolls_s + 0.3)
    for k, (start, turn, end, seconds, gap) in enumerate(plan['passes']):
        s.lay('PainterlyBlender', plan['size'], [0, 0, 0], trace(swaying(start, turn, end, plan['sway'], plan['waves']), seconds=seconds, law=1.1, follow=0.3, force=0.95, thin=0.15, pressure=swelling(1.0, 0.2, 5 + k, 90)), gap,
              **{'blender.reach': plan['reach'], 'blender.rate': plan['rate'], 'wet_mix.pull': plan['stretch'], 'flow': plan['strength']})
    return s
