import json

from art import ASSETS
from kits.bars import tool_drawer
from kits.comic import PAPER, Desk, crop, curve, drawn, srgb
from pens import trace

TAB = 'comic'
CLIP = 'comic-lasso-fill'
CHIP = 'Lasso fill'
SHOWS = 'A twisting ribbon in thin line. Lasso fill is picked from the Fill tools, then the pen goes round one fold after another, and each fills with solid black the moment the pen lifts.'
WINDOW = {'scale': 1.75, 'side': 200, 'loop_s': 7.5}
PLAN = {'line': 9, 'ink': '#10131d', 'order': [1, 2, 0], 'seconds': [1.25, 1.2, 1.35], 'gap': 0.3, 'view': [70, 46, 1470]}


def film(app, plan):
    ribbon, view = json.loads((ASSETS / 'comic/ribbon.json').read_text()), crop(*plan['view'])
    desk = Desk(app, paper=PAPER)
    app.act('select_brush', id=1)
    app.act('set_brush_size', value=plan['line'])
    app.color(srgb(plan['ink']))
    for edge in ('one', 'two'):
        desk.lay(drawn(view(curve(ribbon[edge], 6)), lambda t: 0.7))
    for root, tip in ribbon['hatches']:
        desk.lay(drawn(view([root, tip]), lambda t: 0.75 * (1 - 0.8 * t)))
    desk.ready()
    app.layer('tool', tool={'region': {'fill': True, 'source': 'editing'}})
    app.wait(0.1)
    tool_drawer(app, 'Fill · Fill tools', 'Lasso fill')
    app.wait(0.25)
    for turn, seconds in zip(plan['order'], plan['seconds']):
        fold = ribbon['folds'][turn]
        path = view(fold + fold[:1])
        app.pen(trace(path, seconds=seconds, follow=0.4), gap=plan['gap'])
