import math

from kits.hdr import scene_light
from kits.photo import panels
from pens import trace

TAB = 'hdr'
CLIP = 'hdr-color-wheel'
CHIP = 'HDR color wheel'
HDR = True
SHOWS = 'Two red strokes look dull next to the neon tubes. A finger pulls the arc under the color wheel past white, and the same red goes down the middle of each stroke, as bright as the neon.'
ROUND, AIRBRUSH = 1, 5
RED = (0.80, 0.03, 0.07)
ARC, EV_DEGREES = 123, 11.8
TUBES = [[(1210, 70), (1262, 220), (1318, 370), (1372, 520)], [(1580, 70), (1606, 230), (1636, 400), (1664, 560)]]
PLAN = {'at': (256, 40), 'size': (760, 980), 'glow_px': 118, 'glow_flow': 0.3, 'core_px': 21, 'glow_s': 0.55, 'core_s': 0.6, 'stops': 5.4, 'pull_s': 1.7, 'gap': 0.2}
WINDOW = {'scale': 3, 'theme': 'dark', 'side': 200, 'above': 60}


def film(app, plan):
    app.open(scene_light('hdr/neon.avif', 8.0))
    app.act('select_brush', id=AIRBRUSH)
    app.act('set_brush_size', value=plan['glow_px'])
    app.show(('tool_settings', (1200, 60), (640, 960)))
    app.press('set_tool_setting', id='flow', value=plan['glow_flow'])
    app.show()
    app.fit()
    app.color(RED)
    panels(app, ('color', plan['at'], plan['size']))
    x, y, w, h = app.find('Color wheel')

    def arc(stops):
        turn = math.radians((stops - 2) * EV_DEGREES)
        return [x + w / 2 + ARC * math.sin(turn), y + h / 2 + ARC * math.cos(turn)]

    for tube in TUBES:
        app.pen(trace(tube, seconds=plan['glow_s'], force=1, thin=0.1, land=0.04, lift=0.04), gap=plan['gap'] * 0.7)
    pull, top = plan['pull_s'], plan['stops']
    app.touch([(pull * k / 12, arc(top * (k / 12) ** 1.15)) for k in range(13)], glide_s=0.3)
    app.later('select_brush', id=ROUND)
    app.later('set_brush_size', value=plan['core_px'])
    app.wait(plan['gap'])
    for tube in TUBES:
        app.pen(trace(tube, seconds=plan['core_s'], force=1, thin=0, land=0.01, lift=0.01), gap=plan['gap'] * 0.7)
