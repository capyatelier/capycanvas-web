import numpy as np

from kits.painting import pull, scrub, sheet, swelling

TAB = 'paint'
CLIP = 'paint-scumbling'
CHIP = 'Scumbling'
SHOWS = 'A nearly dry brush skims pale paint over a dark ground. It catches on the weave, and the red underneath glows through.'
PLAN = {'ground': '#341316', 'under': [['#4a1a1c', 420, [960, 540], 2, 2200, 900, 6, 4, None], ['#7d2a22', 300, [960, 330], -1, 1300, 260, 5, 3, 0.02], ['#5c2430', 300, [960, 800], 1, 1300, 220, 5, 6, 0.02]],
        'laid': [['#c2452a', 330, 330, 4, 190, 1, 0.62], ['#96404a', 800, 280, 3, 190, 21, 0.6], ['#d9a07a', 800, 200, 3, 170, 31, 0.5]],
        'skimmed': [['#e2834a', 320, 240, 3, 170, 7, 0.5], ['#f1e0bd', 800, 100, 2, 140, 41, 0.42], ['#f3c98d', 310, 130, 2, 150, 12, 0.42]],
        'seconds': 0.7}


def build(plan, mask):
    s = sheet('rough_linen', plan['ground'], 95, seed=9)
    r = np.random.default_rng(3)

    def skim(colour, y, tall, passes, width, seed, force):
        for k in range(passes):
            row = y - tall / 2 + tall * (k + 0.5) / passes + r.normal(0, 12)
            ends = np.array([300, 1620]) + r.normal(0, 40, 2)
            xs = np.linspace(*(ends[::-1] if k % 2 else ends), 4)
            pull(s, 'Scumble', width, colour, [(x, row + r.normal(0, 12)) for x in xs], plan['seconds'] * r.uniform(0.9, 1.15), 0.09,
                 swelling(force / 0.9, 0.22, seed + k, 160), thin=0.12, lift=0.12)

    for colour, width, at, deg, long, wide, passes, seed, bend in plan['under']:
        scrub(s, 'Spotter', width, colour, at, deg, long, wide, passes, seed, bend=bend)
    for layer in plan['laid']:
        skim(*layer)
    s.roll()
    for layer in plan['skimmed']:
        skim(*layer)
    return s
