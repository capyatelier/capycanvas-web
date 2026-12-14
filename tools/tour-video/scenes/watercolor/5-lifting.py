import math

from marks import CREAM, blots, noise, passes
from motion import Scene, catmull

TAB = 'watercolor'
CLIP = 'watercolor-lifting'
CHIP = 'Lifting Brush'
SHOWS = 'A soft lavender wash laid in long passes with violet dropped in, then one broad sweep of light lifted out of it while it is damp, back and forth along a curve, fading unevenly into the wash.'
PLAN = {'lavender': [0.12, 0.08, 0.3], 'violet': [0.07, 0.03, 0.2], 'size': 250, 'lift': 300, 'speed': 2700, 'lift_speed': 1100, 'lift_pressure': 0.32, 'lift_swell': 0.14, 'lift_capacity': 0.12}
SWEEP = [(0.0, -45), (0.3, -60), (0.6, -40), (0.88, -30), (0.97, 5), (0.9, 40), (0.62, 55), (0.32, 46), (0.13, 42), (0.02, 24), (0.0, -4), (0.07, -28), (0.22, -32), (0.42, -8), (0.66, 12), (0.8, 4)]
ROWS = [(820, 1330, 250), (600, 1440, 345), (480, 1450, 440), (500, 1280, 535), (640, 1060, 625)]


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    field = noise(6, 75)
    s.add('Mop', plan['size'], plan['lavender'], passes(ROWS, 6, wave=30, reach=1.1), plan['speed'], lambda u, x, y: 0.72 + 0.14 * field(x, y), 0.15, water_load=1.0)
    s.add('Mop', plan['size'] * 0.6, plan['violet'], passes([(620, 1000, 540), (560, 1180, 440)], 4, wave=40, reach=1.1), plan['speed'] * 0.9, blots(13, 80, 0.1, 0.6), 0.1,
          water_load=1.0)
    arc = lambda v, off: (1330 - 620 * v + off * 0.4, 300 + 260 * v - 80 * math.sin(math.pi * v) + off)
    sweep = catmull([arc(v, off * 1.35) for v, off in SWEEP])
    grain = noise(19, 45)
    press = lambda u, x, y: (plan['lift_pressure'] + plan['lift_swell'] * math.sin(math.pi * u)) * (1 + 0.45 * max(-1.0, min(1.0, grain(x, y) / 1.5))) * min(1, 4 * min(u, 1 - u) + 0.35)
    s.add('LiftingBrush', plan['lift'], plan['lavender'], sweep, plan['lift_speed'], press, capacity=plan['lift_capacity'])
    return s
