from marks import CREAM, lay_lines, lens, passes, stepped, textured
from motion import Scene

TAB = 'blending'
CLIP = 'blending-crystal-blender'
CHIP = 'Crystal Blender'
SHOWS = 'A gradient of violet, amethyst, teal and pale aqua lines, swept with long diagonal passes that break it into crystal facets.'
PLAN = {'line': 'MixingBrush', 'width': 36, 'gap': 25, 'size': 200, 'speed': 1500, 'pressure': 0.8,
        'stops': [[0.0482, 0.0103, 0.162], [0.2307, 0.0648, 0.4125], [0.008, 0.2623, 0.305], [0.4125, 0.7305, 0.6724]]}


def tilted(points, slant):
    return [(x + slant * (y - 440), y) for x, y in points]


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    rows = lens(440, 1500, 230, 650, plan['gap'], lean=-140, seed=41, ragged=45)
    lay_lines(s, plan['line'], plan['width'], rows, stepped(plan['stops'], len(rows), seed=42), seed=43, slope=-0.1)
    s.roll()
    columns = [(345, 545, x) for x in (600, 690, 785, 870, 965, 1050, 1140)]
    path = [(x, y) for y, x in passes(columns, 3, wave=20, reach=1.0)]
    s.add('CrystalBlender', plan['size'], [0, 0, 0], tilted(path, -0.45), plan['speed'], textured(plan['pressure'], 0.2, 7, 220))
    return s
