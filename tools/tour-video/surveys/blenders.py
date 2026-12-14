import math
from marks import CREAM, noise, passes
from motion import Scene, catmull

TAB = 'blending'
CLIP = 'survey-blenders'
CHIP = 'Survey'
SHOWS = 'Every blender, four at a time, on the same gradient of chalk lines; each works the left two-thirds, across the bands (motion zig) or along them (motion rows).'
BLENDERS = ['Smudge', 'SoftBlender', 'Blur', 'BlendingStump', 'Tissue', 'GrainyBlender', 'TextureBlender', 'HueBlender', 'NaturalBlender', 'WetBlender',
            'ColorMixer', 'BlendingKnife', 'BristleBlender', 'PainterlyBlender', 'CombBlender', 'ScatterBlender', 'Sharpen', 'Marbling', 'CrystalBlender', 'DitherBlender']
COLOURS = [[0.03, 0.04, 0.2], [0.2, 0.05, 0.36], [0.62, 0.1, 0.22], [0.92, 0.45, 0.22]]
LINES = [0, 0, 0, 1, 0, 1, 1, 2, 1, 2, 2, 3, 2, 3, 3, 3]
PLAN = {'group': 0, 'line': 'Chalk', 'width': 34, 'size': 130, 'speed': 900, 'motion': 'zig'}


def build(plan, mask):
    s = Scene(**CREAM, mask=mask)
    cells = [(0, 0), (960, 0), (0, 540), (960, 540)]
    for c, (x0, y0) in enumerate(cells):
        for i in range(len(LINES)):
            colour = COLOURS[LINES[i]]
            y = y0 + 100 + 22 * i
            field = noise(100 + 16 * c + i, 220)
            pts = [(x0 + 70 + 205 * k, y + 8 * math.sin(k * 1.3 + i)) for k in range(5)]
            s.add(plan['line'], plan['width'], colour, catmull(pts if i % 2 == 0 else pts[::-1]), 2400, lambda u, x, y, f=field: 0.8 + 0.12 * f(x, y) / 1.5, 0.04)
    s.roll()
    for (x0, y0), blender in zip(cells, BLENDERS[4 * plan['group']:4 * plan['group'] + 4]):
        zig = [(x0 + 90 + 38 * k, y0 + (95 if k % 2 == 0 else 445)) for k in range(15)]
        rows = passes([(x0 + 90, x0 + 600, y0 + 110 + 55 * k) for k in range(7)], 3, wave=12, reach=0.5)
        s.add(blender, plan['size'], [0, 0, 0], catmull(zig) if plan['motion'] == 'zig' else rows, plan['speed'], lambda u, x, y: 0.8, 0.1)
    return s
