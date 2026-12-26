from kits.painting import sheet
from marks import linear
from motion import catmull
from pens import trace

TAB = 'blending'
CLIP = 'blending-smearing'
CHIP = 'Smearing'
SHOWS = 'Eight bands of sea blue, sand and rust. Slaidburn pulls the wet paint straight down over the seams, first in wide pulls across the page and then in narrow ones between them, and weaves the bands together without any paint of its own.'
PLAN = {'bands': ['#12263f', '#1f4f7a', '#3f8fa6', '#9fcbb8', '#f1e2b0', '#eeb064', '#d9693f', '#9c2f3b'], 'pull': 0.965,
        'pulls': [[209, [293, 332], [290, 471], [291, 612], 0.46, 0.1], [191, [634, 182], [623, 408], [625, 640], 0.55, 0.09], [232, [843, 452], [851, 609], [843, 774], 0.42, 0.12],
                  [219, [1403, 309], [1406, 548], [1413, 796], 0.57, 0.09], [186, [1734, 134], [1735, 339], [1742, 550], 0.42, 0.22], [158, [1916, 444], [1921, 576], [1925, 712], 0.29, 0.05],
                  [121, [1574, 542], [1585, 708], [1585, 880], 0.35, 0.06], [172, [1200, 688], [1206, 839], [1202, 1000], 0.34, 0.06], [140, [1041, 81], [1047, 206], [1039, 335], 0.29, 0.07],
                  [130, [465, 591], [459, 787], [471, 986], 0.37, 0.06], [153, [106, 71], [80, 241], [99, 420], 0.35, 0.0]]}


def build(plan, mask):
    bands = plan['bands']
    s = sheet('canvas', bands[len(bands) // 2], 60, seed=4, mask=mask)
    deep = 1080 / len(bands)
    for k, colour in enumerate(bands):
        for side in (-0.2, 0.22):
            y = deep * (k + 0.5 + side)
            line = [(-120, y + 6 * (-1) ** k), (640, y - 7), (1280, y + 8), (2040, y - 4)][::1 if side < 0 else -1]
            s.add('Mongoose', deep * 0.95, linear(colour), catmull(line), 3200, lambda u, x, y: 1.0, 0.05, exit=0.2, **{'wet_mix.pull': 0.1})
    s.roll()
    s.wait(s.rolls_s + 0.3)
    for width, start, middle, end, seconds, gap in plan['pulls']:
        s.lay('StreakySmear', width, linear(bands[0]), trace([start, middle, end], seconds=seconds, force=0.98, thin=0.12, lift=0.24), gap, **{'wet_mix.pull': plan['pull']})
    return s
