import math

import numpy as np

from kits.painting import pull, sheet

TAB = 'paint'
CLIP = 'paint-impasto'
CHIP = 'Impasto'
SHOWS = 'A row of thick dabs in four colors. One pull of the painting knife drags them round into a fan, then a bristle brush flicks outward through it and pulls every color into the next.'
COLOURS = dict(ink='#22306a', pink='#d9687f', cream='#f6e8d8', teal='#2f9a98', apricot='#eeac62')
MIXES = {'pink': ['cream', 'ink', 'apricot', 'pink'], 'apricot': ['pink', 'cream', 'teal', 'apricot'], 'cream': ['ink', 'teal', 'cream', 'pink'],
         'teal': ['cream', 'apricot', 'ink', 'teal'], 'ink': ['cream', 'teal', 'pink', 'ink']}
PLAN = {'ground': ['teal', 'pink', 'cream', 'apricot', 'teal', 'pink'], 'radius': 430, 'blade': 356, 'dabs': 9, 'dab': 67, 'pull': 0.93, 'dab_s': 0.07, 'dab_gap': 0.015, 'turn_s': 1.0, 'gap': 0.08,
        'flick': 100, 'flicks': [62, 38, 14, -10, -34, -58], 'flick_from': [0.5, 0.95], 'flick_to': [0.9, 1.6], 'flick_pull': 0.85, 'flick_s': 0.13, 'flick_gap': 0.02, 'between': 0.2,
        'laid': [[-240, 1140, 'teal'], [560, 1140, 'pink'], [1360, 1140, 'ink'], [2160, 1140, 'cream'], [160, 870, 'apricot'], [960, 870, 'teal'], [1760, 870, 'pink'],
                 [-240, 600, 'pink'], [560, 600, 'cream'], [1360, 600, 'teal'], [2160, 600, 'teal'], [160, 330, 'ink'], [1760, 330, 'cream'], [-240, 60, 'cream'], [2160, 60, 'ink'], [960, 330, 'apricot']],
        'painted': [[560, 60, 'pink'], [1360, 60, 'ink']]}


def build(plan, mask):
    s = sheet('gesso_panel', COLOURS['ink'], 90, seed=6, loop_s=7.5)
    r = np.random.default_rng(3)
    blade, middle = plan['blade'], plan['radius'] - plan['blade'] / 2

    def fan(cx, cy, colour):
        way = -1 if cx < 960 else 1
        cx, cy = cx + r.normal(0, 8), cy + r.normal(0, 8)
        at = lambda radius, lean: (cx + radius * math.cos(math.radians(90 + way * lean)), cy + radius * math.sin(math.radians(90 + way * lean)))
        order = r.permutation(MIXES[colour])
        for n, share in enumerate(np.linspace(0.42, -0.42, plan['dabs'])):
            pull(s, 'Spotter', plan['dab'] * r.uniform(0.6, 1.3), COLOURS[order[n % 4]], [at(middle + blade * share, 78 + turn) for turn in (11, 0, -11)], plan['dab_s'], plan['dab_gap'], thin=0)
        pull(s, 'PaintingKnife', blade, COLOURS[colour], [at(middle, angle) for angle in np.linspace(80, -88, 12)], plan['turn_s'], plan['gap'], settings={'wet_mix.pull': plan['pull']}, thin=0.1)
        for n, lean in enumerate(plan['flicks'], 1):
            lean, gap = lean + r.normal(0, 4), plan['flick_gap'] if n < len(plan['flicks']) else plan['between']
            near, far = middle - blade / 2 * r.uniform(*plan['flick_from']), middle + blade / 2 * r.uniform(*plan['flick_to'])
            pull(s, 'BristleBlender', plan['flick'] * r.uniform(0.8, 1.15), '#000000', [at(near, lean - 2), at((near + far) / 2, lean), at(far, lean + 3)], plan['flick_s'], gap, settings={'wet_mix.pull': plan['flick_pull']}, thin=0.4)

    for i, colour in enumerate(plan['ground']):
        x = 1920 * (i + 0.5) / len(plan['ground'])
        pull(s, 'Spotter', 420, COLOURS[colour], [(x + 50, -120), (x, 540), (x - 50, 1200)], 0.6)
    for spot in plan['laid']:
        fan(*spot)
    s.roll()
    for spot in plan['painted']:
        fan(*spot)
    return s
