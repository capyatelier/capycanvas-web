import math

from marks import CREAM, textured, noise, scrub
from motion import Scene, catmull

TAB = 'blending'
CLIP = 'blending-stump'
CHIP = 'Blending Stump'
SHOWS = 'Grainy strokes of chalk in rose, teal and violet, then a blending stump rubbed back and forth where they meet, softening the grain into smooth tone.'
PLAN = {'rose': [0.8, 0.2, 0.3], 'teal': [0.0, 0.3, 0.3], 'violet': [0.25, 0.1, 0.5], 'paint': 'Chalk', 'size': 120, 'speed': 1200}
HATCH = [('rose', [(450, 420), (700, 280), (1000, 230), (1300, 300)]), ('teal', [(520, 620), (800, 520), (1100, 420), (1450, 380)]),
         ('violet', [(1000, 640), (1150, 470), (1260, 300), (1420, 220)]), ('rose', [(620, 560), (860, 420), (1000, 360)])]


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    for k, (colour, points) in enumerate(HATCH):
        s.add(plan['paint'], 110, plan[colour], catmull(points), 2500, textured(0.85, 0.32, k), 0.05)
    s.roll()
    grain = noise(12, 60)
    rub = lambda u, x, y: 0.7 + 0.12 * math.sin(math.pi * u) + 0.12 * grain(x, y)
    s.add('BlendingStump', plan['size'], plan['rose'], scrub((560, 470), (1380, 330), 90, 1.4, 4.4, 9, bow=-30), plan['speed'], rub)
    return s
