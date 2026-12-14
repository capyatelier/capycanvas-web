from marks import CREAM, noise, passes
from motion import Scene

TAB = 'watercolor'
CLIP = 'watercolor-broad-wash'
CHIP = 'Broad Wash'
SHOWS = 'Long back-and-forth passes with the pen held down, like laying a sky, melt into one big leaning wash; then one slow pass of indigo along the top and one of sienna along the bottom, charged in while it is wet, mingle into it.'
PLAN = {'size': 290, 'speed': 2500, 'sage': [0.11, 0.17, 0.06], 'indigo': [0.02, 0.045, 0.14], 'sienna': [0.32, 0.12, 0.02],
        'water': 0.7, 'flow': 0.6, 'distance': 56.0}
ROWS = [(940, 1440, 280), (720, 1450, 370), (520, 1420, 460), (480, 1250, 550), (520, 960, 640)]
TOP = [(960, 1430, 290), (740, 1440, 370), (640, 1280, 445)]
BOTTOM = [(520, 1000, 625), (500, 1220, 550), (660, 1320, 470)]


def swelling(level, swell, seed, scale):
    field = noise(seed, scale)
    return lambda u, x, y: level * (1 + swell * max(-1.0, min(1.0, field(x, y) / 1.5)))


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    wet = {'water_load': plan['water'], 'transport.wet_flow': plan['flow'], 'transport.distance': plan['distance']}
    s.add('Mop', plan['size'], plan['sage'], passes(ROWS, 3, reach=1.2), plan['speed'], swelling(0.62, 0.42, 3, 140), 0.1, exit=0.5, **wet)
    s.add('Mop', plan['size'] * 0.7, plan['indigo'], passes(TOP, 5, wave=30, reach=1.1), plan['speed'] * 0.9, swelling(0.72, 0.35, 11, 150), 0.25, exit=0.5, **wet)
    s.add('Mop', plan['size'] * 0.65, plan['sienna'], passes(BOTTOM, 7, wave=30, reach=1.1), plan['speed'] * 0.9, swelling(0.68, 0.35, 17, 150), exit=0.5, **wet)
    return s
