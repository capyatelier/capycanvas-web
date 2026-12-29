from art import ASSETS
from kits.bars import tool_drawer
from pens import trace

TAB = 'photo'
CLIP = 'photo-spot-healing'
CHIP = 'Spot healing'
SHOWS = 'Spot Healing Brush is picked from the Retouch tools. A few strokes over a wooden ladder, and the blue wall closes behind each one, rough plaster and all.'
WINDOW = {'scale': 1.6, 'side': 200}
PLAN = {'tools': (1470, 40), 'rung': 116, 'rail': 172, 'hardness': 0.88, 'rungs': [238, 634, 1030], 'ends': [292, 988], 'rails': [[346, 354], [934, 926]],
        'rung_s': [0.56, 0.48, 0.5], 'rail_s': [0.85, 0.8], 'gap': [0.14, 0.12, 0.18, 0.18, 0.1], 'opening': 0.1}


def film(app, plan):
    app.open(ASSETS / 'photo/ladder.jpg')
    app.show()
    app.invoke('spot_heal')
    app.act('set_brush_size', value=plan['rung'])
    app.show(('tool_settings', (1200, 60), (600, 960)))
    app.press('set_tool_setting', id='hardness', value=plan['hardness'])
    app.invoke('clone')
    app.show()
    app.fit()
    app.wait(plan['opening'])
    tool_drawer(app, 'Clone Stamp · Retouch', 'Spot Healing Brush', at=plan['tools'])
    app.wait(0.2)
    left, right = plan['ends']
    for k, (y, seconds) in enumerate(zip(plan['rungs'], plan['rung_s'])):
        path = [(left, y), ((left + right) / 2, y + 3), (right, y + 1)][::-1 if k % 2 else 1]
        app.pen(trace(path, seconds=seconds, force=1, thin=0, land=0.01, lift=0.02), gap=plan['gap'][k])
    app.later('set_brush_size', at=app.t - 0.05, value=plan['rail'])
    for k, ((top, bottom), seconds) in enumerate(zip(plan['rails'], plan['rail_s'])):
        path = [(top + (bottom - top) * y / 1080, y) for y in (3, 360, 760, 1076)][::1 if k % 2 else -1]
        app.pen(trace(path, seconds=seconds, force=1, thin=0, land=0.01, lift=0.02), gap=plan['gap'][3 + k])
