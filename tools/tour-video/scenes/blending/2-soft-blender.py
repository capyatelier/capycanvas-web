import math

from marks import CREAM, textured, noise, scrub
from motion import Scene, catmull

TAB = 'blending'
CLIP = 'blending-soft-blender'
CHIP = 'Soft Blender'
SHOWS = 'Loose, crossing strokes of rose, violet and gold with hard edges, then a soft blender swept back and forth over most of them, melting the edges into smooth gradients.'
PLAN = {'rose': [0.75, 0.16, 0.22], 'violet': [0.18, 0.06, 0.42], 'gold': [0.85, 0.5, 0.05], 'paint': 'BristlePaintbrush', 'size': 320, 'speed': 1500}
STROKES = [('rose', [(440, 520), (720, 420), (1000, 360), (1300, 330), (1470, 360)]), ('violet', [(520, 330), (800, 360), (1100, 460), (1420, 520)]),
           ('gold', [(640, 620), (900, 560), (1180, 500), (1400, 450)])]


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    for k, (colour, points) in enumerate(STROKES):
        s.add(plan['paint'], 250, plan[colour], catmull(points), 2500, textured(0.85, 0.32, k + 3), 0.05)
    s.roll()
    grain = noise(8, 70)
    soft = lambda u, x, y: 0.8 + 0.1 * math.sin(math.pi * u) + 0.1 * grain(x, y)
    s.add('SoftBlender', plan['size'], plan['rose'], scrub((520, 470), (1200, 400), 150, 0.9, 3.4, 6, bow=40), plan['speed'], soft)
    return s
