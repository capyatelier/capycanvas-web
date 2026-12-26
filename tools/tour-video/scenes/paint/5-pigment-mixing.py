import numpy as np

from kits.painting import pull, sheet, swelling

TAB = 'paint'
CLIP = 'paint-pigment-mixing'
CHIP = 'Pigment mixing'
SHOWS = 'Wet bands cross upright ones and mix the way real paint does: yellow over blue turns green, white over red turns pink.'
PLAN = {'paper': '#ece0c8', 'width': 178, 'upright': ['#22407f', '#b23a4f', '#d99a34', '#24776f', '#6b3a68'], 'across': ['#f0c24c', '#f5ead3', '#5b9ac4', '#dd7350'], 'laid': [3], 'painted': [0, 2, 1],
        'pull': 0.88, 'flow': 0.55, 'seconds': 1.75, 'gap': 0.16}


def build(plan, mask):
    s = sheet('canvas', plan['paper'], 60, seed=4)
    r = np.random.default_rng(4)
    columns, rows = len(plan['upright']), len(plan['across'])
    for i, colour in enumerate(plan['upright']):
        x = 1920 * (i + 0.5) / columns + r.normal(0, 6)
        line = [(x + r.normal(0, 5), -90), (x + r.normal(0, 9), 540), (x + r.normal(0, 5), 1170)]
        pull(s, 'Mongoose', plan['width'], colour, line[::-1 if i % 2 else 1], 0.8, 0.08, swelling(1.02, 0.03, i, 300), settings={'wet_mix.pull': 0.1}, thin=0.05, force=0.96, lift=0.02)
    lines = []
    for i in range(rows):
        y = 1080 * (i + 0.5) / rows + r.normal(0, 6)
        lines.append([(-90, y + r.normal(0, 5)), (960, y + r.normal(0, 9)), (2010, y + r.normal(0, 5))][::-1 if i % 2 else 1])

    def cross(i):
        pull(s, 'Mongoose', plan['width'], plan['across'][i], lines[i], plan['seconds'], plan['gap'], swelling(1.0, 0.04, 20 + i, 300),
             settings={'wet_mix.pull': plan['pull'], 'flow': plan['flow']}, thin=0.05, force=0.95, lift=0.02)

    for i in plan['laid']:
        cross(i)
    s.roll()
    for i in plan['painted']:
        cross(i)
    return s
