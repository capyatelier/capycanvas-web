import math

import numpy as np

from kits.comic import tone
from kits.liquify import floated
from marks import srgb
from pens import arcs, paced, soften

TAB = 'ink'
CLIP = 'ink-smoothing'
CHIP = 'Smoothing'
SHOWS = 'A shaky spiral is inked over the same spiral in pink. Then it pulls itself round while Smoothing is dragged with Update last stroke ticked, and the pink one stays behind to compare.'
PLAN = {'pen': 1, 'size': 68, 'ink': '#16203f', 'ghost': '#f0b3a3', 'paper': '#fbf7ee', 'at': [645, 480], 'reach': [[84, 392], [78, 372]], 'turns': 2.1, 'from': 2.5,
        'shake': 15, 'wavelength': 92, 'seed': 4, 'pace': [[0, 900], [0.2, 1450], [0.9, 2000], [1, 1500]], 'thin': 0.045, 'thick': 0.36, 'swells': 2.5,
        'panel': [1110, 96], 'panel_size': [560, 540], 'drag': [[0, 0.02], [0.55, 0.36], [0.7, 0.38], [1.6, 0.64], [2.1, 0.76]]}


def tremor(length, wavelength, seed):
    r = np.random.default_rng(seed)
    count = int(length / wavelength * 2) + 4
    knots = np.arange(count) * wavelength / 2
    offsets = [r.uniform(-1, 1, count) * r.uniform(0.6, 1.3, count) for _ in range(2)]
    return lambda s: np.stack([soften(np.interp(s, knots, o), 3) for o in offsets], axis=1)


def shaky_spiral(plan):
    u = np.linspace(0, 1, 700)
    a = plan['from'] + u * 2 * math.pi * plan['turns']
    (x0, x1), (y0, y1) = plan['reach']
    path = np.stack([plan['at'][0] + (x0 + (x1 - x0) * u) * np.cos(a), plan['at'][1] + (y0 + (y1 - y0) * u) * np.sin(a)], axis=1)
    s = arcs(path)
    return path + plan['shake'] * tremor(s[-1], plan['wavelength'], plan['seed'])(s) * np.clip(u * 12, 0, 1)[:, None]


def film(app, plan):
    app.canvas()
    app.fit()
    tone(app, plan['paper'])
    app.act('select_brush', id=plan['pen'])
    app.act('set_brush_size', value=plan['size'])
    floated(app, ('tool_settings', plan['panel'], plan['panel_size']))
    app.press('set_tool_setting', id='smoothing_strength', value=0.0)
    swell = lambda u, x, y: plan['thin'] + (plan['thick'] - plan['thin']) * (0.5 + 0.5 * math.cos(2 * math.pi * plan['swells'] * u)) ** 1.3
    spiral = paced(shaky_spiral(plan), plan['pace'], swell, corner=0, depth=0.0, smooth=False, lift=0.02)
    app.color(srgb(plan['ghost']))
    app.pen(spiral)
    app.run()
    app.color(srgb(plan['ink']))
    app.pen(spiral, gap=0.0, hover_s=0.05)
    x, y, w, h = app.find('Update last stroke', 'CheckBox')
    app.tap([x + 10, y + h / 2])
    x, y, w, h = app.find('Smoothing', 'Slider')
    app.touch([(t, [x + w * share, y + h / 2]) for t, share in plan['drag']])
