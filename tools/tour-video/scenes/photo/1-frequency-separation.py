from art import ASSETS
from kits.bars import chosen, dragged
from kits.photo import panels
from pens import trace

TAB = 'photo'
CLIP = 'photo-frequency-separation'
CHIP = 'Frequency separation'
SHOWS = 'A marble statue has two pimples on one cheek. Frequency Separation splits the photo into High for the grain and Low for the color. A dab of Spot Healing on High lifts the whitehead, a few soft strokes of stone color over Low take the redness, and the marble keeps its grain.'
WINDOW = {'scale': 1.75, 'side': 200, 'below': -48, 'loop_s': 8.5}
AIRBRUSH = 5
LIGHT, STONE, SHADE = (0.81, 0.758, 0.703), (0.785, 0.725, 0.66), (0.61, 0.578, 0.512)
BUMP = [(1268, 598), (1290, 604), (1284, 624), (1268, 616)]
STROKES = [(STONE, 118, 1.0, [(1258, 566), (1314, 580), (1324, 630), (1274, 640), (1254, 602), (1302, 604), (1284, 622), (1280, 596)]),
           (LIGHT, 118, 0.6, [(1238, 646), (1224, 598), (1258, 554), (1306, 548)]),
           (STONE, 118, 0.6, [(1344, 574), (1348, 632), (1304, 670), (1254, 662)]),
           (SHADE, 72, 0.8, [(1396, 700), (1424, 698), (1432, 718), (1412, 732), (1398, 716), (1418, 708), (1420, 720), (1408, 714)])]
PLAN = {'zoom': 1.09, 'at': (246, 24), 'size': (424, 400), 'radius': [(0, 0.03), (0.15, 0.03), (0.9, 0.66), (1.25, 0.48)], 'flow': 0.38, 'gap': 0.12, 'heal': 52}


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
    dragged(app, 'Radius', (0, 1), [(0, 0.42), (0.2, plan['radius'][0][1])])
    app.wait(0.5)
    app.run()
    dragged(app, 'Radius', (0, 1), plan['radius'])
    chosen(app, 'Apply', 'Button', glide_s=0.3)
    app.wait(0.2)
    app.film()
    app.settled(lambda state: len(state['layers']) > 1)
    app.later('invoke', command='spot_heal')
    app.later('set_brush_size', value=plan['heal'])
    app.wait(0.05)
    app.pen(trace(BUMP, seconds=0.36, force=1, thin=0, land=0.01, lift=0.02), gap=0.2, hover_s=0.14)
    chosen(app, 'Low', glide_s=0.25)
    chosen(app, 'New layer', 'Button', glide_s=0.25)
    app.wait(0.1)
    app.film()
    repair = next(row['id'] for row in app.layers() if row['selected'])
    app.later('layer', action={'op': 'rename', 'id': repair, 'name': app.words.called('Repair')})
    app.later('select_brush', id=AIRBRUSH)
    for colour, width, seconds, path in STROKES:
        app.later('set_brush_size', value=width)
        app.later('color', action={'op': 'set_slot', 'slot': 'foreground', 'color': {'space': 'Srgb', 'rgba': [*colour, 1.0]}})
        app.wait(0.04)
        app.pen(trace(path, seconds=seconds, force=1, thin=0.2, land=0.04, lift=0.06), gap=plan['gap'] - 0.04, hover_s=0.06)
