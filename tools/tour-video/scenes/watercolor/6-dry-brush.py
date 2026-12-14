import math

from marks import CREAM, noise, passes
from motion import Scene, catmull

TAB = 'watercolor'
CLIP = 'watercolor-dry-brush'
CHIP = 'Dry Brush'
SHOWS = 'A nearly dry brush scumbled back and forth with the pen held down, the paint breaking up over the paper grain wherever the pressure eases, then one sienna sweep dragged across it.'
PLAN = {'teal': [0.01, 0.08, 0.1], 'sienna': [0.24, 0.06, 0.015], 'size': 210, 'sweep': 1.35, 'speed': 1700}
ROWS = [(560, 1180, 270), (470, 1380, 370), (600, 1460, 470), (780, 1300, 570)]
SWEEP = [(590, 560), (810, 495), (1040, 380), (1260, 290), (1430, 270)]


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    grain = noise(5, 55)
    scumble = lambda u, x, y: (0.3 + 0.62 * (0.5 - 0.5 * math.cos(2 * math.pi * 2.3 * u))) * (1 + 0.22 * max(-1.5, min(1.5, grain(x, y))) / 1.5)
    s.add('DryBrush', plan['size'], plan['teal'], passes(ROWS, 4, wave=45, reach=1.1), plan['speed'], scumble, 0.25, exit=0.6)
    sweep = lambda u, x, y: (0.12 + 0.78 * math.sin(math.pi * min(1, u * 1.25)) ** 2) * (1 + 0.25 * math.sin(x / 31 - y / 43))
    s.add('DryBrush', plan['size'] * plan['sweep'], plan['sienna'], catmull(SWEEP), plan['speed'] * 1.1, sweep, exit=0.7)
    return s
