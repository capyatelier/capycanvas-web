import numpy as np

from kits.painting import arc, pull, sheet, swelling

TAB = 'paint'
CLIP = 'paint-gouache'
CHIP = 'Gouache'
SHOWS = 'Flat, matte arcs in poster colors. A second set sweeps across the first, and the wet paint turns creamy where they meet.'
COLOURS = dict(forest='#26483f', olive='#7d8244', mustard='#dca544', rose='#e2a293', brick='#b9543d', cream='#f7efe0')
PLAN = {'paper': '#efe3cd', 'width': 158, 'step': 176, 'radius': 940,
        'laid': [430, 1160, ['forest', 'olive', 'mustard', 'cream', 'brick'], 170, 372, 0.25],
        'crossed': [1530, 1160, ['brick', 'rose', 'cream', 'mustard', 'forest'], 168, 370, 0.9], 'seconds': [1.45, 1.25, 1.05, 0.85, 0.62]}


def build(plan, mask):
    s = sheet('hot_press', plan['paper'], 50, seed=3)
    r = np.random.default_rng(5)

    def arcs(cx, cy, colours, start, stop, wet, seconds):
        for k, (colour, duration) in enumerate(zip(colours, seconds)):
            radius = plan['radius'] - k * plan['step'] + r.normal(0, 3)
            ends = (stop, start) if k % 2 else (start, stop)
            pull(s, 'SoftLayeredGouache', plan['width'], COLOURS[colour], arc(cx, cy, radius, radius, *ends), duration, 0.1,
                 swelling(1.0, 0.05, k + cx % 7), settings={'wet_mix.pull': wet}, thin=0.1, force=0.95)

    arcs(*plan['laid'], [0.5] * 5)
    s.roll()
    arcs(*plan['crossed'], plan['seconds'])
    return s
