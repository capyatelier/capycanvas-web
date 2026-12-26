from marks import linear, srgb, textured
from motion import Scene
from pens import paced

TAB = 'graphite'
CLIP = 'graphite-pastel'
CHIP = 'Pastel'
SHOWS = 'Nine bars of soft pastel, one pull each, every one taller than the last and none quite straight.'
PLAN = {'stick': 'PastelBlock', 'colours': ['#3b5fa8', '#3c8fb0', '#58b7a6', '#a9cf7a', '#f6cf5c', '#f2a03f', '#ea6f45', '#d8455a', '#a8387a'],
        'left': [303, 468, 640, 797, 952, 1128, 1301, 1463, 1616], 'floor': [852, 871, 846, 866, 858, 877, 849, 868, 855],
        'tall': [104, 212, 262, 372, 418, 533, 574, 676, 738], 'tilt': [9, -6, 5, 14, -9, 11, 4, -12, 8], 'bow': [-3, 6, 8, -9, 7, -11, 9, 13, -12], 'belly': [0.5, 0.42, 0.6, 0.38, 0.62, 0.45, 0.58, 0.4, 0.55],
        'size': [138, 146, 133, 143, 136, 148, 137, 141, 134], 'force': [0.9, 0.95, 0.82, 0.93, 0.98, 0.84, 0.94, 0.97, 0.86], 'lean': [[30, 252], [32, 241], [30, 248], [28, 261], [31, 251], [34, 237], [31, 244], [28, 259], [30, 249]],
        'speeds': [700, 900, 1000, 1250, 1300, 1500, 1500, 1750, 1700], 'gaps': [0.14, 0.12, 0.1, 0.14, 0.1, 0.12, 0.16, 0.1, 0],
        'paper': 'sanded_pastel', 'tint': '#1d2033', 'relief': 90}


def build(plan, mask):
    s = Scene(paper=plan['paper'], tint=srgb(plan['tint']), relief=plan['relief'], paper_seed=3, mask=mask)
    bars = zip(*(plan[k] for k in ('colours', 'left', 'floor', 'tall', 'tilt', 'bow', 'belly', 'size', 'force', 'lean', 'speeds', 'gaps')))
    for k, (colour, x, floor, tall, tilt, bow, belly, size, force, lean, speed, gap) in enumerate(bars):
        path = [(x, floor), (x + tilt * belly + bow, floor - tall * belly), (x + tilt, floor - tall)]
        s.lay(plan['stick'], size, linear(colour),
              paced(path, [[0, 380], [0.25, speed], [0.8, speed * 1.1], [1, 600]], textured(force, 0.16, 7 * k, 200), like=(142, 160)[k % 2], seed=k, land=0.05, lean=lean), gap)
    return s
