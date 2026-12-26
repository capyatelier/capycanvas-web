import numpy as np

from film import WIDTH
from kits.hdr import photo_light, signal, tone_dial
from kits.photo import adjust, bar, eased, edit, slide, take
from pens import trace

TAB = 'hdr'
CLIP = 'hdr-paint'
CHIP = 'Paint with HDR pigment'
HDR = True
SHOWS = 'New tentacles grow from the rim of a jellyfish, painted far brighter than white. Then the exposure drops on the right, and the jellyfish sinks into the dark while the new tentacles show their full gold and pink.'
FLAT = 117
GOLD, PINK = ((1.0, 0.78, 0.07), (1.0, 0.38, 0.006)), ((1.0, 0.30, 0.52), (1.0, 0.047, 0.112))
TENTACLES = [(GOLD, 13, [(1196, 303), (1236, 384), (1318, 470), (1322, 590), (1432, 668), (1468, 800), (1590, 846), (1640, 790)]),
             (PINK, 11, [(703, 213), (590, 318), (470, 366), (398, 480), (262, 508), (186, 610), (232, 664)]),
             (GOLD, 10, [(1100, 338), (1112, 440), (1050, 590), (1096, 740), (1040, 880), (1072, 1010)]),
             (GOLD, 13, [(738, 250), (690, 372), (600, 462), (596, 588), (482, 664), (448, 792), (330, 850), (268, 800)]),
             (GOLD, 11, [(1236, 258), (1330, 330), (1462, 372), (1530, 480), (1672, 500), (1746, 600), (1700, 655)]),
             (GOLD, 9, [(691, 190), (545, 258), (430, 250), (318, 330), (170, 322), (90, 392)]),
             (PINK, 14, [(1142, 329), (1182, 430), (1150, 560), (1236, 700), (1210, 850), (1300, 960), (1384, 930)]),
             (GOLD, 14, [(791, 298), (752, 432), (780, 566), (690, 706), (716, 846), (622, 960), (540, 930)]),
             (PINK, 9, [(1242, 220), (1380, 268), (1500, 262), (1610, 340), (1760, 330), (1840, 400)]),
             (PINK, 10, [(838, 311), (826, 440), (884, 590), (836, 742), (892, 884), (850, 1012)]),
             (GOLD, 9, [(1170, 318), (1240, 410), (1262, 540), (1372, 740), (1390, 880), (1500, 985)]),
             (GOLD, 9, [(764, 266), (694, 410), (664, 546), (556, 744), (536, 884), (430, 988)])]
PLAN = {'photo': 1.5, 'paint': 9, 'contrast': -40, 'seconds': 0.27, 'gap': 0.03, 'hover': 0.03, 'widen': 1.0,
        'bar_s': 0.3, 'exposure': [(0, 0), (1.35, -3.6)]}
WINDOW = {'side': 330}


def film(app, plan):
    app.open(photo_light('hdr/jellyfish.jpg', plan['photo']))
    app.show()
    app.fit()
    tone_dial(app, 0, plan['contrast'])
    app.layer('new', group=False, clipped=False)
    app.act('select_brush', id=FLAT)
    for colours, width, path in TENTACLES:
        for slot, colour in zip(('foreground', 'background'), colours):
            app.later('color', action={'op': 'set_slot', 'slot': slot, 'color': {'space': 'Srgb', 'rgba': [*signal([plan['paint'] * v for v in colour]), 1.0]}})
        app.later('set_brush_size', value=width * plan['widen'])
        app.wait(0.02)
        app.pen(trace(path, seconds=plan['seconds'], thin=0, land=0.01, lift=0.03, pressure=lambda u, x, y: 1 - 0.93 * u ** 1.6), gap=plan['gap'], hover_s=plan['hover'])
    painted_s = app.t
    painted = take(app, 'painted')
    slide(app, adjust(app, 'exposure'), 'exposure', plan['exposure'])
    lowered = take(app, 'lowered', hold=True)
    lowers, half = painted_s + plan['bar_s'], WIDTH // 2

    def picture(t, k):
        image = painted.picture(k)
        if t >= lowers:
            image[:, half:] = lowered.picture(k - round(lowers * 30))[:, half:]
        drawn = round(1080 * eased(t, painted_s, plan['bar_s']))
        line = image[:drawn]
        bar(line, half)
        return image

    edit(app, lowers + plan['exposure'][-1][0], picture)
