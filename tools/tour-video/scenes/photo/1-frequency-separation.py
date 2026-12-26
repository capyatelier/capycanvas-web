from art import ASSETS
from kits.bars import chosen, dragged
from kits.photo import panels
from pens import trace

TAB = 'photo'
CLIP = 'photo-frequency-separation'
CHIP = 'Frequency separation'
SHOWS = 'Frequency Separation splits a stained marble face into two layers, High for the texture and Low for the color. On a new Color layer over Low, soft strokes take the stains away, and every chisel mark stays.'
WINDOW = {'scale': 1.75, 'side': 200, 'below': -48, 'loop_s': 8}
AIRBRUSH, COLOR_BLEND = 5, 6
COLOURS = {'light': (0.87, 0.845, 0.80), 'stone': (0.84, 0.815, 0.775), 'shade': (0.78, 0.755, 0.715)}
STROKES = [('light', 300, 0.6, [(760, 40), (900, 110), (1080, 60), (1260, 130), (1450, 70)]),
           ('light', 300, 0.6, [(1540, 60), (1650, 220), (1490, 260), (1640, 400), (1520, 470), (1560, 620)]),
           ('stone', 190, 0.6, [(1390, 520), (1210, 600), (1360, 680), (1180, 740), (1350, 810), (1190, 900), (1340, 960)]),
           ('stone', 150, 0.55, [(890, 580), (930, 680), (850, 720), (980, 780), (820, 810), (1000, 850), (900, 890)]),
           ('shade', 190, 0.5, [(430, 590), (500, 700), (440, 780), (540, 860), (490, 960), (590, 1040)])]
PLAN = {'zoom': 1.09, 'at': (246, 24), 'size': (424, 400), 'radius': [(0, 0.42), (0.15, 0.42), (0.95, 0.68), (1.25, 0.6)], 'flow': 0.2, 'gap': 0.1}


def film(app, plan):
    app.act('select_brush', id=AIRBRUSH)
    app.show(('tool_settings', (1200, 60), (640, 960)))
    app.press('set_tool_setting', id='flow', value=plan['flow'])
    app.open(ASSETS / 'photo/marble.jpg')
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
    colour = next(row['id'] for row in app.layers() if row['selected'])
    app.later('layer', action={'op': 'rename', 'id': colour, 'name': 'Color'})
    app.later('layer', action={'op': 'blend', 'id': colour, 'value': COLOR_BLEND})
    for colour, width, seconds, path in STROKES:
        app.later('set_brush_size', value=width)
        app.later('color', action={'op': 'set_slot', 'slot': 'foreground', 'color': {'space': 'Srgb', 'rgba': [*COLOURS[colour], 1.0]}})
        app.wait(0.04)
        app.pen(trace(path, seconds=seconds, force=1, thin=0.2, land=0.04, lift=0.06), gap=plan['gap'] - 0.04, hover_s=0.06)
