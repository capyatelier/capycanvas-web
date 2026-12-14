import math

from marks import CREAM, textured
from motion import Scene, catmull

TAB = 'blending'
CLIP = 'blending-knife'
CHIP = 'Blending Knife'
SHOWS = 'Thick strokes of ochre, teal and crimson laid across each other, then a knife dragged through them back and forth, scraping the wet colours into flat, ridged smears.'
PLAN = {'ochre': [0.6, 0.35, 0.05], 'teal': [0.0, 0.18, 0.2], 'crimson': [0.5, 0.02, 0.06], 'paint': 'BristlePaintbrush', 'size': 200, 'speed': 1500}
STROKES = [('ochre', [(460, 560), (760, 380), (1060, 260), (1440, 230)]), ('teal', [(540, 260), (820, 330), (1100, 470), (1450, 600)]),
           ('crimson', [(700, 650), (950, 520), (1200, 470), (1400, 380)]), ('ochre', [(900, 200), (1000, 400), (1080, 640)])]


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    for k, (colour, points) in enumerate(STROKES):
        s.add(plan['paint'], 150, plan[colour], catmull(points), 2500, textured(0.85, 0.32, k + 20), 0.05)
    s.roll()
    drag = lambda u, x, y: 0.8 + 0.15 * math.sin(x / 37 + y / 29)
    s.add('BlendingKnife', plan['size'], plan['ochre'], catmull([(1420, 230), (1150, 330), (880, 470), (640, 600), (560, 560), (640, 450), (880, 350), (1150, 300),
                                                                 (1330, 330), (1320, 420), (1100, 500), (860, 600)]), plan['speed'], drag)
    return s
