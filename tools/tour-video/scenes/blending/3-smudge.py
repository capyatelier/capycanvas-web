import math

from marks import CREAM, scrub, textured
from motion import Scene, catmull

TAB = 'blending'
CLIP = 'blending-smudge'
CHIP = 'Smudge'
SHOWS = 'Crisp, thick strokes of orange, indigo and teal crossing each other, then a smudge rubbed back and forth through them, pulling one colour into the next.'
PLAN = {'orange': [0.85, 0.3, 0.02], 'indigo': [0.03, 0.03, 0.18], 'teal': [0.0, 0.25, 0.28], 'paint': 'BristlePaintbrush', 'size': 190, 'speed': 1000}
STROKES = [('orange', [(440, 330), (760, 250), (1100, 290), (1460, 220)]), ('indigo', [(480, 560), (820, 440), (1150, 470), (1440, 380)]),
           ('teal', [(700, 640), (900, 520), (1150, 330), (1320, 210)]), ('orange', [(600, 450), (900, 560), (1250, 600), (1470, 560)])]
DRAGS = [((540, 560), (1000, 280), 100, 0.75, 3.2, 5), ((980, 640), (1420, 300), 95, 0.65, 3.0, 4)]


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    for k, (colour, points) in enumerate(STROKES):
        s.add(plan['paint'], 250, plan[colour], catmull(points), 2500, textured(0.85, 0.32, k), 0.05)
    s.roll()
    pull = lambda u, x, y: (0.98 - 0.25 * u) * (1 + 0.2 * math.sin(x / 23 + y / 31))
    for start, end, size, aspect, turns, seed in DRAGS:
        s.add('Smudge', plan['size'], plan['orange'], scrub(start, end, size, aspect, turns, seed, bow=-40), plan['speed'], pull, 0.18)
    return s
