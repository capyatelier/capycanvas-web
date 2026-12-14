import math

from marks import CREAM, scrub, textured
from motion import Scene, catmull

TAB = 'blending'
CLIP = 'blending-bristle-blender'
CHIP = 'Bristle Blender'
SHOWS = 'Strokes of gold, green and blue, then a dry bristle brush swept back and forth through them, leaving streaks of blended colour that follow the brush.'
PLAN = {'green': [0.05, 0.28, 0.08], 'gold': [0.8, 0.55, 0.04], 'blue': [0.02, 0.12, 0.42], 'paint': 'BristlePaintbrush', 'size': 210, 'speed': 900, 'blender': 'BristleBlender'}
STROKES = [('gold', [(460, 330), (760, 240), (1100, 270), (1450, 220)]), ('green', [(500, 600), (760, 470), (1000, 330), (1250, 300), (1470, 360)]),
           ('blue', [(700, 640), (1000, 560), (1300, 520), (1440, 600)])]


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    for k, (colour, points) in enumerate(STROKES):
        s.add(plan['paint'], 250, plan[colour], catmull(points), 2500, textured(0.85, 0.32, k), 0.05)
    s.roll()
    brush = lambda u, x, y: (1.0 - 0.15 * u) * (1 + 0.15 * math.sin(x / 33 + y / 47))
    s.add(plan['blender'], plan['size'], plan['gold'], scrub((560, 420), (1300, 450), 130, 0.55, 3.6, 8, bow=-60), plan['speed'], brush)
    return s
