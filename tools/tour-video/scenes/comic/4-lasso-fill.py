import json

from art import ASSETS
from kits.comic import PAPER, Desk, crop, curve, drawn, srgb
from pens import trace

TAB = 'comic'
CLIP = 'comic-lasso-fill'
CHIP = 'Lasso fill'
SHOWS = 'A twisting ribbon in thin line. The pen goes round one fold after another, and each fills with solid black the moment the pen lifts.'
PLAN = {'line': 9, 'ink': '#10131d', 'seconds': [1.35, 1.3, 1.45], 'gap': 0.45, 'view': [70, 46, 1470]}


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
    app.layer('tool', tool='lasso_fill')
    for fold, seconds in zip(ribbon['folds'], plan['seconds']):
        path = view(fold + fold[:1])
        app.pen(trace(path, seconds=seconds, follow=0.4), gap=plan['gap'])
