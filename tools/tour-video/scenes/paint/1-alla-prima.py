import gzip
import json
import math

from art import ASSETS
from kits.painting import scrub, sheet
from marks import linear

TAB = 'paint'
CLIP = 'paint-alla-prima'
CHIP = 'Alla prima'
SHOWS = 'Blue lies in big torn patches on a rust ground. Quick sweeps and short scrubbing strokes work more color in while everything is wet, and each stroke picks up a little of its neighbor.'
COLOURS = dict(indigo='#15324e', prussian='#1f5382', teal='#2d799a', sky='#6fa7bd', pale='#bad3ce', red='#c64831', ochre='#c39f65', buff='#e0c39a')
PLAN = {'ground': '#af5437', 'scale': 1.2, 'rise': -110, 'laid': [0, 1, 2, 3, 4, 5, 6, 7, 8], 'swept': [11], 'wide': 176, 'fine': 100, 'pull': 0.6,
        'scrubs': [['pale', [900, 300], -25, 500, 230, 6, 13, 1.25, None, 'wide'], ['teal', [700, 650], -12, 380, 220, 6, 5, 1.0, None, 'wide'],
                   ['red', [1010, 540], -40, 960, 130, 3, 21, 2.3, 0.05, 'wide'], ['buff', [1240, 660], -44, 420, 140, 7, 9, 1.0, None, 'fine'], ['indigo', [1010, 860], 80, 330, 150, 7, 17, 1.0, None, 'fine']]}


def build(plan, mask):
    s = sheet('canvas', plan['ground'], 80, seed=4, loop_s=7.5)
    sweeps = json.loads(gzip.decompress((ASSETS / 'paint/alla-prima.json.gz').read_bytes()))
    wet = {'wet_mix.pull': plan['pull']}

    def sweep(number, **settings):
        stroke = sweeps[number]
        samples = [[t, x * plan['scale'], y * plan['scale'] + plan['rise'], p, 63.0, 262.0] for t, x, y, p in stroke['samples']]
        s.lay('Spotter', stroke['width'], linear(COLOURS[stroke['colour']]), samples, 0.06, **settings)

    for number in plan['laid']:
        sweep(number, **(wet if number > 5 else {}))
    s.roll()
    for number in plan['swept']:
        sweep(number, **wet)
    for colour, at, deg, long, wide, passes, seed, pace, bend, width in plan['scrubs']:
        scrub(s, 'Spotter', plan[width], COLOURS[colour], at, deg, long, wide, passes, seed, pace, bend, 0.06, wet)
    return s
