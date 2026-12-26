import math

import numpy as np

from kits.painting import pull, sheet

TAB = 'paint'
CLIP = 'paint-impasto'
CHIP = 'Impasto'
SHOWS = 'A row of thick dabs in four colors. One pull of the painting knife drags them round into a fan, then a bristle brush flicks outward through it and pulls every color into the next.'
COLOURS = dict(ink='#1c2f4e', blue='#3b6f9e', mist='#a9cbd2', cream='#f4e8d0', ochre='#d8a24a')
MIXES = {'blue': ['cream', 'ink', 'mist', 'blue'], 'mist': ['blue', 'cream', 'ochre', 'mist'], 'cream': ['mist', 'ochre', 'cream', 'blue'],
         'ochre': ['cream', 'ochre', 'mist', 'cream'], 'ink': ['blue', 'mist', 'ink', 'blue']}
PLAN = {'ground': ['ink', 'blue', 'ink', 'blue', 'ink', 'blue'], 'radius': 430, 'blade': 356, 'dabs': 9, 'dab': 67, 'pull': 0.93, 'dab_s': 0.07, 'dab_gap': 0.015, 'turn_s': 1.0, 'gap': 0.08,
        'flick': 100, 'flicks': [5, 8], 'spread': [66, -62], 'lopsided': 22, 'flick_from': [0.2, 0.95], 'flick_to': [0.75, 1.75], 'flick_pull': 0.85, 'flick_s': [0.1, 0.19], 'flick_gap': 0.02, 'between': 0.2,
        'laid': [[-240, 1150, 'mist', 1.0], [540, 1130, 'blue', 1.08], [1340, 1165, 'ink', 0.95], [2130, 1130, 'cream', 1.05], [120, 850, 'ochre', 0.92], [975, 885, 'mist', 1.06], [1790, 850, 'blue', 0.96],
                 [-250, 590, 'blue', 1.0], [530, 575, 'cream', 1.1], [1345, 610, 'blue', 0.9], [2150, 590, 'mist', 1.0], [150, 320, 'ink', 1.04], [1775, 335, 'cream', 0.94], [-240, 50, 'cream', 1.0],
                 [2150, 60, 'ink', 1.0], [935, 315, 'mist', 0.98]],
        'painted': [[545, 75, 'ochre', 0.98], [1385, 40, 'blue', 1.1]]}


def build(plan, mask):
    s = sheet('gesso_panel', COLOURS['ink'], 90, seed=6, loop_s=7.5)
    r, aim = np.random.default_rng(3), np.random.default_rng(11)

    def fan(cx, cy, colour, scale):
        way = -1 if cx < 960 else 1
        blade = plan['blade'] * scale * r.uniform(0.92, 1.06)
        middle, tilt = plan['radius'] * scale - blade / 2, r.normal(0, 7)
        squash, drift = r.uniform(0.88, 1.04), r.uniform(-26, 26)

        def at(radius, lean):
            turn = math.radians(90 + way * (lean + tilt))
            return cx + (radius + drift * math.sin(math.radians(lean) * 1.7)) * math.cos(turn), cy + squash * radius * math.sin(turn)

        order = r.permutation(MIXES[colour])
        for n, share in enumerate(np.linspace(0.42, -0.42, plan['dabs'])):
            lean = 78 + r.normal(0, 5)
            pull(s, 'Spotter', plan['dab'] * scale * r.uniform(0.5, 1.45), COLOURS[order[n % 4]], [at(middle + blade * (share + r.normal(0, 0.02)), lean + turn) for turn in (11, 0, -11)],
                 plan['dab_s'], plan['dab_gap'], thin=0)
        start, stop = 80 + r.normal(0, 4), -88 + r.normal(0, 9)
        swell = np.cumsum(r.normal(0, 5, 12))
        pull(s, 'PaintingKnife', blade, COLOURS[colour], [at(middle + wobble, angle) for angle, wobble in zip(np.linspace(start, stop, 12), swell - swell.mean())],
             plan['turn_s'] * r.uniform(0.9, 1.1), plan['gap'], settings={'wet_mix.pull': plan['pull']}, thin=0.1)
        count = int(r.integers(*plan['flicks'], endpoint=True))
        steps = np.cumsum(r.uniform(0.5, 1.6, count + 1))
        first, last = np.array(plan['spread']) + aim.uniform(-plan['lopsided'], plan['lopsided'])
        for n, share in enumerate(steps[:-1] / steps[-1], 1):
            lean, bend = first + (last - first) * share, r.normal(0, 6)
            near, far = middle - blade / 2 * r.uniform(*plan['flick_from']), middle + blade / 2 * r.uniform(*plan['flick_to'])
            pull(s, 'BristleBlender', plan['flick'] * scale * r.uniform(0.6, 1.35), '#000000', [at(near, lean - bend), at((near + far) / 2, lean + 0.3 * bend), at(far, lean + bend + 3)],
                 r.uniform(*plan['flick_s']), plan['flick_gap'] if n < count else plan['between'], settings={'wet_mix.pull': plan['flick_pull'] * r.uniform(0.8, 1.05)}, thin=0.4)

    for i, colour in enumerate(plan['ground']):
        x = 1920 * (i + 0.5) / len(plan['ground'])
        pull(s, 'Spotter', 420, COLOURS[colour], [(x + 50, -120), (x, 540), (x - 50, 1200)], 0.6)
    for spot in plan['laid']:
        fan(*spot)
    s.roll()
    for spot in plan['painted']:
        fan(*spot)
    return s
