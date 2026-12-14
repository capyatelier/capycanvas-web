from marks import CREAM, lay_lines, lens, passes, stepped, textured
from motion import Scene

TAB = 'blending'
CLIP = 'blending-dither-blender'
CHIP = 'Dither Blender'
SHOWS = 'A gradient of indigo, magenta, coral and gold lines, worked across the bands until the colours meet in a crisp pixel dither.'
PLAN = {'line': 'MixingBrush', 'width': 36, 'gap': 25, 'size': 200, 'speed': 1300, 'pressure': 0.85, 'cell': 8.0,
        'stops': [[0.016, 0.013, 0.117], [0.4342, 0.0232, 0.162], [0.8879, 0.1812, 0.0513], [0.956, 0.6172, 0.1559]]}


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    rows = lens(430, 1490, 235, 650, plan['gap'], lean=110, seed=51, ragged=45)
    lay_lines(s, plan['line'], plan['width'], rows, stepped(plan['stops'], len(rows), seed=52), seed=53, slope=0.12)
    s.roll()
    columns = [(345, 560 + 15 * (k % 2), x) for k, x in enumerate((580, 665, 755, 840, 930, 1015, 1100, 1180))]
    path = [(x, y) for y, x in passes(columns, 8, wave=26, reach=1.0)]
    s.add('DitherBlender', plan['size'], [0, 0, 0], path, plan['speed'], textured(plan['pressure'], 0.2, 9, 220), **{'blender.cell_size': plan['cell']})
    return s
