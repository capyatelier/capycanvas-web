import math

from marks import CREAM, lay_lines, lens, passes, textured
from motion import Scene

TAB = 'blending'
CLIP = 'blending-grainy-blender'
CHIP = 'Grainy Blender'
SHOWS = 'Ochre lines above sienna lines, worked back and forth along the seam until they melt into one warm wash that keeps the paper grain, the way watercolor settles.'
PLAN = {'line': 'Filbert', 'width': 44, 'gap': 23, 'size': 200, 'speed': 1300, 'pressure': 0.8,
        'ochre': [0.7011, 0.305, 0.0296], 'sienna': [0.3916, 0.0648, 0.0176]}


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    rows = lens(430, 1500, 230, 650, plan['gap'], lean=80, seed=31, ragged=45)
    seam = len(rows) * 0.5
    colours = [plan['ochre'] if i + 1.5 * math.sin(i * 1.7) < seam else plan['sienna'] for i in range(len(rows))]
    lay_lines(s, plan['line'], plan['width'], rows, colours, seed=32, slope=0.08)
    s.roll()
    ys = [345, 400, 455, 510, 565]
    s.add('GrainyBlender', plan['size'], [0, 0, 0], passes([(520 + 30 * (k % 2), 1220 - 15 * (k % 3), y) for k, y in enumerate(ys)], 6, wave=24, reach=0.8),
          plan['speed'], textured(plan['pressure'], 0.2, 6, 220))
    return s
