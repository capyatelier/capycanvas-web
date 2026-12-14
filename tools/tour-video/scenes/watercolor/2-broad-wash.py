from marks import BLEED, CREAM, blots, noise, passes
from motion import Scene

TAB = 'watercolor'
CLIP = 'watercolor-broad-wash'
CHIP = 'Broad Wash'
SHOWS = 'Long back-and-forth passes with the pen held down, like laying a sky, melt into one big leaning wash; indigo and sienna dropped in while it is wet, then clear water touched in, leave it mottled with blooms of every size.'
PLAN = {'size': 290, 'speed': 3600, 'sage': [0.11, 0.17, 0.06], 'indigo': [0.02, 0.045, 0.14], 'sienna': [0.32, 0.12, 0.02], 'mottle': 0.22}
ROWS = [(940, 1440, 280), (720, 1450, 370), (520, 1420, 460), (480, 1250, 550), (520, 960, 640)]


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    field = noise(3, 80)
    s.add('Mop', plan['size'], plan['sage'], passes(ROWS, 3, reach=1.2), plan['speed'], lambda u, x, y: 0.6 + plan['mottle'] * field(x, y), 0.1, exit=0.5, **BLEED)
    s.add('Mop', plan['size'] * 0.6, plan['indigo'], passes([(1000, 1400, 310), (640, 1380, 410), (560, 1240, 510), (600, 940, 600)], 5, wave=40, reach=1.1), plan['speed'] * 1.35,
          blots(11, 48, 0.05, 0.8, 0.1), 0.08, exit=0.5, **BLEED)
    s.add('Mop', plan['size'] * 0.5, plan['sienna'], passes([(560, 960, 590), (600, 1300, 480), (900, 1380, 360)], 7, wave=40, reach=1.1), plan['speed'] * 1.35,
          blots(17, 42, 0.05, 0.8, 0.2), 0.08, exit=0.5, **BLEED)
    s.add('ClearWater', plan['size'] * 0.45, plan['sage'], passes([(900, 1380, 330), (600, 1360, 440), (540, 1200, 550)], 9, wave=50, reach=1.0), plan['speed'] * 1.35,
          blots(23, 26, 0.0, 0.9, 0.55), exit=0.5, water_load=1.0)
    return s
