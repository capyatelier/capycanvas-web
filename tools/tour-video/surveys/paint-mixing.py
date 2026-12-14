import math
from marks import CREAM, noise, passes
from motion import Scene, catmull

TAB = 'blending'
CLIP = 'survey-paint-mixing'
CHIP = 'Survey'
SHOWS = 'The brushes that mix wet paint, four at a time, on the same gradient of yellow, crimson and ultramarine paint lines; each works the left two-thirds.'
YELLOW, CRIMSON, BLUE = [0.85, 0.55, 0.02], [0.5, 0.01, 0.05], [0.02, 0.03, 0.4]
LINES = [YELLOW] * 3 + [CRIMSON, YELLOW] + [CRIMSON] * 4 + [BLUE, CRIMSON] + [BLUE] * 5
TRIES = [('MixingBrush', [0.9, 0.86, 0.78], 0.25, {}), ('MixingBrush', CRIMSON, 0.55, {}), ('NaturalBlender', [0, 0, 0], 0.8, {}), ('WetBlender', [0, 0, 0], 0.8, {}),
         ('ColorMixer', [0, 0, 0], 0.8, {}), ('BristleBlender', [0, 0, 0], 0.8, {}), ('BlendingKnife', [0, 0, 0], 0.8, {}), ('LoadedOil', CRIMSON, 0.55, {})]
PLAN = {'group': 0, 'line': 'MixingBrush', 'width': 40, 'size': 130, 'speed': 900, 'motion': 'rows'}


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    cells = [(0, 0), (960, 0), (0, 540), (960, 540)]
    for c, (x0, y0) in enumerate(cells):
        for i, colour in enumerate(LINES):
            y = y0 + 100 + 22 * i
            field = noise(100 + 16 * c + i, 220)
            pts = [(x0 + 70 + 205 * k, y + 8 * math.sin(k * 1.3 + i)) for k in range(5)]
            s.add(plan['line'], plan['width'], colour, catmull(pts if i % 2 == 0 else pts[::-1]), 2400, lambda u, x, y, f=field: 0.9 + 0.08 * f(x, y) / 1.5, 0.04)
    s.roll()
    for (x0, y0), (preset, colour, pressure, settings) in zip(cells, TRIES[4 * plan['group']:4 * plan['group'] + 4]):
        zig = [(x0 + 90 + 38 * k, y0 + (95 if k % 2 == 0 else 445)) for k in range(15)]
        rows = passes([(x0 + 90, x0 + 600, y0 + 110 + 55 * k) for k in range(7)], 3, wave=12, reach=0.5)
        s.add(preset, plan['size'], colour, catmull(zig) if plan['motion'] == 'zig' else rows, plan['speed'], lambda u, x, y, p=pressure: p, 0.1, **settings)
    return s
