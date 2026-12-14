from marks import CREAM, lively, spiral
from motion import Scene

TAB = 'watercolor'
CLIP = 'watercolor-glaze'
CHIP = 'Glaze'
SHOWS = 'A gold pool scrubbed in; once it has dried, a cobalt glaze scrubbed over one side turns clear green where they overlap, with the gold edge still showing through.'
PLAN = {'gold': [0.62, 0.40, 0.02], 'cobalt': [0.03, 0.09, 0.45], 'size': 210, 'glaze': 200, 'speed': 3300, 'glaze_at': 3.3}


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    s.add('WatercolorWash', plan['size'], plan['gold'], spiral(800, 480, 320, 205, 2.5, 4), plan['speed'], lively(0.8), 0.05, water_load=1.0)
    s.wait(plan['glaze_at'])
    s.add('WatercolorGlaze', plan['glaze'], plan['cobalt'], spiral(1190, 350, 250, 175, 2.1, 9), plan['speed'], lively(0.85))
    return s
