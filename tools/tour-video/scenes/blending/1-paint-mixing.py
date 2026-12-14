import math

from marks import CREAM, noise, passes, textured
from motion import Scene, catmull

TAB = 'blending'
CLIP = 'blending'
CHIP = 'Paint mixing'
SHOWS = 'Loose strokes of wet yellow and blue, then a brush loaded with crimson worked back and forth through them; it picks up the paint beneath and mixes oranges and violets, as real paint does.'
PLAN = {'yellow': [0.85, 0.62, 0.02], 'blue': [0.02, 0.08, 0.45], 'crimson': [0.7, 0.03, 0.06], 'paint': 'MixingBrush', 'size': 165, 'speed': 1300}
STROKES = [('yellow', [(430, 560), (700, 330), (1000, 240), (1420, 270)]), ('blue', [(520, 250), (800, 380), (1100, 560), (1350, 620)]),
           ('yellow', [(900, 640), (1150, 460), (1460, 400)]), ('blue', [(480, 430), (640, 520), (820, 600)])]


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    for k, (colour, points) in enumerate(STROKES):
        s.add(plan['paint'], 170, plan[colour], catmull(points), 2500, textured(0.85, 0.32, k), 0.05)
    s.roll()
    grain = noise(4, 70)
    load = lambda u, x, y: 0.72 + 0.1 * math.sin(math.pi * u) + 0.12 * grain(x, y)
    s.add(plan['paint'], plan['size'], plan['crimson'], passes([(560, 1300, 320), (480, 1400, 415), (620, 1260, 510)], 5, wave=40, reach=1.2), plan['speed'], load)
    return s
