from art import ASSETS
from kits.bars import chosen, dragged
from kits.photo import panels
from pens import trace

TAB = 'photo'
CLIP = 'photo-frequency-separation'
CHIP = 'Frequency separation'
SHOWS = 'A marble statue has an angry red pimple on one cheek. Frequency Separation splits the photo into High for the grain and Low for the color. A few soft strokes of stone color over Low, and the pimple is gone while the marble keeps its grain.'
WINDOW = {'scale': 1.75, 'side': 200, 'below': -48, 'loop_s': 8}
AIRBRUSH = 5
STONE, LID, WARM = (0.845, 0.8, 0.765), (0.79, 0.75, 0.7), (0.795, 0.735, 0.675)
STROKES = [(STONE, 160, 0.85, [(1310, 446), (1236, 428), (1196, 480), (1272, 490), (1322, 462), (1232, 526), (1296, 524)]),
           (STONE, 160, 0.7, [(1206, 424), (1150, 456), (1152, 528), (1216, 566), (1254, 500), (1200, 462)]),
           (LID, 120, 0.4, [(1140, 388), (1222, 372), (1306, 374), (1372, 402)]),
           (WARM, 150, 0.65, [(1366, 420), (1388, 490), (1342, 560), (1262, 588), (1300, 510), (1346, 470)])]
PLAN = {'zoom': 1.09, 'at': (246, 24), 'size': (424, 400), 'radius': [(0, 0.42), (0.15, 0.42), (0.95, 0.68), (1.25, 0.6)], 'flow': 0.38, 'gap': 0.13}


def film(app, plan):
    app.open(ASSETS / 'photo/marble-pimple.jpg')
    app.act('select_brush', id=AIRBRUSH)
    app.show(('tool_settings', (1200, 60), (640, 960)))
    app.press('set_tool_setting', id='flow', value=plan['flow'])
    panels(app, ('layers', plan['at'], plan['size']))
    app.fit(zoom=plan['zoom'])
    app.invoke('frequency_separation')
    app.wait(0.4)
    app.run()
    dragged(app, 'Radius', (0, 1), plan['radius'])
    chosen(app, 'Apply', 'Button', glide_s=0.3)
    app.wait(0.3)
    chosen(app, 'Low', glide_s=0.3)
    chosen(app, 'New layer', 'Button', glide_s=0.25)
    app.wait(0.1)
    app.film()
    repair = next(row['id'] for row in app.layers() if row['selected'])
    app.later('layer', action={'op': 'rename', 'id': repair, 'name': 'Repair'})
    for colour, width, seconds, path in STROKES:
        app.later('set_brush_size', value=width)
        app.later('color', action={'op': 'set_slot', 'slot': 'foreground', 'color': {'space': 'Srgb', 'rgba': [*colour, 1.0]}})
        app.wait(0.04)
        app.pen(trace(path, seconds=seconds, force=1, thin=0.2, land=0.04, lift=0.06), gap=plan['gap'] - 0.04, hover_s=0.06)
